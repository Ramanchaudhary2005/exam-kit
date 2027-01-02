import type {
  DocumentSpec,
  DualScriptSignOptions,
  MpeshbBox,
  MpeshbThreeBoxOptions,
  NameDateStripOptions,
  ProcessedFileResult,
  UpscTripleSignOptions,
} from '../types/contract';
import { WHITE, assertBrowser, decodeImage, drawContain, get2d, makeCanvas, paintBackground } from './core';
import { finalizeCanvas } from './imageEngine';

/** White strip with "Name: ..." left and "Date: ..." right, rendered as JPG. */
export async function nameDateStrip(opts: NameDateStripOptions): Promise<ProcessedFileResult> {
  assertBrowser('Name/date strip');
  const W = opts.widthPx ?? 1000;
  const H = opts.heightPx ?? 140;
  const fontPx = opts.fontPx ?? 36;
  const canvas = makeCanvas(W, H);
  const ctx = get2d(canvas);
  paintBackground(ctx, W, H);
  ctx.fillStyle = '#000000';
  ctx.font = `${fontPx}px Arial, Helvetica, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(`Name: ${opts.name}`, 24, H / 2);
  ctx.textAlign = 'right';
  ctx.fillText(`Date: ${opts.date}`, W - 24, H / 2);
  return finalizeCanvas(canvas, { minKB: opts.minKB, maxKB: opts.maxKB, fileName: opts.fileName ?? 'name_date' });
}

/** Adds a readable label below the complete photo without covering the face.
 * The output has no imposed official KB or pixel target. */
export async function photoWithNameDate(file: Blob, name: string, date: string): Promise<ProcessedFileResult> {
  assertBrowser('Photo with name and date');
  if (!name.trim() || !date.trim()) throw new Error('Enter both name and actual photograph date.');
  const img = await decodeImage(file);
  try {
    const W = Math.min(1600, Math.max(400, img.width));
    const photoH = Math.max(1, Math.round(img.height * W / img.width));
    if (photoH > 3200) throw new Error('Choose a normal portrait photograph.');
    const font = Math.max(16, Math.round(W * 0.043));
    const labelH = Math.ceil(font * 3.2);
    const canvas = makeCanvas(W, photoH + labelH);
    const ctx = get2d(canvas);
    paintBackground(ctx, W, photoH + labelH, WHITE);
    drawContain(ctx, img.source, 0, 0, img.width, img.height, 0, 0, W, photoH);
    ctx.fillStyle = '#000000';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const rows = [`Name: ${name.trim()}`, `Date: ${date.trim()}`];
    for (const [i, row] of rows.entries()) {
      let size = font;
      ctx.font = `${size}px Arial, Helvetica, sans-serif`;
      while (ctx.measureText(row).width > W * 0.94 && size > 12) {
        ctx.font = `${--size}px Arial, Helvetica, sans-serif`;
      }
      if (ctx.measureText(row).width > W * 0.94) throw new Error('Name or date is too long to fit legibly.');
      ctx.fillText(row, W / 2, photoH + labelH * (i === 0 ? 0.31 : 0.72));
    }
    return await finalizeCanvas(canvas, { fileName: 'photo_name_date' }, ['Check the actual portal format, pixel size and KB limit before submitting.']);
  } finally {
    img.dispose();
  }
}

/**
 * UPSC triple-signature: stacks up to 3 signature images top-to-bottom into one
 * white canvas, then applies the size/KB rules.
 */
export async function upscTripleSign(files: Blob[], opts: UpscTripleSignOptions = {}): Promise<ProcessedFileResult> {
  assertBrowser('UPSC triple signature');
  if (files.length === 0 || files.length > 3) throw new Error('Provide 1 to 3 signature images.');
  const W = opts.widthPx ?? 400;
  const H = opts.heightPx ?? 400;
  const warnings: string[] = [];
  if (files.length !== 3) warnings.push(`UPSC expects 3 signatures on one sheet; ${files.length} provided.`);

  const canvas = makeCanvas(W, H);
  const ctx = get2d(canvas);
  paintBackground(ctx, W, H, WHITE);
  const slot = H / files.length;
  for (let i = 0; i < files.length; i++) {
    const img = await decodeImage(files[i]);
    try {
      drawContain(ctx, img.source, 0, 0, img.width, img.height, 0, i * slot, W, slot);
    } finally {
      img.dispose();
    }
  }
  return finalizeCanvas(canvas, { minKB: opts.minKB ?? 20, maxKB: opts.maxKB ?? 100, fileName: opts.fileName ?? 'upsc_triple_sign' }, warnings);
}

/**
 * MPESB three-box template: lays out photo / signature / thumb boxes side by side
 * on one white canvas with labels underneath. The horizontal arrangement is an
 * assumption and is flagged in warnings.
 */
export async function mpeshbThreeBox(boxes: MpeshbBox[], opts: MpeshbThreeBoxOptions = {}): Promise<ProcessedFileResult> {
  assertBrowser('MPESB three-box template');
  if (boxes.length === 0) throw new Error('No boxes provided.');
  const gap = opts.gapPx ?? 20;
  const labelPx = opts.labelPx ?? 24;
  const pad = 16;
  const W = boxes.reduce((s, b) => s + b.widthPx, 0) + gap * (boxes.length - 1) + pad * 2;
  const H = Math.max(...boxes.map((b) => b.heightPx)) + labelPx + pad * 2;

  const canvas = makeCanvas(W, H);
  const ctx = get2d(canvas);
  paintBackground(ctx, W, H, WHITE);
  let x = pad;
  for (const box of boxes) {
    const img = await decodeImage(box.file);
    try {
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, pad + 0.5, box.widthPx - 1, box.heightPx - 1);
      drawContain(ctx, img.source, 0, 0, img.width, img.height, x, pad, box.widthPx, box.heightPx);
      if (box.label) {
        ctx.fillStyle = '#000000';
        ctx.font = `${labelPx - 6}px Arial, Helvetica, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(box.label, x + box.widthPx / 2, pad + box.heightPx + 4);
      }
    } finally {
      img.dispose();
    }
    x += box.widthPx + gap;
  }
  return finalizeCanvas(
    canvas,
    { minKB: opts.minKB, maxKB: opts.maxKB, fileName: opts.fileName ?? 'mpesb_three_box' },
    ['MPESB layout assumes boxes arranged horizontally; verify against the current notice.'],
  );
}

/** Publicly named for the MPESB tool key used by the dataset. */
export const mpesbCombinedTemplate = mpeshbThreeBox;

/**
 * dual_script_sign (e.g. UPSSSC signature with Hindi + English script lines).
 * Stacks two signature images vertically on one white canvas, then applies the KB range.
 */
export async function dualScriptSign(files: Blob[], opts: DualScriptSignOptions = {}): Promise<ProcessedFileResult> {
  assertBrowser('Dual script signature');
  if (files.length !== 2) throw new Error('Dual script signature needs exactly 2 images (Hindi and English).');
  const W = opts.widthPx ?? 400;
  const H = opts.heightPx ?? 150;
  const canvas = makeCanvas(W, H);
  const ctx = get2d(canvas);
  paintBackground(ctx, W, H, WHITE);
  const slot = H / 2;
  for (let i = 0; i < 2; i++) {
    const img = await decodeImage(files[i]);
    try {
      drawContain(ctx, img.source, 0, 0, img.width, img.height, 0, i * slot, W, slot);
    } finally {
      img.dispose();
    }
  }
  return finalizeCanvas(canvas, { minKB: opts.minKB, maxKB: opts.maxKB, fileName: opts.fileName ?? 'dual_script_sign' });
}

export type SpecialToolInput =
  | { tool: 'triple_signature'; files: Blob[]; opts?: UpscTripleSignOptions }
  | { tool: 'dual_script_sign'; files: Blob[]; opts?: DualScriptSignOptions }
  | { tool: 'name_date_strip'; opts: NameDateStripOptions }
  | { tool: 'mpesb_combined_template'; boxes: MpeshbBox[]; opts?: MpeshbThreeBoxOptions };

/** Dispatches a special-tool run by the DocumentSpec.specialTool key. */
export async function runSpecialTool(input: SpecialToolInput): Promise<ProcessedFileResult> {
  switch (input.tool) {
    case 'triple_signature':
      return upscTripleSign(input.files, input.opts);
    case 'dual_script_sign':
      return dualScriptSign(input.files, input.opts);
    case 'name_date_strip':
      return nameDateStrip(input.opts);
    case 'mpesb_combined_template':
      return mpeshbThreeBox(input.boxes, input.opts);
  }
}

/** Type guard: does this document slot need a special tool instead of a plain upload? */
export function hasSpecialTool(spec: DocumentSpec): boolean {
  return spec.specialTool != null;
}
