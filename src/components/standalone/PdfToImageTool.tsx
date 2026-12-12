'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Download,
  FileImage,
  KeyRound,
  Loader2,
  UploadCloud,
} from 'lucide-react';
import { EncryptedPdfError, exportZip, pdfToImages } from '@/engine';
import type { ProcessedFileResult } from '@/types/contract';
import { trackEvent } from '@/lib/analytics';

export function PdfToImageTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dpi, setDpi] = useState<number>(150);
  const [maxKB, setMaxKB] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [needsPassword, setNeedsPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<ProcessedFileResult[]>([]);

  const resultsRef = useRef(results);
  resultsRef.current = results;

  useEffect(() => {
    return () => {
      resultsRef.current.forEach((r) => {
        if (r.url) URL.revokeObjectURL(r.url);
      });
    };
  }, []);

  function replaceResults(next: ProcessedFileResult[]) {
    setResults((prev) => {
      prev.forEach((r) => {
        if (r.url) URL.revokeObjectURL(r.url);
      });
      return next;
    });
  }

  async function handleConvert() {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const parsedMax = maxKB.trim() ? Number(maxKB) : undefined;
      const pages = await pdfToImages(file, {
        dpi,
        password: password || undefined,
        maxKB: parsedMax && parsedMax > 0 ? parsedMax : undefined,
      });
      setNeedsPassword(false);
      trackEvent('file_resized', { tool_name: 'pdf-to-image', exam_id: 'standalone' });
      replaceResults(pages);
    } catch (err) {
      if (err instanceof EncryptedPdfError || (err as { code?: string })?.code === 'ENCRYPTED_PDF') {
        setNeedsPassword(true);
        setError(
          err instanceof Error
            ? err.message
            : 'This PDF is password-protected. Enter the PDF password to continue.',
        );
      } else {
        setError(err instanceof Error ? err.message : 'Unable to convert this PDF.');
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleDownloadZip() {
    if (results.length === 0) return;
    setZipping(true);
    try {
      const zip = await exportZip(results, { zipName: 'pdf_pages_jpg' });
      const a = document.createElement('a');
      a.href = zip.url;
      a.download = zip.fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      trackEvent('file_downloaded', { tool_name: 'pdf-to-image', exam_id: 'standalone' });
      setTimeout(() => URL.revokeObjectURL(zip.url), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create ZIP.');
    } finally {
      setZipping(false);
    }
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-5">
      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-6 space-y-5">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-xl bg-[#E8F0FE] text-[#1A73E8] inline-flex items-center justify-center shrink-0">
            <FileImage className="w-5 h-5" />
          </span>
          <div>
            <h1 className="font-display text-lg sm:text-xl font-semibold text-[#1F2937]">
              PDF to JPG Converter
            </h1>
            <p className="text-xs sm:text-sm text-[#6B7280] mt-0.5">
              Extract every PDF page as crisp white-background JPG images (supports unlocked &amp; password-protected PDFs like e-Aadhaar).
            </p>
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            const picked = e.target.files?.[0] ?? null;
            setFile(picked);
            setError(null);
            setNeedsPassword(false);
            replaceResults([]);
            e.target.value = '';
          }}
        />

        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const picked = e.dataTransfer.files?.[0] ?? null;
            if (picked) {
              setFile(picked);
              setError(null);
              setNeedsPassword(false);
              replaceResults([]);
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
            {file ? file.name : 'Drop PDF or tap to choose'}
          </p>
          <p className="text-xs text-[#6B7280] mt-1">
            {file
              ? `${(file.size / 1024).toFixed(1)} KB • Ready to extract pages`
              : 'Processed 100% locally using pdfjs-dist'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1">
              Render Quality (DPI)
            </label>
            <select
              value={dpi}
              onChange={(e) => setDpi(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] text-sm bg-white focus:outline-none focus:border-[#1A73E8]"
            >
              <option value={100}>100 DPI (Fast)</option>
              <option value={150}>150 DPI (Standard)</option>
              <option value={200}>200 DPI (High)</option>
              <option value={300}>300 DPI (Print)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1">
              Max KB per Page (optional)
            </label>
            <input
              type="number"
              min={10}
              value={maxKB}
              onChange={(e) => setMaxKB(e.target.value)}
              placeholder="e.g. 200"
              className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] text-sm focus:outline-none focus:border-[#1A73E8]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1">
              PDF Password {needsPassword ? '(Required)' : '(if locked)'}
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="e.g. e-Aadhaar PIN"
                className={`w-full pl-9 pr-3 py-2 rounded-xl border text-sm focus:outline-none ${
                  needsPassword
                    ? 'border-amber-400 bg-amber-50/40 focus:border-[#1A73E8]'
                    : 'border-[#E5E7EB] focus:border-[#1A73E8]'
                }`}
              />
            </div>
          </div>
        </div>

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
          onClick={handleConvert}
          disabled={loading || !file}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0] disabled:opacity-50 transition-colors"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>{loading ? 'Extracting Pages...' : 'Convert PDF to JPG'}</span>
        </button>
      </div>

      {results.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCFCE7] text-[#16A34A] text-xs font-medium">
              <CheckCircle2 className="w-4 h-4" />
              {results.length} page{results.length === 1 ? '' : 's'} extracted
            </span>
            {results.length > 1 && (
              <button
                type="button"
                onClick={handleDownloadZip}
                disabled={zipping}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1A73E8] text-white text-xs sm:text-sm font-medium hover:bg-[#1557B0] disabled:opacity-60"
              >
                {zipping ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Archive className="w-4 h-4" />
                )}
                <span>Download All JPGs (ZIP)</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {results.map((page, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#E5E7EB] bg-white p-4 flex flex-col gap-3"
              >
                <div className="h-52 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] flex items-center justify-center overflow-hidden p-2">
                  <img
                    src={page.url}
                    alt={`Page ${idx + 1}`}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#16A34A]">
                    {page.sizeKB.toFixed(1)} KB • {page.width}×{page.height} px
                  </span>
                  <a
                    href={page.url}
                    download={page.fileName}
                    onClick={() => trackEvent('file_downloaded', { tool_name: 'pdf-to-image', exam_id: 'standalone' })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1A73E8] text-white text-xs font-medium hover:bg-[#1557B0]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
