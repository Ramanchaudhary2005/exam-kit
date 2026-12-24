'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ReviewForm } from './ReviewForm';
import { ReviewList } from './ReviewList';
import type { ReviewData } from '@/lib/reviews-server';

export function ReviewsPanel({ initial, full = false }: { initial?: ReviewData | null; full?: boolean }) {
  const [data, setData] = useState<ReviewData | null>(initial ?? null);
  const [error, setError] = useState(false);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(!initial);
  async function load(nextOffset = 0) {
    setLoading(true); setError(false);
    try {
      const res = await fetch(`/api/reviews?offset=${nextOffset}`, {cache:'no-store'});
      if (!res.ok) throw new Error();
      setData(await res.json()); setOffset(nextOffset);
    } catch { setError(true); }
    finally { setLoading(false); }
  }
  useEffect(() => { if (!initial) void load(); }, [initial]);
  return <section id="reviews" className="w-full text-left mt-8 border border-[#E5E7EB] rounded-2xl bg-[#F8FAFC] p-4 sm:p-6 space-y-4" aria-labelledby="reviews-title">
    <h2 id="reviews-title" className="text-lg font-semibold text-[#1F2937]">User reviews</h2>
    {loading && !data && <p role="status" className="text-sm text-gray-500">Loading reviews…</p>}
    {error && <p role="status" className="text-sm text-gray-600">Reviews are temporarily unavailable. The resizing tools still work.</p>}
    {data && <ReviewList data={{...data,reviews:full ? data.reviews : data.reviews.slice(0,3)}} />}
    {full && data && data.count > 12 && <div className="flex gap-3">
      <button disabled={offset===0||loading} type="button" onClick={()=>void load(Math.max(0,offset-12))} className="text-blue-700 underline disabled:text-gray-400">Previous</button>
      <button disabled={offset+12>=data.count||loading} type="button" onClick={()=>void load(offset+12)} className="text-blue-700 underline disabled:text-gray-400">Next</button>
    </div>}
    {!full && <Link href="/reviews" className="inline-block text-sm font-semibold text-blue-700 underline">See all reviews</Link>}
    <div className="border-t border-[#E5E7EB] pt-4"><ReviewForm onSaved={()=>void load()} /></div>
  </section>;
}
