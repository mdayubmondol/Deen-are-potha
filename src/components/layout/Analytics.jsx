'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { siteConfig } from '@/config/site';

const { googleAnalyticsId: GA_ID, metaPixelId: PIXEL_ID } = siteConfig.analytics || {};

// Google Analytics 4 + Meta Pixel for the public site.
// strategy="lazyOnload": the scripts are fetched only after the page has fully loaded (browser idle),
// so they never slow down the first paint. The admin dashboard is not tracked.
export default function Analytics() {
  const pathname = usePathname() || '/';
  const tracked = !pathname.startsWith('/dashboard');
  const first = useRef(true);

  // Client-side navigation: GA4 counts history changes itself (enhanced measurement);
  // the Pixel needs a PageView per route change. The first view is sent by the init script.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (tracked && typeof window.fbq === 'function') window.fbq('track', 'PageView');
  }, [pathname, tracked]);

  if (!tracked || process.env.NODE_ENV !== 'production') return null;

  return (
    <>
      {GA_ID && (
        <>
          <Script id="ga4-src" src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="lazyOnload" />
          <Script id="ga4-init" strategy="lazyOnload">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
          </Script>
        </>
      )}
      {PIXEL_ID && (
        <>
          <Script id="meta-pixel" strategy="lazyOnload">
            {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${PIXEL_ID}');fbq('track','PageView');`}
          </Script>
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img height="1" width="1" style={{ display: 'none' }} alt="" src={`https://www.facebook.com/tr?id=${PIXEL_ID}&ev=PageView&noscript=1`} />
          </noscript>
        </>
      )}
    </>
  );
}
