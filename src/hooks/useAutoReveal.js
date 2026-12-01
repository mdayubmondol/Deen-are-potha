'use client';
import { useEffect } from 'react';

// Site-wide scroll animation: every top-level <section> (and anything marked data-reveal) below the
// fold fades up as it scrolls into view. Things already on screen are left alone (no flash), and
// nothing moves when the visitor prefers reduced motion. Re-runs on each page change, and whenever a page
// that rebuilds its own content dispatches window 'reveal:refresh'.
export default function useAutoReveal(pathname, enabled = true) {
  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const main = document.querySelector('main');
    if (!main) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.setAttribute('data-shown', '');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }
    );

    let frame;
    const scan = () => {
      const fold = window.innerHeight * 0.92;
      main.querySelectorAll('section, [data-reveal]').forEach((el) => {
        if (el.classList.contains('reveal')) return; // already handled by <Reveal>
        // Only the outermost section animates; nested ones ride along with it
        const outer = el.parentElement?.closest('section, [data-reveal]');
        if (outer && main.contains(outer)) return;
        if (el.getBoundingClientRect().top < fold) return;
        el.classList.add('reveal');
        observer.observe(el);
      });
    };
    // Wait a frame so the new page is in the DOM
    const rescan = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(scan);
    };
    rescan();
    window.addEventListener('reveal:refresh', rescan);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('reveal:refresh', rescan);
      observer.disconnect();
    };
  }, [pathname, enabled]);
}
