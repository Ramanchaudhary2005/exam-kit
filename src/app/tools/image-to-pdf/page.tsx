import type { Metadata } from 'next';
import { ToolModeTabs } from '@/components/home/ToolModeTabs';
import { ImageToPdfTool } from '@/components/standalone/ImageToPdfTool';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';

export const metadata: Metadata = {
  title: 'Images to A4 PDF Converter (Exact KB Target)',
  description:
    'Combine multiple JPG, PNG, or HEIC images into an A4 PDF under exact KB limits for Indian government exam portals. 100% private in your browser.',
  alternates: { canonical: '/tools/image-to-pdf' },
};

export default function ImageToPdfPage() {
  return (
    <>
    <BreadcrumbJsonLd items={[{ name: 'Home', path: '/' }, { name: 'Image to PDF', path: '/tools/image-to-pdf' }]} />
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-7">
      <ToolModeTabs />
      <ImageToPdfTool />
    </div>
    </>
  );
}
