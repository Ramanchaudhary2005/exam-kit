'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  KeyRound,
  Loader2,
  Minimize2,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { EncryptedPdfError, compressPdf, mergePdfs } from '@/engine';
import type { ProcessedFileResult } from '@/types/contract';
import { trackEvent } from '@/lib/analytics';

type PdfMode = 'compress' | 'merge';

const COMPRESS_PRESETS = [
  { id: 'u200', label: 'Under 200 KB', min: '', max: '200' },
  { id: '50_300', label: '50–300 KB', min: '50', max: '300' },
  { id: 'u500', label: 'Under 500 KB', min: '', max: '500' },
];

interface PdfCompressToolProps {
  defaultMinKB?: number;
  defaultMaxKB?: number;
  compactHeader?: boolean;
}

export function PdfCompressTool({
  defaultMinKB,
  defaultMaxKB,
  compactHeader = false,
}: PdfCompressToolProps = {}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<PdfMode>('compress');
  const [files, setFiles] = useState<File[]>([]);
  const [minKB, setMinKB] = useState<string>(defaultMinKB != null ? String(defaultMinKB) : '');
  const [maxKB, setMaxKB] = useState<string>(defaultMaxKB != null ? String(defaultMaxKB) : '200');
  const [password, setPassword] = useState<string>('');
  const [needsPassword, setNeedsPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProcessedFileResult | null>(null);

  const resultRef = useRef(result);
  resultRef.current = result;

  useEffect(() => {
    return () => {
      if (resultRef.current?.url) URL.revokeObjectURL(resultRef.current.url);
    };
  }, []);

  function replaceResult(next: ProcessedFileResult | null) {
    setResult((prev) => {
      if (prev?.url) URL.revokeObjectURL(prev.url);
      return next;
    });
  }

  async function handleRun() {
    if (files.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      if (mode === 'compress') {
        const parsedMin = minKB.trim() ? Number(minKB) : undefined;
        const parsedMax = maxKB.trim() ? Number(maxKB) : undefined;
        const out = await compressPdf(files[0], {
          minKB: parsedMin && parsedMin > 0 ? parsedMin : undefined,
          maxKB: parsedMax && parsedMax > 0 ? parsedMax : undefined,
          password: password || undefined,
        });
        setNeedsPassword(false);
        trackEvent('file_resized', { tool_name: 'pdf-compress', exam_id: 'standalone' });
        replaceResult(out);
      } else {
        const out = await mergePdfs(files, 'merged_documents');
        setNeedsPassword(false);
        trackEvent('file_resized', { tool_name: 'pdf-compress', exam_id: 'standalone' });
        replaceResult(out);
      }
    } catch (err) {
      if (err instanceof EncryptedPdfError || (err as { code?: string })?.code === 'ENCRYPTED_PDF') {
        setNeedsPassword(true);
        setError(
          err instanceof Error
            ? err.message
            : 'This PDF is password-protected. Enter the PDF password to continue.',
        );
      } else {
        setError(err instanceof Error ? err.message : 'PDF operation failed.');
      }
    } finally {
      setLoading(false);
    }
  }

  const originalKB = files.reduce((s, f) => s + f.size / 1024, 0);
  const savedPct =
    result && originalKB > 0
      ? Math.round(((originalKB - result.sizeKB) / originalKB) * 100)
      : null;
  const originalProvided =
    mode === 'compress' &&
    result?.warnings.some((warning) => warning.startsWith('Compression did not reduce this file size'));

  return (
    <div className="w-full max-w-2xl mx-auto space-y-5">
      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-6 space-y-5">
        {!compactHeader && (
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl bg-[#E8F0FE] text-[#1A73E8] inline-flex items-center justify-center shrink-0">
                <Minimize2 className="w-5 h-5" />
              </span>
              <div>
                <h1 className="font-display text-lg sm:text-xl font-semibold text-[#1F2937]">
                  {mode === 'compress' ? 'PDF Compressor' : 'Merge PDFs'}
                </h1>
                <p className="text-xs sm:text-sm text-[#6B7280] mt-0.5">
                  {mode === 'compress'
                    ? 'Shrink scanned certificates & forms under portal KB limits.'
                    : 'Combine multiple PDF documents into a single PDF locally.'}
                </p>
              </div>
            </div>

            <div className="inline-flex rounded-full border border-[#E5E7EB] p-0.5 bg-[#F8FAFC]">
              {(['compress', 'merge'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setMode(m);
                    setFiles([]);
                    setError(null);
                    setNeedsPassword(false);
                    replaceResult(null);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    mode === m ? 'bg-[#1A73E8] text-white' : 'text-[#4B5563] hover:text-[#1F2937]'
                  }`}
                >
                  {m === 'compress' ? 'Compress' : 'Merge'}
                </button>
              ))}
            </div>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          multiple={mode === 'merge'}
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            const list = e.target.files ? Array.from(e.target.files) : [];
            if (list.length > 0) {
              setFiles((prev) => (mode === 'merge' ? [...prev, ...list] : [list[0]]));
              setError(null);
              setNeedsPassword(false);
              replaceResult(null);
            }
            e.target.value = '';
          }}
        />

        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const list = Array.from(e.dataTransfer.files).filter(
              (f) => f.name.toLowerCase().endsWith('.pdf') || f.type === 'application/pdf',
            );
            if (list.length > 0) {
              setFiles((prev) => (mode === 'merge' ? [...prev, ...list] : [list[0]]));
              setError(null);
              setNeedsPassword(false);
              replaceResult(null);
            }
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          className="cursor-pointer rounded-xl border-2 border-dashed border-[#E5E7EB] hover:border-[#1A73E8] hover:bg-[#F8FAFC] px-4 py-7 text-center transition-colors"
        >
          <UploadCloud className="w-6 h-6 text-[#1A73E8] mx-auto mb-2" />
          <p className="text-sm font-medium text-[#1F2937]">
            {mode === 'compress'
              ? files[0]?.name ?? 'Drop a PDF or tap to choose'
              : 'Drop PDFs or tap to add files'}
          </p>
          <p className="text-xs text-[#6B7280] mt-1">
            {files.length > 0
              ? `Selected ${files.length} file${files.length === 1 ? '' : 's'} (${originalKB.toFixed(1)} KB)`
              : '100% browser-local PDF processing'}
          </p>
        </div>

        {mode === 'merge' && files.length > 0 && (
          <ul className="divide-y divide-[#F3F4F6] border border-[#E5E7EB] rounded-xl overflow-hidden">
            {files.map((f, idx) => (
              <li
                key={`${f.name}-${idx}`}
                className="px-3.5 py-2 flex items-center justify-between text-xs sm:text-sm"
              >
                <span className="truncate text-[#1F2937]">
                  {idx + 1}. {f.name} ({(f.size / 1024).toFixed(0)} KB)
                </span>
                <button
                  type="button"
                  onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label="Remove PDF"
                  className="p-1.5 text-[#6B7280] hover:text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {mode === 'compress' && (
          <div className="space-y-3">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-[#374151]">
                Target Size Preset
              </label>
              <div className="flex flex-wrap gap-1.5">
                {COMPRESS_PRESETS.map((preset) => {
                  const active = minKB === preset.min && maxKB === preset.max;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setMinKB(preset.min);
                        setMaxKB(preset.max);
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                        active
                          ? 'bg-[#E8F0FE] text-[#1A73E8] border-[#1A73E8]'
                          : 'bg-white text-[#4B5563] border-[#E5E7EB] hover:border-[#9CA3AF]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1">
                  Custom Min KB (optional)
                </label>
                <input
                  type="number"
                  min={0}
                  value={minKB}
                  onChange={(e) => setMinKB(e.target.value)}
                  placeholder="e.g. 50"
                  className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] text-sm focus:outline-none focus:border-[#1A73E8]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1">
                  Custom Max KB
                </label>
                <input
                  type="number"
                  min={20}
                  value={maxKB}
                  onChange={(e) => setMaxKB(e.target.value)}
                  placeholder="e.g. 200"
                  className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] text-sm focus:outline-none focus:border-[#1A73E8]"
                />
              </div>
            </div>

            {needsPassword && (
              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1">
                  PDF Password (Required to unlock)
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter PDF password"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-amber-400 bg-amber-50/40 text-sm focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs sm:text-sm text-amber-900 flex items-start gap-2"
          >
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleRun}
          disabled={loading || files.length === 0 || (mode === 'merge' && files.length < 2)}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0] disabled:opacity-50 transition-colors"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>
            {loading
              ? 'Rendering & Compressing PDF...'
              : mode === 'compress'
              ? 'Compress PDF'
              : 'Merge PDFs'}
          </span>
        </button>
      </div>

      {result && (
        <div className="rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4]/60 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCFCE7] text-[#16A34A] text-xs font-medium">
              <CheckCircle2 className="w-4 h-4" />
              {originalProvided
                ? `No size reduction — original ${result.sizeKB.toFixed(1)} KB retained`
                : mode === 'compress' && originalKB > 0
                ? `${originalKB.toFixed(1)} KB → ${result.sizeKB.toFixed(1)} KB${
                    savedPct != null && savedPct > 0 ? ` (${savedPct}% smaller)` : ''
                  }`
                : `Ready • ${result.sizeKB.toFixed(1)} KB`}
            </span>
            <span className="text-xs text-[#4B5563] font-mono">{result.fileName}</span>
          </div>

          {result.warnings.length > 0 && (
            <div className="text-xs text-amber-800 space-y-1">
              {result.warnings.map((w, i) => (
                <p key={i}>• {w}</p>
              ))}
            </div>
          )}

          <a
            href={result.url}
            download={result.fileName}
            onClick={() => trackEvent('file_downloaded', { tool_name: 'pdf-compress', exam_id: 'standalone' })}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0] transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>
              Download {originalProvided ? 'Original PDF' : mode === 'compress' ? 'Compressed PDF' : 'Merged PDF'}
            </span>
          </a>
        </div>
      )}
    </div>
  );
}
