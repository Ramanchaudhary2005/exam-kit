import type { MetadataRoute } from 'next';
import { SEO_PAGES, getPrimaryRootSlugForExam } from '@/config/seoPages';
import { SITE_URL } from '@/config/site';
import { EXAMS } from '@/data/searchIndex';

const TOOL_PATHS = [
  '/tools/image-to-pdf',
  '/tools/pdf-to-image',
  '/tools/pdf-compress',
  '/tools/image-converter',
];

const POLICY_PATHS = [
  '/about',
  '/contact-us',
  '/privacy-policy',
  '/terms-and-conditions',
  '/disclaimer',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const homeEntry: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
  ];

  const rootSeoEntries: MetadataRoute.Sitemap = SEO_PAGES.map((page) => ({
    url: `${SITE_URL}/${page.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: page.isSitelinkHub ? 0.9 : 0.85,
  }));

  const toolEntries: MetadataRoute.Sitemap = TOOL_PATHS.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const policyEntries: MetadataRoute.Sitemap = POLICY_PATHS.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: 'yearly',
    priority: 0.4,
  }));

  const examEntries: MetadataRoute.Sitemap = EXAMS.filter(
    (exam) => !getPrimaryRootSlugForExam(exam.id),
  ).map((exam) => ({
    url: `${SITE_URL}/exam/${exam.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  return [...homeEntry, ...rootSeoEntries, ...toolEntries, ...examEntries, ...policyEntries];
}
