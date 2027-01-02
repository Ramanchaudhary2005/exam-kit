'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, Loader2, Upload, X } from 'lucide-react';
import { dualScriptSign, mpeshbThreeBox, nameDateStrip, photoWithNameDate, upscTripleSign } from '@/engine';
import type { DocumentSpec, ProcessedFileResult, SpecialTool } from '@/types/contract';
import { trackEvent } from '@/lib/analytics';

interface SpecialToolModalProps {
  open: boolean;
  initialTab?: SpecialTool;
  targetSpec?: DocumentSpec | null;
  targetDocKey?: string | null;
  examId?: string;
  onClose: () => void;
  onApplyToSlot?: (docKey: string, result: ProcessedFileResult) => void;
}

const TOOL_TABS: { id: SpecialTool; label: string }[] = [
  { id: 'triple_signature', label: 'UPSC 3-Sign' },
  { id: 'dual_script_sign', label: 'Dual Script Sign' },
  { id: 'name_date_strip', label: 'Name + Date Strip' },
  { id: 'mpesb_combined_template', label: 'MPESB 3-Box' },
];

export function SpecialToolModal({
  open,
  initialTab = 'name_date_strip',
  targetSpec = null,
  targetDocKey = null,
  examId = 'standalone',
  onClose,
  onApplyToSlot,
}: SpecialToolModalProps) {
  const [tab, setTab] = useState<SpecialTool>(initialTab);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProcessedFileResult | null>(null);

  // Name + Date state
  const [candidateName, setCandidateName] = useState('');
  const [photoDate, setPhotoDate] = useState('');
  const [nameDatePhoto, setNameDatePhoto] = useState<File | null>(null);

  // UPSC 3-sign state
  const [signFiles, setSignFiles] = useState<(File | null)[]>([null, null, null]);

  // Dual script state (UPSSSC: English sign + Hindi full name)
  const [engSignFile, setEngSignFile] = useState<File | null>(null);
  const [hindiNameFile, setHindiNameFile] = useState<File | null>(null);

  // MPESB 3-box state
  const [mpesbPhoto, setMpesbPhoto] = useState<File | null>(null);
  const [mpesbSign, setMpesbSign] = useState<File | null>(null);
  const [mpesbDecl, setMpesbDecl] = useState<File | null>(null);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setError(null);
      setResult(null);
      setNameDatePhoto(null);
      setCandidateName('');
      setPhotoDate('');
    }
  }, [initialTab, open]);

  useEffect(() => {
    return () => {
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  function replaceResult(next: ProcessedFileResult | null) {
    setResult((prev) => {
      if (prev?.url && prev.url !== next?.url) URL.revokeObjectURL(prev.url);
      return next;
    });
  }

  function storeGeneratedResult(next: ProcessedFileResult) {
    trackEvent('file_resized', { tool_name: `special-tool-${tab}`, exam_id: examId });
    replaceResult(next);
  }

  if (!open) return null;

  async function handleGenerateNameDate(e: React.FormEvent) {
    e.preventDefault();
    if (!candidateName.trim() || !photoDate.trim()) {
      setError('Enter both candidate name and photograph date.');
      return;
    }
    if (examId === 'hssc_haryana' && !nameDatePhoto) {
      setError('Choose a recent white-background colour photo first.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = nameDatePhoto ? await photoWithNameDate(nameDatePhoto, candidateName, photoDate) : await nameDateStrip({
        name: candidateName.trim(),
        date: photoDate.trim(),
        minKB: 10,
        maxKB: 50,
      });
      storeGeneratedResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate strip.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerateUpscSign() {
    const selected = signFiles.filter((f): f is File => f !== null);
    if (selected.length === 0) {
      setError('Upload at least 1 signature image (3 recommended for UPSC).');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await upscTripleSign(selected, {
        widthPx: targetSpec?.dimensionsPx?.width ?? 400,
        heightPx: targetSpec?.dimensionsPx?.height ?? 400,
        minKB: targetSpec?.sizeKB?.min ?? 20,
        maxKB: targetSpec?.sizeKB?.max ?? 100,
      });
      storeGeneratedResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to combine signatures.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerateDualScript() {
    if (!engSignFile || !hindiNameFile) {
      setError('Upload both your English signature and Hindi full name images.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await dualScriptSign([engSignFile, hindiNameFile], {
        widthPx: targetSpec?.dimensionsPx?.width ?? 276,
        heightPx: targetSpec?.dimensionsPx?.height ?? 118,
        minKB: targetSpec?.sizeKB?.min ?? 10,
        maxKB: targetSpec?.sizeKB?.max ?? 30,
      });
      storeGeneratedResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build dual-script signature.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerateMpesb() {
    if (!mpesbPhoto || !mpesbSign || !mpesbDecl) {
      setError('Upload Photo, Signature, and Handwritten Self-Declaration images.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await mpeshbThreeBox(
        [
          { file: mpesbPhoto, widthPx: 300, heightPx: 360, label: 'Photograph' },
          { file: mpesbSign, widthPx: 300, heightPx: 140, label: 'Signature' },
          { file: mpesbDecl, widthPx: 420, heightPx: 220, label: 'Self-Declaration' },
        ],
        {
          minKB: targetSpec?.sizeKB?.min ?? 100,
          maxKB: targetSpec?.sizeKB?.max ?? 220,
        },
      );
      storeGeneratedResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build MPESB 3-box sheet.');
    } finally {
      setLoading(false);
    }
  }

  function handleApply() {
    if (!result || !targetDocKey || !onApplyToSlot) return;
    const freshUrl = URL.createObjectURL(result.blob);
    onApplyToSlot(targetDocKey, { ...result, url: freshUrl });
    onClose();
  }

  const canApplyDirectly =
    Boolean(targetDocKey && onApplyToSlot) &&
    tab !== 'name_date_strip';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Guided Exam Document Tools"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-4"
    >
      <div className="bg-white rounded-2xl border border-[#E5E7EB] w-full max-w-xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#E5E7EB] flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-[#1F2937]">
            Guided Exam Document Tools
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-full text-[#6B7280] hover:text-[#1F2937] hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tool Tabs */}
        <div className="px-5 pt-3 pb-2 border-b border-[#F3F4F6] flex flex-wrap gap-1.5">
          {TOOL_TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setError(null);
                replaceResult(null);
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                tab === item.id
                  ? 'bg-[#1A73E8] text-white border-[#1A73E8]'
                  : 'bg-white text-[#4B5563] border-[#E5E7EB] hover:border-[#1A73E8]/50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {tab === 'triple_signature' && (
            <div className="space-y-3">
              <p className="text-xs text-[#6B7280]">
                Stacks 3 signatures vertically onto one white JPG (400×400 px, 20–100 KB) for UPSC forms.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[0, 1, 2].map((idx) => (
                  <label
                    key={idx}
                    className="cursor-pointer rounded-xl border border-dashed border-[#E5E7EB] hover:border-[#1A73E8] p-3 text-center bg-[#F8FAFC]"
                  >
                    <Upload className="w-4 h-4 text-[#1A73E8] mx-auto mb-1" />
                    <span className="block text-xs font-medium text-[#1F2937]">
                      Sign #{idx + 1}
                    </span>
                    <span className="block text-[11px] text-[#6B7280] truncate mt-0.5">
                      {signFiles[idx]?.name ?? 'Tap to choose'}
                    </span>
                    <input
                      type="file"
                      accept="image/*,.heic,.heif"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0] ?? null;
                        setSignFiles((prev) => {
                          const next = [...prev];
                          next[idx] = file;
                          return next;
                        });
                      }}
                    />
                  </label>
                ))}
              </div>
              <button
                type="button"
                onClick={handleGenerateUpscSign}
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1A73E8] text-white text-xs sm:text-sm font-medium hover:bg-[#1557B0] disabled:opacity-60"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Stack 3 Signatures</span>
              </button>
            </div>
          )}

          {tab === 'dual_script_sign' && (
            <div className="space-y-3">
              <p className="text-xs text-[#6B7280]">
                Stacks your English signature on top and Hindi (Devanagari) full name directly below into one JPG (ideal for UPSSSC).
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { label: '1. English Signature', file: engSignFile, setFile: setEngSignFile },
                  { label: '2. Hindi Full Name', file: hindiNameFile, setFile: setHindiNameFile },
                ].map((box) => (
                  <label
                    key={box.label}
                    className="cursor-pointer rounded-xl border border-dashed border-[#E5E7EB] hover:border-[#1A73E8] p-3.5 text-center bg-[#F8FAFC]"
                  >
                    <Upload className="w-4 h-4 text-[#1A73E8] mx-auto mb-1" />
                    <span className="block text-xs font-medium text-[#1F2937]">
                      {box.label}
                    </span>
                    <span className="block text-[11px] text-[#6B7280] truncate mt-0.5">
                      {box.file?.name ?? 'Tap to choose image'}
                    </span>
                    <input
                      type="file"
                      accept="image/*,.heic,.heif"
                      className="hidden"
                      onChange={(e) => box.setFile(e.target.files?.[0] ?? null)}
                    />
                  </label>
                ))}
              </div>
              <button
                type="button"
                onClick={handleGenerateDualScript}
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1A73E8] text-white text-xs sm:text-sm font-medium hover:bg-[#1557B0] disabled:opacity-60"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Combine English + Hindi Sign</span>
              </button>
            </div>
          )}

          {tab === 'name_date_strip' && (
            <form onSubmit={handleGenerateNameDate} className="space-y-3">
              <p className="text-xs text-[#6B7280]">
                Add your name and actual photograph date below your existing white-background photo. Download the combined JPG, then adjust it to the current portal limits. {examId !== 'hssc_haryana' && 'Without a photo, the tool generates a standalone label strip.'}
              </p>
              <label className="block space-y-1 text-xs font-medium text-[#374151]">
                Recent white-background photograph {examId === 'hssc_haryana' ? '(required)' : '(optional)'}
                <input aria-label="Photo for name and date" type="file" accept="image/*,.heic,.heif" className="block w-full text-sm border rounded-lg p-2" onChange={(e) => { setNameDatePhoto(e.target.files?.[0] ?? null); replaceResult(null); }} />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#374151] mb-1" htmlFor="photo-candidate-name">
                    Candidate Name
                  </label>
                  <input
                    id="photo-candidate-name"
                    type="text"
                    maxLength={120}
                    value={candidateName}
                    onChange={(e) => { setCandidateName(e.target.value); replaceResult(null); }}
                    placeholder="e.g. RAHUL SHARMA"
                    className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] text-sm focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#374151] mb-1" htmlFor="photo-capture-date">
                    Date (DD-MM-YYYY)
                  </label>
                  <input
                    id="photo-capture-date"
                    type="text"
                    maxLength={10}
                    value={photoDate}
                    onChange={(e) => { setPhotoDate(e.target.value); replaceResult(null); }}
                    placeholder="e.g. 09-12-2026"
                    className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] text-sm focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1A73E8] text-white text-xs sm:text-sm font-medium hover:bg-[#1557B0] disabled:opacity-60"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{nameDatePhoto || examId === 'hssc_haryana' ? 'Generate Photo with Name + Date' : 'Generate Name + Date Strip'}</span>
              </button>
            </form>
          )}

          {tab === 'mpesb_combined_template' && (
            <div className="space-y-3">
              <p className="text-xs text-[#6B7280]">
                Combines Photograph (with Name+Date), Running Signature, and Self-Declaration into a single labeled JPG (100–220 KB for MPESB / Vyapam).
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { label: 'Photo', file: mpesbPhoto, setFile: setMpesbPhoto },
                  { label: 'Signature', file: mpesbSign, setFile: setMpesbSign },
                  { label: 'Declaration', file: mpesbDecl, setFile: setMpesbDecl },
                ].map((box) => (
                  <label
                    key={box.label}
                    className="cursor-pointer rounded-xl border border-dashed border-[#E5E7EB] hover:border-[#1A73E8] p-3 text-center bg-[#F8FAFC]"
                  >
                    <Upload className="w-4 h-4 text-[#1A73E8] mx-auto mb-1" />
                    <span className="block text-xs font-medium text-[#1F2937]">
                      {box.label}
                    </span>
                    <span className="block text-[11px] text-[#6B7280] truncate mt-0.5">
                      {box.file?.name ?? 'Tap to choose'}
                    </span>
                    <input
                      type="file"
                      accept="image/*,.heic,.heif"
                      className="hidden"
                      onChange={(e) => box.setFile(e.target.files?.[0] ?? null)}
                    />
                  </label>
                ))}
              </div>
              <button
                type="button"
                onClick={handleGenerateMpesb}
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1A73E8] text-white text-xs sm:text-sm font-medium hover:bg-[#1557B0] disabled:opacity-60"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Build MPESB 3-Box Sheet</span>
              </button>
            </div>
          )}

          {/* Output Preview */}
          {result && (
            <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4]/60 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#16A34A]">
                  <CheckCircle2 className="w-4 h-4" />
                  {result.sizeKB.toFixed(1)} KB • {result.width}×{result.height} px • JPG • Ready
                </span>
              </div>
              <div className="bg-white rounded-lg border border-[#E5E7EB] p-2 flex justify-center">
                <img
                  src={result.url}
                  alt="Generated document preview"
                  className="max-h-48 object-contain"
                />
              </div>
              {result.warnings.length > 0 && (
                <div className="text-xs text-amber-700 space-y-0.5">
                  {result.warnings.map((w, i) => (
                    <p key={i}>• {w}</p>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <a
                  href={result.url}
                  download={result.fileName}
                  onClick={() => trackEvent('file_downloaded', { tool_name: `special-tool-${tab}`, exam_id: examId })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1A73E8] text-white text-xs font-medium hover:bg-[#1557B0]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download JPG</span>
                </a>
                {canApplyDirectly && (
                  <button
                    type="button"
                    onClick={handleApply}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#16A34A] text-white text-xs font-medium hover:opacity-90"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Use in Slot</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
