import Link from 'next/link';
import { getExamSearchHref } from '@/config/seoPages';
import { resolveAlias, searchExams } from '@/data/searchIndex';

const FEATURED_QUERIES = [
  { label: 'UPSC', query: 'UPSC' },
  { label: 'CDS', query: 'CDS' },
  { label: 'SSC', query: 'SSC' },
  { label: 'IBPS / SBI', query: 'IBPS PO' },
  { label: 'AFCAT', query: 'AFCAT' },
  { label: 'NEET UG', query: 'NEET UG' },
  { label: 'UP Police', query: 'UP Police' },
  { label: 'Railway RRB', query: 'RRB' },
  { label: 'Bihar Police', query: 'Bihar Police' },
];

export function PopularExamChips() {
  const chips = FEATURED_QUERIES.flatMap((item) => {
    const exam = resolveAlias(item.query) ?? searchExams(item.query, 1)[0]?.exam;
    if (!exam) return [];
    return [{ label: item.label, href: getExamSearchHref(exam.id, item.query) }];
  });

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {chips.map((chip) => (
        <Link
          key={chip.label}
          href={chip.href}
          className="px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium bg-[#F8FAFC] text-[#374151] border border-[#E5E7EB] hover:border-[#1A73E8] hover:text-[#1A73E8] hover:bg-[#E8F0FE]/50 transition-colors"
        >
          {chip.label}
        </Link>
      ))}
    </div>
  );
}
