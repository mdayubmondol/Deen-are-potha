'use client';
import Link from 'next/link';
import { FaArrowRight, FaClock, FaHourglassHalf, FaMapMarkerAlt, FaMoon, FaQuran, FaSun } from 'react-icons/fa';
import usePrayerTimes, { useNow, useWeather, weatherText } from '@/hooks/usePrayerTimes';
import { useLocation } from '@/providers/LocationProvider';
import { useHydrated } from '@/hooks/useStoredState';
import { waqtStatus } from '@/lib/prayer';
import { bnClock, formatCountdown, formatGregorianBn, formatHijriBn, toBn } from '@/lib/bn';
import { cn } from '@/lib/utils';

const minutesOf = (hhmm) => {
  const [h, m] = hhmm.slice(0, 5).split(':').map(Number);
  return h * 60 + m;
};

const HIGHLIGHTS = [
  ['১১৪', 'সূরা ও অডিও তিলাওয়াত'],
  ['৬', 'সহীহ হাদীস গ্রন্থ'],
  ['৯৯', "আল্লাহ'র সুন্দর নাম"],
  ['১০০%', 'ফ্রি ও বিজ্ঞাপনমুক্ত'],
];

// Glass card: running waqt, countdown, all five times, sehri/iftar and weather
function LiveWaqtCard() {
  const { timings, date, error } = usePrayerTimes();
  const now = useNow(1000);
  const hydrated = useHydrated();
  const weather = useWeather();
  const { location, openPicker } = useLocation();
  const status = timings && hydrated ? waqtStatus(timings, now) : null;
  const title = status ? (status.current?.key === 'Isha' ? 'এশা ও তাহাজ্জুদ' : status.span.label) : '…';
  const night = now.getHours() >= 18 || now.getHours() < 6;

  return (
    <div className="relative rounded-[2rem] border border-white/15 bg-white/[0.07] p-5 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-6">
      <div className="flex items-center justify-between gap-3 text-sm">
        <button type="button" onClick={openPicker} className="flex min-w-0 items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 font-semibold transition hover:bg-white/20">
          <FaMapMarkerAlt className="shrink-0 text-amber-300" aria-hidden />
          <span className="truncate">{hydrated ? location.label : '…'}</span>
        </button>
        <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 tabular-nums">
          <FaClock className="text-amber-300" aria-hidden />
          {hydrated ? `${bnClock(now.getHours() * 60 + now.getMinutes())}:${toBn(String(now.getSeconds()).padStart(2, '0'))}` : '…'}
        </span>
      </div>

      <p className="mt-5 flex items-center gap-2 text-sm text-white/70">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-leaf-light opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-leaf-light" />
        </span>
        {status?.gap ? 'এখন নফল নামাজের সময়' : 'এখন চলমান ওয়াক্ত'}
      </p>
      <h2 className="mt-1 text-3xl font-bold text-white sm:text-4xl">{title}</h2>
      <p className="text-sm text-white/70">সময়সীমা: {status ? `${bnClock(status.span.start, false)} – ${bnClock(status.span.end, false)}` : '…'}</p>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-500 transition-[width] duration-1000" style={{ width: `${(status?.progress || 0) * 100}%` }} />
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-black/20 px-4 py-3">
        <div>
          <p className="text-xs text-white/65">পরবর্তী: {status?.next.label || '…'} {status && `(${bnClock(status.next.start)})`}</p>
          <p className="flex items-center gap-2 text-xl font-bold text-amber-300 tabular-nums">
            <FaHourglassHalf className="text-base" aria-hidden /> {status ? formatCountdown(status.secondsToNext) : '…'}
          </p>
        </div>
        <Link href="/namaz" aria-label="পূর্ণ সময়সূচী" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-400 text-brand-900 transition hover:scale-105 hover:bg-amber-300">
          <FaArrowRight aria-hidden />
        </Link>
      </div>

      <ul className="mt-4 grid grid-cols-5 gap-1.5 text-center">
        {(status?.windows || []).map((w) => {
          const active = status.current?.key === w.key;
          return (
            <li key={w.key} className={cn('rounded-xl px-1 py-2 transition', active ? 'bg-amber-400 text-brand-900 shadow-lg' : 'bg-white/5')}>
              <p className={cn('text-xs', active ? 'font-bold' : 'text-white/70')}>{w.label}</p>
              <p className="mt-0.5 text-sm font-bold tabular-nums">{bnClock(w.start, false)}</p>
            </li>
          );
        })}
        {!status && Array.from({ length: 5 }, (_, i) => <li key={i} className="h-14 animate-pulse rounded-xl bg-white/5" />)}
      </ul>

      <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
        <div className="rounded-xl bg-white/5 px-2 py-2.5">
          <p className="text-white/60">সাহরি শেষ</p>
          <p className="mt-0.5 text-sm font-bold">{timings ? bnClock(minutesOf(timings.Fajr), false) : '…'}</p>
        </div>
        <div className="rounded-xl bg-white/5 px-2 py-2.5">
          <p className="text-white/60">ইফতার</p>
          <p className="mt-0.5 text-sm font-bold text-amber-300">{timings ? bnClock(minutesOf(timings.Maghrib), false) : '…'}</p>
        </div>
        <div className="rounded-xl bg-white/5 px-2 py-2.5">
          <p className="flex items-center justify-center gap-1 text-white/60">{night ? <FaMoon /> : <FaSun />} আবহাওয়া</p>
          <p className="mt-0.5 text-sm font-bold">{weather ? `${toBn(Math.round(weather.temperature))}°C` : '…'}</p>
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-white/60">
        {date ? formatHijriBn(date.hijri) : '…'} • {hydrated ? formatGregorianBn(now) : '…'}
        {weather && ` • ${weatherText(weather.weathercode)}`}
      </p>
      {error && <p className="mt-2 text-center text-xs text-red-200">নামাজের সময় লোড করা যায়নি।</p>}
    </div>
  );
}

export default function HomeHero() {
  return (
    <section className="relative isolate overflow-hidden bg-[#03261a] text-white">
      {/* Pattern kept faint and faded toward the centre so it doesn't compete with the text */}
      <div className="bg-pattern absolute inset-0 -z-10 opacity-40 [mask-image:radial-gradient(ellipse_at_top_right,black_10%,transparent_70%)]" />
      <div className="absolute -left-40 -top-40 -z-10 h-[32rem] w-[32rem] animate-float rounded-full bg-brand-500/30 blur-3xl" />
      <div className="absolute -bottom-48 right-0 -z-10 h-[30rem] w-[30rem] animate-float rounded-full bg-leaf/20 blur-3xl [animation-delay:-3s]" />
      <svg viewBox="0 0 200 200" className="absolute -right-24 top-10 -z-10 hidden h-[28rem] w-[28rem] animate-spin-slow text-white/[0.025] lg:block" aria-hidden>
        <g fill="none" stroke="currentColor" strokeWidth="1">
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x="50" y="50" width="100" height="100" transform={`rotate(${i * 7.5} 100 100)`} />
          ))}
        </g>
      </svg>

      <div className="container relative grid max-w-6xl items-center gap-12 py-14 md:py-20 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <span className="inline-flex animate-fade-up items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold text-amber-300 ring-1 ring-white/15">
            ☪ আসসালামু আলাইকুম
          </span>
          <h1 className="mt-6 animate-fade-up text-4xl font-bold leading-[1.15] text-white [animation-delay:100ms] sm:text-5xl lg:text-6xl">
            প্রতিদিনের ইবাদত, <span className="text-gold animate-shimmer">এক জায়গায়</span>
          </h1>
          <p className="mt-5 max-w-xl animate-fade-up text-lg leading-relaxed text-white/75 [animation-delay:200ms]">
            লাইভ নামাজের সময়, বাংলা অনুবাদসহ আল-কুরআন ও তিলাওয়াত, সহীহ হাদীস, মাসনুন দোয়া, যাকাত হিসাব আর দ্বীন এআই — বাংলাদেশের মুসলিমদের জন্য সম্পূর্ণ ফ্রি ও বিজ্ঞাপনমুক্ত।
          </p>
          <div className="mt-8 flex animate-fade-up flex-wrap gap-3 [animation-delay:300ms]">
            <Link href="/quran" className="group inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-6 py-3.5 font-bold text-brand-900 shadow-lg shadow-amber-500/20 transition hover:-translate-y-0.5 hover:bg-amber-300">
              <FaQuran aria-hidden /> কুরআন পড়ুন <FaArrowRight className="transition group-hover:translate-x-1" aria-hidden />
            </Link>
            <Link href="/deen-ai" className="inline-flex items-center gap-2 rounded-2xl bg-white/10 px-6 py-3.5 font-semibold text-white ring-1 ring-white/20 transition hover:-translate-y-0.5 hover:bg-white/15">
              ✨ দ্বীন এআই-কে প্রশ্ন করুন
            </Link>
          </div>
          <dl className="mt-12 grid max-w-xl animate-fade-up grid-cols-2 gap-x-6 gap-y-5 border-t border-white/10 pt-8 [animation-delay:400ms] sm:grid-cols-4">
            {HIGHLIGHTS.map(([value, label]) => (
              <div key={label}>
                <dt className="sr-only">{label}</dt>
                <dd className="text-3xl font-bold text-white">{value}</dd>
                <dd className="mt-1 text-sm text-white/60">{label}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="animate-fade-up [animation-delay:250ms]">
          <LiveWaqtCard />
        </div>
      </div>
      {/* soft curve into the next section */}
      <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-px h-10 w-full text-canvas" aria-hidden>
        <path fill="currentColor" d="M0 60V30C240 0 480 0 720 20s480 40 720 10v30z" />
      </svg>
    </section>
  );
}
