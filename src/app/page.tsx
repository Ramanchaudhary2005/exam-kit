import { ReviewsPanel } from '@/components/reviews/ReviewsPanel';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { ExamSearchBar } from '@/components/home/ExamSearchBar';
import { PopularExamChips } from '@/components/home/PopularExamChips';
import { ToolModeTabs } from '@/components/home/ToolModeTabs';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { getExamSearchHeading } from '@/config/examSearchIntent';
import { getCanonicalExamHref, getExamCanonicalHrefs } from '@/config/seoPages';
import { SITE_URL } from '@/config/site';
import { FEATURED_EXAM_LINKS } from '@/config/featuredExamLinks';
import { EXAMS, getExamsByCategory } from '@/data/searchIndex';
import type { ExamCategory } from '@/types/contract';

const CATEGORY_ORDER: { key: ExamCategory; label: string }[] = [
  { key: 'central', label: 'Central' },
  { key: 'banking', label: 'Banking' },
  { key: 'defence', label: 'Defence' },
  { key: 'nta_engineering_teaching', label: 'NTA & Teaching' },
  { key: 'police', label: 'Police' },
  { key: 'state_patwari_clerk', label: 'State Patwari & Clerk' },
  { key: 'state_psc', label: 'State PSC' },
];

const SITELINK_HUBS = [
  { href: '/ssc-photo-signature-resizer', label: 'SSC Photo & Signature Resizer' },
  { href: '/upsc-photo-resizer', label: 'UPSC Photo & Signature Resizer' },
  { href: '/neet-jee-photo-resizer', label: 'NEET & JEE Photo Resizer' },
  { href: '/banking-exam-resizer', label: 'Banking Exam Resizer' },
  { href: '/all-government-exams', label: 'All Government Exams' },
];

export default function HomePage() {
  const grouped = getExamsByCategory();
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'ExamResizer',
    url: SITE_URL,
    logo: `${SITE_URL}/icon.svg`,
  };

  return (
    <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }} />
    <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-10 sm:py-16">
      <div className="w-full max-w-3xl mx-auto flex flex-col items-center text-center">
        {/* Minimal Brand Hero */}
        <div className="mb-2.5 flex items-center justify-center">
          <BrandLogo size="lg" />
        </div>
        <h1 className="text-sm sm:text-base text-[#6B7280] mb-7 max-w-xl">
          Free &amp; Ad-Free Photo, Signature &amp; PDF Resizer for Government and Entrance Exams
        </h1>

        {/* Google-style Centered Search */}
        <div className="w-full mb-5">
          <ExamSearchBar canonicalHrefs={getExamCanonicalHrefs()} />
        </div>

        {/* Popular Exam Chips */}
        <div className="w-full mb-7">
          <PopularExamChips />
        </div>

        <section className="w-full pt-4 border-t border-[#F3F4F6]" aria-labelledby="featured-exams">
          <h2 id="featured-exams" className="text-sm font-semibold text-[#374151] mb-3">Find a photo or signature resizer by exam name</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
            {FEATURED_EXAM_LINKS.slice(0, 4).map((exam) => (
              <Link prefetch={false} key={exam.href} href={exam.href} className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-3 hover:border-[#1A73E8] transition-colors">
                <span className="block text-sm font-semibold text-[#1A73E8]">{exam.label}</span>
                <span className="block mt-1 text-xs text-[#4B5563]">{exam.detail}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Direct entry points for the most searched PDF limits. */}
        <section aria-labelledby="popular-pdf-tools" className="w-full mt-5 pt-4 border-t border-[#F3F4F6]">
          <h2 id="popular-pdf-tools" className="text-sm font-semibold text-[#374151] mb-3">Popular PDF compression tools</h2>
          <div className="grid grid-cols-2 gap-2 text-left">
            <Link href="/compress-pdf-to-100kb" className="rounded-xl border border-[#E5E7EB] bg-white px-3 sm:px-4 py-3 hover:border-[#1A73E8] transition-colors">
              <span className="block text-sm font-semibold text-[#1A73E8]">Compress PDF to 100 KB</span>
              <span className="block mt-1 text-xs text-[#4B5563]">For tight file limits</span>
            </Link>
            <Link href="/compress-pdf-to-200kb" className="rounded-xl border border-[#E5E7EB] bg-white px-3 sm:px-4 py-3 hover:border-[#1A73E8] transition-colors">
              <span className="block text-sm font-semibold text-[#1A73E8]">Compress PDF to 200 KB</span>
              <span className="block mt-1 text-xs text-[#4B5563]">For document uploads</span>
            </Link>
          </div>
          <p className="mt-2 text-xs text-[#6B7280]">Free, local processing. Always check the file size and readability before submitting.</p>
        </section>

        <section className="w-full mt-6 pt-4 border-t border-[#F3F4F6]" aria-labelledby="more-featured-exams">
          <h2 id="more-featured-exams" className="text-sm font-semibold text-[#374151] mb-3">More exam-specific document guides</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
            {FEATURED_EXAM_LINKS.slice(4).map((exam) => (
              <Link prefetch={false} key={exam.href} href={exam.href} className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-3 hover:border-[#1A73E8] transition-colors">
                <span className="block text-sm font-semibold text-[#1A73E8]">{exam.label}</span>
                <span className="block mt-1 text-xs text-[#4B5563]">{exam.detail}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Core Sitelink Hubs */}
        <div className="w-full mt-6 pt-5 border-t border-[#F3F4F6]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] mb-2.5">
            More Exam Resizers
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {SITELINK_HUBS.map((hub) => (
              <Link
                key={hub.href}
                href={hub.href}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#1557B0] bg-[#F8FAFC] border border-[#E5E7EB] hover:border-[#1A73E8] hover:bg-[#E8F0FE]/40 transition-colors"
              >
                {hub.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Collapsible Category Directory */}
        <details className="w-full max-w-3xl mt-7 text-left group">
          <summary className="list-none cursor-pointer flex items-center justify-center gap-1.5 text-xs font-medium text-[#6B7280] hover:text-[#1A73E8] transition-colors select-none">
            <span>Browse All {EXAMS.length} Exams by Category</span>
            <ChevronDown className="w-3.5 h-3.5 transition-transform group-open:rotate-180" />
          </summary>

          <div className="mt-5 space-y-5 pt-4 border-t border-[#F3F4F6]">
            {CATEGORY_ORDER.map(({ key, label }) => {
              const list = grouped[key] ?? [];
              if (list.length === 0) return null;
              return (
                <div key={key} className="space-y-2">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                    {label} ({list.length})
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {list.map((exam) => (
                      <Link
                        key={exam.id}
                        prefetch={false}
                        href={getCanonicalExamHref(exam.id)}
                        className="px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] hover:border-[#1A73E8] hover:bg-[#F8FAFC] transition-colors flex items-center justify-between gap-2"
                      >
                        <span className="text-xs sm:text-sm font-medium text-[#1F2937] min-w-0">
                          {getExamSearchHeading(exam)}
                        </span>
                        <span className="text-[11px] text-[#6B7280] shrink-0">
                          {Object.keys(exam.documents).length} docs
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </details>
        {/* General tools remain distinct from specific exam presets. */}
        <section className="w-full mt-6 pt-5 border-t border-[#F3F4F6] text-center">
          <h2 className="text-xs font-semibold text-[#6B7280] mb-3">General Image &amp; PDF Tools</h2>
          <ToolModeTabs />
          <div className="flex flex-wrap justify-center gap-2 mt-3">
            <Link href="/compress-image-to-20kb" className="inline-flex min-h-11 items-center px-3 text-xs text-[#1557B0] hover:underline">Compress image to 20 KB</Link>
            <Link href="/compress-image-to-50kb" className="inline-flex min-h-11 items-center px-3 text-xs text-[#1557B0] hover:underline">Compress image to 50 KB</Link>
            <Link href="/resize-image-to-100kb" className="inline-flex min-h-11 items-center px-3 text-xs text-[#1557B0] hover:underline">Resize image to 100 KB</Link>
            <Link href="/passport-size-photo-maker" className="inline-flex min-h-11 items-center px-3 text-xs font-medium text-[#1557B0] hover:underline">Passport Size Photo Maker</Link>
          </div>
        </section>
        <ReviewsPanel />
      </div>
    </div>
    </>
  );
}
