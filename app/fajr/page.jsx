import Script from 'next/script';
import FajrPage from '@/components/fajr/FajrPage';

const title = 'ফজরের বীর — ৪০ দিনের ফজর চ্যালেঞ্জ';
const description = 'ফজরের বীর (রিজালুল ফজর) — কিশোরদের জন্য ৪০ দিনের মসজিদভিত্তিক ফজর চ্যালেঞ্জ। অনলাইন ট্র্যাকার, নামাজের নিয়ম, যাচাইকৃত সনদ ও উপহার। একটি দ্বীন এর পথে উদ্যোগ।';

export const metadata = {
  title,
  description,
  alternates: { canonical: '/fajr' },
  openGraph: {
    title,
    description: 'কিশোরদের জন্য মসজিদভিত্তিক ৪০ দিনের ফজর চ্যালেঞ্জ। ট্র্যাকার, সনদ ও উপহার।',
    url: '/fajr',
    type: 'website',
    images: [{ url: '/fajr/fajr-cover.jpg', alt: 'মসজিদে কিশোরদের দল, সামনে টুপি পরা এক কিশোর' }],
  },
};

const GA_ID = 'G-3DLQJYS4P3';

// "ফজরের বীর" campaign — inside the main site's Navbar and Footer
export default function Page() {
  return (
    <>
      <FajrPage />
      {/* Google Analytics, as on the earlier standalone campaign page */}
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="fajr-gtag" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
      </Script>
    </>
  );
}
