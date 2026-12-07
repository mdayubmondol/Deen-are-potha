import '@/styles/globals.css';
import { Hind_Siliguri, Amiri } from 'next/font/google';
import AppShell from '@/components/layout/AppShell';
import Analytics from '@/components/layout/Analytics';
import { siteConfig } from '@/config/site';
import { getCachedSetting } from '@/server/services/settings.service';
import { DEFAULT_TIME_ZONE, setTimeZone } from '@/lib/timezone';

// Bangla UI font + Arabic font for Quran text (exposed as CSS variables, see tailwind.config.js)
const bangla = Hind_Siliguri({ subsets: ['bengali', 'latin'], weight: ['400', '500', '600', '700'], variable: '--font-bangla', display: 'swap' });
const arabic = Amiri({ subsets: ['arabic'], weight: ['400', '700'], variable: '--font-arabic', display: 'swap' });

export const metadata = {
  metadataBase: new URL(siteConfig.url),
  // Home page: "দীন এর পথে — …"; other pages: "Page | দীন এর পথে"
  title: {
    default: `${siteConfig.name} — ${siteConfig.slogan}`,
    template: `%s | ${siteConfig.shortName}`,
  },
  description: siteConfig.description,
  openGraph: {
    title: `${siteConfig.name} — ${siteConfig.slogan}`,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    locale: 'bn_BD',
    type: 'website',
  },
  // Google Search Console ownership check (<meta name="google-site-verification">)
  verification: { google: siteConfig.analytics?.googleSiteVerification },
};

export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#008c2f' },
    { media: '(prefers-color-scheme: dark)', color: '#070f0a' },
  ],
};

// Every page reads the site timezone per request, so a change in Settings applies immediately
export const dynamic = 'force-dynamic';

// Applies the saved theme (or the system preference) before first paint — no light/dark flash
// Also marks <html class="js"> so scroll-reveal animations only hide content when JS is running
const THEME_SCRIPT = `(function(){document.documentElement.classList.add('js');try{var t=localStorage.getItem('theme');var d=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d);}catch(e){}})();`;

async function readTimeZone() {
  try {
    return (await getCachedSetting('site')).timezone; // cached 60 s — keeps first paint fast
  } catch {
    return DEFAULT_TIME_ZONE; // database unreachable — pages still render
  }
}

export default async function RootLayout({ children }) {
  const timeZone = await readTimeZone();
  setTimeZone(timeZone);

  return (
    <html lang="bn" className={`${bangla.variable} ${arabic.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body suppressHydrationWarning>
        <AppShell timeZone={timeZone}>{children}</AppShell>
        <Analytics />
      </body>
    </html>
  );
}
