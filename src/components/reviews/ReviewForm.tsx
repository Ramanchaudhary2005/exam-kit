'use client';
import { useState } from 'react';
import { usePathname } from 'next/navigation';

export function ReviewForm({ onSaved }: { onSaved?: () => void }) {
  const pathname = usePathname();
  const [rating, setRating] = useState(0);
  const [nickname, setNickname] = useState('');
  const [comment, setComment] = useState('');
  const [website, setWebsite] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [saved, setSaved] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!rating || busy) return;
    setBusy(true); setMessage('');
    try {
      const res = await fetch('/api/reviews', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ rating, nickname, comment, website, path: pathname }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit review.');
      setSaved(true); setMessage('Thank you! Your review has been published.');
      onSaved?.();
    } catch (e) { setMessage(e instanceof Error ? e.message : 'Could not submit review.'); }
    finally { setBusy(false); }
  }
  if (saved) return <p role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-green-800 text-sm">{message}</p>;
  return <form onSubmit={submit} className="space-y-3 text-left">
    <fieldset>
      <legend className="text-sm font-semibold text-[#1F2937]">How was your experience? / आपका अनुभव कैसा रहा?</legend>
      <div className="flex gap-1 mt-2" role="radiogroup" aria-label="Rating">
      {[1,2,3,4,5].map(n => <label key={n} className="relative cursor-pointer">
        <input className="peer sr-only" type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} required />
        <span className={`block rounded-lg px-2 py-1 text-3xl peer-focus-visible:ring-2 peer-focus-visible:ring-blue-600 ${n <= rating ? 'text-amber-500' : 'text-gray-300'}`} aria-hidden="true">★</span>
        <span className="sr-only">{n} {n === 1 ? 'star' : 'stars'}</span>
      </label>)}</div>
    </fieldset>
    <label className="block text-xs font-medium text-[#374151]">Nickname (optional)
      <input maxLength={40} value={nickname} onChange={e=>setNickname(e.target.value)} className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" placeholder="Anonymous" />
    </label>
    <label className="block text-xs font-medium text-[#374151]">Your review (optional)
      <textarea maxLength={500} value={comment} onChange={e=>setComment(e.target.value)} rows={3} className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm resize-y" placeholder="What worked well? What could we improve?" />
    </label>
    <div aria-hidden="true" className="absolute -left-[9999px]"><label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={e=>setWebsite(e.target.value)} /></label></div>
    <p className="text-xs text-[#6B7280]">Your rating, nickname (if supplied), comment and tool will be public. Please don't include personal information. No login required. <a href="/privacy-policy" className="underline">Privacy policy</a>.</p>
    <button disabled={!rating || busy} className="bg-[#1A73E8] text-white px-4 py-2 rounded-lg font-semibold text-sm disabled:opacity-50" type="submit">{busy ? 'Submitting…' : 'Publish review'}</button>
    {message && <p role="alert" className="text-sm text-red-700">{message}</p>}
  </form>;
}
