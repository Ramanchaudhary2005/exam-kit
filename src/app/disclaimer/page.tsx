import type { Metadata } from 'next';

export const metadata: Metadata = {
  alternates: { canonical: '/disclaimer' },
  title: 'Disclaimer',
  description: 'Important information about ExamResizer.online exam guidance and file-processing tools.',
};

export default function DisclaimerPage() {
  return (
    <article className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6">
      <header className="space-y-3">
        <p className="text-sm font-medium text-[#1A73E8]">Please review</p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F2937]">Disclaimer</h1>
      </header>

      <div className="space-y-5 leading-7 text-[#4B5563]">
        <p>
          ExamResizer.online is an independent document-preparation utility. It is not a government website and is not affiliated with or endorsed by UPSC, SSC, NTA, a state public service commission, a recruitment board or any other examination authority.
        </p>
        <p>
          Exam details and document requirements are provided for general guidance. Notices and portal requirements can change or differ by exam, post, application stage or candidate. Always rely on the latest official notification and instructions shown in the official application portal.
        </p>
        <p>
          File-processing tools can resize, convert or package documents, but cannot confirm that a document is genuine, complete, readable or acceptable to an exam authority. Review every output before using it, and keep an original copy of important documents.
        </p>
        <p>
          ExamResizer.online does not guarantee that an application will be accepted or that a candidate will be eligible, shortlisted or selected. Application decisions and outcomes are made by the relevant authority.
        </p>
      </div>
    </article>
  );
}
