'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    __ga4InitialPath?: string;
  }
}

export function GoogleAnalytics() {
  const pathname = usePathname() || '/';
  const lastTrackedPathRef = useRef(pathname);
  const [scriptReady, setScriptReady] = useState(false);

  useEffect(() => {
    if (!GA_ID || !scriptReady || pathname === lastTrackedPathRef.current || !window.gtag) return;
    window.gtag('config', GA_ID, {
      page_path: pathname,
      page_location: `${window.location.origin}${pathname}`,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    lastTrackedPathRef.current = pathname;
  }, [pathname, scriptReady]);

  if (!GA_ID) return null;

  return (
    <>
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};window.__ga4InitialPath=window.location.pathname;window.gtag('js',new Date());window.gtag('config','${GA_ID}',{page_path:window.__ga4InitialPath,page_location:window.location.origin+window.__ga4InitialPath,allow_google_signals:false,allow_ad_personalization_signals:false});`}
      </Script>
      <Script
        id="ga4-loader"
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
        onReady={() => {
          lastTrackedPathRef.current = window.__ga4InitialPath || pathname;
          setScriptReady(true);
        }}
      />
    </>
  );
}
