'use client';

import Link from 'next/link';
import { ArrowLeft, Sparkles } from 'lucide-react';
import type { DocumentSpec, ExamCategory, ExamPreset } from '@/types/contract';

const CATEGORY_LABELS: Record<ExamCategory, string> = {
  central: 'Central Govt',
  banking: 'Banking',
  defence: 'Defence',
  nta_engineering_teaching: 'NTA & Teaching',
  police: 'Police',
  state_patwari_clerk: 'Patwari & Clerk',
  state_psc: 'State PSC',
};

interface ExamRuleBannerProps {
  exam: ExamPreset;
  readyCount: number;
  totalUploadableCount: number;
  onOpenSpecialTools: () => void;
}

function formatSpecChip(spec: DocumentSpec): string {
  const parts: string[] = [spec.label];
  if (spec.captureMode === 'live_camera' || spec.fileType === 'none') {
    parts.push('Live Camera');
    return parts.join(' • ');
  }
  if (spec.sizeKB?.min != null || spec.sizeKB?.max != null) {
    const min = spec.sizeKB.min ?? 0;
    const max = spec.sizeKB.max;
    parts.push(max != null ? `${min}–${max} KB` : `≥${min} KB`);
  }
  if (spec.dimensionsPx) {
    parts.push(`${spec.dimensionsPx.width}×${spec.dimensionsPx.height}px`);
  } else if (spec.pageSize) {
    parts.push(`${spec.pageSize} PDF`);
  }
  if (spec.dpi) {
    parts.push(`${spec.dpi} DPI`);
  }
  return parts.join(' • ');
}

export function ExamRuleBanner({
  exam,
  readyCount,
  totalUploadableCount,
  onOpenSpecialTools,
}: ExamRuleBannerProps) {
  const specs = Object.entries(exam.documents);
  const requiredSpecs = specs.filter(([, s]) => s.required);

  return (
    <section className="border-b border-[#E5E7EB] bg-[#F8FAFC]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280] mb-1.5">
              <Link
                href="/"
                className="inline-flex items-center gap-1 hover:text-[#1A73E8] transition-colors font-medium"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Search</span>
              </Link>
              <span className="text-[#D1D5DB]">•</span>
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#E5E7EB] text-[11px] font-medium text-[#374151]">
                {CATEGORY_LABELS[exam.category] ?? exam.category}
              </span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#1F2937] tracking-tight">
              {exam.name}
            </h1>
            {requiredSpecs.length > 0 && (
              <p className="text-xs text-[#6B7280] mt-1">
                Required uploads: {requiredSpecs.map(([, s]) => s.label).join(', ')}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {totalUploadableCount > 0 && (
              <span
                className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
                  readyCount === totalUploadableCount
                    ? 'bg-[#DCFCE7] text-[#16A34A] border-[#BBF7D0]'
                    : 'bg-white text-[#4B5563] border-[#E5E7EB]'
                }`}
              >
                {readyCount}/{totalUploadableCount} Ready
              </span>
            )}
            <button
              type="button"
              onClick={onOpenSpecialTools}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white text-[#1A73E8] border border-[#E5E7EB] hover:border-[#1A73E8] transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Guided Tools</span>
            </button>
          </div>
        </div>

        {/* Concise summary strip */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {specs.map(([key, spec]) => (
            <span
              key={key}
              className={`inline-flex items-center px-2.5 py-1 rounded-lg bg-white border text-[11px] sm:text-xs ${
                spec.required
                  ? 'border-[#E5E7EB] text-[#374151]'
                  : 'border-dashed border-[#E5E7EB] text-[#6B7280]'
              }`}
            >
              {formatSpecChip(spec)}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
