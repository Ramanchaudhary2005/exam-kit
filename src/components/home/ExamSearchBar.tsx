'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Search, X } from 'lucide-react';
import { isCdsQuery } from '@/config/examSearchIntent';
import { getSearchHref } from '@/config/examSearchHref';
import { searchExams } from '@/data/searchIndex';
import type { ExamCategory } from '@/types/contract';

const CATEGORY_LABELS: Record<ExamCategory, string> = {
  central: 'Central',
  banking: 'Banking',
  defence: 'Defence',
  nta_engineering_teaching: 'NTA & Teaching',
  police: 'Police',
  state_patwari_clerk: 'Patwari & Clerk',
  state_psc: 'State PSC',
};

export function ExamSearchBar({ canonicalHrefs }: { canonicalHrefs: Record<string, string> }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const qParam = new URLSearchParams(window.location.search).get('q');
    if (qParam) {
      setQuery(qParam);
      setOpen(true);
    }
  }, []);

  const hits = useMemo(() => searchExams(query, 8), [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  function navigateToExam(examId: string) {
    setOpen(false);
    router.push(getSearchHref(examId, query, canonicalHrefs[examId] ?? '/all-government-exams'));
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      setOpen(true);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (hits.length > 0 ? (prev + 1) % hits.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (hits.length > 0 ? (prev - 1 + hits.length) % hits.length : 0));
    } else if (e.key === 'Enter') {
      if (hits.length > 0) {
        e.preventDefault();
        const target = hits[activeIndex] ?? hits[0];
        navigateToExam(target.exam.id);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  }

  const showDropdown = open && query.trim().length > 0;
  const showOptions = showDropdown && hits.length > 0;

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto">
      <div
        className={`flex items-center w-full bg-white border transition-shadow rounded-full px-4 sm:px-5 h-12 sm:h-14 ${
          showDropdown
            ? 'border-[#1A73E8] shadow-md'
            : 'border-[#E5E7EB] shadow-sm hover:shadow-md focus-within:border-[#1A73E8] focus-within:shadow-md'
        }`}
      >
        <Search className="w-5 h-5 text-[#6B7280] shrink-0 mr-3" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search exam — BARC photo resize, CDS signature, JEE..."
          aria-label="Search government and entrance exam resizers"
          role="combobox"
          aria-expanded={showOptions}
          aria-controls={showOptions ? "exam-search-options" : undefined}
          aria-activedescendant={showOptions && hits[activeIndex] ? `exam-search-option-${activeIndex}` : undefined}
          aria-autocomplete="list"
          className="w-full bg-transparent text-base text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="p-1.5 rounded-full text-[#6B7280] hover:text-[#1F2937] hover:bg-gray-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {showDropdown && (
        <div
          className="absolute left-0 right-0 mt-2 bg-white border border-[#E5E7EB] rounded-2xl shadow-lg overflow-hidden z-40"
        >
          {hits.length === 0 ? (
            <div role="status" className="px-5 py-4 text-sm text-[#6B7280]">
              No matching exam found for &ldquo;{query}&rdquo;. Try IAS, SSC, IBPS, Daroga, Vyapam, NEET, or Patwari.
            </div>
          ) : (
            <ul id="exam-search-options" role="listbox" aria-label="Matching exam resizers" className="divide-y divide-[#F3F4F6] max-h-80 overflow-y-auto">
              {hits.map((hit, idx) => {
                const docCount = Object.keys(hit.exam.documents).length;
                const isSelected = idx === activeIndex;
                return (
                  <li key={hit.exam.id} role="presentation">
                    <button
                      type="button"
                      role="option"
                      id={`exam-search-option-${idx}`}
                      tabIndex={-1}
                      onMouseDown={(e) => e.preventDefault()}
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => navigateToExam(hit.exam.id)}
                      className={`w-full text-left px-4 sm:px-5 py-3 flex items-center justify-between gap-3 transition-colors ${
                        isSelected ? 'bg-[#F8FAFC]' : 'bg-white hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-medium text-[#1F2937] truncate">
                            {hit.exam.id === 'upsc' && isCdsQuery(query) ? 'CDS (UPSC Combined Defence Services)' : hit.exam.name}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-[#F1F5F9] text-[#475569] text-[10px] font-medium shrink-0">
                            {CATEGORY_LABELS[hit.exam.category] ?? hit.exam.category}
                          </span>
                        </div>
                        <div className="text-xs text-[#6B7280] flex flex-wrap items-center gap-2 mt-0.5">
                          <span>{docCount} document{docCount === 1 ? '' : 's'}</span>
                          <span className="text-[#D1D5DB]">•</span>
                          <span className="truncate">
                            {hit.exam.aliases.slice(0, 4).join(', ')}
                          </span>
                        </div>
                      </div>
                      <ArrowRight
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          isSelected ? 'text-[#1A73E8]' : 'text-[#9CA3AF]'
                        }`}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
