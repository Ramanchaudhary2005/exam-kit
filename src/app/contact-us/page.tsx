import type { Metadata } from 'next';

export const metadata: Metadata = {
  alternates: { canonical: '/contact-us' },
  title: 'Contact Us',
  description: 'Contact the ExamResizer.online team with questions, corrections or feedback.',
};

export default function ContactPage() {
  return (
    <article className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6">
      <header className="space-y-3">
        <p className="text-sm font-medium text-[#1A73E8]">We’re here to help</p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F2937]">Contact Us</h1>
      </header>

      <div className="space-y-5 leading-7 text-[#4B5563]">
        <p>
          Send us questions about using ExamResizer.online, feedback about the site, or a correction to an exam document guide. Please include the relevant exam and document type so we can understand your message.
        </p>
        <p>
          Email:{' '}
          <a className="font-medium text-[#1A73E8] underline underline-offset-2" href="mailto:ramanch7890@gmail.com">
            ramanch7890@gmail.com
          </a>
        </p>
        <p>
          For application deadlines, eligibility decisions, accepted documents or portal problems, contact the exam authority directly. We cannot access or change an exam application on your behalf.
        </p>
      </div>
    </article>
  );
}
