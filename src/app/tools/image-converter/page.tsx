import type { Metadata } from 'next';
import { ToolModeTabs } from '@/components/home/ToolModeTabs';
import { ImageConvertTool } from '@/components/standalone/ImageConvertTool';

export const metadata: Metadata = {
  title: 'PNG, WebP & HEIC to White-Background JPG Converter',
  description:
    'Convert transparent PNGs, WebP, and iPhone HEIC images to clean white-background JPG with optional KB and DPI settings.',
  alternates: { canonical: '/tools/image-converter' },
};

export default function ImageConverterPage() {
  return (
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-7">
      <ToolModeTabs />
      <ImageConvertTool />
    </div>
  );
}
