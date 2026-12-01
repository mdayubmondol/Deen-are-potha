'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaGithub, FaYoutube, FaMapMarkerAlt, FaEnvelope, FaPhoneAlt, FaArrowUp, FaHandHoldingHeart } from 'react-icons/fa';
import { siteConfig } from '@/config/site';
import { legalNav } from '@/config/navigation';
import { api } from '@/lib/api-client';
import { toBn } from '@/lib/bn';

const SOCIAL_ICONS = { facebook: FaFacebookF, instagram: FaInstagram, linkedin: FaLinkedinIn, github: FaGithub, youtube: FaYoutube };

const COLUMNS = [
  {
    title: 'ইবাদত',
    links: [
      { label: 'নামাজের সময়সূচী', href: '/namaz' },
      { label: 'আল-কুরআন', href: '/quran' },
      { label: 'সহীহ হাদীস', href: '/hadith' },
      { label: 'মাসনুন দোয়া', href: '/dua' },
      { label: "আল্লাহ'র ৯৯ নাম", href: '/allah-names' },
      { label: 'ডিজিটাল তাসবিহ', href: '/tasbih' },
    ],
  },
  {
    title: 'আরও সেবা',
    links: [
      { label: 'যাকাত ক্যালকুলেটর', href: '/zakat/calculator' },
      { label: 'যাকাত গাইড', href: '/zakat/guide' },
      { label: 'দ্বীন এআই', href: '/deen-ai' },
      { label: 'ইসলামিক কুইজ', href: '/quiz' },
      { label: 'ব্লগ', href: '/blog' },
      { label: 'দৈনিক অগ্রগতি', href: '/progress' },
      { label: 'ফজরের বীর ক্যাম্পেইন', href: '/fajr' },
    ],
  },
  {
    title: 'প্রতিষ্ঠান',
    links: legalNav.filter((l) => l.href !== '/dua'),
  },
];

function FooterLinks({ title, links }) {
  return (
    <nav aria-label={title}>
      <h3 className="text-sm font-bold text-white">{title}</h3>
      <span className="mt-2 block h-0.5 w-8 rounded-full bg-amber-400" />
      <ul className="mt-4 space-y-2.5 text-sm">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="group inline-flex items-center gap-1.5 text-white/65 transition hover:text-amber-300">
              <span className="h-px w-0 bg-amber-300 transition-all group-hover:w-2.5" />
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  const [visitors, setVisitors] = useState(null);

  useEffect(() => {
    api.get('/visitor/summary').then((res) => setVisitors(res.data?.stats)).catch(() => {});
  }, []);

  const { contact } = siteConfig;
  const socials = Object.entries(siteConfig.social).filter(([key, url]) => url && SOCIAL_ICONS[key]);

  return (
    <footer className="relative isolate overflow-hidden bg-[#03261a] text-white">
      <div className="bg-pattern absolute inset-0 -z-10 opacity-70" />
      <div className="absolute -left-32 top-1/3 -z-10 h-80 w-80 rounded-full bg-brand-500/20 blur-3xl" />

      {/* Verse strip */}
      <div className="border-b border-white/10">
        <div className="container flex max-w-6xl flex-col items-center gap-2 py-8 text-center md:flex-row md:justify-between md:text-left">
          <p className="arabic text-2xl text-white md:text-3xl">إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوْقُوتًا</p>
          <p className="max-w-md text-sm text-white/70">“নিশ্চয়ই নির্ধারিত সময়ে নামাজ আদায় করা মুমিনদের জন্য ফরজ।” — সূরা আন-নিসা: ১০৩</p>
        </div>
      </div>

      <div className="container grid max-w-6xl gap-10 py-14 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" aria-label={siteConfig.name} className="inline-flex rounded-2xl bg-white px-4 py-2.5 shadow-lg">
            <Image src="/logo.svg" alt={siteConfig.name} width={174} height={40} />
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70">{siteConfig.description}</p>

          <ul className="mt-6 space-y-3 text-sm text-white/75">
            {contact.address && (
              <li className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-amber-300"><FaMapMarkerAlt aria-hidden /></span>
                {contact.address}
              </li>
            )}
            {contact.email && (
              <li className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-amber-300"><FaEnvelope aria-hidden /></span>
                <a href={`mailto:${contact.email}`} className="break-all transition hover:text-amber-300">{contact.email}</a>
              </li>
            )}
            {contact.phones?.map((phone) => (
              <li key={phone} className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-amber-300"><FaPhoneAlt aria-hidden /></span>
                <a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className="transition hover:text-amber-300">{phone}</a>
              </li>
            ))}
          </ul>
        </div>

        {COLUMNS.map((col) => (
          <FooterLinks key={col.title} title={col.title} links={col.links} />
        ))}
      </div>

      {/* App + social + donate */}
      <div className="container max-w-6xl pb-10">
        <div className="flex flex-col items-center gap-6 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm md:flex-row md:justify-between">
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            {siteConfig.playStore && (
              <a href={siteConfig.playStore} target="_blank" rel="noopener noreferrer" aria-label="Google Play থেকে অ্যাপ ডাউনলোড করুন" className="transition hover:-translate-y-0.5 hover:opacity-90">
                {/* eslint-disable-next-line @next/next/no-img-element -- static SVG badge */}
                <img src="/google-play-badge.svg" alt="Get it on Google Play" width={162} height={48} className="h-12 w-auto" />
              </a>
            )}
            <p className="text-center text-sm text-white/70 sm:text-left">অ্যাপ ডাউনলোড করুন — সব সময় পকেটে দীনের সাথী।</p>
          </div>
          <div className="flex items-center gap-3">
            {socials.map(([key, url]) => {
              const Icon = SOCIAL_ICONS[key];
              return (
                <a
                  key={key}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={key}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/15 transition hover:-translate-y-0.5 hover:bg-amber-400 hover:text-brand-900"
                >
                  <Icon size={17} />
                </a>
              );
            })}
            <Link href="/transparency#donate" className="ml-1 inline-flex items-center gap-2 rounded-full bg-amber-400 px-4 py-2.5 text-sm font-bold text-brand-900 transition hover:bg-amber-300">
              <FaHandHoldingHeart aria-hidden /> সহযোগিতা
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-black/20">
        <div className="container flex max-w-6xl flex-col items-center gap-3 py-5 text-center text-xs text-white/60 md:flex-row md:justify-between">
          <p>© {toBn(new Date().getFullYear())} {siteConfig.name} — সর্বস্বত্ব সংরক্ষিত। সম্পূর্ণ ফ্রি ও বিজ্ঞাপনমুক্ত।</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {visitors && (
              <ul className="flex flex-wrap justify-center gap-2" aria-label="ভিজিটর">
                {[
                  ['আজ', visitors.today],
                  ['মোট', visitors.total],
                  ['অনলাইন', visitors.online],
                ].map(([label, value]) => (
                  <li key={label} className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1 ring-1 ring-white/10">
                    {label === 'অনলাইন' && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-leaf-light" aria-hidden />}
                    {label}: <span className="font-semibold text-white">{toBn(value)}</span>
                  </li>
                ))}
              </ul>
            )}
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="উপরে যান"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-amber-400 hover:text-brand-900"
            >
              <FaArrowUp size={12} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
