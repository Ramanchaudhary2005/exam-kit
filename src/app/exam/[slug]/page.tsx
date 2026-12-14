import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import {
  getCanonicalPathForExam,
} from '@/config/seoPages';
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
  if (slug === 'cds' || slug === 'cdse') return { redirectHref: '/cds-photo-signature-resizer' };
  const direct = getExamBySlug(slug);
  if (direct) return { redirectHref: getCanonicalPathForExam(direct.id) };

  const byId = getExamById(slug.replace(/-/g, '_'));
  if (byId) return { redirectHref: getCanonicalPathForExam(byId.id) };

  const query = slug.replace(/-/g, ' ');
  const aliasMatch = resolveAlias(query) ?? searchExams(query, 1)[0]?.exam;
  if (aliasMatch) {
    return { redirectHref: getCanonicalPathForExam(aliasMatch.id) };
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
  return EXAMS.map((e) => ({ slug: e.slug }));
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
  const canonical = getCanonicalPathForExam(exam.id);

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      type: 'website',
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
    permanentRedirect(redirectHref);
  }
  if (!exam) {
    notFound();
  }

  return permanentRedirect(getCanonicalPathForExam(exam.id));
}
