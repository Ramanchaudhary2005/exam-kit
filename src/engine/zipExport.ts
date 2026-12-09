import type { ProcessedFileResult, ZipExportOptions } from '../types/contract';
import { assertBrowser, makeResult, sanitizeFileName } from './core';

/** Bundles processed documents into one ZIP (JSZip). Duplicate names get _2, _3 suffixes. */
export async function exportZip(results: ProcessedFileResult[], opts: ZipExportOptions = {}): Promise<ProcessedFileResult> {
  assertBrowser('ZIP export');
  if (results.length === 0) throw new Error('Nothing to export.');
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  const used = new Map<string, number>();
  const warnings: string[] = [];

  for (const r of results) {
    warnings.push(...r.warnings);
    const dot = r.fileName.lastIndexOf('.');
    const ext = dot > 0 ? r.fileName.slice(dot).replace(/[^A-Za-z0-9.]/g, '') : '';
    const safeName = sanitizeFileName(dot > 0 ? r.fileName.slice(0, dot) : r.fileName, ext);
    let name = safeName;
    const safeDot = safeName.lastIndexOf('.');
    const stem = safeDot > 0 ? safeName.slice(0, safeDot) : safeName;
    const safeExt = safeDot > 0 ? safeName.slice(safeDot) : '';
    const count = (used.get(name) ?? 0) + 1;
    used.set(name, count);
    if (count > 1) name = `${stem}_${count}${safeExt}`;
    zip.file(name, r.blob);
  }

  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  return makeResult({
    blob,
    fileName: sanitizeFileName(opts.zipName ?? 'exam_documents', '.zip'),
    mimeType: 'application/zip',
    warnings,
  });
}
