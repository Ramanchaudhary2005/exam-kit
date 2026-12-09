import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { ExamWorkspace } from '@/components/workspace/ExamWorkspace';
import {
  getCanonicalExamHref,
  getPrimaryRootSlugForExam,
} from '@/config/seoPages';
import { SITE_URL } from '@/config/site';
import {
  EXAMS,
  getExamById,
  getExamBySlug,
  resolveAlias,
  searchExams,
} from '@/data/searchIndex';
import type { ExamPreset } from '@/types/contract';

interface PageProps {
  params: Promise<{ slug: string }>;
}

function findExamOrRedirectTarget(slug: string): { exam?: ExamPreset; redirectHref?: string } {
  const direct = getExamBySlug(slug);
  if (direct) {
    const primary = getPrimaryRootSlugForExam(direct.id);
    if (primary) return { redirectHref: `/${primary}` };
    return { exam: direct };
  }

  const byId = getExamById(slug.replace(/-/g, '_'));
  if (byId) return { redirectHref: getCanonicalExamHref(byId.id) };

  const query = slug.replace(/-/g, ' ');
  const aliasMatch = resolveAlias(query) ?? searchExams(query, 1)[0]?.exam;
  if (aliasMatch) {
    return { redirectHref: getCanonicalExamHref(aliasMatch.id) };
  }
  return {};
}

function buildSeoTitle(exam: ExamPreset): string {
  const docLabels = Object.values(exam.documents)
    .slice(0, 3)
    .map((d) => d.label.replace('Passport ', '').replace(' Impression', ''));
  const photo = exam.documents.photo ?? Object.values(exam.documents)[0];
  const kbHint =
    photo?.sizeKB?.min != null && photo?.sizeKB?.max != null
      ? ` (${photo.sizeKB.min}–${photo.sizeKB.max} KB Exact)`
      : '';
  return `${exam.name} ${docLabels.join(', ')} Resizer${kbHint}`;
}

export async function generateStaticParams() {
  return EXAMS.filter((e) => !getPrimaryRootSlugForExam(e.id)).map((e) => ({
    slug: e.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { exam } = findExamOrRedirectTarget(slug);
  if (!exam) {
    return { title: 'Exam Not Found' };
  }

  const title = buildSeoTitle(exam);
  const docNames = Object.values(exam.documents)
    .map((d) => d.label)
    .join(', ');
  const description = `Resize and optimize ${docNames} for ${exam.name} (${exam.aliases.slice(0, 4).join(', ')}). Exact KB, pixel dimensions, A4 PDF, and DPI locally in your browser.`;
  const canonical = getCanonicalExamHref(exam.id);

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}${canonical}`,
      siteName: 'ExamResizer',
      title: `${title} | ExamResizer`,
      description,
      locale: 'en_IN',
    },
  };
}

export default async function ExamPage({ params }: PageProps) {
  const { slug } = await params;
  const { exam, redirectHref } = findExamOrRedirectTarget(slug);

  if (redirectHref) {
    redirect(redirectHref);
  }
  if (!exam) {
    notFound();
  }

  return <ExamWorkspace exam={exam} />;
}
