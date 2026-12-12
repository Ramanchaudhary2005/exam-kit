import type { Metadata } from 'next';
import { ToolModeTabs } from '@/components/home/ToolModeTabs';
import { ImageResizerTool } from '@/components/standalone/ImageResizerTool';
import { SITE_URL } from '@/config/site';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';

const title = 'Free Image Resizer in KB & Pixels (JPG)';
const description = 'Resize photos to exact pixels and KB limits, then download instantly. Free, ad-free JPG, PNG and HEIC processing stays in your browser with zero uploads.';
const faqs = [
  { q: 'Can I resize an image to an exact pixel size?', a: 'Yes. Enter a width and height in pixels, or choose a preset such as passport, signature, or square. Lock the aspect ratio to keep proportions while editing.' },
  { q: 'Can I resize a photo to a specific KB limit?', a: 'Yes. Enter a maximum KB value or choose a quick limit. JPG uses quality search to fit the requested range and can pad small outputs to meet a minimum size.' },
  { q: 'Does this image resizer support HEIC and transparent PNG files?', a: 'Yes. iPhone HEIC and HEIF images are decoded in your browser. JPG output can flatten transparent images onto a white background.' },
  { q: 'Are my images uploaded to a server?', a: 'No. Image decoding, resizing, and downloading happen locally in your browser.' },
];

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/tools/image-resizer` },
};

export default function ImageResizerPage() {
  const faqJsonLd = {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: faqs.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  };
  const appJsonLd = {
    '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Free Image Resizer',
    url: `${SITE_URL}/tools/image-resizer`, applicationCategory: 'UtilitiesApplication', operatingSystem: 'All',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' }, description,
  };

  return <>
    <BreadcrumbJsonLd items={[{ name: 'Home', path: '/' }, { name: 'Image Resizer', path: '/tools/image-resizer' }]} />
    <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-7">
      <ToolModeTabs />
      <ImageResizerTool />
    </main>
    <section className="border-t border-[#E5E7EB] bg-[#F8FAFC]/60">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }} />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8 text-sm text-[#374151]">
        <div className="space-y-3"><h2 className="font-display text-lg font-semibold text-[#1F2937]">How to resize an image</h2><ol className="list-decimal list-inside space-y-2 rounded-2xl border border-[#E5E7EB] bg-white p-5"><li>Select a JPG, PNG, WebP, or HEIC photo.</li><li>Choose pixel dimensions, physical units, and an optional KB limit.</li><li>Select Resize Image, preview the result, and download it.</li></ol></div>
        <div className="space-y-3"><h2 className="font-display text-lg font-semibold text-[#1F2937]">Common dimension and file size references</h2><div className="rounded-2xl border border-[#E5E7EB] bg-white overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-[#F8FAFC]"><tr><th className="px-4 py-3">Use</th><th className="px-4 py-3">Common dimensions</th><th className="px-4 py-3">Common size limit</th></tr></thead><tbody className="divide-y divide-[#F3F4F6]"><tr><td className="px-4 py-3">Passport photo</td><td className="px-4 py-3">350 × 450 px</td><td className="px-4 py-3">20–100 KB</td></tr><tr><td className="px-4 py-3">Signature</td><td className="px-4 py-3">140 × 60 px</td><td className="px-4 py-3">20–50 KB</td></tr><tr><td className="px-4 py-3">Square photo</td><td className="px-4 py-3">300 × 300 px</td><td className="px-4 py-3">Up to 100 KB</td></tr></tbody></table></div><p className="text-xs text-[#6B7280]">Always check the current exam notice for its required dimensions and file-size range.</p></div>
        <div className="space-y-3"><h2 className="font-display text-lg font-semibold text-[#1F2937]">Frequently asked questions</h2>{faqs.map(({ q, a }) => <details key={q} className="rounded-2xl border border-[#E5E7EB] bg-white px-5 py-3.5"><summary className="cursor-pointer font-medium text-[#1F2937]">{q}</summary><p className="mt-2 text-[#4B5563] leading-relaxed">{a}</p></details>)}</div>
        <nav aria-label="Popular exam resizers" className="flex flex-wrap gap-2.5"><a className="min-h-[44px] inline-flex items-center px-3.5 rounded-full border border-[#E5E7EB] bg-white text-[#1A73E8]" href="/ssc-photo-signature-resizer">SSC Photo &amp; Signature Resizer</a><a className="min-h-[44px] inline-flex items-center px-3.5 rounded-full border border-[#E5E7EB] bg-white text-[#1A73E8]" href="/upsc-photo-resizer">UPSC Photo Resizer</a><a className="min-h-[44px] inline-flex items-center px-3.5 rounded-full border border-[#E5E7EB] bg-white text-[#1A73E8]" href="/up-police-signature-resizer">UP Police Signature Resizer</a><a className="min-h-[44px] inline-flex items-center px-3.5 rounded-full border border-[#E5E7EB] bg-white text-[#1A73E8]" href="/compress-image-to-20kb">Compress Image to 20KB</a></nav>
      </div>
    </section>
  </>;
}
