'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FaCheck, FaDownload, FaImage } from 'react-icons/fa';
import { HiSparkles } from 'react-icons/hi';
import { BANNER_THEMES } from '@/data/banner-themes';
import { drawBanner, loadImage, shareBlob } from '@/lib/banner';
import { cn } from '@/lib/utils';
import Modal from './Modal';

// Admin-uploaded backgrounds (Dashboard → Settings → Banner backgrounds), loaded once per page
let photosRequest;
function loadPhotos() {
  photosRequest ??= fetch('/api/banner-bg/images')
    .then((res) => res.json())
    .then((json) => (json.success && Array.isArray(json.data) ? json.data : []))
    .catch(() => {
      photosRequest = undefined; // try again next time
      return [];
    });
  return photosRequest;
}

const themeSrc = (key) => `/api/banner-bg?theme=${key}`;

// "৪:৫ সোশ্যাল ব্যানার মেকার": pick a background, preview, download / share.
// Uses the uploaded photos when there are any; otherwise the built-in AI themes (with "generate new").
function BannerMaker({ content, onClose }) {
  const canvasRef = useRef(null);
  const [photos, setPhotos] = useState(null); // null = loading the list
  const [selected, setSelected] = useState(null); // { key, src }
  const [status, setStatus] = useState('loading'); // loading | ready
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const usingPhotos = Boolean(photos?.length);

  useEffect(() => {
    let cancelled = false;
    loadPhotos().then((list) => {
      if (cancelled) return;
      setPhotos(list);
      setSelected(list.length ? { key: list[0].id, src: list[0].url } : { key: BANNER_THEMES[0].key, src: themeSrc(BANNER_THEMES[0].key) });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Redraw whenever the background changes
  useEffect(() => {
    if (!selected) return undefined;
    let cancelled = false;
    loadImage(selected.src)
      .catch(() => null)
      .then((background) => (cancelled ? null : drawBanner(canvasRef.current, { ...content, background }).then(() => background)))
      .then((background) => {
        if (cancelled) return;
        // A fresh AI image can fail when the free image service is busy → go back to the saved one
        if (!background && selected.fresh) {
          setMessage('AI সার্ভার এখন ব্যস্ত — কিছুক্ষণ পর আবার চেষ্টা করুন। আগের ব্যাকগ্রাউন্ড দেখানো হচ্ছে।');
          setSelected({ key: selected.key, src: themeSrc(selected.key) });
          return;
        }
        setStatus('ready');
        setMessage((m) => (background ? (m.startsWith('AI সার্ভার') ? m : '') : 'ব্যাকগ্রাউন্ড ছবি লোড হয়নি — সবুজ ব্যাকগ্রাউন্ড ব্যবহার করা হয়েছে।'));
      });
    return () => {
      cancelled = true;
    };
  }, [selected, content]);

  function pick(next) {
    if (next.key === selected?.key && !selected?.fresh) return;
    setStatus('loading');
    setMessage('');
    setSelected(next);
  }

  function generateNew() {
    setStatus('loading');
    setMessage('নতুন AI ব্যাকগ্রাউন্ড তৈরি হচ্ছে… (১০-৩০ সেকেন্ড)');
    setSelected({ key: selected.key, src: `${themeSrc(selected.key)}&seed=${Math.floor(Math.random() * 1e9) + 1}`, fresh: true });
  }

  async function download() {
    setBusy(true);
    const blob = await new Promise((resolve) => canvasRef.current.toBlob(resolve, 'image/png'));
    await shareBlob(blob, `deen-er-pothe-banner.png`, content.label);
    setBusy(false);
  }

  return (
    <Modal title="৪:৫ সোশ্যাল ব্যানার মেকার" onClose={onClose} className="max-w-4xl">
      <h2 className="pr-10 text-xl font-bold text-ink">৪:৫ সোশ্যাল ব্যানার মেকার</h2>
      <p className="mt-1 text-sm text-muted">পছন্দের ব্যাকগ্রাউন্ড বেছে নিন, তারপর এইচডি ব্যানার ডাউনলোড বা শেয়ার করুন।</p>
      <div className="mt-5 grid gap-6 border-t border-line/10 pt-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="relative rounded-2xl bg-canvas-2 p-4">
          <canvas ref={canvasRef} width={1080} height={1350} className="mx-auto block aspect-[4/5] w-full max-w-sm rounded-xl shadow-xl" />
          {status === 'loading' && (
            <div className="absolute inset-4 flex items-center justify-center rounded-xl bg-black/40 text-sm font-semibold text-white">
              <span className="animate-pulse">ব্যানার তৈরি হচ্ছে…</span>
            </div>
          )}
        </div>
        <div className="flex flex-col">
          <p className="font-semibold text-ink">ব্যাকগ্রাউন্ড নির্বাচন করুন:</p>
          {photos === null && <div className="mt-3 grid grid-cols-4 gap-2">{Array.from({ length: 4 }, (_, i) => <div key={i} className="aspect-[4/5] animate-pulse rounded-xl bg-canvas-2" />)}</div>}

          {usingPhotos && (
            <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {photos.map((photo) => {
                const active = photo.id === selected?.key;
                return (
                  <li key={photo.id}>
                    <button
                      type="button"
                      onClick={() => pick({ key: photo.id, src: photo.url })}
                      aria-pressed={active}
                      title={photo.label}
                      className={cn('relative block w-full overflow-hidden rounded-xl ring-2 ring-offset-2 ring-offset-canvas transition', active ? 'ring-brand-600' : 'ring-transparent hover:ring-brand-300')}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={photo.url} alt={photo.label} loading="lazy" className="aspect-[4/5] w-full object-cover" />
                      {active && (
                        <span className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-xs text-white">
                          <FaCheck aria-hidden />
                        </span>
                      )}
                    </button>
                    <p className="mt-1 truncate text-center text-xs text-muted">{photo.label}</p>
                  </li>
                );
              })}
            </ul>
          )}

          {photos && !usingPhotos && (
            <>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {BANNER_THEMES.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => pick({ key: t.key, src: themeSrc(t.key) })}
                    className={cn('rounded-xl border px-3 py-2.5 text-left text-sm font-semibold transition', t.key === selected?.key ? 'border-brand-700 bg-brand-700 text-white' : 'border-line/15 text-body hover:border-brand-500')}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <button type="button" onClick={generateNew} disabled={status === 'loading'} className="mt-5 flex items-center justify-center gap-2 rounded-2xl bg-amber-400 py-3 font-bold text-brand-900 transition hover:bg-amber-300 disabled:opacity-60">
                <HiSparkles aria-hidden /> নতুন AI ব্যাকগ্রাউন্ড জেনারেট করুন
              </button>
            </>
          )}

          <button type="button" onClick={download} disabled={status === 'loading' || busy} className="mt-5 flex items-center justify-center gap-2 rounded-2xl bg-brand-700 py-3.5 text-lg font-bold text-white transition hover:bg-brand-800 disabled:opacity-60">
            <FaDownload aria-hidden /> {busy ? 'অপেক্ষা করুন…' : '৪:৫ এইচডি ব্যানার ডাউনলোড করুন'}
          </button>
          {message && <p className="mt-3 text-sm text-muted">{message}</p>}
          <p className="mt-auto pt-4 text-xs text-subtle">ফোনে “ডাউনলোড” চাপলে সরাসরি শেয়ার করার অপশন আসবে।</p>
        </div>
      </div>
    </Modal>
  );
}

// "৪:৫ ব্যানার শেয়ার" — opens the banner maker for the given text
export default function BannerButton({ label, arabic, bangla, reference, children = '৪:৫ ব্যানার শেয়ার', className }) {
  const [open, setOpen] = useState(false);
  const content = useMemo(() => ({ label, arabic, bangla, reference }), [label, arabic, bangla, reference]);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn('inline-flex items-center gap-2 rounded-lg bg-brand-800 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-brand-700', className)}
      >
        <FaImage aria-hidden /> {children}
      </button>
      {open && <BannerMaker content={content} onClose={() => setOpen(false)} />}
    </>
  );
}
