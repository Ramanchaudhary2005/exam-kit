import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { VercelAnalytics } from '@/components/analytics/VercelAnalytics';
import { GoogleAnalytics } from '@/components/analytics/GoogleAnalytics';
import { SEO_PAGES } from '@/config/seoPages';
import { SITE_URL } from '@/config/site';
import { EXAMS } from '@/data/searchIndex';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

const HOME_TITLE = 'Exam Photo & Signature Resizer by Exam Name | ExamResizer';
const HOME_DESCRIPTION =
  'Find your exam photo, signature, image and PDF resizer by exam name: BARC, CDS, JEE, SSC, UPSC, NEET, Banking and Police. Free and private.';
const SOCIAL_IMAGE_URL = 'https://examresizer.online/og-image.png';
const SOCIAL_IMAGE_ALT =
  'ExamResizer: free photo, signature and PDF resizer for SSC, UPSC, NEET, JEE, banking and railway exams.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  referrer: 'origin',
  title: {
    default: HOME_TITLE,
    template: '%s | ExamResizer',
  },
  description: HOME_DESCRIPTION,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'ExamResizer',
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    locale: 'en_IN',
    images: [
      {
        url: SOCIAL_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: SOCIAL_IMAGE_ALT,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [{ url: SOCIAL_IMAGE_URL, alt: SOCIAL_IMAGE_ALT }],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
};

const WEBSITE_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'ExamResizer',
  alternateName: ['examresizer.online', 'ExamResizer Online'],
  url: SITE_URL,
  potentialAction: {
    '@type': 'SearchAction',
    target: `${SITE_URL}/?q={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const analyticsSafePaths = [
    '/',
    '/about',
    '/reviews',
    '/contact-us',
    '/privacy-policy',
    '/terms-and-conditions',
    '/disclaimer',
    '/tools/image-to-pdf',
    '/tools/pdf-to-image',
    '/tools/pdf-compress',
    '/tools/image-converter',
    '/tools/image-resizer',
    ...SEO_PAGES.map((page) => `/${page.slug}`),
    ...EXAMS.map((exam) => `/exam/${exam.slug}`),
  ];

  return (
    <html lang="en" className={`${inter.variable} ${plusJakarta.variable}`}>
      <body className="min-h-screen flex flex-col bg-white text-[#1F2937] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(WEBSITE_JSON_LD) }}
        />
        <Navbar />
        <main className="flex-1 flex flex-col">{children}</main>
        <Footer />
        <VercelAnalytics safePaths={analyticsSafePaths} />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
