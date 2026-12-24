'use client';

import { useCallback, useEffect, useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import { Lock, Loader2, RotateCw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { processDocumentImage } from '@/engine';
import type { CropArea, DocumentSpec, ProcessedFileResult } from '@/types/contract';

interface CropModalProps {
  open: boolean;
  imageUrl: string | null;
  file: Blob | null;
  spec: DocumentSpec;
  docKey: string;
  examId: string;
  sizeOverride?: { minKB?: number; maxKB?: number };
  onClose: () => void;
  onConfirm: (result: ProcessedFileResult) => void;
  onError: (err: unknown) => void;
  onCropArea?: (crop: CropArea, rotation: number) => void;
  aspectRatio?: number | null;
}

export function CropModal({
  open,
  imageUrl,
  file,
  spec,
  docKey,
  examId,
  sizeOverride,
  onClose,
  onConfirm,
  onError,
  onCropArea,
  aspectRatio,
}: CropModalProps) {
  const dims = spec.dimensionsPx;
  const isStrict = Boolean(dims?.strict);
  const defaultAspect = aspectRatio === undefined ? (dims ? dims.width / dims.height : 350 / 450) : aspectRatio;

  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [aspect, setAspect] = useState<number | null>(defaultAspect);
  const [croppedPixels, setCroppedPixels] = useState<CropArea | null>(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (open) {
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setRotation(0);
      setAspect(dims ? dims.width / dims.height : 350 / 450);
      setCroppedPixels(null);
    }
  }, [open, dims, imageUrl]);

  const handleCropComplete = useCallback((_croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedPixels({
      x: Math.round(croppedAreaPixels.x),
      y: Math.round(croppedAreaPixels.y),
      width: Math.max(1, Math.round(croppedAreaPixels.width)),
      height: Math.max(1, Math.round(croppedAreaPixels.height)),
    });
  }, []);

  if (!open || !imageUrl || !file) return null;

  const effectiveMinKB = sizeOverride?.minKB ?? spec.sizeKB?.min;
  const effectiveMaxKB = sizeOverride?.maxKB ?? spec.sizeKB?.max;

  async function handleConfirm() {
    if (!file) return;
    if (onCropArea && croppedPixels) {
      onCropArea(croppedPixels, rotation);
      onClose();
      return;
    }
    setProcessing(true);
    try {
      const useConservativeBounds = ['jee_main_2027', 'barc_oces_dgfs_2027', 'rrb_group_d', 'cuet_pg_2027', 'nabard_grade_a', 'nscl_recruitment', 'bank_of_maharashtra_go', 'rcf_recruitment', 'ippb_cyber_security', 'nhpc_recruitment', 'up_police_si_asi', 'icg_ac_2028', 'ladakh_lssssb'].includes(examId);
      // BARC §5.1.9 requires a signature strictly above 10 KB.
      const processingMinKB = examId === 'barc_oces_dgfs_2027' && docKey === 'signature'
        ? 11 : effectiveMinKB;
      const processingMaxKB = useConservativeBounds && effectiveMaxKB != null
        ? Math.floor(effectiveMaxKB * 1000 / 1024)
        : effectiveMaxKB;
      const result = await processDocumentImage(file, spec, {
        crop: croppedPixels ?? undefined,
        fileName: `${examId}_${docKey}`,
        ...(processingMinKB != null ? { minKB: processingMinKB } : {}),
        ...(processingMaxKB != null ? { maxKB: processingMaxKB } : {}),
      });
      onConfirm(result);
    } catch (err) {
      onError(err);
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Crop ${spec.label}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4"
    >
      <div className="bg-white rounded-2xl border border-[#E5E7EB] w-full max-w-xl overflow-hidden shadow-xl flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-[#E5E7EB] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-base font-semibold text-[#1F2937] truncate">
              Crop &amp; Optimize {spec.label}
            </h2>
            <div className="flex flex-wrap items-center gap-2 mt-0.5 text-xs text-[#6B7280]">
              {dims && (
                <span>
                  Target: {dims.width}×{dims.height} px
                </span>
              )}
              {isStrict && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E8F0FE] text-[#1A73E8] font-medium text-[11px]">
                  <Lock className="w-3 h-3" />
                  Aspect Locked
                </span>
              )}
              {(effectiveMinKB != null || effectiveMaxKB != null) && (
                <span>
                  {effectiveMinKB ?? 0}–{effectiveMaxKB ?? '∞'} KB
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={processing}
            aria-label="Close crop modal"
            className="p-1.5 rounded-full text-[#6B7280] hover:text-[#1F2937] hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cropper Stage */}
        <div className="relative w-full h-72 sm:h-96 bg-[#111827]">
          <Cropper
            image={imageUrl}
            crop={crop}
            zoom={zoom}
            aspect={aspect ?? undefined}
            rotation={rotation}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={handleCropComplete}
            showGrid
          />
        </div>

        {/* Controls */}
        <div className="px-4 sm:px-5 py-4 border-t border-[#E5E7EB] space-y-3 bg-white">
          <div className="flex items-center gap-3">
            <ZoomOut className="w-4 h-4 text-[#6B7280] shrink-0" />
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              aria-label="Zoom"
              className="w-full accent-[#1A73E8] cursor-pointer"
            />
            <ZoomIn className="w-4 h-4 text-[#6B7280] shrink-0" />
          </div>

          {onCropArea && <button type="button" onClick={() => setRotation((value) => (value + 90) % 360)} className="min-h-[44px] inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] px-3.5 text-sm font-medium text-[#374151]"><RotateCw className="w-4 h-4" />Rotate 90°</button>}

          {!isStrict && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[#6B7280] mr-1">Ratio:</span>
              {[
                { label: 'Preset', val: defaultAspect },
                { label: '3.5 : 4.5', val: 3.5 / 4.5 },
                { label: '1 : 1', val: 1 },
                { label: 'Signature (7:3)', val: 7 / 3 },
                { label: '4 : 3', val: 4 / 3 },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setAspect(opt.val)}
                  className={`px-2.5 py-1 rounded-full border text-[11px] font-medium transition-colors ${
                    aspect != null && opt.val != null && Math.abs(aspect - opt.val) < 0.01
                      ? 'bg-[#E8F0FE] text-[#1A73E8] border-[#1A73E8]'
                      : 'bg-white text-[#4B5563] border-[#E5E7EB] hover:border-[#9CA3AF]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={processing}
              className="px-4 py-2 rounded-full text-sm font-medium text-[#4B5563] border border-[#E5E7EB] hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={processing}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium bg-[#1A73E8] text-white hover:bg-[#1557B0] disabled:opacity-60 transition-colors"
            >
              {processing && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{processing ? 'Processing...' : 'Confirm & Optimize'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
