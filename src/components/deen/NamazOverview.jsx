'use client';
import { FaMapMarkerAlt, FaSun, FaMoon, FaRegClock, FaTimes, FaHourglassHalf } from 'react-icons/fa';
import { HiSparkles } from 'react-icons/hi';
import usePrayerTimes, { useNow, useWeather, weatherText } from '@/hooks/usePrayerTimes';
import { useLocation, locationLabel } from '@/providers/LocationProvider';
import { useHydrated } from '@/hooks/useStoredState';
import { specialTimes, waqtStatus, waqtWindows } from '@/lib/prayer';
import { bnClock, formatCountdown, toBn } from '@/lib/bn';
import { cn } from '@/lib/utils';

function TimeRow({ label, start, end, tone }) {
  return (
    <li className="flex items-center justify-between gap-3 rounded-2xl border border-line/5 bg-surface px-5 py-3.5">
      <span className="font-semibold text-ink">{label}</span>
      <span className={cn('shrink-0 font-bold tabular-nums', tone)}>{bnClock(start, false)} - {bnClock(end, false)}</span>
    </li>
  );
}

// /namaz body: 5 waqt cards → forbidden & nafl times (the live summary sits in the page banner, see NamazHeroInfo)
export default function NamazOverview() {
  const { timings, error } = usePrayerTimes();
  const now = useNow(1000);
  const hydrated = useHydrated();
  const status = timings && hydrated ? waqtStatus(timings, now) : null;
  const windows = timings ? waqtWindows(timings) : [];
  const special = timings ? specialTimes(timings) : null;

  return (
    <div className="space-y-10">
      {error && <p className="rounded-xl bg-red-500/10 px-4 py-3 text-red-700 dark:text-red-300">নামাজের সময় লোড করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।</p>}

      <section>
        <h2 className="mb-4 flex items-center gap-3 text-2xl font-bold text-ink">
          <FaRegClock className="text-brand-700" aria-hidden /> ৫ ওয়াক্ত ফরজ নামাজের সময়সীমা ও রাকাত বিবরণী
        </h2>
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          {(windows.length ? windows : Array.from({ length: 5 }, (_, i) => ({ key: i }))).map((w) => {
            const isCurrent = status?.current?.key === w.key;
            const isNext = status?.next.key === w.key;
            return (
              <li
                key={w.key}
                className={cn(
                  'flex flex-col rounded-3xl border p-4 transition last:col-span-2 sm:p-5 lg:last:col-span-1',
                  isCurrent ? 'border-brand-800 bg-brand-800 text-white shadow-lg' : isNext ? 'border-amber-400 bg-surface shadow-md ring-2 ring-amber-300/40' : 'border-line/10 bg-surface',
                  !w.label && 'h-52 animate-pulse'
                )}
              >
                {w.label && (
                  <>
                    <div className="flex items-start justify-between">
                      <h3 className={cn('text-xl font-bold sm:text-2xl', isCurrent ? 'text-white' : 'text-ink')}>{w.key === 'Isha' ? 'এশা' : w.label}</h3>
                      <FaSun className={isCurrent ? 'text-amber-300' : 'text-amber-500'} aria-hidden />
                    </div>
                    {isCurrent && <span className="mt-1 self-start rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-bold text-brand-900">● এখন চলমান ওয়াক্ত</span>}
                    {isNext && <span className="mt-1 self-start rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800"><FaHourglassHalf className="mr-1 inline" />পরবর্তী ওয়াক্ত</span>}
                    <dl className={cn('mt-4 space-y-2 border-b pb-4', isCurrent ? 'border-white/15' : 'border-line/10')}>
                      <div className="flex justify-between gap-2">
                        <dt className={isCurrent ? 'text-white/75' : 'text-muted'}>শুরু:</dt>
                        <dd className={cn('font-bold', isCurrent ? 'text-amber-300' : 'text-brand-700 dark:text-brand-300')}>{bnClock(w.start)}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className={isCurrent ? 'text-white/75' : 'text-muted'}>শেষ:</dt>
                        <dd className="font-bold">{bnClock(w.end, false)}</dd>
                      </div>
                    </dl>
                    <p className={cn('mt-3 text-xs sm:text-sm', isCurrent ? 'text-white/85' : 'text-muted')}>{w.rakat}</p>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {special && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-3xl border border-red-200 bg-red-50/70 p-5 sm:p-6 dark:border-red-500/20 dark:bg-red-500/5">
            <div className="mb-4 flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-500 dark:bg-red-500/15"><FaTimes /></span>
              <div>
                <h2 className="text-xl font-bold text-red-950 dark:text-red-200">নামাজের ৩টি নিষিদ্ধ সময়</h2>
                <p className="text-sm text-red-700 dark:text-red-300">এই সময়ে যেকোনো ফরজ বা নফল নামাজ শুরু করা নিষিদ্ধ</p>
              </div>
            </div>
            <ol className="space-y-3">
              {special.forbidden.map((t, i) => (
                <TimeRow key={t.label} label={`${toBn(i + 1)}. ${t.label}`} start={t.start} end={t.end} tone="text-red-600 dark:text-red-400" />
              ))}
            </ol>
            <p className="mt-3 text-xs text-red-800/70 dark:text-red-300/70">ওয়াক্তের আসর নামাজ কাজা হয়ে গেলে সূর্যাস্তের আগে হলেও তা আদায় করে নিতে হবে (হানাফি মত)।</p>
          </section>
          <section className="rounded-3xl border border-brand-200 bg-brand-50/70 p-5 sm:p-6 dark:border-brand-800 dark:bg-brand-900/20">
            <div className="mb-4 flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-xl text-brand-700 dark:bg-brand-900/60 dark:text-brand-300"><HiSparkles /></span>
              <div>
                <h2 className="text-xl font-bold text-brand-900 dark:text-brand-200">নফল ও সুন্নাত নামাজের উত্তম ওয়াক্ত</h2>
                <p className="text-sm text-brand-700 dark:text-brand-300">অধিক ফজিলতপূর্ণ নফল সালাতের সময়সূচী</p>
              </div>
            </div>
            <ol className="space-y-3">
              {special.nafl.map((t) => (
                <TimeRow key={t.label} label={t.label} start={t.start} end={t.end} tone="text-ink" />
              ))}
            </ol>
          </section>
        </div>
      )}
    </div>
  );
}

// Live summary inside the /namaz page banner: location, running waqt + countdown, weather, change location
export function NamazHeroInfo() {
  const { timings } = usePrayerTimes();
  const now = useNow(1000);
  const hydrated = useHydrated();
  const weather = useWeather();
  const { location, openPicker } = useLocation();
  const status = timings && hydrated ? waqtStatus(timings, now) : null;
  const night = now.getHours() >= 18 || now.getHours() < 6;
  const runningLabel = status ? (status.current?.key === 'Isha' ? 'এশা ও তাহাজ্জুদ' : status.span.label) : '…';

  return (
    <div className="mt-6 flex flex-col gap-5 rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm lg:flex-row lg:items-center lg:justify-between">
      <div>
        <p className="flex items-center gap-3 text-2xl font-bold text-white">
          <FaMapMarkerAlt className="text-2xl text-leaf-light" aria-hidden /> {hydrated ? locationLabel(location) : '…'}
        </p>
        <p className="mt-2 text-white/85">
          চলমান ওয়াক্ত: <b className="text-amber-300">{runningLabel}</b> • পরবর্তী নামাজ: <b>{status?.next.label || '…'}</b>{' '}
          {status && <span className="tabular-nums">({formatCountdown(status.secondsToNext)})</span>}
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {weather && (
          <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3">
            {night ? <FaMoon className="text-2xl text-amber-300" /> : <FaSun className="text-2xl text-amber-300" />}
            <div>
              <p className="font-bold">{toBn(Math.round(weather.temperature))}°C • {weatherText(weather.weathercode)}</p>
              <p className="text-xs text-white/75">
                {weather.humidity != null && `আর্দ্রতা ${toBn(weather.humidity)}% • `}বাতাস {toBn(Math.round(weather.wind))} কিমি/ঘ.
              </p>
            </div>
          </div>
        )}
        <button type="button" onClick={openPicker} className="flex items-center justify-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 font-bold text-brand-900 shadow hover:bg-amber-300">
          <FaMapMarkerAlt aria-hidden /> লোকেশন পরিবর্তন
        </button>
      </div>
    </div>
  );
}
