import type { Metadata } from 'next';
import { ToolModeTabs } from '@/components/home/ToolModeTabs';
import { ImageConvertTool } from '@/components/standalone/ImageConvertTool';
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd';

export const metadata: Metadata = {
  title: 'Image to JPG Converter (HEIC, PNG, WebP)',
  description:
    'Convert transparent PNGs, WebP, and iPhone HEIC images to clean white-background JPG with optional KB and DPI settings.',
  alternates: { canonical: '/tools/image-converter' },
};

export default function ImageConverterPage() {
  return (
    <>
    <BreadcrumbJsonLd items={[{ name: 'Home', path: '/' }, { name: 'JPG Converter', path: '/tools/image-converter' }]} />
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-7">
      <ToolModeTabs />
      <ImageConvertTool />
    </div>
    </>
  );
}
