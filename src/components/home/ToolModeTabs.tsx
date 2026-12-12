'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FileImage, FileOutput, FileSpreadsheet, Minimize2, RefreshCw, Scaling } from 'lucide-react';

const TABS = [
  { href: '/', label: 'Exam Presets', icon: FileSpreadsheet, matchPrefix: '/exam' },
  { href: '/tools/image-to-pdf', label: 'Image to PDF', icon: FileOutput },
  { href: '/tools/pdf-to-image', label: 'PDF to Image', icon: FileImage },
  { href: '/tools/pdf-compress', label: 'PDF Compress', icon: Minimize2 },
  { href: '/tools/image-converter', label: 'JPG Converter', icon: RefreshCw },
  { href: '/tools/image-resizer', label: 'Image Resizer', icon: Scaling },
];

export function ToolModeTabs() {
  const pathname = usePathname();

  return (
    <div
      role="navigation"
      aria-label="Tool modes"
      className="flex flex-wrap items-center justify-center gap-2"
    >
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive =
          tab.href === '/'
            ? pathname === '/' || pathname.startsWith('/exam')
            : pathname === tab.href;

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium border transition-colors ${
              isActive
                ? 'bg-[#1A73E8] text-white border-[#1A73E8]'
                : 'bg-white text-[#374151] border-[#E5E7EB] hover:border-[#1A73E8]/50 hover:text-[#1A73E8]'
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
