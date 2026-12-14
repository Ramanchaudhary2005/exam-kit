import type { Metadata } from 'next';

export const metadata: Metadata = {
  alternates: { canonical: '/terms-and-conditions' },
  title: 'Terms and Conditions',
  description: 'Terms for accessing and using the ExamResizer.online website and tools.',
};

export default function TermsPage() {
  return (
    <article className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <header className="space-y-3">
        <p className="text-sm font-medium text-[#1A73E8]">Using the site</p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F2937]">Terms and Conditions</h1>
        <p className="text-sm text-[#6B7280]">Last updated: December 9, 2026</p>
      </header>

      <div className="space-y-7 leading-7 text-[#4B5563]">
        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-[#1F2937]">Using ExamResizer.online</h2>
          <p>
            By accessing the site, you agree to use its information and tools lawfully and responsibly. You are responsible for the files you select, the way you use the resulting files, and ensuring you have the right to process or submit them.
          </p>
          <p>
            Do not use the site to violate another person’s rights, interfere with the site, or create or submit misleading, altered or fraudulent application documents.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-[#1F2937]">Exam information and results</h2>
          <p>
            Exam guides and processing tools are provided to help prepare documents. They do not replace instructions from an examination authority. Requirements may change, and the authority’s current notice and application portal control. You are responsible for reviewing each output and confirming its content, legibility, format, dimensions and file size before submission.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-[#1F2937]">Availability and changes</h2>
          <p>
            We may update, suspend or remove site features or content as needed. We aim to keep the service useful, but do not promise uninterrupted availability or that every file, device or browser will be supported.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-[#1F2937]">No warranty and limits</h2>
          <p>
            The site is provided on an “as available” basis. To the extent permitted by applicable law, ExamResizer.online makes no guarantee that an output will be accepted by an exam portal, and is not responsible for application rejection, missed deadlines, loss of data or decisions made by an exam authority. Nothing in these terms excludes a right or responsibility that cannot lawfully be excluded.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-[#1F2937]">Contact</h2>
          <p>
            Questions about these terms can be sent to{' '}
            <a className="font-medium text-[#1A73E8] underline underline-offset-2" href="mailto:ramanch7890@gmail.com">
              ramanch7890@gmail.com
            </a>.
          </p>
        </section>
      </div>
    </article>
  );
}
