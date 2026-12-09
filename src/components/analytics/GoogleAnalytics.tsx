'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { ANALYTICS_CONSENT_KEY, GA_MEASUREMENT_ID, pageLocation, safePagePath } from './analytics';

type Consent = 'accepted' | 'rejected' | null;

export function GoogleAnalytics() {
  const pathname = usePathname() || '/';
  const [consent, setConsent] = useState<Consent>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return;
    const saved = window.localStorage.getItem(ANALYTICS_CONSENT_KEY);
    if (saved === 'accepted' || saved === 'rejected') setConsent(saved);
    else setShowBanner(true);
  }, []);

  useEffect(() => {
    if (consent !== 'accepted' || process.env.NODE_ENV !== 'production') return;
    const ready = () => setInitialized(true);
    if (window.__ga4Initialized) ready();
    else {
      window.addEventListener('examresizer-ga-ready', ready, { once: true });
      return () => window.removeEventListener('examresizer-ga-ready', ready);
    }
  }, [consent]);

  useEffect(() => {
    const syncConsent = () => {
      const saved = window.localStorage.getItem(ANALYTICS_CONSENT_KEY);
      setConsent(saved === 'accepted' || saved === 'rejected' ? saved : null);
      setShowBanner(!saved);
    };
    window.addEventListener('examresizer-consent-change', syncConsent);
    return () => window.removeEventListener('examresizer-consent-change', syncConsent);
  }, []);

  const saveConsent = useCallback((value: Exclude<Consent, null>) => {
    window.localStorage.setItem(ANALYTICS_CONSENT_KEY, value);
    window.gtag?.('consent', 'update', { analytics_storage: value === 'accepted' ? 'granted' : 'denied' });
    setConsent(value);
    setShowBanner(false);
    window.dispatchEvent(new Event('examresizer-consent-change'));
  }, []);

  useEffect(() => {
    if (consent !== 'accepted' || !initialized || process.env.NODE_ENV !== 'production') return;
    const safePath = safePagePath(pathname);
    if (window.__ga4LastPagePath === safePath) return;
    window.__ga4LastPagePath = safePath;
    window.gtag?.('event', 'page_view', {
      page_path: safePath,
      page_title: 'ExamResizer',
      page_location: pageLocation(pathname),
      page_referrer: '',
    });
  }, [consent, initialized, pathname]);

  if (process.env.NODE_ENV !== 'production') return null;

  return (
    <>
      {consent === 'accepted' && (
        <>
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});window.gtag('js',new Date());var p=location.pathname;var safe=p==='/'||['/about','/contact-us','/privacy-policy','/terms-and-conditions','/disclaimer','/tools/image-to-pdf','/tools/pdf-to-image','/tools/image-converter','/tools/pdf-compress'].includes(p)?p:p.startsWith('/exam/')?'/exam/[exam]':p.startsWith('/tools/')?'/tools/[tool]':'/[page]';window.gtag('config','${GA_MEASUREMENT_ID}',{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,ads_data_redaction:true,url_passthrough:false,page_title:'ExamResizer',page_location:'https://examresizer.online'+safe,page_referrer:''});window.__ga4LastPagePath=safe;window.__ga4Initialized=true;window.gtag('event','page_view',{page_path:safe,page_title:'ExamResizer',page_location:'https://examresizer.online'+safe,page_referrer:''});window.dispatchEvent(new Event('examresizer-ga-ready'));`}
          </Script>
          <Script
            id="ga4-loader"
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
            strategy="afterInteractive"
          />
        </>
      )}
      {showBanner && (
        <aside
          aria-label="Analytics consent"
          className="fixed bottom-3 left-3 right-3 z-[60] mx-auto max-w-3xl rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-lg sm:bottom-5"
        >
          <p className="text-sm text-[#374151]">
            May we use Google Analytics to understand visits and improve ExamResizer? Analytics is optional. Your files and document details are never sent.
            {' '}<a className="text-[#1A73E8] underline" href="/privacy-policy">Privacy Policy</a>
          </p>
          <div className="mt-3 flex justify-end gap-2">
            <button type="button" onClick={() => saveConsent('rejected')} className="rounded-full border border-[#D1D5DB] px-4 py-2 text-sm text-[#374151]">Reject</button>
            <button type="button" onClick={() => saveConsent('accepted')} className="rounded-full bg-[#1A73E8] px-4 py-2 text-sm font-medium text-white">Accept analytics</button>
          </div>
        </aside>
      )}
    </>
  );
}

export function AnalyticsSettings() {
  const [consent, setConsent] = useState<Consent>(null);

  useEffect(() => {
    const read = () => {
      const saved = window.localStorage.getItem(ANALYTICS_CONSENT_KEY);
      setConsent(saved === 'accepted' || saved === 'rejected' ? saved : null);
    };
    read();
    window.addEventListener('examresizer-consent-change', read);
    return () => window.removeEventListener('examresizer-consent-change', read);
  }, []);

  const change = (value: Exclude<Consent, null> | null) => {
    const wasAccepted = window.localStorage.getItem(ANALYTICS_CONSENT_KEY) === 'accepted';
    if (value) window.localStorage.setItem(ANALYTICS_CONSENT_KEY, value);
    else window.localStorage.removeItem(ANALYTICS_CONSENT_KEY);
    window.gtag?.('consent', 'update', { analytics_storage: value === 'accepted' ? 'granted' : 'denied' });
    setConsent(value);
    window.dispatchEvent(new Event('examresizer-consent-change'));
    if (wasAccepted && value !== 'accepted') window.location.reload();
  };

  if (process.env.NODE_ENV !== 'production') return null;
  return (
    <div className="mt-5 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4">
      <p className="text-sm">Analytics consent: {consent === 'accepted' ? 'accepted' : consent === 'rejected' ? 'rejected' : 'not set'}.</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" onClick={() => change('accepted')} className="text-sm text-[#1A73E8] underline">Allow analytics</button>
        <button type="button" onClick={() => change('rejected')} className="text-sm text-[#1A73E8] underline">Reject analytics</button>
        <button type="button" onClick={() => change(null)} className="text-sm text-[#1A73E8] underline">Reset choice</button>
      </div>
    </div>
  );
}
