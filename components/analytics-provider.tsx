'use client';

import { useEffect } from 'react';
import Script from 'next/script';
import { usePathname, useSearchParams } from 'next/navigation';

type AnalyticsProviderProps = {
  enabled: boolean;
  apiKey?: string;
  host?: string;
};

declare global {
  interface Window {
    posthog?: {
      capture?: (event: string, properties?: Record<string, unknown>) => void;
    } & Record<string, unknown>;
  }
}

export function AnalyticsProvider({ enabled, apiKey, host }: AnalyticsProviderProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const isActive = Boolean(enabled && apiKey);
  const apiHost = host || 'https://us.i.posthog.com';

  useEffect(() => {
    if (!isActive) return;
    if (typeof window === 'undefined') return;
    if (!window.posthog?.capture) return;

    window.posthog.capture('$pageview', {
      $current_url: window.location.href
    });
  }, [isActive, pathname, searchParams]);

  if (!isActive) {
    return null;
  }

  return (
    <Script
      id="posthog-snippet"
      strategy="afterInteractive"
      onLoad={() => {
        if (typeof window === 'undefined') return;
        window.posthog?.capture?.('$pageview', { $current_url: window.location.href });
      }}
      dangerouslySetInnerHTML={{
        __html: `
          !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}var u=e;"undefined"!==typeof a?u=e[a]=[]:a="posthog";u.people=u.people||[];u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e};u.people.toString=function(){return u.toString(1)+".people (stub)"};p="capture identify alias people.set people.set_once people.unset people.increment people.append people.union people.track_charge people.clear_charges people.delete_group people.set_group".split(" ");
          for(r=0;r<p.length;r++)g(u,p[r]);
          e._i.push([i,s,a]);
          e.__SV=1;
          o=t.createElement("script");
          o.type="text/javascript";
          o.async=!0;
          o.src="${apiHost}/static/array.js";
          n=t.getElementsByTagName("script")[0];
          n.parentNode.insertBefore(o,n)
        }}(document,window.posthog||[]);
        posthog.init(${JSON.stringify(apiKey)}, { api_host: ${JSON.stringify(apiHost)}, capture_pageview: false, persistence: 'localStorage' });
        `
      }}
    />
  );
}
