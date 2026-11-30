'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  FaArrowRight, FaBookOpen, FaCalculator, FaChartBar, FaClock, FaCopy, FaChartPie, FaHandHoldingHeart, FaMicrophone,
  FaPaperPlane, FaQuran, FaRobot, FaTrophy,
} from 'react-icons/fa';
import { GiPrayerBeads } from 'react-icons/gi';
import { HiSparkles } from 'react-icons/hi';
import { MOODS } from '@/data/hadiths';
import { NISAB_GOLD_BHORI, NISAB_SILVER_BHORI } from '@/data/zakat';
import { toBn } from '@/lib/bn';
import { cn } from '@/lib/utils';
import BannerButton from './BannerButton';
import DailyGoalCard from './DailyGoalCard';
import Reveal, { CountUp } from './Reveal';
import SectionHeading from './SectionHeading';

const taka = (n) => `${n < 0 ? '-' : ''}৳${toBn(Math.abs(n).toLocaleString('en-IN'))}`;

// ---------- Features ----------

const FEATURES = [
  { href: '/namaz', title: 'নামাজের সময়সূচী', text: 'GPS অনুযায়ী লাইভ ওয়াক্ত, নিষিদ্ধ সময় ও মাসিক ক্যালেন্ডার।', icon: FaClock },
  { href: '/quran', title: 'আল-কুরআন', text: '১১৪ সূরা, ৩০ পারা — আরবি, বাংলা অনুবাদ ও তিলাওয়াত।', icon: FaQuran },
  { href: '/hadith', title: 'সহীহ হাদীস', text: 'কুতুবুস সিত্তাহর ছয়টি গ্রন্থ, বাংলা অনুবাদ ও মানসহ।', icon: FaBookOpen },
  { href: '/dua', title: 'মাসনুন দোয়া', text: 'হিসনুল মুসলিম — উচ্চারণ, অর্থ ও ফজিলতসহ দোয়া।', icon: FaMicrophone },
  { href: '/zakat/calculator', title: 'যাকাত ক্যালকুলেটর', text: 'ভরি দর ও টাকায় নির্ভুল যাকাত হিসাব, বাংলাদেশি নিয়মে।', icon: FaCalculator },
  { href: '/tasbih', title: 'ডিজিটাল তাসবিহ', text: 'সুবহানাল্লাহ, আলহামদুলিল্লাহসহ যিকির গণনা।', icon: GiPrayerBeads },
  { href: '/progress', title: 'দৈনিক অগ্রগতি', text: 'নামাজ ও নেক আমলের দৈনিক চেকলিস্ট ও অগ্রগতি।', icon: FaChartPie },
  { href: '/quiz', title: 'ইসলামিক কুইজ', text: 'র‍্যান্ডম প্রশ্নে জ্ঞান যাচাই, সার্টিফিকেট শেয়ার।', icon: FaTrophy },
];

export function FeaturesSection() {
  return (
    <section className="py-16 md:py-24">
      <div className="container max-w-6xl">
        <SectionHeading
          center
          eyebrow="সব ফিচার এক জায়গায়"
          title="আপনার দৈনন্দিন ইবাদতের ডিজিটাল সাথী"
          description="নামাজ থেকে যাকাত, কুরআন থেকে দোয়া — প্রয়োজনীয় সবকিছু সহজ, নির্ভুল ও সুন্দরভাবে।"
        />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {FEATURES.map(({ href, title, text, icon: Icon }, i) => (
            <Reveal key={href} delay={(i % 4) * 80} className="h-full">
              <Link
                href={href}
                className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line/5 bg-surface p-4 shadow-sm transition duration-300 sm:p-6 hover:-translate-y-1.5 hover:border-brand-500/30 hover:shadow-xl hover:shadow-brand-900/5"
              >
                <span className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-brand-500/5 transition duration-500 group-hover:scale-[2.5]" />
                <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-xl sm:h-14 sm:w-14 sm:text-2xl text-brand-600 transition duration-300 group-hover:bg-brand-600 group-hover:text-white dark:bg-brand-900/50 dark:text-brand-300">
                  <Icon aria-hidden />
                </span>
                <h3 className="relative mt-4 font-bold text-ink sm:mt-5 sm:text-lg">{title}</h3>
                <p className="relative mt-2 hidden flex-1 text-sm leading-relaxed text-muted sm:block">{text}</p>
                <span className="relative mt-4 hidden items-center gap-1.5 text-sm sm:inline-flex font-semibold text-brand-700 dark:text-brand-300">
                  দেখুন <FaArrowRight className="transition group-hover:translate-x-1" aria-hidden />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------- Daily inspiration: hadith, dua, name of Allah ----------

function InspirationCard({ tag, tagClass, reference, children, footer, delay }) {
  return (
    <Reveal delay={delay} className="h-full">
      <article className="flex h-full flex-col rounded-3xl border border-line/5 bg-surface p-6 shadow-sm transition duration-300 hover:shadow-xl hover:shadow-brand-900/5">
        <div className="flex items-start justify-between gap-3">
          <span className={cn('rounded-full px-3 py-1 text-xs font-bold', tagClass)}>{tag}</span>
          <span className="text-right text-xs text-subtle">{reference}</span>
        </div>
        <div className="mt-5 flex-1 space-y-4">{children}</div>
        <div className="mt-6 flex items-center justify-between gap-3 border-t border-line/5 pt-4">{footer}</div>
      </article>
    </Reveal>
  );
}

export function InspirationSection({ hadith, dua, name }) {
  return (
    <section className="relative bg-canvas-2 py-16 md:py-24">
      <div className="bg-pattern-light absolute inset-0 opacity-50" />
      <div className="container relative max-w-6xl">
        <SectionHeading eyebrow="আজকের অনুপ্রেরণা" title="প্রতিদিন একটি হাদীস, একটি দোয়া, একটি নাম" description="প্রতিদিন নতুন — পড়ুন, আমল করুন এবং ৪:৫ ব্যানার বানিয়ে প্রিয়জনদের সাথে শেয়ার করুন।" />
        <div className="grid gap-6 lg:grid-cols-3">
          <InspirationCard
            tag="আজকের সহীহ হাদীস"
            tagClass="bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300"
            reference={hadith.reference}
            footer={
              <>
                <Link href="/hadith" className="text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300">সকল হাদীস →</Link>
                <BannerButton label="আজকের হাদীস" arabic={hadith.arabic} bangla={`“${hadith.bangla}”`} reference={hadith.reference} />
              </>
            }
          >
            <p className="arabic line-clamp-3 text-right text-2xl text-ink">{hadith.arabic}</p>
            <p className="line-clamp-5 leading-relaxed text-body">“{hadith.bangla}”</p>
            <p className="line-clamp-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900 dark:bg-amber-500/10 dark:text-amber-100">
              <b>তাৎপর্য:</b> {hadith.lesson}
            </p>
          </InspirationCard>

          <InspirationCard
            delay={120}
            tag="আজকের মাসনুন দোয়া"
            tagClass="bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"
            reference={dua.reference}
            footer={
              <>
                <Link href={`/dua#${dua.id}`} className="text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300">সকল দোয়া →</Link>
                <BannerButton label={dua.title} arabic={dua.arabic} bangla={dua.meaning} reference={dua.reference} />
              </>
            }
          >
            <h3 className="font-bold text-ink">{dua.title}</h3>
            <p className="arabic line-clamp-3 text-right text-2xl text-ink">{dua.arabic}</p>
            <p className="line-clamp-3 rounded-2xl bg-brand-50 px-4 py-3 text-sm leading-relaxed text-body dark:bg-brand-900/30">
              <b className="text-brand-800 dark:text-brand-300">উচ্চারণ:</b> {dua.pronunciation}
            </p>
            <p className="line-clamp-3 text-sm leading-relaxed text-muted"><b className="text-ink">অর্থ:</b> {dua.meaning}</p>
            <Link href={`/dua#${dua.id}`} className="inline-block text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300">পুরো দোয়া পড়ুন →</Link>
          </InspirationCard>

          <Reveal delay={240} className="h-full">
            <Link
              href="/allah-names"
              className="group relative flex h-full min-h-[22rem] flex-col items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-[#03261a] p-8 text-center text-white shadow-lg"
            >
              <div className="bg-pattern absolute inset-0" />
              <span className="absolute left-5 top-5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-amber-300">আল্লাহ&apos;র সুন্দর নাম</span>
              <span className="absolute right-5 top-5 text-xs text-white/60">{toBn(name.number)}/৯৯</span>
              <p className="arabic relative text-6xl text-white transition duration-500 group-hover:scale-110">{name.arabic}</p>
              <p className="relative mt-4 text-3xl font-bold text-amber-300">{name.name}</p>
              <p className="relative mt-2 text-lg text-white/85">অর্থঃ {name.meaning}</p>
              <span className="relative mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-white/80 group-hover:text-white">
                ৯৯টি নাম দেখুন <FaArrowRight className="transition group-hover:translate-x-1" aria-hidden />
              </span>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

// ---------- Deen AI ----------

const POPULAR_QUESTIONS = [
  'নামাজে মনোযোগ ও খুশু-খুযু বৃদ্ধির উপায় কী?',
  'কবিরা গুনাহ থেকে তওবা করার সঠিক নিয়ম কী?',
  'হঠাৎ বিপদ বা দুশ্চিন্তা এলে কোন দোয়া পড়তে হয়?',
  'রিজিক ও বরকত বৃদ্ধির পরীক্ষিত আমল কী কী?',
  'পিতা-মাতার মৃত্যুর পর সন্তানের করণীয় আমল কী?',
  'রাগ ও হতাশা নিয়ন্ত্রণের ইসলামিক উপায় কী?',
];

export function DeenAiSection() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const ask = (question) => question.trim() && router.push(`/deen-ai?q=${encodeURIComponent(question.trim())}`);

  return (
    <section className="relative isolate overflow-hidden bg-[#03261a] py-16 text-white md:py-24">
      <div className="bg-pattern absolute inset-0 -z-10" />
      <div className="absolute -right-32 top-1/3 -z-10 h-96 w-96 animate-float rounded-full bg-brand-500/25 blur-3xl" />
      <div className="container grid max-w-6xl items-center gap-12 lg:grid-cols-2">
        <div>
          <SectionHeading light eyebrow="লাইভ ইসলামিক এআই এজেন্ট" title="দ্বীন এআই — আপনার স্মার্ট ইসলামিক প্রশ্নোত্তর সহকারী" description="নামাজ, রোজা, হালাল-হারাম, পারিবারিক জীবন বা মানসিক প্রশান্তি — যেকোনো প্রশ্নের উত্তর কুরআন ও সহীহ হাদীসের আলোকে, রেফারেন্সসহ।" className="mb-6" />
          <Reveal delay={100}>
            <p className="text-sm text-amber-300">জনপ্রিয় প্রশ্ন — ক্লিক করলেই উত্তর পাবেন:</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {POPULAR_QUESTIONS.map((question) => (
                <button key={question} type="button" onClick={() => ask(question)} className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left text-sm transition hover:-translate-y-0.5 hover:border-amber-300/50 hover:bg-white/10">
                  <span className="text-amber-300">✦</span> {question}
                </button>
              ))}
            </div>
          </Reveal>
        </div>

        {/* Chat preview */}
        <Reveal delay={150}>
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-5 shadow-2xl backdrop-blur-xl sm:p-6">
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-leaf-light to-amber-300 text-xl text-brand-900"><FaRobot /></span>
              <div>
                <p className="font-bold">দ্বীন এআই</p>
                <p className="flex items-center gap-1.5 text-xs text-leaf-light"><span className="h-1.5 w-1.5 rounded-full bg-leaf-light" /> অনলাইন • ১০০% ফ্রি</p>
              </div>
            </div>
            <div className="space-y-3 py-5 text-sm">
              <p className="ml-auto max-w-[80%] rounded-2xl rounded-br-sm bg-brand-600 px-4 py-2.5">তাহাজ্জুদ নামাজের সময় কখন?</p>
              <p className="max-w-[85%] rounded-2xl rounded-bl-sm bg-white/10 px-4 py-2.5 leading-relaxed text-white/90">
                ইশার পর থেকে সুবহে সাদিক পর্যন্ত তাহাজ্জুদ পড়া যায়; তবে রাতের শেষ তৃতীয়াংশ সবচেয়ে উত্তম সময় (সহীহ বুখারী: ১১৪৫)…
              </p>
              <p className="flex w-16 justify-center gap-1 rounded-2xl rounded-bl-sm bg-white/10 px-3 py-3" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <span key={i} className="h-1.5 w-1.5 animate-typing rounded-full bg-white" style={{ animationDelay: `${i * 0.2}s` }} />
                ))}
              </p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask(q);
              }}
              className="flex gap-2 rounded-2xl bg-white p-1.5"
            >
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="আপনার প্রশ্ন লিখুন…" className="min-w-0 flex-1 bg-transparent px-3 text-ink outline-none placeholder:text-faint" />
              <button type="submit" className="flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 font-bold text-brand-900 transition hover:bg-amber-300">
                <FaPaperPlane aria-hidden /> <span className="hidden sm:inline">জিজ্ঞেস করুন</span>
              </button>
            </form>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ---------- Mood verse + quiz ----------

function MoodVerse() {
  const [key, setKey] = useState(MOODS[0].key);
  const mood = MOODS.find((m) => m.key === key);
  return (
    <div className="flex h-full flex-col rounded-3xl border border-line/5 bg-surface p-6 shadow-sm sm:p-8">
      <h3 className="text-2xl font-bold text-ink">আজ আপনার মনের অবস্থা কেমন?</h3>
      <p className="mt-1 text-muted">অনুভূতি বেছে নিন — কুরআনের সান্ত্বনার বার্তা পান।</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {MOODS.map((m) => (
          <button
            key={m.key}
            type="button"
            onClick={() => setKey(m.key)}
            className={cn('rounded-full border px-3.5 py-1.5 text-sm font-semibold transition', m.key === key ? 'border-brand-700 bg-brand-700 text-white shadow-md' : 'border-line/15 text-body hover:border-brand-500 hover:text-brand-700')}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div key={mood.key} className="mt-6 flex-1 animate-fade-up rounded-3xl bg-gradient-to-br from-brand-50 to-white p-6 ring-1 ring-brand-100 dark:from-brand-900/30 dark:to-surface dark:ring-brand-800">
        <p className="text-xs text-muted">{mood.reference}</p>
        <p className="arabic mt-2 text-right text-3xl text-ink">{mood.arabic}</p>
        <p className="mt-3 text-lg font-semibold leading-relaxed text-ink">“{mood.bangla}”</p>
        <p className="mt-4 rounded-xl bg-surface px-4 py-3 text-sm text-muted ring-1 ring-line/10">
          <b className="text-brand-700 dark:text-brand-300">আমল:</b> {mood.amal}
        </p>
        <BannerButton label={mood.label} arabic={mood.arabic} bangla={mood.bangla} reference={mood.reference} className="mt-4">
          সান্ত্বনা কার্ড শেয়ার
        </BannerButton>
      </div>
    </div>
  );
}

function QuizCard({ total }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-[#03261a] via-brand-800 to-brand-700 p-6 text-white shadow-lg sm:p-8">
      <div className="bg-pattern absolute inset-0" />
      <FaTrophy className="absolute -right-6 -top-6 text-[9rem] text-white/5" aria-hidden />
      <span className="relative self-start rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-300">ইসলামিক নলেজ অলিম্পিয়াড</span>
      <h3 className="relative mt-4 text-2xl font-bold leading-snug text-white">১০টি প্রশ্নে যাচাই করুন আপনার ইসলামিক জ্ঞান</h3>
      <p className="relative mt-3 text-sm leading-relaxed text-white/75">কুরআন, হাদীস, সীরাত ও সাহাবীদের জীবনী থেকে প্রতি রাউন্ডে নতুন প্রশ্ন। শেষে নিজের নামে সার্টিফিকেট নিন।</p>
      <div className="relative mt-6 grid grid-cols-3 gap-2 text-center">
        {[[`${toBn(total)}+`, 'প্রশ্ন ব্যাংক'], ['১০টি', 'প্রতি রাউন্ডে'], ['৪:৫', 'সার্টিফিকেট']].map(([v, l]) => (
          <div key={l} className="rounded-2xl bg-white/5 px-2 py-3 ring-1 ring-white/10">
            <p className="text-xl font-bold text-amber-300">{v}</p>
            <p className="text-[11px] text-white/65">{l}</p>
          </div>
        ))}
      </div>
      <div className="relative mt-auto space-y-2 pt-8">
        <Link href="/quiz" className="flex items-center justify-center gap-2 rounded-xl bg-amber-400 py-3 font-bold text-brand-900 transition hover:-translate-y-0.5 hover:bg-amber-300">
          <FaTrophy aria-hidden /> কুইজ শুরু করুন
        </Link>
        <button
          type="button"
          onClick={() => navigator.clipboard?.writeText(`${window.location.origin}/quiz`).then(() => setCopied(true))}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 py-2.5 text-sm transition hover:bg-white/15"
        >
          <FaCopy aria-hidden /> {copied ? 'লিংক কপি হয়েছে!' : 'বন্ধুদের চ্যালেঞ্জ লিংক কপি করুন'}
        </button>
      </div>
    </div>
  );
}

export function SoulSection({ quizTotal }) {
  return (
    <section className="py-16 md:py-24">
      <div className="container max-w-6xl">
        <SectionHeading eyebrow="আত্মিক প্রশান্তি ও জ্ঞান" title="কুরআনের সান্ত্বনা, জ্ঞানের চ্যালেঞ্জ" description="মন খারাপের দিনে কুরআনের আয়াত, আর অবসরে নিজের ইসলামিক জ্ঞান যাচাই।" />
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <Reveal className="h-full"><MoodVerse /></Reveal>
          <Reveal delay={120} className="h-full"><QuizCard total={quizTotal} /></Reveal>
        </div>
      </div>
    </section>
  );
}

// ---------- Daily progress + zakat ----------

export function ProgressZakatSection() {
  return (
    <section className="relative bg-canvas-2 py-16 md:py-24">
      <div className="bg-pattern-light absolute inset-0" />
      <div className="container relative grid max-w-6xl gap-6 lg:grid-cols-2">
        <Reveal className="h-full">
          <div className="flex h-full flex-col">
            <SectionHeading eyebrow="দৈনিক লক্ষ্য" title="আজকের আমল ট্র্যাক করুন" description="৫ ওয়াক্ত নামাজ ও দৈনিক নেক আমলের চেকলিস্ট — তথ্য থাকে শুধু আপনার ডিভাইসে।" className="mb-6" />
            <div className="mt-auto"><DailyGoalCard /></div>
          </div>
        </Reveal>
        <Reveal delay={120} className="h-full">
          <div className="flex h-full flex-col rounded-3xl border border-line/5 bg-surface p-6 shadow-sm sm:p-8">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-2xl text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"><FaHandHoldingHeart /></span>
            <h3 className="mt-5 text-2xl font-bold text-ink">আপনার যাকাত বদলে দিতে পারে অনেক জীবন</h3>
            <p className="mt-2 leading-relaxed text-muted">বাংলাদেশের প্রেক্ষাপটে যাকাতের পূর্ণ নির্দেশিকা এবং ভরি দর অনুযায়ী টাকায় নির্ভুল হিসাব।</p>
            <dl className="mt-6 grid grid-cols-3 gap-3 text-center">
              {[['২.৫%', 'যাকাতের হার'], [`${toBn(NISAB_GOLD_BHORI)} ভরি`, 'স্বর্ণের নিসাব'], [`${toBn(NISAB_SILVER_BHORI)} ভরি`, 'রুপার নিসাব']].map(([v, l]) => (
                <div key={l} className="rounded-2xl bg-canvas-2 px-2 py-3">
                  <dd className="text-lg font-bold text-brand-700 dark:text-brand-300">{v}</dd>
                  <dt className="text-xs text-muted">{l}</dt>
                </div>
              ))}
            </dl>
            <div className="mt-auto grid gap-2 pt-6 sm:grid-cols-2">
              <Link href="/zakat/calculator" className="flex items-center justify-center gap-2 rounded-xl bg-brand-700 py-3 font-bold text-white transition hover:bg-brand-800">
                <FaCalculator aria-hidden /> যাকাত হিসাব করুন
              </Link>
              <Link href="/zakat/guide" className="flex items-center justify-center gap-2 rounded-xl border border-line/15 py-3 font-semibold text-body transition hover:border-brand-500 hover:text-brand-700">
                যাকাত গাইড <FaArrowRight aria-hidden />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ---------- Donation / transparency ----------

// info = getPublicDonationInfo() (methods, online payment, totals) — passed from the server page
export function DonationSection({ info }) {
  const { collected, spent, deficit } = info.transparency;
  const stats = [
    ['মোট সংগৃহীত', collected, 'text-leaf-light'],
    ['এ পর্যন্ত মোট ব্যয়', spent, 'text-white'],
    [deficit < 0 ? 'বর্তমান ঘাটতি' : 'উদ্বৃত্ত', deficit, deficit < 0 ? 'text-red-300' : 'text-leaf-light'],
  ];
  return (
    <section className="py-16 md:py-24">
      <div className="container max-w-6xl">
        <Reveal>
          <div className="relative isolate grid gap-8 overflow-hidden rounded-[2.5rem] bg-[#03261a] p-6 text-white shadow-2xl sm:p-10 lg:grid-cols-[1.5fr_1fr]">
            <div className="bg-pattern absolute inset-0 -z-10" />
            <div className="absolute -left-20 -top-20 -z-10 h-72 w-72 animate-float rounded-full bg-brand-500/30 blur-3xl" />
            <div>
              <span className="rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-300">বিজ্ঞাপনমুক্ত সদকায়ে জারিয়া প্রজেক্ট</span>
              <h2 className="mt-4 text-3xl font-bold leading-snug text-white sm:text-4xl">দাওয়াতি কাজে আপনার সহযোগিতা আমাদের আমানত</h2>
              <p className="mt-3 leading-relaxed text-white/75">
                “দান-সাদাকাহ করলে কখনো সম্পদ কমে না।” (সহীহ মুসলিম: ২৫৮৮) — অ্যাপ, ওয়েবসাইট, সার্ভার ও কুরআন-হাদীস সেবা সম্পূর্ণ বিজ্ঞাপনমুক্ত রাখতে আপনার সামান্য সহযোগিতাও বড় ভূমিকা রাখে।
              </p>
              <dl className="mt-8 grid gap-3 sm:grid-cols-3">
                {stats.map(([label, value, color]) => (
                  <div key={label} className="rounded-2xl bg-white/5 px-4 py-4 ring-1 ring-white/10">
                    <dt className="text-xs text-white/65">{label}</dt>
                    <dd className={cn('mt-1 text-2xl font-bold tabular-nums', color)}>
                      <CountUp value={Math.abs(value)} format={(n) => taka(value < 0 ? -n : n)} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="self-center rounded-3xl bg-white p-6 text-ink shadow-xl">
              <p className="font-bold text-brand-900">অনলাইনে সহযোগিতা পাঠান</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">বিকাশ, নগদ, রকেট, কার্ড বা ইন্টারনেট ব্যাংকিংয়ে — নিরাপদ পেমেন্ট গেটওয়েতে সরাসরি।</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Link href="/donate" className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-400 py-3 text-sm font-bold text-brand-900 transition hover:bg-amber-300">
                  <HiSparkles aria-hidden /> অনুদান দিন
                </Link>
                <Link href="/transparency" className="flex items-center justify-center gap-1.5 rounded-xl bg-canvas-2 py-3 text-sm font-semibold text-brand-900 transition hover:bg-brand-50">
                  <FaChartBar aria-hidden /> স্বচ্ছতার হিসাব
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
