'use client';
import { useEffect, useRef, useState } from 'react';
import { FaBookmark, FaRegBookmark, FaPause, FaPlay, FaStop, FaCopy, FaMinus, FaPlus, FaBookOpen, FaSpinner } from 'react-icons/fa';
import { RECITERS, ayahAudioUrl, ayahFallbackUrl, surahAudioUrl, surahNameBn } from '@/data/quran';
import { useBookmarks, useLastRead } from '@/hooks/useQuranStore';
import useStoredState from '@/hooks/useStoredState';
import { toBn } from '@/lib/bn';
import { cn } from '@/lib/utils';
import AyahNumber from './AyahNumber';
import TafsirPanel from './TafsirPanel';

const BISMILLAH_PREFIX = /^بِسْمِ\s+\S+\s+\S+\s+\S+\s*/;

// Bismillah is part of ayah 1 in the API text; show it as a header instead (not for Al-Fatiha)
function cleanArabic(ayah) {
  if (ayah.numberInSurah === 1 && ayah.surah !== 1 && BISMILLAH_PREFIX.test(ayah.arabic)) return ayah.arabic.replace(BISMILLAH_PREFIX, '');
  return ayah.arabic;
}

/**
 * Arabic + Bangla reader with recitation.
 *   ayahs = [{ number (global), numberInSurah, surah, arabic, bangla }]
 *   fullSurah = surah number when the whole page is one surah (enables the whole-surah mp3)
 * Audio: Islamic Network CDN first; if a file fails or does not start within a few seconds (slow
 * network), the same ayah loads from EveryAyah. A loading spinner shows while the file buffers.
 */
export default function QuranReader({ ayahs, fullSurah }) {
  const audioRef = useRef(null);
  const playback = useRef({ mode: null, index: -1, fallback: false });
  const [playing, setPlaying] = useState({ mode: null, index: -1, paused: false });
  const [reciterId, setReciterId] = useStoredState('deen:reciter', RECITERS[0].id);
  const [arabicSize, setArabicSize] = useStoredState('deen:arabic-size', 30);
  const [showBangla, setShowBangla] = useStoredState('deen:show-bangla', true);
  const [showUccharon, setShowUccharon] = useStoredState('deen:show-uccharon', true);
  const [tafsirOpen, setTafsirOpen] = useState(() => new Set());
  const [loading, setLoading] = useState(false);
  const [audioError, setAudioError] = useState('');
  const stallTimer = useRef(null);
  const [, setLastRead] = useLastRead();
  const { has, toggle } = useBookmarks();
  const reciter = RECITERS.find((r) => r.id === reciterId) || RECITERS[0];

  // Start a file; if it hasn't started playing in 8 s, treat it like an error (→ fallback source)
  function start(src) {
    const audio = audioRef.current;
    clearTimeout(stallTimer.current);
    setLoading(true);
    setAudioError('');
    audio.muted = false;
    audio.volume = 1;
    playback.current.started = false;
    audio.src = src;
    audio.load();
    audio.play().catch((err) => {
      // Blocked by the browser (no user gesture / silent mode) — not a broken file
      if (err?.name === 'NotAllowedError') {
        setLoading(false);
        setAudioError('ব্রাউজার অডিও চালাতে দেয়নি। আবার ▶ চাপুন এবং ফোনের সাইলেন্ট মোড/ভলিউম দেখুন।');
        setPlaying((p) => ({ ...p, paused: true }));
      }
    });
    stallTimer.current = setTimeout(() => {
      if (playback.current.mode && !playback.current.started) onError();
    }, 8000);
  }

  function load(src, mode, index) {
    playback.current = { mode, index, fallback: false };
    start(src);
    setPlaying({ mode, index, paused: false });
    const ayah = ayahs[index];
    if (ayah) {
      setLastRead({ surah: ayah.surah, ayah: ayah.numberInSurah });
      document.getElementById(`ayah-${ayah.surah}-${ayah.numberInSurah}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  const playAyah = (index) => load(ayahAudioUrl(reciter, ayahs[index].number), 'ayah', index);

  function playAll() {
    if (fullSurah && reciter.full) load(surahAudioUrl(fullSurah), 'full', -1);
    else playAyah(0);
  }

  function onError() {
    const { mode, index, fallback } = playback.current;
    // Whole-surah file failed → play ayah by ayah (each with its own fallback)
    if (mode === 'full') return playAyah(0);
    if (mode === 'ayah' && !fallback) {
      playback.current.fallback = true;
      const ayah = ayahs[index];
      start(ayahFallbackUrl(reciter, ayah.surah, ayah.numberInSurah));
      return;
    }
    stop();
    setAudioError('তিলাওয়াত লোড করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন অথবা অন্য ক্বারী বেছে নিন।');
  }

  function onEnded() {
    const { mode, index } = playback.current;
    if (mode === 'ayah' && index + 1 < ayahs.length) playAyah(index + 1);
    else stop();
  }

  function stop() {
    clearTimeout(stallTimer.current);
    setLoading(false);
    audioRef.current?.pause();
    playback.current = { mode: null, index: -1, fallback: false };
    setPlaying({ mode: null, index: -1, paused: false });
  }

  function togglePause() {
    const audio = audioRef.current;
    if (audio.paused) audio.play().catch(() => setAudioError('অডিও চালানো যায়নি। আবার চেষ্টা করুন।'));
    else audio.pause();
    setPlaying((p) => ({ ...p, paused: audio.paused }));
  }

  // Remember how far the reader scrolled (topmost visible ayah)
  useEffect(() => {
    const els = document.querySelectorAll('[data-ayah]');
    let timer;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (!visible) return;
        clearTimeout(timer);
        const [surah, ayah] = visible.target.dataset.ayah.split(':').map(Number);
        timer = setTimeout(() => setLastRead({ surah, ayah }), 1500);
      },
      { rootMargin: '-30% 0px -60% 0px' }
    );
    els.forEach((el) => observer.observe(el));
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [ayahs, setLastRead]);

  // Old "#ayah-5" links (last read / bookmarks) → scroll to that ayah
  useEffect(() => {
    const match = window.location.hash.match(/^#ayah-(\d+)$/);
    if (match && fullSurah) document.getElementById(`ayah-${fullSurah}-${match[1]}`)?.scrollIntoView({ block: 'center' });
  }, [fullSurah]);

  useEffect(() => () => clearTimeout(stallTimer.current), []);

  const isActive = (i) => playing.mode === 'ayah' && playing.index === i;
  const toggleTafsir = (key) =>
    setTafsirOpen((open) => {
      const next = new Set(open);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  return (
    <div>
      {/* Controls */}
      <div className="sticky top-16 z-30 -mx-4 mb-6 flex flex-wrap items-center gap-2 border-b border-line/10 bg-canvas/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">
        {playing.mode ? (
          <>
            <button type="button" onClick={togglePause} className="flex items-center gap-2 rounded-full bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700">
              {playing.paused ? <FaPlay /> : <FaPause />} {playing.paused ? 'চালু করুন' : 'বিরতি'}
            </button>
            <button type="button" onClick={stop} className="flex items-center gap-2 rounded-full border border-line/15 px-4 py-2 font-semibold text-body hover:bg-line/5">
              <FaStop /> বন্ধ
            </button>
            {loading ? (
              <span className="flex items-center gap-1.5 text-sm text-muted"><FaSpinner className="animate-spin" aria-hidden /> অডিও লোড হচ্ছে…</span>
            ) : (
              playing.mode === 'ayah' && ayahs[playing.index] && <span className="text-sm text-muted">আয়াত {toBn(ayahs[playing.index].numberInSurah)} চলছে</span>
            )}
          </>
        ) : (
          <button type="button" onClick={playAll} className="flex items-center gap-2 rounded-full bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700">
            <FaPlay /> {fullSurah ? 'পুরো সূরা শুনুন' : 'তিলাওয়াত শুনুন'}
          </button>
        )}
        <select
          value={reciter.id}
          onChange={(e) => {
            stop();
            setReciterId(e.target.value);
          }}
          aria-label="ক্বারী নির্বাচন"
          className="min-w-0 max-w-[14rem] rounded-full border border-line/15 bg-surface px-3 py-2 text-sm text-body"
        >
          {RECITERS.map((r) => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" aria-label="আরবি ছোট" onClick={() => setArabicSize(Math.max(20, arabicSize - 2))} className="rounded-full p-2 text-muted hover:bg-line/5"><FaMinus size={12} /></button>
          <span className="arabic text-lg text-ink" aria-hidden>ع</span>
          <button type="button" aria-label="আরবি বড়" onClick={() => setArabicSize(Math.min(48, arabicSize + 2))} className="rounded-full p-2 text-muted hover:bg-line/5"><FaPlus size={12} /></button>
          <label className="ml-2 flex items-center gap-1.5 text-sm text-body">
            <input type="checkbox" checked={showUccharon} onChange={(e) => setShowUccharon(e.target.checked)} className="h-4 w-4 accent-brand-600" /> উচ্চারণ
          </label>
          <label className="ml-2 flex items-center gap-1.5 text-sm text-body">
            <input type="checkbox" checked={showBangla} onChange={(e) => setShowBangla(e.target.checked)} className="h-4 w-4 accent-brand-600" /> অনুবাদ
          </label>
        </div>
        <audio
          ref={audioRef}
          onEnded={onEnded}
          onError={() => playback.current.mode && onError()}
          onPlaying={() => {
            playback.current.started = true;
            clearTimeout(stallTimer.current);
            setLoading(false);
          }}
          onWaiting={() => setLoading(true)}
          preload="none"
          className="hidden"
        />
        {audioError && <p role="alert" className="w-full text-sm text-red-600 dark:text-red-300">{audioError}</p>}
      </div>

      <ol className="space-y-3">
        {ayahs.map((ayah, i) => {
          const header = !fullSurah && (i === 0 || ayahs[i - 1].surah !== ayah.surah);
          const showBismillah = ayah.numberInSurah === 1 && ayah.surah !== 1 && ayah.surah !== 9;
          const bookmarked = has(ayah.surah, ayah.numberInSurah);
          return (
            <li key={ayah.number} id={`ayah-${ayah.surah}-${ayah.numberInSurah}`} data-ayah={`${ayah.surah}:${ayah.numberInSurah}`} className="scroll-mt-40">
              {header && <h2 className="mb-3 mt-8 rounded-2xl bg-brand-600 px-5 py-3 text-center text-xl text-white">সূরা {surahNameBn(ayah.surah)}</h2>}
              {showBismillah && <p className="arabic my-6 text-center text-3xl text-brand-700 dark:text-brand-300">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>}
              <div className={cn('rounded-2xl border p-4 transition sm:p-6', isActive(i) ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/30' : 'border-line/5 bg-surface')}>
                <div className="flex items-center gap-2">
                  <AyahNumber value={ayah.numberInSurah} bangla size={40} />
                  {ayah.sajda && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">সিজদা</span>}
                  <div className="ml-auto flex gap-1">
                    <button type="button" onClick={() => (isActive(i) ? togglePause() : playAyah(i))} aria-label="আয়াত শুনুন" className="rounded-full p-2.5 text-brand-600 hover:bg-brand-500/10">
                      {isActive(i) && !playing.paused ? <FaPause /> : <FaPlay />}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggle({ surah: ayah.surah, ayah: ayah.numberInSurah, text: ayah.bangla.slice(0, 160) })}
                      aria-label={bookmarked ? 'বুকমার্ক মুছুন' : 'বুকমার্ক করুন'}
                      className="rounded-full p-2.5 text-brand-600 hover:bg-brand-500/10"
                    >
                      {bookmarked ? <FaBookmark /> : <FaRegBookmark />}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard?.writeText(`${ayah.arabic}\n\n${ayah.bangla}\n(সূরা ${surahNameBn(ayah.surah)}, আয়াত ${toBn(ayah.numberInSurah)})`)}
                      aria-label="কপি করুন"
                      className="rounded-full p-2.5 text-brand-600 hover:bg-brand-500/10"
                    >
                      <FaCopy />
                    </button>
                  </div>
                </div>
                <p className="arabic mt-3 text-right text-ink" style={{ fontSize: arabicSize }}>{cleanArabic(ayah)}</p>
                {showUccharon && ayah.uccharon && (
                  <p className="mt-3 rounded-xl bg-brand-50/70 px-3 py-2 leading-relaxed text-brand-900 dark:bg-brand-900/30 dark:text-brand-100">
                    <span className="mr-1.5 text-xs font-bold text-brand-700 dark:text-brand-300">উচ্চারণ:</span>
                    {ayah.uccharon}
                  </p>
                )}
                {showBangla && <p className="mt-3 text-lg leading-relaxed text-body">{ayah.bangla}</p>}
                <button
                  type="button"
                  onClick={() => toggleTafsir(ayah.number)}
                  aria-expanded={tafsirOpen.has(ayah.number)}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-brand-500/30 px-3 py-1 text-sm font-semibold text-brand-700 transition hover:bg-brand-500/10 dark:text-brand-300"
                >
                  <FaBookOpen aria-hidden /> {tafsirOpen.has(ayah.number) ? 'তাফসীর বন্ধ করুন' : 'তাফসীর ও তাৎপর্য'}
                </button>
                {tafsirOpen.has(ayah.number) && <TafsirPanel surah={ayah.surah} ayah={ayah.numberInSurah} />}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
