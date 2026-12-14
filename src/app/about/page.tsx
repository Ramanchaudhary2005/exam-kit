import type { Metadata } from 'next';

export const metadata: Metadata = {
  alternates: { canonical: '/about' },
  title: 'About Us',
  description: 'Learn about ExamResizer.online and its browser-based tools for preparing exam documents.',
};

export default function AboutPage() {
  return (
    <article className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6">
      <header className="space-y-3">
        <p className="text-sm font-medium text-[#1A73E8]">ExamResizer.online</p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F2937]">About Us</h1>
        <p className="text-lg text-[#4B5563]">Practical document tools for exam applications.</p>
      </header>

      <div className="space-y-5 leading-7 text-[#4B5563]">
        <p>
          ExamResizer.online helps candidates prepare photographs, signatures, scanned documents and other files for online exam applications. The site brings common image and PDF tasks together with exam-specific guidance so candidates can spend less time adjusting files by hand.
        </p>
        <p>
          Available tools can resize and convert images, prepare PDFs, and package completed files for download. Exam guides summarize document formats, dimensions and size limits that may be useful while preparing an application.
        </p>
        <p>
          We aim to make these steps clear and accessible. Requirements can differ between exams, application stages and official notices, so candidates should always check the current instructions from the relevant exam authority before submitting a document.
        </p>
        <p>
          ExamResizer.online is an independent utility and is not operated by, affiliated with, or endorsed by a government department, examination board or recruitment agency.
        </p>
      </div>
    </article>
  );
}
