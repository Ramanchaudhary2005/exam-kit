import type { ImageProcessOptions, ProcessedFileResult } from '../types/contract';
import { decodeImage, ensureDecodable, get2d, makeCanvas, makeResult, paintBackground, drawContain, sanitizeFileName } from './core';
import { finalizeCanvas } from './imageEngine';

export type ResizeFormat = 'jpg' | 'png' | 'webp';
export type ResizeImageOptions = ImageProcessOptions & { format?: ResizeFormat; rotation?: number };

/** Resize an image with the shared decode/HEIC pipeline and preserve the selected output format. */
export async function resizeImage(
  file: Blob,
  options: ResizeImageOptions = {},
): Promise<ProcessedFileResult> {
  const format = options.format ?? 'jpg';
  const { blob, warnings } = await ensureDecodable(file);
  const decoded = await decodeImage(blob);
  try {
    const rotation = ((options.rotation ?? 0) % 360) * Math.PI / 180;
    const rotatedWidth = Math.max(1, Math.round(Math.abs(decoded.width * Math.cos(rotation)) + Math.abs(decoded.height * Math.sin(rotation))));
    const rotatedHeight = Math.max(1, Math.round(Math.abs(decoded.width * Math.sin(rotation)) + Math.abs(decoded.height * Math.cos(rotation))));
    let source: CanvasImageSource = decoded.source;
    if (rotation) {
      const rotated = makeCanvas(rotatedWidth, rotatedHeight);
      const rotatedContext = get2d(rotated);
      rotatedContext.translate(rotatedWidth / 2, rotatedHeight / 2);
      rotatedContext.rotate(rotation);
      rotatedContext.drawImage(decoded.source, -decoded.width / 2, -decoded.height / 2);
      source = rotated;
    }
    const crop = options.crop;
    const sx = crop?.x ?? 0;
    const sy = crop?.y ?? 0;
    const sw = crop?.width ?? rotatedWidth;
    const sh = crop?.height ?? rotatedHeight;
    const canvas = makeCanvas(options.widthPx ?? sw, options.heightPx ?? sh);
    const ctx = get2d(canvas);
    if (format === 'jpg' || options.backgroundColor) paintBackground(ctx, canvas.width, canvas.height, options.backgroundColor);
    drawContain(ctx, source, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    const fileName = sanitizeFileName(options.fileName ?? (file as File).name ?? 'image', `.${format}`);
    if (format === 'jpg') return await finalizeCanvas(canvas, { ...options, fileName }, warnings);
    const mimeType = format === 'png' ? 'image/png' : 'image/webp';
    const output = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error('Image export failed.')), mimeType));
    return makeResult({ blob: output, fileName, width: canvas.width, height: canvas.height, mimeType, warnings });
  } finally {
    decoded.dispose();
  }
}
