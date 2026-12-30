import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';
import type {
  DocumentSpec,
  ImagesToPdfOptions,
  PdfCompressOptions,
  PdfSlotOptions,
  PdfToImageOptions,
  ProcessedFileResult,
} from '../types/contract';
import {
  EncryptedPdfError,
  PdfProcessingError,
  KB,
  assertBrowser,
  bytesToBlob,
  canvasToJpegBytes,
  get2d,
  makeCanvas,
  makeResult,
  paintBackground,
  sanitizeFileName,
} from './core';
import { fitJpegToKB, processImage } from './imageEngine';

/** A4 in PDF points (1 pt = 1/72 inch). */
export const A4_PT = { width: 595.28, height: 841.89 } as const;
/** A4 at 150 DPI, used as the raster canvas for image -> PDF pages. */
const A4_RASTER_PX = { width: 1240, height: 1754 } as const;

const PDFJS_WORKER_SRC = '/pdf.worker.min.mjs';
let pdfjsReady: Promise<typeof import('pdfjs-dist')> | null = null;

async function loadPdfjs(): Promise<typeof import('pdfjs-dist')> {
  assertBrowser('PDF rendering');
  if (!pdfjsReady) {
    pdfjsReady = import('pdfjs-dist').then((mod) => {
      mod.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_SRC;
      return mod;
    });
  }
  return pdfjsReady;
}

async function openPdfjsDocument(file: Blob, password?: string): Promise<PDFDocumentProxy> {
  const pdfjs = await loadPdfjs();
  const data = new Uint8Array(await file.arrayBuffer());
  try {
    return await pdfjs.getDocument({ data, password }).promise;
  } catch (err) {
    const e = err as { name?: string };
    if (e?.name === 'PasswordException') {
      throw new EncryptedPdfError(
        password
          ? 'Incorrect PDF password. Check the password and try again.'
          : undefined,
      );
    }
    if (process.env.NODE_ENV !== 'production') {
      console.error('[PDF processing diagnostic] PDF.js could not open the input.', err);
    }
    throw new PdfProcessingError(err);
  }
}

async function renderPage(page: PDFPageProxy, dpi: number): Promise<HTMLCanvasElement> {
  const viewport = page.getViewport({ scale: dpi / 72 });
  const canvas = makeCanvas(viewport.width, viewport.height);
  const ctx = get2d(canvas);
  paintBackground(ctx, canvas.width, canvas.height); // pdfjs leaves transparent areas otherwise
  await page.render({ canvasContext: ctx, viewport, canvas }).promise;
  return canvas;
}

function bytesOut(bytes: Uint8Array, fileName: string, warnings: string[] = []): ProcessedFileResult {
  return makeResult({
    blob: bytesToBlob(bytes, 'application/pdf'),
    fileName,
    mimeType: 'application/pdf',
    warnings,
  });
}

function isEncryptedPdfLibError(err: unknown): boolean {
  const e = err as { name?: string; message?: string };
  return e?.name === 'EncryptedPDFError' || /encrypt/i.test(e?.message ?? '');
}

/**
 * Images -> A4 PDF. Each image is fitted onto an A4 page (aspect preserved, white margins).
 * minKB/maxKB are the total PDF target and are split evenly across pages.
 */
export async function imagesToA4Pdf(files: Blob[], opts: ImagesToPdfOptions = {}): Promise<ProcessedFileResult> {
  assertBrowser('Image to PDF');
  if (files.length === 0) throw new Error('No images provided.');
  const { PDFDocument } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const n = files.length;
  const perMin = opts.minKB != null ? opts.minKB / n : undefined;
  const perMax = opts.maxKB != null ? opts.maxKB / n : undefined;
  const warnings: string[] = [];

  for (let i = 0; i < n; i++) {
    const jpg = await processImage(files[i], {
      widthPx: A4_RASTER_PX.width,
      heightPx: A4_RASTER_PX.height,
      minKB: perMin,
      maxKB: perMax,
      fileName: `page_${i + 1}`,
    });
    warnings.push(...jpg.warnings.map((w) => `Page ${i + 1}: ${w}`));
    const bytes = new Uint8Array(await jpg.blob.arrayBuffer());
    const img = await doc.embedJpg(bytes);
    const page = doc.addPage([A4_PT.width, A4_PT.height]);
    page.drawImage(img, { x: 0, y: 0, width: A4_PT.width, height: A4_PT.height });
  }

  const out = await doc.save();
  const fileName = sanitizeFileName(opts.fileName ?? 'images_to_pdf', '.pdf');
  if (opts.maxKB != null && out.length / 1024 > opts.maxKB) {
    warnings.push(`PDF is ${(out.length / 1024).toFixed(1)} KB, above the ${opts.maxKB} KB target.`);
  }
  return bytesOut(out, fileName, warnings);
}

/** PDF -> one JPG per page (white background, optional per-page KB range). */
export async function pdfToImages(file: Blob, opts: PdfToImageOptions = {}): Promise<ProcessedFileResult[]> {
  assertBrowser('PDF to image');
  const dpi = opts.dpi ?? 150;
  const quality = opts.quality ?? 0.92;
  const doc = await openPdfjsDocument(file, opts.password);
  const base = sanitizeFileName((file as File).name ?? 'document', '').replace(/_+$/, '') || 'document';
  const pageNumbers = opts.pages ?? Array.from({ length: doc.numPages }, (_, i) => i + 1);
  const results: ProcessedFileResult[] = [];

  for (const pageNo of pageNumbers) {
    const page = await doc.getPage(pageNo);
    const canvas = await renderPage(page, dpi);
    const encode = (q: number) => canvasToJpegBytes(canvas, q);
    const warnings: string[] = [];
    let bytes: Uint8Array;
    if (opts.minKB != null || opts.maxKB != null) {
      const fit = await fitJpegToKB(encode, opts.minKB ?? 0, opts.maxKB ?? 10_000_000);
      bytes = fit.bytes;
      warnings.push(...fit.warnings);
    } else {
      bytes = await encode(quality);
    }
    results.push(
      makeResult({
        blob: bytesToBlob(bytes, 'image/jpeg'),
        fileName: `${base}_page_${pageNo}.jpg`,
        width: canvas.width,
        height: canvas.height,
        dpi,
        mimeType: 'image/jpeg',
        warnings,
      }),
    );
  }
  await doc.loadingTask.destroy();
  return results;
}

/** Merges PDFs in the given order. Throws EncryptedPdfError for password-protected inputs. */
export async function mergePdfs(files: Blob[], fileName = 'merged'): Promise<ProcessedFileResult> {
  assertBrowser('PDF merge');
  if (files.length === 0) throw new Error('No PDFs provided.');
  const { PDFDocument } = await import('pdf-lib');
  const out = await PDFDocument.create();
  for (const f of files) {
    const bytes = new Uint8Array(await f.arrayBuffer());
    let src: Awaited<ReturnType<typeof PDFDocument.load>>;
    try {
      src = await PDFDocument.load(bytes);
    } catch (err) {
      if (isEncryptedPdfLibError(err)) throw new EncryptedPdfError();
      if (process.env.NODE_ENV !== 'production') {
        console.error('[PDF processing diagnostic] pdf-lib could not read an input PDF.', err);
      }
      throw new PdfProcessingError(err);
    }
    const pages = await out.copyPages(src, src.getPageIndices());
    pages.forEach((p) => out.addPage(p));
  }
  return bytesOut(await out.save(), sanitizeFileName(fileName, '.pdf'));
}

/**
 * Compresses by rasterising pages to JPEG at decreasing DPI/quality until under maxKB.
 * Page sizes are preserved. Output text is no longer selectable.
 */
export async function compressPdf(file: Blob, opts: PdfCompressOptions = {}): Promise<ProcessedFileResult> {
  assertBrowser('PDF compression');
  const { PDFDocument, rgb, pushGraphicsState, popGraphicsState, concatTransformationMatrix, drawObject } = await import('pdf-lib');
  const doc = await openPdfjsDocument(file, opts.password);
  const presets = [
    { dpi: 150, q: 0.82 },
    { dpi: 150, q: 0.75 },
    { dpi: 150, q: 0.65 },
    { dpi: 120, q: 0.6 },
    { dpi: 100, q: 0.5 },
    { dpi: 72, q: 0.4 },
  ];
  const fileName = sanitizeFileName((file as File).name ?? 'compressed', '_compressed.pdf');
  let best: Uint8Array<ArrayBuffer> | null = null;
  let usedDpi = presets[0].dpi;

  const attempts = opts.grayscale
    ? [150, 120, 100, 90, 72].map(dpi => ({ dpi, q: 1 }))
    : presets;
  for (const preset of attempts) {
    const out = await PDFDocument.create();
    for (let p = 1; p <= doc.numPages; p++) {
      const page = await doc.getPage(p);
      const pts = page.getViewport({ scale: 1 });
      const canvas = await renderPage(page, preset.dpi);
      const pageWidth = opts.pageSize === 'A4' ? A4_PT.width : pts.width;
      const pageHeight = opts.pageSize === 'A4' ? A4_PT.height : pts.height;
      const pg = out.addPage([pageWidth, pageHeight]);
      pg.drawRectangle({ x: 0, y: 0, width: pageWidth, height: pageHeight, color: rgb(1, 1, 1) });
      const scale = Math.min(pageWidth / canvas.width, pageHeight / canvas.height);
      const drawWidth = canvas.width * scale;
      const drawHeight = canvas.height * scale;
      const x = (pageWidth - drawWidth) / 2;
      const y = (pageHeight - drawHeight) / 2;
      if (opts.grayscale) {
        const pixels = get2d(canvas).getImageData(0, 0, canvas.width, canvas.height).data;
        const gray = new Uint8Array(canvas.width * canvas.height);
        for (let i = 0; i < gray.length; i++) {
          const j = i * 4;
          gray[i] = Math.round(0.299 * pixels[j] + 0.587 * pixels[j + 1] + 0.114 * pixels[j + 2]);
        }
        const stream = out.context.flateStream(gray, {
          Type: 'XObject', Subtype: 'Image', Width: canvas.width, Height: canvas.height,
          ColorSpace: 'DeviceGray', BitsPerComponent: 8,
        });
        const name = pg.node.newXObject('GrayScan', out.context.register(stream));
        pg.pushOperators(pushGraphicsState(), concatTransformationMatrix(drawWidth, 0, 0, drawHeight, x, y), drawObject(name), popGraphicsState());
      } else {
        const img = await out.embedJpg(await canvasToJpegBytes(canvas, preset.q));
        pg.drawImage(img, { x, y, width: drawWidth, height: drawHeight });
      }
    }
    const candidate = new Uint8Array(await out.save());
    const sizeKB = candidate.length / KB;
    if (!best || candidate.length < best.length) {
      best = candidate;
      usedDpi = preset.dpi;
    }
    const withinMaximum = opts.maxKB == null || sizeKB <= opts.maxKB;
    const withinMinimum = opts.minKB == null || sizeKB >= opts.minKB;
    if (withinMaximum && withinMinimum) {
      best = candidate;
      usedDpi = preset.dpi;
      break;
    }
    if (opts.minKB != null && sizeKB < opts.minKB) break;
  }
  await doc.loadingTask.destroy();

  const warnings: string[] = [];
  if (!best) throw new PdfProcessingError(new Error('PDF compression produced no output.'));

  if (!opts.grayscale && best.length >= file.size) {
    warnings.push('Compression did not reduce this file size; the original PDF is provided.');
    if (opts.maxKB != null && file.size / KB > opts.maxKB) {
      warnings.push(`The ${opts.maxKB} KB maximum could not be reached. The original file is ${(file.size / KB).toFixed(1)} KB.`);
    }
    if (opts.minKB != null && file.size / KB < opts.minKB) {
      warnings.push(`The ${opts.minKB} KB minimum could not be reached. The original file is ${(file.size / KB).toFixed(1)} KB.`);
    }
    return makeResult({
      blob: bytesToBlob(new Uint8Array(await file.arrayBuffer()), 'application/pdf'),
      fileName: sanitizeFileName((file as File).name ?? 'document', '.pdf'),
      mimeType: 'application/pdf',
      warnings,
    });
  }

  if (opts.maxKB != null && best.length / KB > opts.maxKB) {
    warnings.push(`Could not reach the ${opts.maxKB} KB maximum; the smallest output is ${(best.length / KB).toFixed(1)} KB at ${usedDpi} DPI.`);
  }
  if (opts.minKB != null && best.length / KB < opts.minKB) {
    warnings.push(`Could not reach the ${opts.minKB} KB minimum; output is ${(best.length / KB).toFixed(1)} KB.`);
  }
  warnings.unshift(opts.grayscale ? 'Converted to grayscale; pages were rasterised. Check readability before upload.' : 'Pages were rasterised; text is no longer selectable.');
  return bytesOut(best, sanitizeFileName(opts.fileName ?? fileName, '.pdf'), warnings);
}

/** Detects a password-protected PDF (pdf-lib refuses to load it). */
export async function assertNotEncrypted(file: Blob): Promise<void> {
  const { PDFDocument } = await import('pdf-lib');
  const bytes = new Uint8Array(await file.arrayBuffer());
  try {
    await PDFDocument.load(bytes);
  } catch (err) {
    if (isEncryptedPdfLibError(err)) throw new EncryptedPdfError();
    if (process.env.NODE_ENV !== 'production') {
      console.error('[PDF processing diagnostic] pdf-lib could not validate the input PDF.', err);
    }
    throw new PdfProcessingError(err);
  }
}

/** Appends an inert comment block after %%EOF so the file reaches minBytes. Viewers ignore it. */
function padPdfAfterEof(bytes: Uint8Array<ArrayBufferLike>, minBytes: number): Uint8Array<ArrayBuffer> {
  if (bytes.length >= minBytes) return new Uint8Array(bytes);
  const need = minBytes - bytes.length;
  const pad = new Uint8Array(need).fill(0x20);
  pad[0] = 0x25; // '%' starts a comment line
  pad[need - 1] = 0x0a;
  const out = new Uint8Array(bytes.length + need);
  out.set(bytes, 0);
  out.set(pad, bytes.length);
  return out;
}

/**
 * Processes one PDF upload slot from its DocumentSpec.
 *  - fileType "pdf" (or "image_or_pdf" with output "pdf"): A4 PDF, capped at sizeKB.max.
 *    Under sizeKB.min it is padded after %%EOF.
 *  - fileType "image_or_pdf" with output "jpg": first page as JPG capped at sizeKB.jpgMax (else max).
 * Throws EncryptedPdfError for locked PDFs.
 */
export async function processPdfSlot(
  file: Blob,
  spec: DocumentSpec,
  opts: PdfSlotOptions = {},
): Promise<ProcessedFileResult> {
  assertBrowser('PDF slot processing');
  const warnings: string[] = [];
  const minKB = spec.sizeKB?.min ?? 0;
  const maxKB = spec.sizeKB?.max ?? Number.POSITIVE_INFINITY;

  // image_or_pdf slots can accept a photo of an ID as well as a PDF. The
  // caller's format choice determines which output cap applies.
  if (spec.fileType === 'image_or_pdf' && opts.output === 'jpg' && !(await isPdf(file))) {
    return processImage(file, {
      minKB,
      maxKB: spec.sizeKB?.jpgMax ?? maxKB,
      dpi: spec.dpi ?? undefined,
      fileName: sanitizeFileName(opts.fileName ?? 'document', '.jpg'),
    });
  }

  if (spec.fileType === 'image_or_pdf' && opts.output !== 'jpg' && !(await isPdf(file))) {
    return imagesToA4Pdf([file], {
      minKB,
      maxKB: Number.isFinite(maxKB) ? maxKB : undefined,
      dpi: spec.dpi ?? 150,
      fileName: sanitizeFileName(opts.fileName ?? 'document', '.pdf'),
    });
  }

  if (opts.password == null) await assertNotEncrypted(file);

  if (spec.fileType === 'image_or_pdf' && opts.output === 'jpg') {
    const jpgCap = spec.sizeKB?.jpgMax ?? spec.sizeKB?.max;
    const [first] = await pdfToImages(file, {
      password: opts.password,
      pages: [1],
      dpi: spec.dpi ?? 150,
      minKB,
      maxKB: jpgCap,
    });
    first.fileName = sanitizeFileName(opts.fileName ?? 'document', '.jpg');
    if (jpgCap != null && first.sizeKB > jpgCap) warnings.push(`JPG is ${first.sizeKB} KB, above the ${jpgCap} KB cap.`);
    return { ...first, warnings: [...warnings, ...first.warnings] };
  }

  const compressed = await compressPdf(file, {
    minKB,
    maxKB: Number.isFinite(maxKB) ? maxKB : undefined,
    pageSize: spec.pageSize === 'A4' ? 'A4' : undefined,
    grayscale: spec.grayscale,
    password: opts.password,
  });
  let bytes = new Uint8Array(await compressed.blob.arrayBuffer());
  warnings.push(...compressed.warnings);

  if (bytes.length < minKB * KB) {
    bytes = padPdfAfterEof(bytes, minKB * KB);
    warnings.push(`PDF was below ${minKB} KB; padded with an inert comment block after %%EOF.`);
  }
  if (bytes.length > maxKB * KB) {
    warnings.push(`PDF is ${(bytes.length / KB).toFixed(1)} KB, above the ${maxKB} KB limit; reduce pages or scan resolution.`);
  }
  return bytesOut(bytes, sanitizeFileName(opts.fileName ?? 'document', '.pdf'), warnings);
}

async function isPdf(file: Blob): Promise<boolean> {
  return file.type === 'application/pdf' ||
    (file.size >= 5 && new TextDecoder().decode(await file.slice(0, 5).arrayBuffer()) === '%PDF-');
}
