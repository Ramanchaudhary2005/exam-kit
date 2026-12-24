import { NextRequest, NextResponse } from 'next/server';
import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { readReviews, reviewsRpc } from '@/lib/reviews-server';
import { getSeoPageBySlug } from '@/config/seoPages';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const response = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
export async function GET(req: NextRequest) {
  const offset = Number(req.nextUrl.searchParams.get('offset') ?? 0);
  if (!Number.isInteger(offset) || offset < 0 || offset > 10000) return response({ error: 'Invalid page' }, 400);
  try { return response(await readReviews(offset)); }
  catch { return response({ error: 'Reviews are temporarily unavailable.' }, 503); }
}
const general = new Map([
  ['/', 'ExamResizer'], ['/reviews', 'ExamResizer'],
  ['/tools/image-resizer', 'Image resizer'], ['/tools/image-converter', 'Image converter'],
  ['/tools/pdf-compress', 'PDF compressor'], ['/tools/image-to-pdf', 'Image to PDF'],
  ['/tools/pdf-to-image', 'PDF to image'],
]);
function toolLabel(path: unknown) {
  if (typeof path !== 'string' || path.length > 150) return 'ExamResizer';
  if (general.has(path)) return general.get(path)!;
  const page = /^\/[a-z0-9-]+$/.test(path) ? getSeoPageBySlug(path.slice(1)) : undefined;
  return page && page.kind !== 'directory' ? page.h1.slice(0, 120) : 'ExamResizer';
}
function unsafeText(text: string) {
  return /https?:|www\.|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+?\d[\d\s().-]{7,}\d)|[<>]|[\x00-\x08\x0b\x0c\x0e-\x1f]/i.test(text);
}
export async function POST(req: NextRequest) {
  const origin = req.headers.get('origin');
  const host = req.headers.get('host');
  if (!origin || !host) return response({ error: 'Open ExamResizer to submit a review.' }, 403);
  try { if (new URL(origin).host !== host) return response({ error: 'Invalid origin.' }, 403); }
  catch { return response({ error: 'Invalid origin.' }, 403); }
  if (!req.headers.get('content-type')?.startsWith('application/json')) return response({ error: 'Invalid request.' }, 415);
  if (Number(req.headers.get('content-length') ?? 0) > 4096) return response({ error: 'Review is too long.' }, 413);
  let body;
  try {
    const raw = await req.text();
    if (raw.length > 4096) return response({ error: 'Review is too long.' }, 413);
    body = JSON.parse(raw);
  } catch { return response({ error: 'Invalid review.' }, 400); }
  if (!body || typeof body !== 'object' || !Number.isInteger(body.rating) || body.rating < 1 || body.rating > 5 ||
      typeof body.nickname !== 'string' || typeof body.comment !== 'string' || body.website !== '') return response({ error: 'Please choose a star rating.' }, 400);
  const nickname = body.nickname.trim(), comment = body.comment.trim();
  if (nickname.length > 40 || comment.length > 500 || unsafeText(nickname) || unsafeText(comment))
    return response({ error: 'Please remove contact details, links or markup and keep your review short.' }, 400);
  const key = process.env.REVIEWS_SUPABASE_KEY;
  // On Vercel use its trusted forwarding header; never persist the address itself.
  const ip = (req.headers.get('x-vercel-forwarded-for') ?? (process.env.NODE_ENV === 'development' ? '127.0.0.1' : '')).split(',')[0].trim();
  if (!key || !isIP(ip)) return response({ error: 'Reviews are temporarily unavailable.' }, 503);
  const hash = createHmac('sha256', key).update(`${new Date().toISOString().slice(0,10)}:${ip}`).digest('hex');
  try {
    const result = await reviewsRpc<{ limited?: boolean; id?: string }>('examresizer_submit_review', {
      p_rating: body.rating, p_nickname: nickname, p_comment: comment, p_tool: toolLabel(body.path), p_visitor_hash: hash,
    });
    if (result.limited) return response({ error: 'Too many submissions today. Thanks for your feedback!' }, 429);
    if (!result.id) throw new Error('Missing review ID');
    return response({ success: true }, 201);
  } catch { return response({ error: 'Could not save your review. Please try again later.' }, 503); }
}
