import 'server-only';

export interface Review {
  id: string; rating: number; nickname: string; comment: string; tool: string; created_at: string;
}
export interface ReviewData { count: number; average: number; reviews: Review[]; }
export async function reviewsRpc<T>(name: string, body: Record<string, unknown>): Promise<T> {
  const base = process.env.REVIEWS_SUPABASE_URL;
  const key = process.env.REVIEWS_SUPABASE_KEY;
  if (!base || !key) throw new Error('Reviews not configured');
  const headers: Record<string, string> = { apikey: key, 'Content-Type': 'application/json' };
  if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`;
  const res = await fetch(`${base.replace(/\/$/, '')}/rest/v1/rpc/${name}`, {
    method: 'POST', headers, body: JSON.stringify(body), cache: 'no-store',
    signal: AbortSignal.timeout(7000),
  });
  if (!res.ok) throw new Error('Review storage unavailable');
  return res.json() as Promise<T>;
}
export async function readReviews(offset = 0): Promise<ReviewData> {
  return reviewsRpc('examresizer_list_reviews', { p_offset: offset });
}
