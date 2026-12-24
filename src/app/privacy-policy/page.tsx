import type { Metadata } from 'next';

export const metadata: Metadata = {
  alternates: { canonical: '/privacy-policy' },
  title: 'Privacy Policy',
  description: 'How ExamResizer.online handles information and files when you use the site.',
};

export default function PrivacyPolicyPage() {
  return (
    <article className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <header className="space-y-3">
        <p className="text-sm font-medium text-[#1A73E8]">Your information</p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F2937]">Privacy Policy</h1>
        <p className="text-sm text-[#6B7280]">Last updated: December 25, 2026</p>
      </header>

      <div className="space-y-7 leading-7 text-[#4B5563]">
        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-[#1F2937]">Files you choose</h2>
          <p>
            Image and PDF processing on ExamResizer.online runs 100% locally in your browser. The site reads a file you select on your device and processes it there using browser features such as canvas and locally loaded processing libraries. The application does not upload your photos, signatures, or PDFs to any server. Your source files and generated results remain in your browser session unless you choose to save or share them yourself.
          </p>
          <p>
            The site may create temporary browser object URLs to display previews or prepare downloads. These are used by your browser and are released by the site when they are no longer needed. We do not provide an account or a server-side file storage feature.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-[#1F2937]">Information sent when you contact us</h2>
          <p>
            If you email us, we receive the email address and the message content you choose to send. We use that information to respond and address your request. Avoid including identity documents, passwords or other sensitive information in your message unless it is necessary.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-[#1F2937]">Optional public user reviews</h2>
          <p>When you submit a review, your rating, optional nickname and comment, tool name, and submission date are stored in our Supabase database and displayed publicly. Do not include contact information, identifiers or sensitive information. We may hide spam, abuse or personal information irrespective of rating. You can request removal through our contact email.</p>
          <p>To reduce repeated submissions, the server uses a keyed, day-specific hash of the network address; it does not save the raw address in the review database. Expired rate-limit entries are removed on subsequent submissions. Files, filenames and document contents are never included with reviews.</p>
        </section>
        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-[#1F2937]">Website delivery and technical data</h2>
          <p>
            Your browser must request the site’s pages and resources from its hosting infrastructure. The hosting provider may process ordinary technical request information, such as network and browser details, to deliver and protect the website under its own policies. ExamResizer does not control the provider’s infrastructure logs.
          </p>
          <p>
            ExamResizer uses Vercel Analytics for aggregate page visits and, when configured, Google Analytics 4 (GA4) for aggregate page visits and tool usage. GA4 is loaded only when the site has a measurement ID configured. Page-view paths do not include query strings or fragments. The browser referrer policy limits referrer information to the referring site’s origin. Tool events contain only the tool name and exam ID; selected files, file contents, filenames, form values, email addresses, tokens, and other personal information are not sent. Google Analytics may use browser identifiers or cookies according to Google’s service and your browser settings.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-[#1F2937]">Your choices and questions</h2>
          <p>
            You choose which files to open, process, download or share. You can close the page or remove a selected file from the tool to end its use in that browser session. For privacy questions, contact{' '}
            <a className="font-medium text-[#1A73E8] underline underline-offset-2" href="mailto:ramanch7890@gmail.com">
              ramanch7890@gmail.com
            </a>.
          </p>
        </section>
      </div>
    </article>
  );
}
