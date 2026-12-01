'use client';
import { Suspense, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { appOnlyRoutes } from '@/config/navigation';
import AuthProvider from '@/providers/AuthProvider';
import { setTimeZone } from '@/lib/timezone';
import Navbar from './Navbar';
import Footer from './Footer';
import NavigationProgress from './NavigationProgress';
import BottomNav from './BottomNav';
import LocationProvider from '@/providers/LocationProvider';
import useAutoReveal from '@/hooks/useAutoReveal';

// Records one visit per browser session (Dashboard → Traffic Analytics)
function useVisitorLog(enabled) {
  useEffect(() => {
    if (!enabled) return;
    try {
      if (sessionStorage.getItem('visitor_logged')) return;
    } catch {}
    fetch('/api/visitor/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        referrer: document.referrer || '',
        path: window.location.pathname || '/',
        userAgent: navigator.userAgent || 'Unknown',
      }),
    })
      .then(() => {
        try {
          sessionStorage.setItem('visitor_logged', 'true');
        } catch {}
      })
      .catch(() => {});
  }, [enabled]);
}

// Public pages get Navbar + Footer + phone tab bar and the visitor's location; /dashboard and /login get the auth context instead.
// timeZone comes from the site settings (app/layout.jsx) so dates match the server's rendering.
export default function AppShell({ children, timeZone }) {
  setTimeZone(timeZone);
  const pathname = usePathname() || '/';
  const isAppRoute = appOnlyRoutes.some((route) => pathname.startsWith(route));

  useVisitorLog(!isAppRoute);
  useAutoReveal(pathname, !isAppRoute);

  // useSearchParams inside the progress bar needs its own Suspense boundary
  const progress = (
    <Suspense fallback={null}>
      <NavigationProgress />
    </Suspense>
  );

  if (isAppRoute) {
    return (
      <AuthProvider>
        {progress}
        {children}
      </AuthProvider>
    );
  }

  return (
    <LocationProvider>
      <div className="flex min-h-screen flex-col pb-16 lg:pb-0">
        {progress}
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <BottomNav />
      </div>
    </LocationProvider>
  );
}
