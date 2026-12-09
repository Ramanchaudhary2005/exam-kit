'use client';

import { Analytics, type BeforeSendEvent } from '@vercel/analytics/next';

interface VercelAnalyticsProps {
  safePaths: string[];
}

export function VercelAnalytics({ safePaths }: VercelAnalyticsProps) {
  const safePathSet = new Set(safePaths);

  function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
    try {
      if (event.type !== 'pageview') return null;

      const url = new URL(event.url, window.location.origin);
      if (url.origin !== window.location.origin || !safePathSet.has(url.pathname)) {
        return null;
      }

      return {
        type: 'pageview',
        url: `${url.origin}${url.pathname}`,
      };
    } catch {
      return null;
    }
  }

  return <Analytics beforeSend={beforeSend} />;
}
