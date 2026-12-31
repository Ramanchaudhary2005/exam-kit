'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Download,
  Loader2,
  RefreshCw,
  UploadCloud,
} from 'lucide-react';
import { convertToJpg, exportZip } from '@/engine';
import type { ProcessedFileResult } from '@/types/contract';
import { trackEvent } from '@/lib/analytics';

interface ImageConvertToolProps {
  defaultMinKB?: number;
  defaultMaxKB?: number;
  compactHeader?: boolean;
}

export function ImageConvertTool({
  defaultMinKB,
  defaultMaxKB,
  compactHeader = false,
}: ImageConvertToolProps = {}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [minKB, setMinKB] = useState<string>(defaultMinKB != null ? String(defaultMinKB) : '');
  const [maxKB, setMaxKB] = useState<string>(defaultMaxKB != null ? String(defaultMaxKB) : '');
  const [widthPx, setWidthPx] = useState<string>('');
  const [heightPx, setHeightPx] = useState<string>('');
  const [dpi, setDpi] = useState<string>('');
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
    if (files.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      const parsedMin = minKB.trim() ? Number(minKB) : undefined;
      const parsedMax = maxKB.trim() ? Number(maxKB) : undefined;
      const parsedW = widthPx.trim() ? Number(widthPx) : undefined;
      const parsedH = heightPx.trim() ? Number(heightPx) : undefined;
      const parsedDpi = dpi.trim() ? Number(dpi) : undefined;

      const out: ProcessedFileResult[] = [];
      for (const file of files) {
        const res = await convertToJpg(file, {
          minKB: parsedMin && parsedMin > 0 ? parsedMin : undefined,
          maxKB: parsedMax && parsedMax > 0 ? parsedMax : undefined,
          widthPx: parsedW && parsedW > 0 ? parsedW : undefined,
          heightPx: parsedH && parsedH > 0 ? parsedH : undefined,
          dpi: parsedDpi && parsedDpi > 0 ? parsedDpi : undefined,
          fileName: file.name,
        });
        trackEvent('file_resized', { tool_name: 'image-converter', exam_id: 'standalone' });
        out.push(res);
      }
      replaceResults(out);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDownloadZip() {
    if (results.length === 0) return;
    setZipping(true);
    try {
      const zip = await exportZip(results, { zipName: 'converted_jpg_images' });
      const a = document.createElement('a');
      a.href = zip.url;
      a.download = zip.fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      trackEvent('file_downloaded', { tool_name: 'image-converter', exam_id: 'standalone' });
      setTimeout(() => URL.revokeObjectURL(zip.url), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ZIP export failed.');
    } finally {
      setZipping(false);
    }
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-5">
      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-6 space-y-5">
        {!compactHeader && (
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#E8F0FE] text-[#1A73E8] inline-flex items-center justify-center shrink-0">
              <RefreshCw className="w-5 h-5" />
            </span>
            <div>
              <h1 className="font-display text-lg sm:text-xl font-semibold text-[#1F2937]">
                PNG / WebP / HEIC to JPG Converter
              </h1>
              <p className="text-xs sm:text-sm text-[#6B7280] mt-0.5">
                Converts transparent PNGs and iPhone HEIC photos onto a clean white (#FFFFFF) JPG background.
              </p>
            </div>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*,.heic,.heif"
          className="hidden"
          onChange={(e) => {
            const list = e.target.files ? Array.from(e.target.files) : [];
            if (list.length > 0) {
              setFiles(list);
              setError(null);
              replaceResults([]);
            }
            e.target.value = '';
          }}
        />

        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const list = Array.from(e.dataTransfer.files);
            if (list.length > 0) {
              setFiles(list);
              setError(null);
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
            {files.length > 0
              ? `${files.length} image${files.length === 1 ? '' : 's'} selected`
              : 'Drop PNG, WebP, HEIC, or JPG files'}
          </p>
          <p className="text-xs text-[#6B7280] mt-1">
            Transparent signatures never turn black • Optional KB, pixel &amp; DPI control
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1">
              Min KB
            </label>
            <input
              type="number"
              min={1}
              value={minKB}
              onChange={(e) => setMinKB(e.target.value)}
              placeholder="e.g. 20"
              className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] text-sm focus:outline-none focus:border-[#1A73E8]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1">
              Max KB
            </label>
            <input
              type="number"
              min={1}
              value={maxKB}
              onChange={(e) => setMaxKB(e.target.value)}
              placeholder="e.g. 50"
              className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] text-sm focus:outline-none focus:border-[#1A73E8]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1">
              Width (px)
            </label>
            <input
              type="number"
              min={10}
              value={widthPx}
              onChange={(e) => setWidthPx(e.target.value)}
              placeholder="Auto"
              className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] text-sm focus:outline-none focus:border-[#1A73E8]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1">
              Height (px)
            </label>
            <input
              type="number"
              min={10}
              value={heightPx}
              onChange={(e) => setHeightPx(e.target.value)}
              placeholder="Auto"
              className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] text-sm focus:outline-none focus:border-[#1A73E8]"
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-xs font-medium text-[#374151] mb-1">
              JFIF DPI
            </label>
            <select
              value={dpi}
              onChange={(e) => setDpi(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] text-sm bg-white focus:outline-none focus:border-[#1A73E8]"
            >
              <option value="">Default</option>
              <option value="200">200 DPI</option>
              <option value="300">300 DPI</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs sm:text-sm text-red-700 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleConvert}
          disabled={loading || files.length === 0}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0] disabled:opacity-50 transition-colors"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>{loading ? 'Converting to White-BG JPG...' : 'Convert to White-BG JPG'}</span>
        </button>
      </div>

      {results.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCFCE7] text-[#16A34A] text-xs font-medium">
              <CheckCircle2 className="w-4 h-4" />
              {results.length} JPG{results.length === 1 ? '' : 's'} converted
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
                <span>Download All (ZIP)</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {results.map((item, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#E5E7EB] bg-white p-4 flex flex-col gap-3"
              >
                <div className="h-44 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] flex items-center justify-center overflow-hidden p-2">
                  <img
                    src={item.url}
                    alt={item.fileName}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#374151] truncate">
                    {item.sizeKB.toFixed(1)} KB • {item.width}×{item.height} px
                    {item.dpi ? ` • ${item.dpi} DPI` : ''}
                  </span>
                  <a
                    href={item.url}
                    download={item.fileName}
                    onClick={() => trackEvent('file_downloaded', { tool_name: 'image-converter', exam_id: 'standalone' })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1A73E8] text-white text-xs font-medium hover:bg-[#1557B0] shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>JPG</span>
                  </a>
                </div>
                {item.warnings.length > 0 && (
                  <ul aria-label="Conversion notes" className="space-y-1 rounded-lg border border-amber-200 bg-amber-50 p-2 text-xs text-[#78350F]">
                    {item.warnings.map((warning, warningIndex) => (
                      <li key={warningIndex}>{warning}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
