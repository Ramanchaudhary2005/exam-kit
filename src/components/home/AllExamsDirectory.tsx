'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Search, X } from 'lucide-react';
import { getExamSearchHeading, isCdsQuery } from '@/config/examSearchIntent';
import { getSearchHref } from '@/config/examSearchHref';
import { FEATURED_EXAM_LINKS } from '@/config/featuredExamLinks';
import { EXAMS, searchExams } from '@/data/searchIndex';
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

const TOOL_LINKS = [
  { href: '/tools/image-resizer', label: 'Image Resizer' },
  { href: '/tools/image-to-pdf', label: 'Image to PDF' },
  { href: '/tools/pdf-to-image', label: 'PDF to Image' },
  { href: '/tools/pdf-compress', label: 'PDF Compress' },
  { href: '/tools/image-converter', label: 'JPG Converter' },
];

const UTILITY_LINKS = [
  { href: '/compress-image-to-20kb', label: 'Compress Image to 20KB' },
  { href: '/compress-image-to-50kb', label: 'Compress Image to 50KB' },
  { href: '/resize-image-to-100kb', label: 'Resize Image to 100KB' },
  { href: '/image-compressor', label: 'Image Compressor' },
  { href: '/passport-size-photo-maker', label: 'Passport Size Photo Maker' },
  { href: '/signature-resizer', label: 'Signature Resizer' },
  { href: '/compress-pdf-to-100kb', label: 'Compress PDF to 100KB' },
  { href: '/compress-pdf-to-200kb', label: 'Compress PDF to 200KB' },
  { href: '/compress-pdf-to-300kb', label: 'Compress PDF to 300KB' },
  { href: '/photo-to-pdf-under-300kb', label: 'Photo to PDF Under 300KB' },
];

export function AllExamsDirectory({ canonicalHrefs }: { canonicalHrefs: Record<string, string> }) {
  const [filter, setFilter] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | ExamCategory>('all');

  const filteredExams = useMemo(() => {
    const q = filter.trim();
    const base = q ? searchExams(q, EXAMS.length).map((h) => h.exam) : EXAMS;
    if (selectedCategory === 'all') return base;
    return base.filter((e) => e.category === selectedCategory);
  }, [filter, selectedCategory]);

  const grouped = useMemo(() => {
    const out: Record<string, typeof filteredExams> = {};
    for (const exam of filteredExams) {
      (out[exam.category] ??= []).push(exam);
    }
    return out;
  }, [filteredExams]);

  return (
    <div className="space-y-5">
      {/* Filter Controls */}
      <div className="space-y-3">
        <div className="flex items-center w-full bg-white border border-[#E5E7EB] focus-within:border-[#1A73E8] rounded-full px-4 h-11 shadow-2xs">
          <Search className="w-4 h-4 text-[#6B7280] shrink-0 mr-2.5" />
          <input
            type="text"
            value={filter}
            aria-label="Filter exams by name or alias"
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter exams by name or alias (e.g. IAS, Daroga, Vyapam, Clerk)..."
            className="w-full bg-transparent text-base text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none"
          />
          {filter && (
            <button
              type="button"
              onClick={() => setFilter('')}
              aria-label="Clear filter"
              className="p-1 rounded-full text-[#6B7280] hover:bg-gray-100"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#1A73E8] text-white border-[#1A73E8]'
                : 'bg-white text-[#4B5563] border-[#E5E7EB] hover:border-[#1A73E8]/50'
            }`}
          >
            All ({EXAMS.length})
          </button>
          {CATEGORY_ORDER.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => setSelectedCategory(cat.key)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                selectedCategory === cat.key
                  ? 'bg-[#1A73E8] text-white border-[#1A73E8]'
                  : 'bg-white text-[#4B5563] border-[#E5E7EB] hover:border-[#1A73E8]/50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {!filter.trim() && selectedCategory === 'all' && (
        <section className="space-y-2" aria-labelledby="featured-directory-exams">
          <h2 id="featured-directory-exams" className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">Featured government and entrance exam resizers</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {FEATURED_EXAM_LINKS.map((exam) => (
              <Link prefetch={false} key={exam.href} href={exam.href} className="block rounded-xl border border-[#BFDBFE] bg-[#F0F7FF] px-4 py-3 text-sm font-medium text-[#1557B0]">
                {exam.label}<span className="block mt-1 text-xs font-normal text-[#4B5563]">{exam.detail}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Directory Grid */}
      {filteredExams.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-6 text-center text-sm text-[#6B7280]">
          No exams matched &ldquo;{filter}&rdquo;.
        </div>
      ) : (
        <div className="space-y-6">
          {CATEGORY_ORDER.map(({ key, label }) => {
            const list = grouped[key] ?? [];
            if (list.length === 0) return null;
            return (
              <div key={key} className="space-y-2.5">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                  {label} ({list.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {list.map((exam) => (
                    <Link
                      key={exam.id}
                      prefetch={false}
                      href={getSearchHref(exam.id, filter, canonicalHrefs[exam.id] ?? '/all-government-exams')}
                      className="px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white hover:border-[#1A73E8] hover:bg-[#F8FAFC] transition-colors flex items-center justify-between gap-3 group"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#1F2937] group-hover:text-[#1A73E8]">
                          {getExamSearchHeading(exam, exam.id === 'upsc' && isCdsQuery(filter) ? 'CDS' : undefined)}
                        </div>
                        <div className="text-xs text-[#6B7280] truncate mt-0.5">
                          {exam.name} • {Object.keys(exam.documents).length} documents
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#1A73E8] shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <section className="space-y-3 border-t border-[#E5E7EB] pt-5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">Image &amp; PDF Tools</h2>
        <div className="flex flex-wrap gap-2.5">
          {TOOL_LINKS.map((link) => <Link key={link.href} href={link.href} className="min-h-[44px] inline-flex items-center rounded-full border border-[#E5E7EB] bg-white px-3.5 text-sm font-medium text-[#1A73E8] hover:border-[#1A73E8]">{link.label}</Link>)}
        </div>
      </section>

      <section className="space-y-3 border-t border-[#E5E7EB] pt-5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">Popular KB &amp; PDF Resizers</h2>
        <div className="flex flex-wrap gap-2.5">
          {UTILITY_LINKS.map((link) => <Link key={link.href} href={link.href} className="min-h-[44px] inline-flex items-center rounded-full border border-[#E5E7EB] bg-white px-3.5 text-sm font-medium text-[#1A73E8] hover:border-[#1A73E8]">{link.label}</Link>)}
        </div>
      </section>
    </div>
  );
}
