'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FileOutput,
  Loader2,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { imagesToA4Pdf } from '@/engine';
import type { ProcessedFileResult } from '@/types/contract';
import { trackEvent } from '@/lib/analytics';

const KB_PRESETS = [
  { label: '50–300 KB (UPSC / NTA)', min: '50', max: '300' },
  { label: 'Under 400 KB', min: '', max: '400' },
  { label: 'Under 500 KB', min: '', max: '500' },
  { label: 'No Limit', min: '', max: '' },
];

interface ImageToPdfToolProps {
  defaultMinKB?: number;
  defaultMaxKB?: number;
  compactHeader?: boolean;
}

export function ImageToPdfTool({
  defaultMinKB = 50,
  defaultMaxKB = 300,
  compactHeader = false,
}: ImageToPdfToolProps = {}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [minKB, setMinKB] = useState<string>(String(defaultMinKB));
  const [maxKB, setMaxKB] = useState<string>(String(defaultMaxKB));
  const [fileName, setFileName] = useState<string>('exam_document');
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

  function addFiles(list: FileList | null) {
    if (!list) return;
    const incoming = Array.from(list);
    if (incoming.length > 0) {
      setFiles((prev) => [...prev, ...incoming]);
      setError(null);
    }
  }

  function moveFile(index: number, dir: -1 | 1) {
    setFiles((prev) => {
      const target = index + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleConvert() {
    if (files.length === 0) {
      setError('Add at least 1 image to create an A4 PDF.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const parsedMin = minKB.trim() ? Number(minKB) : undefined;
      const parsedMax = maxKB.trim() ? Number(maxKB) : undefined;
      const out = await imagesToA4Pdf(files, {
        minKB: parsedMin && parsedMin > 0 ? parsedMin : undefined,
        maxKB: parsedMax && parsedMax > 0 ? parsedMax : undefined,
        fileName: fileName.trim() || 'exam_document',
      });
      trackEvent('file_resized', { tool_name: 'image-to-pdf', exam_id: 'standalone' });
      setResult((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return out;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build PDF.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-5">
      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-6 space-y-5">
        {!compactHeader && (
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#E8F0FE] text-[#1A73E8] inline-flex items-center justify-center shrink-0">
              <FileOutput className="w-5 h-5" />
            </span>
            <div>
              <h1 className="font-display text-lg sm:text-xl font-semibold text-[#1F2937]">
                Images to A4 PDF
              </h1>
              <p className="text-xs sm:text-sm text-[#6B7280] mt-0.5">
                Combine marksheets, certificates, or ID scans into an A4 PDF with exact KB limits.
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
            addFiles(e.target.files);
            e.target.value = '';
          }}
        />

        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            addFiles(e.dataTransfer.files);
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
            Drop images or tap to select pages
          </p>
          <p className="text-xs text-[#6B7280] mt-1">
            JPG, PNG, WebP, HEIC • Each image fits cleanly onto an A4 page
          </p>
        </div>

        {files.length > 0 && (
          <ul className="divide-y divide-[#F3F4F6] border border-[#E5E7EB] rounded-xl overflow-hidden">
            {files.map((file, idx) => (
              <li
                key={`${file.name}-${idx}`}
                className="px-3.5 py-2.5 flex items-center justify-between gap-2 bg-white text-xs sm:text-sm"
              >
                <span className="truncate text-[#1F2937]">
                  <span className="text-[#6B7280] mr-2">{idx + 1}.</span>
                  {file.name}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveFile(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move page up"
                    className="p-1.5 rounded-lg text-[#6B7280] hover:bg-gray-100 disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveFile(idx, 1)}
                    disabled={idx === files.length - 1}
                    aria-label="Move page down"
                    className="p-1.5 rounded-lg text-[#6B7280] hover:bg-gray-100 disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFile(idx)}
                    aria-label="Remove page"
                    className="p-1.5 rounded-lg text-[#6B7280] hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {/* Quick KB Presets */}
        <div className="space-y-2">
          <span className="block text-xs font-medium text-[#374151]">Quick KB Presets</span>
          <div className="flex flex-wrap gap-1.5">
            {KB_PRESETS.map((p) => {
              const active = minKB === p.min && maxKB === p.max;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setMinKB(p.min);
                    setMaxKB(p.max);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-[#E8F0FE] text-[#1A73E8] border-[#1A73E8]'
                      : 'bg-white text-[#4B5563] border-[#E5E7EB] hover:border-[#9CA3AF]'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1">
              Min Size (KB, optional)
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
              Max Size (KB, optional)
            </label>
            <input
              type="number"
              min={10}
              value={maxKB}
              onChange={(e) => setMaxKB(e.target.value)}
              placeholder="e.g. 300"
              className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] text-sm focus:outline-none focus:border-[#1A73E8]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1">
              File Name
            </label>
            <input
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="exam_document"
              className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] text-sm focus:outline-none focus:border-[#1A73E8]"
            />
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
          <span>{loading ? 'Converting HEIC & Generating A4 PDF...' : 'Create A4 PDF'}</span>
        </button>
      </div>

      {result && (
        <div className="rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4]/60 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCFCE7] text-[#16A34A] text-xs font-medium">
              <CheckCircle2 className="w-4 h-4" />
              Ready • {result.sizeKB.toFixed(1)} KB • A4 PDF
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
            onClick={() => trackEvent('file_downloaded', { tool_name: 'image-to-pdf', exam_id: 'standalone' })}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0] transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF</span>
          </a>
        </div>
      )}
    </div>
  );
}
