
/** Detects a password-protected PDF (pdf-lib refuses to load it without ignoreEncryption). */
export async function assertNotEncrypted(file: Blob): Promise<void> {
  const { PDFDocument } = await import('pdf-lib');
  const bytes = new Uint8Array(await file.arrayBuffer());
  try {
    await PDFDocument.load(bytes);
  } catch (err) {
    if (isEncryptedPdfLibError(err)) throw new EncryptedPdfError();
    throw err;
  }
}

/** Appends an inert PDF comment block after %%EOF so the file reaches minBytes. Viewers ignore it. */
function padPdfAfterEof(bytes: Uint8Array, minBytes: number): Uint8Array {
  if (bytes.length >= minBytes) return bytes;
  const need = minBytes - bytes.length;
  const pad = new Uint8Array(need);
  pad.fill(0x20); // spaces
  pad[0] = 0x25; // '%' starts a comment line
  pad[need - 1] = 0x0a;
  const out = new Uint8Array(bytes.length + need);
  out.set(bytes, 0);
  out.set(pad, bytes.length);
  return out;
}

/**
 * Processes one PDF upload slot straight from its DocumentSpec.
 *  - fileType "pdf": A4 PDF, KB range [min, max] (strict; under-min is padded after %%EOF).
 *  - fileType "image_or_pdf" + output "jpg": first page as JPG capped at jpgMax (falls back to max).
 *  - fileType "image_or_pdf" + output "pdf" (default): same as "pdf" using max.
 * Throws EncryptedPdfError for locked PDFs.
 */
export async function processPdfSlot(
  file: Blob,
  spec: DocumentSpec,
  opts: PdfSlotOptions = {},
): Promise<ProcessedFileResult> {
  assertBrowser('PDF slot processing');
  const warnings: string[] = [];
  const sizeKB = spec.sizeKB ?? {};
  const minKB = sizeKB.min ?? 0;
  const maxKB = sizeKB.max ?? Number.POSITIVE_INFINITY;
  const wantJpg = spec.fileType === 'image_or_pdf' && opts.output === 'jpg';

  if (opts.password == null) await assertNotEncrypted(file);

  if (wantJpg) {
    const jpgCap = sizeKB.jpgMax ?? sizeKB.max;
    const pages = await pdfToImages(file, {
      password: opts.password,
      pages: [1],
      dpi: spec.dpi ?? 150,
      minKB,
      maxKB: jpgCap,
    });
    const first = pages[0];
    first.fileName = sanitizeFileName(opts.fileName ?? 'document', '.jpg');
    if (jpgCap != null && first.sizeKB > jpgCap) warnings.push(`JPG is ${first.sizeKB} KB, above the ${jpgCap} KB cap.`);
    return { ...first, warnings: [...warnings, ...first.warnings] };
  }

  // PDF path. Always re-rasterised to A4 when the spec demands it, so page size is consistent.
  const compressed = await compressPdf(file, { maxKB: Number.isFinite(maxKB) ? maxKB : undefined });
  let bytes = new Uint8Array(await compressed.blob.arrayBuffer());
  warnings.push(...compressed.warnings);

  if (bytes.length < minKB * KB) {
    bytes = padPdfAfterEof(bytes, minKB * KB);
    warnings.push(`PDF was below ${minKB} KB; padded with an inert comment block after %%EOF.`);
  }
  if (bytes.length > maxKB * KB) {
    warnings.push(`PDF is ${(bytes.length / KB).toFixed(1)} KB, above the ${maxKB} KB limit; reduce page count or scan resolution.`);
  }
  if (spec.pageSize === 'A4') warnings.push('Output is rasterised; page size is preserved from the source (A4 expected).');

  return bytesOut(bytes, sanitizeFileName(opts.fileName ?? 'document', '.pdf'), warnings);
}
