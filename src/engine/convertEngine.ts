import type { ImageProcessOptions, ProcessedFileResult } from '../types/contract';
import { processImage } from './imageEngine';
import { isHeic } from './core';

const SUPPORTED = /\.(png|webp|heic|heif|jpe?g|bmp|gif)$/i;
const SUPPORTED_TYPES = /^image\/(png|webp|heic|heif|jpe?g|bmp|gif)$/i;

export function isSupportedImage(file: Blob): boolean {
  const name = (file as File).name ?? '';
  return SUPPORTED.test(name) || SUPPORTED_TYPES.test(file.type) || isHeic(file);
}

/**
 * PNG / WebP / HEIC / other images -> white-background JPG.
 * Transparent pixels are flattened onto #FFFFFF so signatures never turn black.
 * Pass minKB/maxKB to also hit a portal size range.
 */
export async function convertToJpg(file: Blob, opts: ImageProcessOptions = {}): Promise<ProcessedFileResult> {
  const warnings: string[] = [];
  if (!isSupportedImage(file)) {
    warnings.push('Unrecognised image type; conversion attempted anyway.');
  }
  const result = await processImage(file, { quality: 0.92, ...opts });
  result.warnings.unshift(...warnings);
  return result;
}

/** Convenience wrapper for HEIC/HEIF input (auto-detected, but explicit here for UI clarity). */
export async function convertHeicToJpg(file: Blob, opts: ImageProcessOptions = {}): Promise<ProcessedFileResult> {
  return convertToJpg(file, opts);
}
