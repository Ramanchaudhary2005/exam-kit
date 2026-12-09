import type { ProcessedFileResult } from '../types/contract';

/** 1 KB = 1024 bytes (portal convention used across the dataset). */
export const KB = 1024;
export const WHITE = '#FFFFFF';

export class EncryptedPdfError extends Error {
  readonly code = 'ENCRYPTED_PDF';
  constructor(message = 'This PDF is password-protected. Remove the password (or upload an unlocked copy) and try again.') {
    super(message);
    this.name = 'EncryptedPdfError';
  }
}

/** A safe, user-facing error for unreadable or unsupported PDF input. */
export class PdfProcessingError extends Error {
  readonly code = 'PDF_PROCESSING_ERROR';
  readonly diagnostic: unknown;

  constructor(diagnostic?: unknown) {
    super('This PDF could not be read or processed. It may be damaged or use an unsupported format.');
    this.name = 'PdfProcessingError';
    this.diagnostic = diagnostic;
  }
}

export function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

export function assertBrowser(feature: string): void {
  if (!isBrowser()) throw new Error(`${feature} requires a browser environment.`);
}

/** Alphanumeric + underscore only, with the given extension. */
export function sanitizeFileName(name: string, extension: string): string {
  const base =
    name
      .replace(/\.[^.]+$/, '')
      .replace(/[^A-Za-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'file';
  return `${base}${extension}`;
}

export function isHeic(file: Blob): boolean {
  const name = (file as File).name?.toLowerCase() ?? '';
  return /\.(heic|heif)$/.test(name) || file.type === 'image/heic' || file.type === 'image/heif';
}

/** Converts HEIC/HEIF to JPEG via heic2any; other inputs pass through untouched. */
export async function ensureDecodable(file: Blob): Promise<{ blob: Blob; warnings: string[] }> {
  if (!isHeic(file)) return { blob: file, warnings: [] };
  assertBrowser('HEIC conversion');
  const { default: heic2any } = await import('heic2any');
  const out = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.92 });
  const blob = Array.isArray(out) ? out[0] : out;
  return { blob, warnings: ['HEIC input converted to JPEG before processing.'] };
}

export interface DecodedImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  dispose: () => void;
}

export async function decodeImage(blob: Blob): Promise<DecodedImage> {
  assertBrowser('Image decoding');
  if (typeof createImageBitmap === 'function') {
    try {
      const bmp = await createImageBitmap(blob);
      return { source: bmp, width: bmp.width, height: bmp.height, dispose: () => bmp.close() };
    } catch {
      // fall through to HTMLImageElement
    }
  }
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Unable to read this image. Please upload a JPG, PNG or WebP file.'));
      el.src = url;
    });
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, dispose: () => URL.revokeObjectURL(url) };
  } catch (err) {
    URL.revokeObjectURL(url);
    throw err;
  }
}

export function makeCanvas(width: number, height: number): HTMLCanvasElement {
  assertBrowser('Canvas');
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(width));
  c.height = Math.max(1, Math.round(height));
  return c;
}

export function get2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable.');
  return ctx;
}

export function paintBackground(ctx: CanvasRenderingContext2D, w: number, h: number, color = WHITE): void {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
}

/** Draws a source rect into a box, letterboxed (aspect preserved, centred). */
export function drawContain(
  ctx: CanvasRenderingContext2D,
  src: CanvasImageSource,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
): void {
  const scale = Math.min(boxW / sw, boxH / sh);
  const dw = sw * scale;
  const dh = sh * scale;
  const dx = boxX + (boxW - dw) / 2;
  const dy = boxY + (boxH - dh) / 2;
  ctx.drawImage(src, sx, sy, sw, sh, dx, dy, dw, dh);
}

export function canvasToJpegBytes(canvas: HTMLCanvasElement, quality: number): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Canvas JPEG export failed.'));
          return;
        }
        blob
          .arrayBuffer()
          .then((buf) => resolve(new Uint8Array(buf)))
          .catch(reject);
      },
      'image/jpeg',
      quality,
    );
  });
}

export function bytesToBlob(bytes: Uint8Array, type: string): Blob {
  return new Blob([bytes as unknown as BlobPart], { type });
}

export function roundKB(bytes: number): number {
  return Math.round((bytes / KB) * 100) / 100;
}

export function makeResult(p: {
  blob: Blob;
  fileName: string;
  width?: number;
  height?: number;
  dpi?: number;
  mimeType: string;
  warnings?: string[];
}): ProcessedFileResult {
  const url = isBrowser() && typeof URL.createObjectURL === 'function' ? URL.createObjectURL(p.blob) : '';
  return {
    blob: p.blob,
    url,
    fileName: p.fileName,
    sizeKB: roundKB(p.blob.size),
    width: p.width,
    height: p.height,
    dpi: p.dpi,
    mimeType: p.mimeType,
    warnings: p.warnings ?? [],
  };
}
