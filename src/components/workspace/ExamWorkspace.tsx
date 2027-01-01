'use client';

import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Archive, ChevronDown, FileText, Loader2, X } from 'lucide-react';
import { getDocumentAnchor } from '@/config/examSearchIntent';
import { DATASET } from '@/data/searchIndex';
import { trackEvent } from '@/lib/analytics';
import {
  EncryptedPdfError,
  ensureDecodable,
  exportZip,
  imagesToA4Pdf,
  processPdfSlot,
} from '@/engine';
import type {
  DocumentSpec,
  ExamPreset,
  ProcessedFileResult,
  SlotOutputFormat,
  SpecialTool,
} from '@/types/contract';
import { CropModal } from './CropModal';
import { DocumentSlotCard, type KbVariantMode } from './DocumentSlotCard';
import { ExamRuleBanner } from './ExamRuleBanner';
import { SpecialToolModal } from './SpecialToolModal';

interface ExamWorkspaceProps {
  exam: ExamPreset;
  /** When set (e.g. on root SEO pages), renders this slot prominently first above the fold. */
  focusDocumentKey?: string;
  /** Hide ExamRuleBanner when the parent page already renders its dedicated H1 + spec pill. */
  hideTopBanner?: boolean;
}

interface ActiveCropState {
  docKey: string;
  file: Blob;
  imageUrl: string;
}

interface SlotErrorState {
  message: string;
  isEncryptedPdf?: boolean;
}

function isPdfBlob(file: Blob): boolean {
  const name = (file as File).name?.toLowerCase() ?? '';
  return file.type === 'application/pdf' || name.endsWith('.pdf');
}

export function ExamWorkspace({
  exam,
  focusDocumentKey,
  hideTopBanner = false,
}: ExamWorkspaceProps) {
  const [results, setResults] = useState<Record<string, ProcessedFileResult>>({});
  const [beforeUrls, setBeforeUrls] = useState<Record<string, string>>({});
  const [sourceFiles, setSourceFiles] = useState<Record<string, Blob>>({});
  const [outputFormats, setOutputFormats] = useState<Record<string, SlotOutputFormat>>({});
  const [kbVariants, setKbVariants] = useState<Record<string, KbVariantMode>>({});
  const [processingSlots, setProcessingSlots] = useState<Record<string, boolean>>({});
  const [slotErrors, setSlotErrors] = useState<Record<string, SlotErrorState>>({});
  const [activeCrop, setActiveCrop] = useState<ActiveCropState | null>(null);
  const [specialModal, setSpecialModal] = useState<{
    open: boolean;
    tool: SpecialTool;
    docKey: string | null;
  }>({ open: false, tool: 'name_date_strip', docKey: null });
  const [toastWarning, setToastWarning] = useState<string | null>(null);
  const [zipping, setZipping] = useState(false);

  const resultsRef = useRef(results);
  const beforeUrlsRef = useRef(beforeUrls);
  resultsRef.current = results;
  beforeUrlsRef.current = beforeUrls;

  useEffect(() => {
    return () => {
      Object.values(resultsRef.current).forEach((r) => {
        if (r?.url) URL.revokeObjectURL(r.url);
      });
      Object.values(beforeUrlsRef.current).forEach((u) => {
        if (u) URL.revokeObjectURL(u);
      });
    };
  }, []);

  const docEntries = Object.entries(exam.documents);
  const focusedEntry =
    focusDocumentKey && exam.documents[focusDocumentKey]
      ? ([focusDocumentKey, exam.documents[focusDocumentKey]] as const)
      : null;
  const remainingEntries = focusedEntry
    ? docEntries.filter(([key]) => key !== focusedEntry[0])
    : docEntries;

  const uploadableKeys = docEntries
    .filter(([, spec]) => spec.captureMode !== 'live_camera' && spec.fileType !== 'none')
    .map(([key]) => key);
  const hasPdfSlots = docEntries.some(
    ([, spec]) => spec.fileType === 'pdf' || spec.fileType === 'image_or_pdf',
  );
  const readyResults = Object.values(results);

  function getSizeOverride(docKey: string): { minKB?: number; maxKB?: number } | undefined {
    const spec = exam.documents[docKey];
    const variant = kbVariants[docKey] ?? 'default';
    if (variant !== 'alt' || !spec?.sizeKB) return undefined;
    if (spec.sizeKB.noticeMin != null && spec.sizeKB.noticeMax != null) {
      return { minKB: spec.sizeKB.noticeMin, maxKB: spec.sizeKB.noticeMax };
    }
    if (spec.sizeKB.otrMax != null) {
      return { minKB: spec.sizeKB.min, maxKB: spec.sizeKB.otrMax };
    }
    return undefined;
  }

  // Stay inside both KB interpretations for verified individual notices.
  // Leave unrelated exam presets and the displayed official ranges unchanged.
  function noticeProcessingSpec(spec: DocumentSpec): DocumentSpec {
    if (!['jee_main_2027', 'rrb_group_d', 'cuet_pg_2027', 'nabard_grade_a', 'nscl_recruitment', 'bank_of_maharashtra_go', 'rcf_recruitment', 'ippb_cyber_security', 'nhpc_recruitment', 'up_police_si_asi', 'icg_ac_2028', 'ladakh_lssssb', 'crpf_paramedical', 'eastern_railway_apprentice', 'tgpsc_technical', 'kea_agriculture', 'uiic_assistant', 'madras_high_court', 'jkssb_si', 'oicl_ao', 'jkssb_constable', 'jkssb_junior_assistant', 'npcil_maps'].includes(exam.id) || spec.sizeKB?.max == null) return spec;
    return {
      ...spec,
      sizeKB: { ...spec.sizeKB, max: Math.floor(spec.sizeKB.max * 1000 / 1024) },
    };
  }

  function assertNoticeOutput(docKey: string, result: ProcessedFileResult) {
    if (!['jee_main_2027', 'barc_oces_dgfs_2027', 'rrb_group_d', 'cuet_pg_2027', 'nabard_grade_a', 'nscl_recruitment', 'bank_of_maharashtra_go', 'rcf_recruitment', 'ippb_cyber_security', 'nhpc_recruitment', 'up_police_si_asi', 'icg_ac_2028', 'ladakh_lssssb', 'crpf_paramedical', 'eastern_railway_apprentice', 'tgpsc_technical', 'kea_agriculture', 'uiic_assistant', 'madras_high_court', 'jkssb_si', 'oicl_ao', 'jkssb_constable', 'jkssb_junior_assistant', 'npcil_maps'].includes(exam.id)) return;
    const spec = exam.documents[docKey];
    const range = spec.sizeKB;
    if (!range) return;
    const size = result.blob.size;
    const strictBarcMin = exam.id === 'barc_oces_dgfs_2027' && docKey === 'signature';
    const groupDSignature = exam.id === 'rrb_group_d' && docKey === 'signature';
    const npcMinDimensions = exam.id === 'npcil_maps' && spec.dimensionsPx;
    if ((npcMinDimensions && ((result.width ?? 0) < (npcMinDimensions.minWidth ?? 0) || (result.height ?? 0) < (npcMinDimensions.minHeight ?? 0))) ||
        (groupDSignature && ((result.width ?? 0) < 140 || (result.height ?? 0) < 60 || (result.dpi ?? 0) < 100)) ||
        (range.min != null && (strictBarcMin ? size <= range.min * 1024 : size < range.min * 1024)) ||
        (range.max != null && size > range.max * 1000) ||
        !spec.acceptedFormats.includes(result.mimeType)) {
      URL.revokeObjectURL(result.url);
      throw new Error(`Could not create a file in the ${exam.name} ${range.min ?? 0}–${range.max} KB range. Try a clearer, smaller, or differently scanned file.`);
    }
  }

  function setSlotError(docKey: string, err: unknown) {
    const isEnc =
      err instanceof EncryptedPdfError ||
      (err as { code?: string })?.code === 'ENCRYPTED_PDF';
    const message =
      err instanceof Error
        ? err.message
        : isEnc
        ? 'This PDF is password-protected. Enter the password to unlock it.'
        : 'Unable to process this file.';
    setSlotErrors((prev) => ({ ...prev, [docKey]: { message, isEncryptedPdf: isEnc } }));
    setToastWarning(message);
  }

  function clearSlotError(docKey: string) {
    setSlotErrors((prev) => {
      if (!prev[docKey]) return prev;
      const next = { ...prev };
      delete next[docKey];
      return next;
    });
  }

  async function processNonImageSlot(
    docKey: string,
    file: Blob,
    formatOverride?: SlotOutputFormat,
    password?: string,
  ) {
    const spec = noticeProcessingSpec(exam.documents[docKey]);
    const fmt = formatOverride ?? outputFormats[docKey] ?? 'pdf';

    setProcessingSlots((prev) => ({ ...prev, [docKey]: true }));
    clearSlotError(docKey);
    setToastWarning(null);

    try {
      let processed: ProcessedFileResult;
      if (spec.fileType === 'pdf') {
        if (isPdfBlob(file)) {
          processed = await processPdfSlot(file, spec, {
            password,
            fileName: `${exam.id}_${docKey}`,
          });
        } else if (spec.grayscale) {
          // Convert image inputs too; no colour bypass through the PDF slot.
          const intermediate = await imagesToA4Pdf([file], { dpi: spec.dpi ?? 150 });
          try {
            processed = await processPdfSlot(intermediate.blob, spec, {
              fileName: `${exam.id}_${docKey}`,
            });
          } finally {
            URL.revokeObjectURL(intermediate.url);
          }
        } else {
          processed = await imagesToA4Pdf([file], {
            minKB: spec.sizeKB?.min,
            maxKB: spec.sizeKB?.max,
            dpi: spec.dpi ?? 150,
            fileName: `${exam.id}_${docKey}`,
          });
        }
      } else {
        processed = await processPdfSlot(file, spec, {
          output: fmt,
          password,
          fileName: `${exam.id}_${docKey}`,
        });
      }

      assertNoticeOutput(docKey, processed);
      trackEvent('file_resized', { tool_name: 'exam-workspace', exam_id: exam.id });
      setResults((prev) => {
        if (prev[docKey]?.url) URL.revokeObjectURL(prev[docKey].url);
        return { ...prev, [docKey]: processed };
      });
      if (processed.warnings.length > 0) {
        setToastWarning(processed.warnings[0]);
      }
    } catch (err) {
      setSlotError(docKey, err);
    } finally {
      setProcessingSlots((prev) => ({ ...prev, [docKey]: false }));
    }
  }

  async function handleFileSelected(docKey: string, file: File) {
    const spec = exam.documents[docKey];
    clearSlotError(docKey);
    setToastWarning(null);
    setSourceFiles((prev) => ({ ...prev, [docKey]: file }));

    if (spec.fileType === 'pdf' || spec.fileType === 'image_or_pdf') {
      if (!isPdfBlob(file)) {
        try {
          const { blob } = await ensureDecodable(file);
          const previewUrl = URL.createObjectURL(blob);
          setBeforeUrls((prev) => {
            if (prev[docKey]) URL.revokeObjectURL(prev[docKey]);
            return { ...prev, [docKey]: previewUrl };
          });
          await processNonImageSlot(docKey, blob);
        } catch (err) {
          setSlotError(docKey, err);
        }
      } else {
        setBeforeUrls((prev) => {
          if (prev[docKey]) URL.revokeObjectURL(prev[docKey]);
          const next = { ...prev };
          delete next[docKey];
          return next;
        });
        await processNonImageSlot(docKey, file);
      }
      return;
    }

    try {
      const { blob, warnings } = await ensureDecodable(file);
      if (warnings.length > 0) {
        setToastWarning(warnings.join(' '));
      }
      const previewUrl = URL.createObjectURL(blob);
      setBeforeUrls((prev) => {
        if (prev[docKey]) URL.revokeObjectURL(prev[docKey]);
        return { ...prev, [docKey]: previewUrl };
      });
      setSourceFiles((prev) => ({ ...prev, [docKey]: blob }));
      setActiveCrop({ docKey, file: blob, imageUrl: previewUrl });
    } catch (err) {
      setSlotError(docKey, err);
    }
  }

  async function handleTrySampleSignature(docKey: string) {
    try {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="240" viewBox="0 0 720 240"><rect width="720" height="240" fill="#fff"/><path d="M42 163c35-74 37-102 51-101 16 2-22 96-12 103 10 7 51-75 65-70 9 3-2 52 10 59 13 8 42-42 57-39 12 3 6 39 19 44 19 7 52-71 68-66 12 4-16 73-1 79 12 5 47-45 63-41 12 4 9 35 24 41 15 5 50-39 75-38 20 0 30 12 49 5 20-8 39-29 55-34" fill="none" stroke="#172554" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      const source = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      try {
        const image = await new Promise<HTMLImageElement>((resolve, reject) => {
          const element = new Image();
          element.onload = () => resolve(element);
          element.onerror = reject;
          element.src = source;
        });
        const canvas = document.createElement('canvas');
        canvas.width = 720;
        canvas.height = 240;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Canvas is unavailable.');
        context.fillStyle = '#FFFFFF';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0);
        const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error('Could not create a sample image.')), 'image/png'));
        await handleFileSelected(docKey, new File([blob], 'sample-signature.png', { type: 'image/png' }));
      } finally {
        URL.revokeObjectURL(source);
      }
    } catch (err) {
      setSlotError(docKey, err);
    }
  }

  function handleOutputFormatChange(docKey: string, format: SlotOutputFormat) {
    setOutputFormats((prev) => ({ ...prev, [docKey]: format }));
    const existingSource = sourceFiles[docKey];
    if (existingSource) {
      void processNonImageSlot(docKey, existingSource, format);
    }
  }

  function handleRecrop(docKey: string) {
    const file = sourceFiles[docKey];
    const url = beforeUrls[docKey];
    if (!file || !url) return;
    setActiveCrop({ docKey, file, imageUrl: url });
  }

  function handleCropConfirm(docKey: string, res: ProcessedFileResult) {
    assertNoticeOutput(docKey, res);
    trackEvent('file_resized', { tool_name: 'exam-workspace', exam_id: exam.id });
    setResults((prev) => {
      if (prev[docKey]?.url) URL.revokeObjectURL(prev[docKey].url);
      return { ...prev, [docKey]: res };
    });
    if (res.warnings.length > 0) {
      setToastWarning(res.warnings[0]);
    }
    setActiveCrop(null);
  }

  function handleClearSlot(docKey: string) {
    clearSlotError(docKey);
    setResults((prev) => {
      if (prev[docKey]?.url) URL.revokeObjectURL(prev[docKey].url);
      const next = { ...prev };
      delete next[docKey];
      return next;
    });
    setBeforeUrls((prev) => {
      if (prev[docKey]) URL.revokeObjectURL(prev[docKey]);
      const next = { ...prev };
      delete next[docKey];
      return next;
    });
    setSourceFiles((prev) => {
      const next = { ...prev };
      delete next[docKey];
      return next;
    });
  }

  const [downloaded, setDownloaded] = useState(false);

  async function handleDownloadZip() {
    if (readyResults.length === 0) return;
    setZipping(true);
    setToastWarning(null);
    try {
      const zipRes = await exportZip(readyResults, { zipName: `${exam.id}_documents` });
      const a = document.createElement('a');
      a.href = zipRes.url;
      a.download = zipRes.fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      trackEvent('file_downloaded', { tool_name: 'exam-workspace', exam_id: exam.id });
      setDownloaded(true);
      setTimeout(() => URL.revokeObjectURL(zipRes.url), 1000);
    } catch (err) {
      setToastWarning(err instanceof Error ? err.message : 'ZIP export failed.');
    } finally {
      setZipping(false);
    }
  }

  const defaultSpecialEntry = docEntries.find(([, spec]) => spec.specialTool != null);

  function renderCard(docKey: string, featured = false) {
    const spec = exam.documents[docKey];
    return (
      <div key={docKey} id={getDocumentAnchor(docKey)} className="min-w-0 scroll-mt-20">
      <DocumentSlotCard
        docKey={docKey}
        spec={spec}
        beforeUrl={beforeUrls[docKey] ?? null}
        result={results[docKey] ?? null}
        outputFormat={outputFormats[docKey] ?? 'pdf'}
        kbVariant={kbVariants[docKey] ?? 'default'}
        featured={featured}
        processing={Boolean(processingSlots[docKey])}
        slotError={slotErrors[docKey] ?? null}
        onOutputFormatChange={(fmt) => handleOutputFormatChange(docKey, fmt)}
        onKbVariantChange={(variant) =>
          setKbVariants((prev) => ({ ...prev, [docKey]: variant }))
        }
        onFileSelected={(file) => void handleFileSelected(docKey, file)}
        onDownload={() => { trackEvent('file_downloaded', { tool_name: 'exam-workspace', exam_id: exam.id }); setDownloaded(true); }}
        onTrySampleSignature={() => void handleTrySampleSignature(docKey)}
        onRetryWithPassword={(pwd) => {
          const f = sourceFiles[docKey];
          if (f) void processNonImageSlot(docKey, f, undefined, pwd);
        }}
        onRecrop={() => handleRecrop(docKey)}
        onClear={() => handleClearSlot(docKey)}
        onOpenSpecialTool={
          spec.specialTool
            ? (tool) => setSpecialModal({ open: true, tool, docKey })
            : undefined
        }
      />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col pb-10">
      {!hideTopBanner && (
        <ExamRuleBanner
          exam={exam}
          readyCount={readyResults.length}
          totalUploadableCount={uploadableKeys.length}
          onOpenSpecialTools={() =>
            setSpecialModal({
              open: true,
              tool: defaultSpecialEntry?.[1].specialTool ?? 'name_date_strip',
              docKey: defaultSpecialEntry?.[0] ?? null,
            })
          }
        />
      )}

      {/* Warning Toast / Banner */}
      {toastWarning && (
        <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 pt-4">
          <div
            role="alert"
            className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-900 flex items-start justify-between gap-3"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{toastWarning}</span>
            </div>
            <button
              type="button"
              onClick={() => setToastWarning(null)}
              aria-label="Dismiss warning"
              className="text-amber-700 hover:text-amber-900 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Focused Primary Slot Above the Fold */}
      {focusedEntry && (
        <div className="max-w-3xl w-full mx-auto px-4 sm:px-6 pt-4">
          {renderCard(focusedEntry[0], true)}
        </div>
      )}

      {downloaded && <div className="max-w-3xl w-full mx-auto px-4 sm:px-6 pt-3"><a href="#review-form" className="block text-sm border border-blue-200 rounded-xl bg-blue-50 p-3 text-blue-800 text-center font-medium">How was your download? Leave an optional review ★</a></div>}

      {/* Remaining Document Slots */}
      {remainingEntries.length > 0 && (
        <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 space-y-3">
          {focusedEntry && (
            <h2 className="font-display text-sm sm:text-base font-semibold text-[#1F2937]">
              Other documents for {exam.name}
            </h2>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {remainingEntries.map(([docKey]) => renderCard(docKey, false))}
          </div>
        </div>
      )}

      {/* Collapsible PDF Upload Rules Drawer */}
      {hasPdfSlots && DATASET.pdfGlobalRules?.length > 0 && (
        <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 pb-4">
          <details className="rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] px-4 sm:px-5 py-3.5 group">
            <summary className="list-none cursor-pointer flex items-center justify-between gap-2 text-xs sm:text-sm font-medium text-[#1F2937] select-none">
              <span className="inline-flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#1A73E8]" />
                <span>PDF Upload Rules ({DATASET.pdfGlobalRules.length} quick checks)</span>
              </span>
              <ChevronDown className="w-4 h-4 text-[#6B7280] transition-transform group-open:rotate-180" />
            </summary>
            <ul className="mt-3 pt-3 border-t border-[#E5E7EB] space-y-1.5 text-xs text-[#4B5563]">
              {DATASET.pdfGlobalRules.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#1A73E8] shrink-0" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </details>
        </div>
      )}

      {/* Crop Modal */}
      {activeCrop && (
        <CropModal
          open
          imageUrl={activeCrop.imageUrl}
          file={activeCrop.file}
          spec={exam.documents[activeCrop.docKey]}
          docKey={activeCrop.docKey}
          examId={exam.id}
          sizeOverride={getSizeOverride(activeCrop.docKey)}
          onClose={() => setActiveCrop(null)}
          onConfirm={(res) => handleCropConfirm(activeCrop.docKey, res)}
          onError={(err) => setSlotError(activeCrop.docKey, err)}
        />
      )}

      {/* Special Tool Modal */}
      <SpecialToolModal
        open={specialModal.open}
        initialTab={specialModal.tool}
        targetSpec={specialModal.docKey ? exam.documents[specialModal.docKey] : null}
        targetDocKey={specialModal.docKey}
        examId={exam.id}
        onClose={() => setSpecialModal((prev) => ({ ...prev, open: false }))}
        onApplyToSlot={(docKey, res) => {
          clearSlotError(docKey);
          setBeforeUrls((prev) => {
            if (prev[docKey]) URL.revokeObjectURL(prev[docKey]);
            const next = { ...prev };
            delete next[docKey];
            return next;
          });
          setSourceFiles((prev) => {
            const next = { ...prev };
            delete next[docKey];
            return next;
          });
          setResults((prev) => {
            if (prev[docKey]?.url) URL.revokeObjectURL(prev[docKey].url);
            return { ...prev, [docKey]: res };
          });
        }}
      />

      {/* Sticky Bottom Action Bar */}
      {readyResults.length > 0 && (
        <div className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-sm border-t border-[#E5E7EB]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-[#4B5563]">
              <span className="font-semibold text-[#1F2937]">{readyResults.length}</span>{' '}
              file{readyResults.length === 1 ? '' : 's'} ready for{' '}
              <span className="font-medium text-[#1F2937]">{exam.name}</span>
            </div>
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={zipping}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A73E8] text-white text-xs sm:text-sm font-medium hover:bg-[#1557B0] disabled:opacity-60 transition-colors shrink-0 shadow-xs"
            >
              {zipping ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Archive className="w-4 h-4" />
              )}
              <span>{zipping ? 'Creating ZIP...' : 'Download All as ZIP'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
