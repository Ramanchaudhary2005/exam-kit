import type { MetadataRoute } from 'next';
import { SEO_PAGES, getPrimaryRootSlugForExam } from '@/config/seoPages';
import { SITE_URL } from '@/config/site';
import { EXAMS } from '@/data/searchIndex';

const TOOL_PATHS = [
  '/tools/image-to-pdf',
  '/tools/pdf-to-image',
  '/tools/pdf-compress',
  '/tools/image-converter',
  '/tools/image-resizer',
];

const POLICY_PATHS = [
  '/about',
  '/contact-us',
  '/privacy-policy',
  '/terms-and-conditions',
  '/disclaimer',
];

const TARGETED_SEO_UPDATES = new Set([
  'up-police-signature-resizer',
  'compress-image-to-20kb',
]);

export default function sitemap(): MetadataRoute.Sitemap {
  const homeEntry: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
  ];

  const rootSeoEntries: MetadataRoute.Sitemap = SEO_PAGES.map((page) => ({
    url: `${SITE_URL}/${page.slug}`,
    ...(TARGETED_SEO_UPDATES.has(page.slug) ? { lastModified: '2026-12-12' } : {}),
    changeFrequency: 'weekly',
    priority:
      page.slug === 'up-police-signature-resizer' ? 0.9 : page.isSitelinkHub ? 0.9 : 0.85,
  }));

  const toolEntries: MetadataRoute.Sitemap = TOOL_PATHS.map((path) => ({
    url: `${SITE_URL}${path}`,
    ...(path === '/tools/image-resizer' ? { lastModified: '2026-12-12', priority: 0.9 } : {}),
    changeFrequency: 'monthly',
    ...(path === '/tools/image-resizer' ? {} : { priority: 0.8 }),
  }));

  const policyEntries: MetadataRoute.Sitemap = POLICY_PATHS.map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: 'yearly',
    priority: 0.4,
  }));

  const examEntries: MetadataRoute.Sitemap = EXAMS.filter(
    (exam) => !getPrimaryRootSlugForExam(exam.id),
  ).map((exam) => ({
    url: `${SITE_URL}/exam/${exam.slug}`,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  return [...homeEntry, ...rootSeoEntries, ...toolEntries, ...examEntries, ...policyEntries];
}
