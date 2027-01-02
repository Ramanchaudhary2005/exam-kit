import { ReviewForm } from '@/components/reviews/ReviewForm';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { AllExamsDirectory } from '@/components/home/AllExamsDirectory';
import { SeoBelowFold } from '@/components/seo/SeoBelowFold';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';
import { ExamIntentLinks } from '@/components/seo/ExamIntentLinks';
import { ImageConvertTool } from '@/components/standalone/ImageConvertTool';
import { ImageToPdfTool } from '@/components/standalone/ImageToPdfTool';
import { PdfCompressTool } from '@/components/standalone/PdfCompressTool';
import { DualExamWorkspace } from '@/components/workspace/DualExamWorkspace';
import { ExamWorkspace } from '@/components/workspace/ExamWorkspace';
import { getAllSeoSlugs, getExamCanonicalHrefs, getCanonicalSlugForPage, getPageExamPreset, getSeoPageBySlug } from '@/config/seoPages';
import { SITE_URL } from '@/config/site';
import { getExamById } from '@/data/searchIndex';
import type { ExamPreset } from '@/types/contract';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllSeoSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getSeoPageBySlug(slug);
  if (!page) {
    return { title: 'Page Not Found' };
  }

  const canonicalSlug = getCanonicalSlugForPage(page);

  return {
    title: { absolute: page.metaTitle },
    description: page.metaDescription,
    alternates: {
      canonical: `/${canonicalSlug}`,
    },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}/${canonicalSlug}`,
      siteName: 'ExamResizer',
      title: page.metaTitle,
      description: page.metaDescription,
      locale: 'en_IN',
    },
    twitter: {
      card: 'summary_large_image',
      title: page.metaTitle,
      description: page.metaDescription,
    },
  };
}

export default async function SeoLandingPage({ params }: PageProps) {
  const { slug } = await params;
  const page = getSeoPageBySlug(slug);
  if (!page) {
    notFound();
  }

  const baseExam = page.examId ? getExamById(page.examId) : undefined;
  const singleExam = baseExam ? getPageExamPreset(page, baseExam) : undefined;
  const dualExams = (page.examIds ?? [])
    .map((id) => getExamById(id))
    .filter((e): e is ExamPreset => Boolean(e));

  const examsForTable: ExamPreset[] =
    page.kind === 'exam' && singleExam
      ? [singleExam]
      : page.kind === 'dual_exam'
      ? dualExams
      : [];

  const canonicalSlug = getCanonicalSlugForPage(page);
  const pageLabel = page.kind === 'directory'
    ? 'All Government Exams'
    : page.h1.split('(')[0].trim();
  const breadcrumbItems = page.kind === 'directory'
    ? [{ name: 'Home', path: '/' }, { name: 'All Government Exams', path: '/all-government-exams' }]
    : page.kind === 'exam' || page.kind === 'dual_exam' || page.kind === 'guide'
      ? [{ name: 'Home', path: '/' }, { name: 'All Exams', path: '/all-government-exams' }, { name: pageLabel, path: `/${canonicalSlug}` }]
      : page.kind === 'kb_image'
        ? [{ name: 'Home', path: '/' }, { name: 'Image Resizer', path: '/tools/image-resizer' }, { name: pageLabel, path: `/${page.slug}` }]
        : [{ name: 'Home', path: '/' }, { name: pageLabel, path: `/${page.slug}` }];

  return (
    <div className="flex-1 flex flex-col">
      <BreadcrumbJsonLd items={breadcrumbItems} />
      {/* Ultra-clean Google-style Above-the-Fold Header */}
      <section className="max-w-3xl w-full mx-auto px-4 sm:px-6 pt-5 pb-2 text-center">
        <div className="mb-2 flex items-center justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#6B7280] hover:text-[#1A73E8] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Exams &amp; Tools</span>
          </Link>
        </div>

        <h1 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#1F2937]">
          {page.h1}
        </h1>

        <p className="mt-2 inline-flex items-center justify-center px-3.5 py-1 rounded-full bg-[#F8FAFC] border border-[#E5E7EB] text-[11px] sm:text-xs font-medium text-[#4B5563]">
          {page.heroSpecPill}
        </p>
      </section>

      {page.source && (
        <aside className="max-w-3xl w-full mx-auto px-4 sm:px-6 pt-3">
          <div className="rounded-xl border border-[#BFDBFE] bg-[#F0F7FF] px-4 py-3 text-xs text-[#1E3A8A] leading-relaxed">
            <a className="font-semibold underline" href={page.source.href} target="_blank" rel="noopener noreferrer">{page.source.label}</a>
            {page.additionalSources?.map(source => <a key={source.href} className="block font-semibold underline mt-1" href={source.href} target="_blank" rel="noopener noreferrer">{source.label}</a>)}
            {page.toolNotice && (
              <p className="mt-2 text-[#1E3A8A]">
                {page.toolNotice}{' '}
                <Link href={page.toolNoticeLink?.href ?? "/compress-image-to-20kb"} className="font-semibold underline">{page.toolNoticeLink?.label ?? "Custom 10–20 KB image tool"}</Link>.
              </p>
            )}
            <span className="block">Notice checked {page.source.checked}. {page.kind === 'guide' ? 'Follow the current official portal instructions; no upload preset is provided for this guide.' : 'Follow the live portal instructions for exact file sizes; the tool displays existing exam presets.'}</span>
          </div>
        </aside>
      )}
      {page.kind === 'exam' && singleExam && (
        <ExamIntentLinks exam={singleExam} name={page.searchName} />
      )}

      {/* Focused Interactive Tool Above the Fold */}
      {page.kind === 'exam' && singleExam && (
        <ExamWorkspace
          exam={singleExam}
          focusDocumentKey={page.focusDocumentKey}
          hideTopBanner
        />
      )}

      {page.kind === 'dual_exam' && dualExams.length > 0 && (
        <DualExamWorkspace
          exams={dualExams}
          focusDocumentKey={page.focusDocumentKey}
        />
      )}

      {page.kind === 'kb_image' && (
        <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-5">
          <ImageConvertTool
            defaultMinKB={page.minKB}
            defaultMaxKB={page.maxKB}
            compactHeader
          />
        </div>
      )}

      {page.kind === 'kb_pdf_compress' && (
        <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-5">
          <PdfCompressTool
            defaultMinKB={page.minKB}
            defaultMaxKB={page.maxKB}
            compactHeader
          />
        </div>
      )}

      {page.kind === 'kb_image_to_pdf' && (
        <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-5">
          <ImageToPdfTool
            defaultMinKB={page.minKB}
            defaultMaxKB={page.maxKB}
            compactHeader
          />
        </div>
      )}

      {page.kind === 'directory' && (
        <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-5 pb-10">
          <AllExamsDirectory canonicalHrefs={getExamCanonicalHrefs()} />
        </div>
      )}

      {/* Below-the-Fold SEO: Spec Table, Rejection Reasons, FAQ Accordion & Related Links */}
      <SeoBelowFold page={page} exams={examsForTable} />
      {page.kind !== 'directory' && <section id="review-form" className="mx-auto w-full max-w-3xl px-4 sm:px-6 pb-8 scroll-mt-24"><div className="rounded-xl border border-gray-200 p-4"><ReviewForm /><Link href="/reviews" className="inline-block mt-3 text-sm text-blue-700 underline">Read user reviews</Link></div></section>}
    </div>
  );
}
