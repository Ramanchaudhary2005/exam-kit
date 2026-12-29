import type { DocumentSpec, ImageProcessOptions, ProcessedFileResult } from '../types/contract';
import {
  KB,
  WHITE,
  bytesToBlob,
  canvasToJpegBytes,
  decodeImage,
  drawContain,
  ensureDecodable,
  get2d,
  makeCanvas,
  makeResult,
  paintBackground,
  sanitizeFileName,
  assertBrowser,
} from './core';
import { ensureJfif, padJpegToRange, setJfifDensity } from './jpegBytes';

export const JPEG_Q_MIN = 0.05;
export const JPEG_Q_MAX = 0.98;
export const JPEG_MAX_ITER = 12;
const DEFAULT_QUALITY = 0.92;

export interface FitResult {
  bytes: Uint8Array;
  quality: number;
  padded: boolean;
  warnings: string[];
}

/**
 * Hits [minKB, maxKB] using binary search on JPEG quality (max 12 iterations).
 * If even the top quality is below minKB, or the search stalls below minKB,
 * pads with a COM segment (no visual change).
 */
export async function fitJpegToKB(
  encode: (quality: number) => Promise<Uint8Array>,
  minKB: number,
  maxKB: number,
): Promise<FitResult> {
  const minB = Math.round(minKB * KB);
  const maxB = Math.round(maxKB * KB);
  if (minB > maxB) throw new RangeError('minKB cannot be greater than maxKB.');
  const warnings: string[] = [];

  const top = await encode(JPEG_Q_MAX);
  if (top.length < minB) {
    warnings.push(`Highest JPEG quality is below ${minKB} KB; padded with a JPEG comment segment (visual quality unchanged).`);
    return { bytes: padJpegToRange(top, minB, maxB), quality: JPEG_Q_MAX, padded: true, warnings };
  }
  if (top.length <= maxB) return { bytes: top, quality: JPEG_Q_MAX, padded: false, warnings };

  let lo = JPEG_Q_MIN;
  let hi = JPEG_Q_MAX;
  let best: { bytes: Uint8Array; quality: number } | null = null;

  for (let i = 0; i < JPEG_MAX_ITER; i++) {
    const mid = (lo + hi) / 2;
    const bytes = await encode(mid);
    if (bytes.length > maxB) {
      hi = mid;
    } else {
      if (!best || bytes.length > best.bytes.length) best = { bytes, quality: mid };
      if (bytes.length >= minB) return { bytes, quality: mid, padded: false, warnings };
      lo = mid;
    }
  }

  if (best) {
    warnings.push(`Search stalled below ${minKB} KB; padded with a JPEG comment segment (visual quality unchanged).`);
    return { bytes: padJpegToRange(best.bytes, minB, maxB), quality: best.quality, padded: true, warnings };
  }

  const low = await encode(JPEG_Q_MIN);
  warnings.push(`Could not reach ${maxKB} KB even at the lowest quality; output is ${(low.length / KB).toFixed(1)} KB.`);
  return { bytes: low, quality: JPEG_Q_MIN, padded: false, warnings };
}

/**
 * Shared finalizer: canvas -> JPEG bytes (with optional KB range and DPI) -> ProcessedFileResult.
 * Every engine that outputs a JPEG from a canvas should route through here.
 */
export async function finalizeCanvas(
  canvas: HTMLCanvasElement,
  opts: ImageProcessOptions,
  baseWarnings: string[] = [],
): Promise<ProcessedFileResult> {
  const warnings = [...baseWarnings];
  const dpi = opts.dpi;
  const encode = async (q: number): Promise<Uint8Array> => {
    let b = await canvasToJpegBytes(canvas, q);
    if (dpi) {
      b = ensureJfif(b);
      setJfifDensity(b, dpi);
    }
    return b;
  };

  let bytes: Uint8Array;
  let quality = opts.quality ?? DEFAULT_QUALITY;
  if (opts.minKB != null || opts.maxKB != null) {
    const fit = await fitJpegToKB(encode, opts.minKB ?? 0, opts.maxKB ?? 10_000_000);
    bytes = fit.bytes;
    quality = fit.quality;
    warnings.push(...fit.warnings);
  } else {
    bytes = await encode(quality);
  }

  const fileName = sanitizeFileName(opts.fileName ?? 'image', '.jpg');
  return makeResult({
    blob: bytesToBlob(bytes, 'image/jpeg'),
    fileName,
    width: canvas.width,
    height: canvas.height,
    dpi,
    mimeType: 'image/jpeg',
    warnings,
  });
}

/** Resize / crop / white-background + KB range + DPI. The main image pipeline. */
export async function processImage(file: Blob, opts: ImageProcessOptions = {}): Promise<ProcessedFileResult> {
  assertBrowser('Image processing');
  const { blob, warnings } = await ensureDecodable(file);
  const img = await decodeImage(blob);
  try {
    const crop = opts.crop;
    const sx = crop?.x ?? 0;
    const sy = crop?.y ?? 0;
    const sw = crop?.width ?? img.width;
    const sh = crop?.height ?? img.height;
    const W = opts.widthPx ?? sw;
    const H = opts.heightPx ?? sh;

    const canvas = makeCanvas(W, H);
    const ctx = get2d(canvas);
    paintBackground(ctx, W, H, opts.backgroundColor ?? WHITE);
    drawContain(ctx, img.source, sx, sy, sw, sh, 0, 0, W, H);
    if (opts.actualCaptureDate) {
      const strip = Math.max(22, Math.round(H * 0.065));
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, H - strip, W, strip);
      ctx.fillStyle = '#000000';
      ctx.font = `bold ${Math.round(strip * 0.64)}px Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(opts.actualCaptureDate.split('-').reverse().join('-'), W / 2, H - strip / 2, W - 12);
    }

    const name = opts.fileName ?? (file as File).name ?? 'image';
    return await finalizeCanvas(canvas, { ...opts, fileName: name }, warnings);
  } finally {
    img.dispose();
  }
}

/** Maps a dataset DocumentSpec to processImage options. */
export function optionsFromSpec(spec: DocumentSpec, overrides: ImageProcessOptions = {}): ImageProcessOptions {
  return {
    widthPx: spec.dimensionsPx?.width,
    heightPx: spec.dimensionsPx?.height,
    minKB: spec.sizeKB?.min,
    maxKB: spec.sizeKB?.max,
    dpi: spec.dpi ?? undefined,
    ...overrides,
  };
}

/** Processes a file against a dataset document spec (e.g. UPSC photo). */
export async function processDocumentImage(
  file: Blob,
  spec: DocumentSpec,
  overrides: ImageProcessOptions = {},
): Promise<ProcessedFileResult> {
  const extra: string[] = [];
  if (spec.captureMode === 'live_camera') {
    extra.push('This document is captured live (camera/app); file upload is not normally accepted.');
  }
  if (!spec.sizeKB) extra.push('No KB limit defined for this document; output is unconstrained.');
  const result = await processImage(file, optionsFromSpec(spec, overrides));
  result.warnings.unshift(...extra);
  return result;
}
