'use client';
import { useEffect, useRef } from 'react';
import FAJR_HTML from './markup';
import initFajr from './tracker';
import './fajr.css';

// Body of /fajr: server-rendered HTML, made interactive by tracker.js once mounted.
export default function FajrPage() {
  const ref = useRef(null);

  useEffect(() => {
    // Fresh markup on every mount so no listeners from an earlier mount (Strict Mode, back/forward) stay attached
    ref.current.innerHTML = FAJR_HTML;
    const cleanup = initFajr();
    // The rebuilt sections need the site-wide scroll animation again
    window.dispatchEvent(new Event('reveal:refresh'));
    return cleanup;
  }, []);

  return <div ref={ref} className="fajr-page bg-[#f8faf9] leading-relaxed text-slate-900" dangerouslySetInnerHTML={{ __html: FAJR_HTML }} />;
}
