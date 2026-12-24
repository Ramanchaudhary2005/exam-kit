import type { ReviewData } from '@/lib/reviews-server';
export function ReviewList({ data }: { data: ReviewData }) {
  return <>
    {data.count > 0 ? <>
      <p className="text-lg font-semibold text-[#1F2937]"><span className="text-amber-500" aria-hidden="true">★</span> {data.average.toFixed(1)}/5 <span className="text-sm font-normal text-[#6B7280]">· {data.count} {data.count === 1 ? 'rating' : 'ratings'}</span></p>
      <ul className="space-y-3 mt-4">
        {data.reviews.map(r => <li key={r.id} className="border border-[#E5E7EB] p-4 rounded-xl bg-white text-left break-words">
          <div className="flex justify-between flex-wrap gap-2">
            <span className="font-medium text-sm text-[#1F2937]">{r.nickname || 'Anonymous'}</span>
            <span className="text-amber-500 text-sm" aria-label={`${r.rating} out of 5 stars`}>{'★'.repeat(r.rating)}<span className="text-gray-300">{'★'.repeat(5-r.rating)}</span></span>
          </div>
          {r.comment && <p className="mt-2 text-sm text-[#374151] whitespace-pre-wrap">{r.comment}</p>}
          <p className="mt-2 text-xs text-[#6B7280]">{r.tool} · {new Date(r.created_at).toISOString().slice(0,10)}</p>
        </li>)}
      </ul>
    </> : <p className="text-sm text-[#6B7280]">No reviews yet. Be the first to share your honest feedback.</p>}
  </>;
}
