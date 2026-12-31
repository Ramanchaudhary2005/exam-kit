import Link from 'next/link';
import { Lock } from 'lucide-react';

const SITELINK_HUBS = [
  { href: '/ssc-photo-signature-resizer', label: 'SSC Photo & Signature Resizer' },
  { href: '/upsc-photo-resizer', label: 'UPSC Photo & Signature Resizer' },
  { href: '/cds-photo-signature-resizer', label: 'CDS Photo & Signature Resizer' },
  { href: '/neet-jee-photo-resizer', label: 'NEET & JEE Photo Resizer' },
  { href: '/compress-image-to-20kb', label: 'Compress Image to 20KB' },
  { href: '/banking-exam-resizer', label: 'Banking Exam Resizer' },
  { href: '/all-government-exams', label: 'All Government Exams' },
  { href: '/tools/image-resizer', label: 'Image Resizer' },
  { href: '/reviews', label: 'User Reviews' },
  { href: '/about', label: 'About Us' },
  { href: '/contact-us', label: 'Contact Us' },
  { href: '/privacy-policy', label: 'Privacy Policy' },
  { href: '/terms-and-conditions', label: 'Terms and Conditions' },
  { href: '/disclaimer', label: 'Disclaimer' },
];

export function Footer() {
  return (
    <footer className="border-t border-[#E5E7EB] bg-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 space-y-3">
        <nav
          aria-label="Site links"
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-[#4B5563]"
        >
          {SITELINK_HUBS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex min-h-11 items-center hover:text-[#1557B0] transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center justify-center text-xs text-[#6B7280] text-center">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#1A73E8] shrink-0" />
            <span>
              ExamResizer — Files processed privately in your browser. Cross-check the latest official exam notification before final upload.
            </span>
          </span>
        </div>
      </div>
    </footer>
  );
}
