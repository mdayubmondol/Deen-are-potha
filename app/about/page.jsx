import Link from 'next/link';
import { FaBookOpen, FaCheckCircle, FaClock, FaHandHoldingHeart, FaHeart, FaQuran, FaRobot, FaShieldAlt, FaUsers } from 'react-icons/fa';
import { siteConfig } from '@/config/site';
import Container from '@/components/ui/Container';
import PageHero from '@/components/deen/PageHero';
import Reveal from '@/components/deen/Reveal';
import SectionTitle from '@/components/deen/SectionTitle';

export const metadata = {
  title: 'আমাদের সম্পর্কে',
  description: `${siteConfig.name} — বাংলাদেশের মুসলিমদের জন্য একটি ফ্রি ও বিজ্ঞাপনমুক্ত ইসলামিক ওয়েবসাইট ও অ্যাপ। আমাদের লক্ষ্য, মূলনীতি ও তথ্যসূত্র।`,
};

const PILLARS = [
  { icon: FaHeart, title: 'আমাদের লক্ষ্য', text: 'প্রতিটি মুসলিমের হাতের কাছে নির্ভুল দ্বীনি তথ্য পৌঁছে দেওয়া — যেন নামাজ, কুরআন তিলাওয়াত, দোয়া ও যাকাতের মতো দৈনন্দিন ইবাদত আরও সহজ হয়।' },
  { icon: FaUsers, title: 'আমাদের স্বপ্ন', text: 'বাংলা ভাষায় সবচেয়ে বিশ্বস্ত, সুন্দর ও সহজ ইসলামিক প্ল্যাটফর্ম গড়ে তোলা, যা পরিবারের ছোট-বড় সবাই নিশ্চিন্তে ব্যবহার করতে পারে।' },
  { icon: FaHandHoldingHeart, title: 'সদকায়ে জারিয়া', text: 'এই প্রকল্প সম্পূর্ণ বিজ্ঞাপনমুক্ত ও অলাভজনক। এটি চলে আল্লাহর সন্তুষ্টির নিয়তে এবং আপনাদের স্বেচ্ছা অনুদানে।' },
];

const OFFERS = [
  { icon: FaClock, title: 'লাইভ নামাজের সময়', text: 'GPS বা শহর অনুযায়ী ৫ ওয়াক্তের শুরু-শেষ, নিষিদ্ধ সময়, নফলের ওয়াক্ত, সাহরি-ইফতার ও মাসিক সময়সূচী।' },
  { icon: FaQuran, title: 'আল-কুরআন', text: '১১৪ সূরা ও ৩০ পারা — আরবি পাঠ, বাংলা অনুবাদ, পাঁচজন ক্বারীর তিলাওয়াত, বুকমার্ক ও শেষ পড়ার স্থান।' },
  { icon: FaBookOpen, title: 'হাদীস ও দোয়া', text: 'কুতুবুস সিত্তাহর ছয়টি গ্রন্থ বাংলা অনুবাদ ও মানসহ, এবং হিসনুল মুসলিমের মাসনুন দোয়া — উচ্চারণ, অর্থ ও ফজিলতসহ।' },
  { icon: FaHandHoldingHeart, title: 'যাকাত গাইড ও ক্যালকুলেটর', text: 'বাংলাদেশের প্রেক্ষাপটে ভরি হিসাবে নিসাব, টাকায় যাকাত হিসাব, ফিতরা ও উশরের নিয়ম।' },
  { icon: FaRobot, title: 'দ্বীন এআই', text: 'কুরআন ও সহীহ সুন্নাহর আলোকে ইসলামিক প্রশ্নের তাৎক্ষণিক উত্তর, রেফারেন্সসহ।' },
  { icon: FaShieldAlt, title: 'গোপনীয়তা সুরক্ষিত', text: 'লোকেশন, বুকমার্ক ও দৈনিক আমলের তথ্য থাকে শুধু আপনার ডিভাইসে — আমরা তা সংগ্রহ বা বিক্রি করি না।' },
];

const PRINCIPLES = [
  'কুরআনের আয়াত ও সহীহ হাদীস ছাড়া কোনো দলিল ব্যবহার করা হয় না; প্রতিটি দোয়া ও হাদীসের সাথে রেফারেন্স দেওয়া থাকে।',
  'মাসআলার ক্ষেত্রে বাংলাদেশে প্রচলিত হানাফি মাযহাব অনুসরণ করা হয় এবং প্রয়োজনে অন্য মতও সম্মানের সাথে উল্লেখ করা হয়।',
  'কোনো দল, মত বা ব্যক্তিকে কটাক্ষ করা হয় না; আমরা বিভক্তি নয়, ঐক্যের দাওয়াত দিই।',
  'কোনো বিজ্ঞাপন, ট্র্যাকিং বা ব্যবহারকারীর তথ্য বিক্রি নেই — এবং সব আয়-ব্যয়ের হিসাব প্রকাশ্যে রাখা হয়।',
  'ভুল ধরিয়ে দিলে আমরা কৃতজ্ঞতার সাথে যাচাই করে দ্রুত সংশোধন করি।',
];

const SOURCES = [
  ['নামাজের সময় ও হিজরি তারিখ', 'Aladhan API (হিসাব পদ্ধতি: ইউনিভার্সিটি অব ইসলামিক সায়েন্সেস, করাচি)'],
  ['কুরআনের আরবি পাঠ ও বাংলা অনুবাদ', 'AlQuran Cloud (অনুবাদ: মাওলানা মুহিউদ্দীন খান)'],
  ['কুরআন তিলাওয়াত', 'Islamic Network CDN ও EveryAyah'],
  ['হাদীস (বাংলা ও আরবি)', 'Hadith API (fawazahmed0) ও Hadith Gading API'],
  ['আবহাওয়া ও লোকেশন খোঁজা', 'Open-Meteo'],
];

export default function AboutPage() {
  return (
    <>
      <PageHero title="আমাদের সম্পর্কে" subtitle={`${siteConfig.name} — বাংলাদেশের মুসলিমদের জন্য প্রতিদিনের ইবাদতের একটি ফ্রি ও বিজ্ঞাপনমুক্ত ডিজিটাল সাথী।`} />

      <Container className="max-w-6xl space-y-16 py-12 md:py-16">
        <section className="grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <SectionTitle icon="quran" title="আমাদের গল্প" />
            <div className="space-y-4 text-lg leading-relaxed text-body">
              <p>
                নামাজের সঠিক সময় জানা, শুদ্ধ অনুবাদে কুরআন পড়া, নির্ভরযোগ্য সূত্রে হাদীস খোঁজা কিংবা যাকাতের হিসাব করা — এসব প্রয়োজনে অনেক সময় একাধিক অ্যাপ ও বিজ্ঞাপনে ভরা ওয়েবসাইটে ঘুরতে হয়, আর অনেক জায়গায় তথ্যের সূত্রও থাকে না।
              </p>
              <p>
                সেই অভাব পূরণ করতেই <b className="text-ink">“{siteConfig.name}”</b> এর যাত্রা। প্রথমে অ্যান্ড্রয়েড অ্যাপ, তারপর এই ওয়েবসাইট — একই লক্ষ্যে: প্রয়োজনীয় সবকিছু এক জায়গায়, সম্পূর্ণ বাংলায়, নির্ভুল রেফারেন্সসহ এবং কোনো বিজ্ঞাপন ছাড়া।
              </p>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <figure className="card-green p-8 text-center">
              <p className="arabic text-3xl leading-loose">وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ</p>
              <blockquote className="mt-4 text-xl font-semibold">“সৎকর্ম ও তাকওয়ার কাজে তোমরা পরস্পরকে সহযোগিতা করো।”</blockquote>
              <figcaption className="mt-3 text-white/75">— সূরা আল-মায়িদাহ: ২</figcaption>
            </figure>
          </Reveal>
        </section>

        <section className="grid gap-5 md:grid-cols-3">
          {PILLARS.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 100} className="h-full">
              <div className="h-full rounded-3xl border border-line/5 bg-surface p-6 shadow-sm">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-xl text-brand-600 dark:bg-brand-900/50 dark:text-brand-300"><Icon aria-hidden /></span>
                <h2 className="mt-4 text-xl font-bold text-ink">{title}</h2>
                <p className="mt-2 leading-relaxed text-muted">{text}</p>
              </div>
            </Reveal>
          ))}
        </section>

        <section>
          <SectionTitle icon="all" title="আমরা যা দিচ্ছি" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {OFFERS.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={(i % 3) * 80} className="h-full">
                <div className="flex h-full gap-4 rounded-3xl bg-canvas-2 p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white"><Icon aria-hidden /></span>
                  <div>
                    <h3 className="font-bold text-ink">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="grid gap-8 lg:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-3xl border border-line/5 bg-surface p-6 shadow-sm sm:p-8">
              <h2 className="text-2xl font-bold text-ink">আমাদের মূলনীতি</h2>
              <ul className="mt-5 space-y-3">
                {PRINCIPLES.map((p) => (
                  <li key={p} className="flex gap-3 leading-relaxed text-body">
                    <FaCheckCircle className="mt-1 shrink-0 text-brand-600" aria-hidden /> {p}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="h-full rounded-3xl border border-line/5 bg-surface p-6 shadow-sm sm:p-8">
              <h2 className="text-2xl font-bold text-ink">তথ্যসূত্র</h2>
              <p className="mt-2 text-muted">ওয়েবসাইটের তথ্য নিচের বিশ্বস্ত ও উন্মুক্ত উৎস থেকে নেওয়া — তাঁদের প্রতি আমরা কৃতজ্ঞ।</p>
              <dl className="mt-5 divide-y divide-line/5">
                {SOURCES.map(([what, from]) => (
                  <div key={what} className="py-3">
                    <dt className="font-semibold text-ink">{what}</dt>
                    <dd className="text-sm text-muted">{from}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </section>

        <Reveal>
          <section className="relative isolate overflow-hidden rounded-[2rem] bg-[#03261a] p-8 text-center text-white sm:p-12">
            <div className="bg-pattern absolute inset-0 -z-10" />
            <h2 className="text-3xl font-bold text-white">এই সদকায়ে জারিয়ায় আপনিও অংশ নিন</h2>
            <p className="mx-auto mt-3 max-w-2xl text-white/75">ভুল খুঁজে পেলে জানান, পরামর্শ দিন, প্রিয়জনদের সাথে শেয়ার করুন — অথবা সামর্থ্য অনুযায়ী অনুদান দিয়ে সেবাটি বিজ্ঞাপনমুক্ত রাখতে সাহায্য করুন।</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/transparency#donate" className="rounded-2xl bg-amber-400 px-6 py-3 font-bold text-brand-900 hover:bg-amber-300">সহযোগিতা করুন</Link>
              <Link href="/contact" className="rounded-2xl bg-white/10 px-6 py-3 font-semibold text-white ring-1 ring-white/20 hover:bg-white/15">যোগাযোগ করুন</Link>
              <Link href="/transparency" className="rounded-2xl bg-white/10 px-6 py-3 font-semibold text-white ring-1 ring-white/20 hover:bg-white/15">স্বচ্ছতার হিসাব</Link>
            </div>
          </section>
        </Reveal>
      </Container>
    </>
  );
}
