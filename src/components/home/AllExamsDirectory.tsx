'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Search, X } from 'lucide-react';
import { getCanonicalExamHref } from '@/config/seoPages';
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

export function AllExamsDirectory() {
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
                      href={getCanonicalExamHref(exam.id)}
                      className="px-4 py-3 rounded-xl border border-[#E5E7EB] bg-white hover:border-[#1A73E8] hover:bg-[#F8FAFC] transition-colors flex items-center justify-between gap-3 group"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#1F2937] truncate group-hover:text-[#1A73E8]">
                          {exam.name}
                        </div>
                        <div className="text-xs text-[#6B7280] truncate mt-0.5">
                          {Object.keys(exam.documents).length} documents •{' '}
                          {exam.aliases.slice(0, 3).join(', ')}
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
    </div>
  );
}
