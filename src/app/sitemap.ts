import type { MetadataRoute } from 'next';
import { SEO_PAGES, getCanonicalSlugForPage } from '@/config/seoPages';
import { SITE_URL } from '@/config/site';

const TOOL_PATHS = [
  '/tools/image-to-pdf',
  '/tools/pdf-to-image',
  '/tools/pdf-compress',
  '/tools/image-converter',
  '/tools/image-resizer',
];

const POLICY_PATHS = [
  '/about',
  '/reviews',
  '/contact-us',
  '/privacy-policy',
  '/terms-and-conditions',
  '/disclaimer',
];

const TARGETED_SEO_UPDATES = new Set([
  'up-police-signature-resizer',
  'compress-image-to-20kb',
]);
const DEC_29_EXAMS = new Set(['crpf-paramedical-photo-signature-resizer', 'eastern-railway-apprentice-photo-signature-resizer', 'tgpsc-technical-photo-signature-resizer', 'kea-agriculture-photo-signature-resizer']);

const DEC_30_EXAMS = new Set(["uiic-assistant-photo-signature-resizer", "madras-high-court-photo-signature-resizer", "jkssb-si-signature-resizer"]);

const JAN_02_UPDATES = new Set(['upsssc-assistant-deputy-controller-2027-otr-guide', 'hssc-image-resizer', 'indian-navy-ssc-officer-photo-document-guide']);

const JAN_01_UPDATES = new Set(['jkssb-junior-assistant-signature-resizer', 'npcil-maps-photo-signature-resizer', 'dsssb-image-resizer', 'ssc-photo-signature-resizer', 'compress-image-to-20kb', 'compress-image-to-50kb', 'resize-image-to-100kb', 'up-police-si-asi-signature-resizer', 'barc-photo-signature-resizer', 'cuet-pg-photo-signature-resizer', 'oicl-ao-photo-signature-resizer', 'compress-pdf-to-100kb', 'compress-pdf-to-200kb']);

const DEC_31_EXAMS = new Set(["oicl-ao-photo-signature-resizer", "jkssb-constable-signature-resizer", "up-police-si-asi-signature-resizer"]);

export default function sitemap(): MetadataRoute.Sitemap {
  const homeEntry: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: '2027-01-02',
      changeFrequency: 'weekly',
      priority: 1.0,
    },
  ];

  const canonicalSeoPages = SEO_PAGES.filter((page) =>
    getCanonicalSlugForPage(page) === page.slug,
  );
  const rootSeoEntries: MetadataRoute.Sitemap = canonicalSeoPages.map((page) => ({
    url: `${SITE_URL}/${page.slug}`,
    ...(JAN_02_UPDATES.has(page.slug) ? { lastModified: '2027-01-02' } : JAN_01_UPDATES.has(page.slug) ? { lastModified: '2027-01-01' } : page.kind === 'exam' ? { lastModified: DEC_31_EXAMS.has(page.slug) ? '2026-12-31' : DEC_30_EXAMS.has(page.slug) ? '2026-12-30' : DEC_29_EXAMS.has(page.slug) ? '2026-12-29' : '2026-12-15' } : TARGETED_SEO_UPDATES.has(page.slug) ? { lastModified: '2026-12-12' } : {}),
    changeFrequency: 'weekly',
    priority:
      page.slug === 'up-police-signature-resizer' ? 0.9 : page.isSitelinkHub ? 0.9 : 0.85,
  }));

  const toolEntries: MetadataRoute.Sitemap = TOOL_PATHS.map((path) => ({
    url: `${SITE_URL}${path}`,
    ...(path === '/tools/image-resizer' ? { lastModified: '2026-12-12', priority: 0.9 } : {}),
    changeFrequency: 'monthly',
    ...(path === '/tools/image-resizer' ? {} : { priority: 0.85 }),
  }));

  const policyEntries: MetadataRoute.Sitemap = POLICY_PATHS.map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: 'yearly',
    priority: 0.4,
  }));

  return [...homeEntry, ...rootSeoEntries, ...toolEntries, ...policyEntries];
}
