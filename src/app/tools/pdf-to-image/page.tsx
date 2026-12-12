import type { Metadata } from 'next';
import { ToolModeTabs } from '@/components/home/ToolModeTabs';
import { PdfToImageTool } from '@/components/standalone/PdfToImageTool';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';

export const metadata: Metadata = {
  title: 'PDF to JPG Converter (Supports Locked PDFs)',
  description:
    'Convert PDF pages to high-quality white-background JPG images locally in your browser. Supports password-protected e-Aadhaar and exam PDFs.',
  alternates: { canonical: '/tools/pdf-to-image' },
};

export default function PdfToImagePage() {
  return (
    <>
    <BreadcrumbJsonLd items={[{ name: 'Home', path: '/' }, { name: 'PDF to Image', path: '/tools/pdf-to-image' }]} />
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-7">
      <ToolModeTabs />
      <PdfToImageTool />
    </div>
    </>
  );
}
