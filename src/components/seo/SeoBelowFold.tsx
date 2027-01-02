import Link from 'next/link';
import { AlertCircle, ChevronDown } from 'lucide-react';
import { SEO_PAGE_MAP, getCanonicalSlugForPage, type SeoPageConfig } from '@/config/seoPages';
import { SITE_URL } from '@/config/site';
import type { DocumentSpec, ExamPreset } from '@/types/contract';

interface SeoBelowFoldProps {
  page: SeoPageConfig;
  exams: ExamPreset[];
}

function formatSizeRange(spec: DocumentSpec): string {
  if (!spec.sizeKB) return '—';
  const base = `${spec.sizeKB.min ?? 0}–${spec.sizeKB.max ?? '∞'} KB`;
  if (spec.sizeKB.noticeMin != null && spec.sizeKB.noticeMax != null) {
    return `${base} (${spec.sizeKB.alternateLabel ?? 'Notice'}: ${spec.sizeKB.noticeMin}–${spec.sizeKB.noticeMax} KB)`;
  }
  if (spec.sizeKB.otrMax != null) {
    return `${base} (OTR: ${spec.sizeKB.otrMax} KB)`;
  }
  if (spec.sizeKB.jpgMax != null) {
    return `${base} (JPG: ${spec.sizeKB.jpgMax} KB)`;
  }
  return base;
}

function formatDimensions(spec: DocumentSpec): string {
  if (spec.captureMode === 'live_camera' || spec.fileType === 'none') {
    return 'Live Webcam / App';
  }
  const parts: string[] = [];
  if (spec.dimensionsPx) {
    parts.push(`${spec.dimensionsPx.width}×${spec.dimensionsPx.height} px`);
  }
  if (spec.physicalSize) parts.push(spec.physicalSize);
  if (spec.pageSize) parts.push(`${spec.pageSize} PDF`);
  if (spec.dpi) parts.push(`${spec.dpi} DPI`);
  return parts.length > 0 ? parts.join(' • ') : 'Standard';
}

export function SeoBelowFold({ page, exams }: SeoBelowFoldProps) {
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: page.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a,
      },
    })),
  };

  const webAppJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: page.h1,
    url: `${SITE_URL}/${getCanonicalSlugForPage(page)}`,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'All',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
    },
    description: page.metaDescription,
  };

  const relatedPages = page.relatedSlugs
    .map((s) => SEO_PAGE_MAP.get(s))
    .filter((p): p is SeoPageConfig => Boolean(p));

  return (
    <section className="border-t border-[#E5E7EB] bg-[#F8FAFC]/60">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      {page.kind !== 'guide' && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
        />
      )}

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        {/* 1. Official Size & Specification Table */}
        {exams.length > 0 ? (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#1F2937]">
              Exam Upload Presets &amp; Specification Table
            </h2>
            <p className="text-xs text-[#4B5563]">The values below describe ExamResizer's presets. Check the latest official notice and application slot before you submit any file.</p>
            {exams.map((exam) => (
              <div
                key={exam.id}
                className="rounded-2xl border border-[#E5E7EB] bg-white overflow-hidden"
              >
                {exams.length > 1 && (
                  <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#E5E7EB] text-xs font-semibold text-[#374151]">
                    {exam.name}
                  </div>
                )}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-[#4B5563]">
                        <th className="py-2.5 px-4 font-medium">Document</th>
                        <th className="py-2.5 px-4 font-medium">Format</th>
                        <th className="py-2.5 px-4 font-medium">File Size</th>
                        <th className="py-2.5 px-4 font-medium">Dimensions / DPI</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F3F4F6]">
                      {Object.entries(exam.documents).map(([docKey, spec]) => (
                        <tr key={docKey}>
                          <td className="py-2.5 px-4 font-medium text-[#1F2937]">
                            {spec.label}
                            {!spec.required && (
                              <span className="ml-1.5 text-[11px] font-normal text-[#6B7280]">
                                (Optional)
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-4 text-[#4B5563] uppercase text-xs">
                            {spec.fileType === 'none'
                              ? 'Live Capture'
                              : spec.fileType.replace(/_/g, ' / ')}
                          </td>
                          <td className="py-2.5 px-4 text-[#374151]">{formatSizeRange(spec)}</td>
                          <td className="py-2.5 px-4 text-[#4B5563]">{formatDimensions(spec)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        ) : (
          page.minKB != null &&
          page.maxKB != null && (
            <div className="space-y-3">
              <h2 className="font-display text-lg font-semibold text-[#1F2937]">
                Preset Specification Summary
              </h2>
              <div className="rounded-2xl border border-[#E5E7EB] bg-white overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-[#4B5563]">
                      <th className="py-2.5 px-4 font-medium">Preset Target</th>
                      <th className="py-2.5 px-4 font-medium">Range</th>
                      <th className="py-2.5 px-4 font-medium">Output Format</th>
                      <th className="py-2.5 px-4 font-medium">Processing</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="py-2.5 px-4 font-medium text-[#1F2937]">{page.h1}</td>
                      <td className="py-2.5 px-4 text-[#374151]">
                        {page.minKB}–{page.maxKB} KB (1 KB = 1024 B)
                      </td>
                      <td className="py-2.5 px-4 text-[#4B5563]">
                        {page.kind === 'kb_image' ? 'White-BG JPG' : 'A4 PDF'}
                      </td>
                      <td className="py-2.5 px-4 text-[#16A34A] font-medium">
                        100% Local in Browser
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )
        )}

        {(page.intro || page.usageSteps?.length || page.limitations) && (
          <div className="space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#1F2937]">
              {page.kind === 'guide' ? (page.slug === 'upsssc-assistant-deputy-controller-2027-otr-guide' ? 'Application photo, signature & OTR instructions' : 'Application photo and document instructions') : 'How to use this tool'}
            </h2>
            {page.intro && (
              <p className="text-sm text-[#4B5563] leading-relaxed">{page.intro}</p>
            )}
            {page.usageSteps && page.usageSteps.length > 0 && (
              <ol className="list-decimal list-inside space-y-2 rounded-2xl border border-[#E5E7EB] bg-white p-5 text-sm text-[#374151]">
                {page.usageSteps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            )}
            {page.limitations && (
              <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-[#4B5563] leading-relaxed">
                {page.limitations}
              </p>
            )}
          </div>
        )}

        {/* 2. Common Rejection Reasons */}
        <div className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#1F2937]">
            Common Rejection Reasons to Avoid
          </h2>
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#374151]">
              {page.rejectionReasons.map((reason, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 3. FAQ Accordion */}
        <div className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#1F2937]">
            Frequently Asked Questions
          </h2>
          <div className="space-y-2.5">
            {page.faqs.map((faq, idx) => (
              <details
                key={idx}
                className="rounded-2xl border border-[#E5E7EB] bg-white px-5 py-3.5 group"
              >
                <summary className="list-none cursor-pointer flex items-center justify-between gap-3 text-sm font-medium text-[#1F2937] select-none">
                  <span>{faq.q}</span>
                  <ChevronDown className="w-4 h-4 text-[#6B7280] shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2.5 pt-2.5 border-t border-[#F3F4F6] text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>

        {/* 4. Related Tools & Exams */}
        {relatedPages.length > 0 && (
          <div className="space-y-3">
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-[#6B7280]">
              Related Exam Resizers &amp; Tools
            </h2>
            <div className="flex flex-wrap gap-2">
              {relatedPages.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/${rel.slug}`}
                  className="px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium bg-white text-[#1A73E8] border border-[#E5E7EB] hover:border-[#1A73E8] hover:bg-[#E8F0FE]/40 transition-colors"
                >
                  {rel.h1.split('(')[0].trim()}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
