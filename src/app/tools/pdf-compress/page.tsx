import type { Metadata } from 'next';
import { ToolModeTabs } from '@/components/home/ToolModeTabs';
import { PdfCompressTool } from '@/components/standalone/PdfCompressTool';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';

export const metadata: Metadata = {
  title: 'PDF Compressor & Merger (Target KB Limit)',
  description:
    'Compress PDF documents under 100 KB, 200 KB, or 300 KB or merge multiple PDFs locally in your browser for UPSC, SSC, and state exam uploads.',
  alternates: { canonical: '/tools/pdf-compress' },
};

export default function PdfCompressPage() {
  return (
    <>
    <BreadcrumbJsonLd items={[{ name: 'Home', path: '/' }, { name: 'PDF Compress', path: '/tools/pdf-compress' }]} />
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-7">
      <ToolModeTabs />
      <PdfCompressTool />
    </div>
    </>
  );
}
