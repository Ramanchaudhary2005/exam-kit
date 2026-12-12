'use client';

import { useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Download,
  FileText,
  KeyRound,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import type {
  DocumentSpec,
  ProcessedFileResult,
  SlotOutputFormat,
  SpecialTool,
} from '@/types/contract';

export type KbVariantMode = 'default' | 'alt';

interface DocumentSlotCardProps {
  docKey: string;
  spec: DocumentSpec;
  beforeUrl: string | null;
  result: ProcessedFileResult | null;
  outputFormat: SlotOutputFormat;
  kbVariant?: KbVariantMode;
  featured?: boolean;
  processing?: boolean;
  slotError?: { message: string; isEncryptedPdf?: boolean } | null;
  onOutputFormatChange: (format: SlotOutputFormat) => void;
  onKbVariantChange?: (variant: KbVariantMode) => void;
  onFileSelected: (file: File) => void;
  onDownload?: () => void;
  onTrySampleSignature?: () => void;
  onRetryWithPassword: (password: string) => void;
  onRecrop: () => void;
  onClear: () => void;
  onOpenSpecialTool?: (tool: SpecialTool) => void;
}

const SPECIAL_TOOL_LABELS: Record<SpecialTool, string> = {
  triple_signature: 'Open Guided Tool (UPSC 3-Sign Stack)',
  dual_script_sign: 'Open Guided Tool (English + Hindi Sign)',
  name_date_strip: 'Open Guided Tool (Name + Date Strip)',
  mpesb_combined_template: 'Open Guided Tool (MPESB 3-Box Sheet)',
};

function buildReadyPillText(result: ProcessedFileResult): string {
  const parts = [`${result.sizeKB.toFixed(1)} KB`];
  if (result.mimeType === 'application/pdf') {
    parts.push('A4 PDF');
  } else {
    if (result.width && result.height) {
      parts.push(`${result.width}×${result.height} px`);
    }
    if (result.dpi) {
      parts.push(`${result.dpi} DPI`);
    }
    parts.push('JPG');
  }
  parts.push('Ready');
  return parts.join(' • ');
}

export function DocumentSlotCard({
  spec,
  beforeUrl,
  result,
  outputFormat,
  kbVariant = 'default',
  featured = false,
  processing = false,
  slotError = null,
  onOutputFormatChange,
  onKbVariantChange,
  onFileSelected,
  onDownload,
  onTrySampleSignature,
  onRetryWithPassword,
  onRecrop,
  onClear,
  onOpenSpecialTool,
}: DocumentSlotCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [pdfPassword, setPdfPassword] = useState('');

  // Live-camera only mode: do NOT show file uploader
  if (spec.captureMode === 'live_camera' || spec.fileType === 'none') {
    return (
      <div className="rounded-2xl border border-[#BFDBFE] bg-[#F0F7FF] p-5 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-[#1A73E8] text-white inline-flex items-center justify-center shrink-0">
                <Camera className="w-4 h-4" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-base font-semibold text-[#1F2937]">
                    {spec.label}
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-white/80 text-[#1E40AF] text-[10px] font-medium border border-[#BFDBFE]">
                    {spec.required ? 'Required' : 'Optional'}
                  </span>
                </div>
                <span className="inline-block text-[11px] font-medium text-[#1A73E8]">
                  Live Webcam / Portal App Capture Only
                </span>
              </div>
            </div>
          </div>

          <p className="mt-3 text-xs sm:text-sm text-[#1E3A8A]">
            No file upload is accepted. Capture your live photograph directly using your webcam or the official portal/app during form submission.
          </p>

          {spec.rules.length > 0 && (
            <ul className="mt-3 space-y-1.5 text-xs text-[#1E40AF]">
              {spec.rules.map((rule, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#1A73E8] shrink-0" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }

  function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (file) onFileSelected(file);
  }

  const isPdfSlot = spec.fileType === 'pdf';
  const isHybridSlot = spec.fileType === 'image_or_pdf';
  const acceptAttr = isPdfSlot
    ? 'application/pdf,.pdf,image/*,.heic,.heif'
    : isHybridSlot
    ? 'application/pdf,.pdf,image/*,.heic,.heif'
    : 'image/*,.heic,.heif';

  // Notice/OTR variant toggle support (e.g. UP Police 2026 notice and portal fallback, UPSC OTR 300 KB)
  const hasNoticeToggle =
    spec.sizeKB?.noticeMin != null && spec.sizeKB?.noticeMax != null;
  const hasOtrToggle = !hasNoticeToggle && spec.sizeKB?.otrMax != null;

  let activeMinKB = spec.sizeKB?.min;
  let activeMaxKB =
    isHybridSlot && outputFormat === 'jpg' && spec.sizeKB?.jpgMax != null
      ? spec.sizeKB.jpgMax
      : spec.sizeKB?.max;

  if (kbVariant === 'alt') {
    if (hasNoticeToggle) {
      activeMinKB = spec.sizeKB!.noticeMin;
      activeMaxKB = spec.sizeKB!.noticeMax;
    } else if (hasOtrToggle) {
      activeMaxKB = spec.sizeKB!.otrMax;
    }
  }

  return (
    <div
      className={`rounded-2xl bg-white p-5 flex flex-col gap-4 ${
        featured
          ? 'border-2 border-[#1A73E8]/30 shadow-sm'
          : 'border border-[#E5E7EB] shadow-2xs'
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-base font-semibold text-[#1F2937]">
              {spec.label}
            </h2>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                spec.required
                  ? 'bg-[#F8FAFC] text-[#374151] border-[#E5E7EB]'
                  : 'bg-white text-[#6B7280] border-dashed border-[#D1D5DB]'
              }`}
            >
              {spec.required ? 'Required' : 'Optional'}
            </span>
          </div>

          {/* Spec chips */}
          <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] text-[#4B5563]">
            {spec.sizeKB && (
              <span className="px-2 py-0.5 rounded-md bg-[#F8FAFC] border border-[#E5E7EB]">
                {activeMinKB ?? 0}–{activeMaxKB ?? '∞'} KB
              </span>
            )}
            {spec.dimensionsPx && (
              <span className="px-2 py-0.5 rounded-md bg-[#F8FAFC] border border-[#E5E7EB]">
                {spec.dimensionsPx.width}×{spec.dimensionsPx.height} px
                {spec.dimensionsPx.strict ? ' (Strict)' : ''}
              </span>
            )}
            {spec.pageSize && (
              <span className="px-2 py-0.5 rounded-md bg-[#F8FAFC] border border-[#E5E7EB]">
                {spec.pageSize}
              </span>
            )}
            {spec.dpi && (
              <span className="px-2 py-0.5 rounded-md bg-[#F8FAFC] border border-[#E5E7EB]">
                {spec.dpi} DPI
              </span>
            )}
            {spec.physicalSize && (
              <span className="px-2 py-0.5 rounded-md bg-[#F8FAFC] border border-[#E5E7EB]">
                {spec.physicalSize}
              </span>
            )}
          </div>
        </div>

        {result && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#16A34A] text-xs font-medium shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Ready
          </span>
        )}
      </div>

      {/* Portal vs Notice / OTR KB Toggle */}
      {(hasNoticeToggle || hasOtrToggle) && onKbVariantChange && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] p-1.5">
          <span className="text-xs font-medium text-[#4B5563] pl-2">KB Target:</span>
          <div className="inline-flex rounded-lg bg-white border border-[#E5E7EB] p-0.5">
            <button
              type="button"
              onClick={() => onKbVariantChange('default')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                kbVariant === 'default'
                  ? 'bg-[#1A73E8] text-white'
                  : 'text-[#4B5563] hover:text-[#1F2937]'
              }`}
            >
              {hasNoticeToggle
                ? `${spec.sizeKB!.primaryLabel ?? 'Portal'} (${spec.sizeKB!.min}–${spec.sizeKB!.max} KB)`
                : `Form (${spec.sizeKB!.min}–${spec.sizeKB!.max} KB)`}
            </button>
            <button
              type="button"
              onClick={() => onKbVariantChange('alt')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                kbVariant === 'alt'
                  ? 'bg-[#1A73E8] text-white'
                  : 'text-[#4B5563] hover:text-[#1F2937]'
              }`}
            >
              {hasNoticeToggle
                ? `${spec.sizeKB!.alternateLabel ?? 'Notice'} (${spec.sizeKB!.noticeMin}–${spec.sizeKB!.noticeMax} KB)`
                : `OTR (up to ${spec.sizeKB!.otrMax} KB)`}
            </button>
          </div>
        </div>
      )}

      {/* Subtle captureMode reminders */}
      {spec.captureMode === 'upload_and_live' && (
        <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2 text-xs text-[#1E40AF] flex items-center gap-2">
          <Camera className="w-3.5 h-3.5 text-[#1A73E8] shrink-0" />
          <span>Live camera photo capture is also required on the official portal.</span>
        </div>
      )}

      {spec.captureMode === 'digilocker_or_upload' && (
        <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2 text-xs text-[#1E40AF] flex items-center gap-2">
          <ShieldCheck className="w-3.5 h-3.5 text-[#1A73E8] shrink-0" />
          <span>DigiLocker fetch is primary on portal; use this uploader for fallback PDFs.</span>
        </div>
      )}

      {/* Segmented Output Toggle for image_or_pdf slots */}
      {isHybridSlot && (
        <div className="flex items-center justify-between gap-2 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] p-1.5">
          <span className="text-xs font-medium text-[#4B5563] pl-2">Output format:</span>
          <div className="inline-flex rounded-lg bg-white border border-[#E5E7EB] p-0.5">
            {(['pdf', 'jpg'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => onOutputFormatChange(fmt)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  outputFormat === fmt
                    ? 'bg-[#1A73E8] text-white'
                    : 'text-[#4B5563] hover:text-[#1F2937]'
                }`}
              >
                {fmt === 'pdf' ? 'Output as PDF' : 'Output as JPG'}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Rules list */}
      {spec.rules.length > 0 && (
        <ul className="space-y-1 text-xs text-[#6B7280]">
          {spec.rules.map((rule, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="mt-1.5 w-1 h-1 rounded-full bg-[#9CA3AF] shrink-0" />
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      )}

      {/* Guided Special Tool Button */}
      {spec.specialTool && onOpenSpecialTool && (
        <button
          type="button"
          onClick={() => onOpenSpecialTool(spec.specialTool!)}
          className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-[#BFDBFE] bg-[#F0F7FF] text-xs font-medium text-[#1A73E8] hover:bg-[#E8F0FE] transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{SPECIAL_TOOL_LABELS[spec.specialTool]}</span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={acceptAttr}
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />

      {/* Slot-level Error / Encrypted PDF Unlock Prompt */}
      {slotError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-900 space-y-2.5"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-medium">{slotError.message}</p>
              {slotError.isEncryptedPdf && (
                <p className="text-red-700">
                  Tip: For e-Aadhaar, the password is usually the first 4 letters of your name in CAPITALS + birth year (e.g. RAHU1999). Enter it below to unlock and process locally.
                </p>
              )}
            </div>
          </div>
          {slotError.isEncryptedPdf && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (pdfPassword.trim()) onRetryWithPassword(pdfPassword.trim());
              }}
              className="flex items-center gap-2"
            >
              <div className="relative flex-1">
                <KeyRound className="w-3.5 h-3.5 text-red-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={pdfPassword}
                  onChange={(e) => setPdfPassword(e.target.value)}
                  placeholder="Enter PDF password"
                  className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border border-red-300 bg-white text-xs text-[#1F2937] focus:outline-none focus:border-[#1A73E8]"
                />
              </div>
              <button
                type="submit"
                disabled={processing || !pdfPassword.trim()}
                className="px-3 py-1.5 rounded-lg bg-[#1A73E8] text-white text-xs font-medium hover:bg-[#1557B0] disabled:opacity-50"
              >
                Unlock &amp; Process
              </button>
            </form>
          )}
        </div>
      )}

      {/* Dropzone OR Processed Preview */}
      {!result ? (
        <>
        {onTrySampleSignature && /sign/i.test(spec.label) && (
          <button type="button" onClick={onTrySampleSignature} disabled={processing} className="min-h-[44px] self-start rounded-full border border-[#E5E7EB] px-3.5 text-xs font-medium text-[#1A73E8] hover:bg-[#E8F0FE]/50 disabled:opacity-50">
            Try with a sample signature
          </button>
        )}
        <div
          onClick={() => !processing && inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (!processing) handleFiles(e.dataTransfer.files);
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !processing) {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          className={`cursor-pointer rounded-xl border-2 border-dashed px-4 py-7 text-center transition-colors ${
            dragging
              ? 'border-[#1A73E8] bg-[#E8F0FE]/40'
              : 'border-[#E5E7EB] hover:border-[#1A73E8]/60 hover:bg-[#F8FAFC]'
          }`}
        >
          {processing ? (
            <div className="space-y-2">
              <Loader2 className="w-6 h-6 text-[#1A73E8] mx-auto animate-spin" />
              <p className="text-sm font-medium text-[#1F2937]">
                Processing locally in browser...
              </p>
              <p className="text-xs text-[#6B7280]">
                Optimizing size &amp; format to exact portal rules
              </p>
            </div>
          ) : (
            <>
              <UploadCloud className="w-6 h-6 text-[#1A73E8] mx-auto mb-2" />
              <p className="text-sm font-medium text-[#1F2937]">
                {isPdfSlot
                  ? 'Drop PDF or image to convert to A4 PDF'
                  : isHybridSlot
                  ? 'Drop PDF or image (JPG/PNG/HEIC)'
                  : 'Drop image or tap to upload'}
              </p>
              <p className="text-xs text-[#6B7280] mt-1">
                {isPdfSlot || isHybridSlot
                  ? 'Images auto-fit to A4 • Unlocked PDFs compressed locally'
                  : 'JPG, PNG, WebP, or HEIC (iPhone) • Auto-converted locally'}
              </p>
            </>
          )}
        </div>
        </>
      ) : (
        <div className="space-y-3">
          {result.mimeType === 'application/pdf' ? (
            <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4]/60 p-4 flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-white border border-[#BBF7D0] text-[#16A34A] inline-flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-[#1F2937] truncate">
                  {result.fileName}
                </p>
                <p className="text-xs text-[#6B7280]">
                  A4 PDF ready for portal upload
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {beforeUrl && (
                <div className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-2 flex flex-col items-center">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-[#6B7280] mb-1.5">
                    Original
                  </span>
                  <div className="w-full h-28 flex items-center justify-center overflow-hidden rounded-lg bg-white">
                    <img
                      src={beforeUrl}
                      alt={`Original ${spec.label}`}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                </div>
              )}
              <div
                className={`rounded-xl border border-[#BBF7D0] bg-[#F0FDF4]/60 p-2 flex flex-col items-center ${
                  beforeUrl ? '' : 'col-span-2'
                }`}
              >
                <span className="text-[10px] font-medium uppercase tracking-wider text-[#16A34A] mb-1.5">
                  Processed
                </span>
                <div className="w-full h-28 flex items-center justify-center overflow-hidden rounded-lg bg-white border border-[#E5E7EB]">
                  <img
                    src={result.url}
                    alt={`Processed ${spec.label}`}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCFCE7] text-[#15803D] text-xs font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
              <span>{buildReadyPillText(result)}</span>
            </span>
          </div>

          {result.warnings.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 space-y-1">
              {result.warnings.map((w, i) => (
                <div key={i} className="flex items-start gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <a
              href={result.url}
              download={result.fileName}
              onClick={onDownload}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#1A73E8] text-white text-xs sm:text-sm font-medium hover:bg-[#1557B0] transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download {result.mimeType === 'application/pdf' ? 'PDF' : 'JPG'}</span>
            </a>
            {beforeUrl && result.mimeType !== 'application/pdf' && (
              <button
                type="button"
                onClick={onRecrop}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-full border border-[#E5E7EB] text-xs font-medium text-[#374151] hover:bg-gray-50 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Re-crop</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="px-3 py-2 rounded-full border border-[#E5E7EB] text-xs font-medium text-[#374151] hover:bg-gray-50 transition-colors"
            >
              Replace
            </button>
            <button
              type="button"
              onClick={onClear}
              aria-label={`Remove ${spec.label}`}
              className="p-2 rounded-full border border-[#E5E7EB] text-[#6B7280] hover:text-red-600 hover:border-red-200 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
