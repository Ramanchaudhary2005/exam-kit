export const GA_MEASUREMENT_ID = 'G-XSZVEKHXY3';
export const ANALYTICS_CONSENT_KEY = 'examresizer-analytics-consent';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[][];
    __ga4Initialized?: boolean;
    __ga4LastPagePath?: string;
  }
}

const SAFE_PATHS = new Set([
  '/',
  '/about',
  '/contact-us',
  '/privacy-policy',
  '/terms-and-conditions',
  '/disclaimer',
  '/tools/image-to-pdf',
  '/tools/pdf-to-image',
  '/tools/image-converter',
  '/tools/pdf-compress',
]);

export function safePagePath(pathname: string): string {
  if (SAFE_PATHS.has(pathname)) return pathname;
  if (pathname.startsWith('/exam/')) return '/exam/[exam]';
  if (pathname.startsWith('/tools/')) return '/tools/[tool]';
  return '/[page]';
}

export function pageLocation(pathname: string): string {
  return `https://examresizer.online${safePagePath(pathname)}`;
}
