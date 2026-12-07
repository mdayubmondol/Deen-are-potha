// Central place for the site identity. Edit here — every page reads from this file.
export const siteConfig = {
  name: 'দীন এর পথে',
  shortName: 'দীন এর পথে',
  tagline: 'নামাজ, কুরআন, হাদিস ও দোয়া — এক জায়গায়',
  // Used in the browser-tab / search-result title of the home page and in link previews
  slogan: 'নামাজের সময়, কুরআন, হাদিস ও দোয়া',
  description:
    'দীন এর পথে — লাইভ নামাজের সময়সূচী, হিজরি তারিখ, বাংলা অনুবাদসহ আল-কুরআন ও তিলাওয়াত, সহীহ হাদীস, দোয়া, আল্লাহর ৯৯ নাম, যাকাত ক্যালকুলেটর, তাসবিহ এবং দ্বীন AI।',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  // Printed on share banners
  domain: 'www.deenerpothe.org',
  contact: {
    email: 'info@deenerpothe.org',
    phones: ['+880 1886-588884'],
    address: 'ঢাকা, বাংলাদেশ',
    // Optional Google Maps link ("Open in Maps") and embed URL (map on /contact). Leave empty to hide.
    mapUrl: '',
    mapEmbed: '',
  },
  // Donation methods, SSLCommerz and transparency figures are managed in Dashboard → Donations
  social: {
    facebook: 'https://www.facebook.com/thedeenerpothe',
    instagram: 'https://www.instagram.com/deenerpothebd/',
    linkedin: 'https://www.linkedin.com/company/deenerpothe/',
    github: '',
    youtube: '',
  },
  // Android app on Google Play (badge: public/google-play-badge.svg)
  playStore: 'https://play.google.com/store/apps/details?id=com.deenerpothebd',
  // Tracking (loaded after the page has finished loading — see components/layout/Analytics.jsx)
  analytics: {
    googleAnalyticsId: 'G-3DLQJYS4P3',
    metaPixelId: '1113011057027736',
    googleSiteVerification: '1ii22HCnKK4ThQXHlvUJ98jvVx94lGfChmstJeUp5Ck',
  },
};
