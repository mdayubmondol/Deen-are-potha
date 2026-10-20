import { FaFacebookF, FaInstagram, FaLinkedinIn, FaMobileAlt } from 'react-icons/fa';
import { siteConfig } from '@/config/site';
import Reveal from './Reveal';

const SOCIALS = [
  { key: 'facebook', label: 'Facebook', note: 'নিয়মিত দ্বীনি পোস্ট ও আপডেট', icon: FaFacebookF, className: 'bg-[#1877f2]' },
  { key: 'instagram', label: 'Instagram', note: 'দোয়া ও হাদীসের সুন্দর কার্ড', icon: FaInstagram, className: 'bg-gradient-to-br from-[#f58529] via-[#dd2a7b] to-[#8134af]' },
  { key: 'linkedin', label: 'LinkedIn', note: 'প্রকল্পের খবর ও কাজের সুযোগ', icon: FaLinkedinIn, className: 'bg-[#0a66c2]' },
];

// Home page: Android app download + social media links
export default function AppSocialSection() {
  const socials = SOCIALS.filter((s) => siteConfig.social[s.key]);
  return (
    <section className="py-16 md:py-24">
      <div className="container max-w-6xl">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
          <Reveal className="h-full">
            <div className="relative isolate flex h-full flex-col justify-center overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-600 via-brand-700 to-[#03261a] p-7 text-white shadow-xl sm:p-10">
              <div className="bg-pattern absolute inset-0 -z-10" />
              <FaMobileAlt className="absolute -bottom-6 -right-4 -z-10 text-[11rem] text-white/5" aria-hidden />
              <span className="self-start rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-amber-300">অ্যান্ড্রয়েড অ্যাপ</span>
              <h2 className="mt-4 text-3xl font-bold leading-snug text-white">“দীন এর পথে” অ্যাপ ডাউনলোড করুন</h2>
              <p className="mt-3 max-w-md leading-relaxed text-white/80">
                নামাজের সময়, কুরআন, হাদীস, দোয়া ও তাসবিহ — সব সময় আপনার পকেটে। সম্পূর্ণ ফ্রি ও বিজ্ঞাপনমুক্ত।
              </p>
              <a
                href={siteConfig.playStore}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-block self-start transition hover:-translate-y-0.5 hover:opacity-90"
                aria-label="Google Play থেকে অ্যাপ ডাউনলোড করুন"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- static SVG badge */}
                <img src="/google-play-badge.svg" alt="Get it on Google Play" width={200} height={59} className="h-14 w-auto" />
              </a>
            </div>
          </Reveal>

          <Reveal delay={120} className="h-full">
            <div className="flex h-full flex-col rounded-[2rem] border border-line/5 bg-surface p-7 shadow-sm sm:p-10">
              <h2 className="text-2xl font-bold text-ink">আমাদের সাথে যুক্ত থাকুন</h2>
              <p className="mt-2 text-muted">প্রতিদিনের দোয়া, হাদীস ও নতুন ফিচারের খবর পেতে আমাদের ফলো করুন।</p>
              <ul className="mt-6 space-y-3">
                {socials.map(({ key, label, note, icon: Icon, className }) => (
                  <li key={key}>
                    <a
                      href={siteConfig.social[key]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-4 rounded-2xl border border-line/10 p-3 transition hover:-translate-y-0.5 hover:border-brand-500/40 hover:shadow-md"
                    >
                      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl text-white ${className}`}>
                        <Icon aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold text-ink">{label}</span>
                        <span className="block text-sm text-muted">{note}</span>
                      </span>
                      <span className="rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700 transition group-hover:bg-brand-600 group-hover:text-white dark:bg-brand-900/40 dark:text-brand-300">ফলো করুন</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
