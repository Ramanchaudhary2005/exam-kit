'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Lock, Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

const PRIMARY_LINKS = [
  { href: '/all-government-exams', label: 'All Government Exams' },
  { href: '/tools/image-to-pdf', label: 'Image to PDF' },
  { href: '/tools/pdf-to-image', label: 'PDF to Image' },
  { href: '/tools/pdf-compress', label: 'PDF Compress' },
  { href: '/tools/image-converter', label: 'JPG Converter' },
  { href: '/tools/image-resizer', label: 'Image Resizer' },
];

const SITELINK_HUBS = [
  { href: '/ssc-photo-signature-resizer', label: 'SSC Photo & Signature Resizer' },
  { href: '/upsc-photo-resizer', label: 'UPSC Photo Resizer' },
  { href: '/neet-jee-photo-resizer', label: 'NEET & JEE Photo Resizer' },
  { href: '/compress-image-to-20kb', label: 'Compress Image to 20KB' },
  { href: '/banking-exam-resizer', label: 'Banking Exam Resizer' },
  { href: '/all-government-exams', label: 'All Government Exams' },
];

export function Navbar() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E5E7EB]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={drawerOpen}
            className="lg:hidden p-1.5 -ml-1.5 rounded-lg text-[#4B5563] hover:bg-gray-100"
          >
            {drawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link
            href="/"
            className="inline-flex items-center shrink-0 hover:opacity-90 transition-opacity"
          >
            <BrandLogo size="sm" />
          </Link>
        </div>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1"
        >
          {PRIMARY_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#E8F0FE] text-[#1A73E8]'
                    : 'text-[#4B5563] hover:text-[#1F2937] hover:bg-gray-100'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#E5E7EB] bg-[#F8FAFC] text-[11px] font-medium text-[#4B5563] shrink-0">
          <Lock className="w-3 h-3 text-[#1A73E8]" />
          <span className="hidden sm:inline">100% Private • Offline in Browser</span>
          <span className="sm:hidden">Offline • Private</span>
        </div>
      </div>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="lg:hidden border-t border-[#E5E7EB] bg-white px-4 py-3 space-y-3 shadow-md">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] mb-1.5">
              Popular Exam Hubs
            </p>
            <div className="grid grid-cols-1 gap-1">
              {SITELINK_HUBS.map((hub) => (
                <Link
                  key={hub.href}
                  href={hub.href}
                  onClick={() => setDrawerOpen(false)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium ${
                    pathname === hub.href
                      ? 'bg-[#E8F0FE] text-[#1A73E8]'
                      : 'text-[#374151] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {hub.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-[#F3F4F6]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] mb-1.5">
              PDF &amp; Image Utilities
            </p>
            <div className="flex flex-wrap gap-1.5">
              {PRIMARY_LINKS.slice(1).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className="min-h-[44px] px-3 py-2 inline-flex items-center rounded-full text-xs font-medium border border-[#E5E7EB] text-[#374151]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
