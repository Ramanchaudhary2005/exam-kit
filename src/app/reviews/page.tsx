import type { Metadata } from 'next';
import { ReviewsPanel } from '@/components/reviews/ReviewsPanel';
import { readReviews } from '@/lib/reviews-server';
import { SITE_URL } from '@/config/site';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'ExamResizer User Reviews',
  description: 'Read genuine ratings and share your own experience using ExamResizer online.',
  alternates: { canonical: '/reviews' },
};
export default async function ReviewsPage() {
  const data = await readReviews().catch(()=>null);
  const jsonLd = data && data.count > 0 ? {
    '@context':'https://schema.org', '@type':'SoftwareApplication', name:'ExamResizer',
    url:SITE_URL, operatingSystem:'Web browser', applicationCategory:'UtilitiesApplication',
    offers:{'@type':'Offer',price:0,priceCurrency:'INR'},
    aggregateRating:{'@type':'AggregateRating', ratingValue:data.average, ratingCount:data.count, bestRating:5,worstRating:1},
  } : null;
  return <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
    {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd).replace(/</g,'\\u003c')}} />}
    <h1 className="text-2xl font-semibold">ExamResizer user feedback</h1>
    <p className="mt-2 text-sm text-gray-600">Honest feedback helps us improve our free browser-based tools. Ratings are submitted by users; no login needed.</p>
    <ReviewsPanel initial={data} full />
  </div>;
}
