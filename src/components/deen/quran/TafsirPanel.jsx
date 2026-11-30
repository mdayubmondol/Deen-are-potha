'use client';
import { useEffect, useState } from 'react';

// Bangla tafsir of one ayah, loaded when the reader opens it (/api/tafsir)
export default function TafsirPanel({ surah, ayah }) {
  const [state, setState] = useState({ status: 'loading', data: null });

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/tafsir?surah=${surah}&ayah=${ayah}`)
      .then((res) => res.json())
      .then((json) => {
        if (cancelled) return;
        setState(json.success ? { status: 'ready', data: json.data } : { status: 'error', data: null });
      })
      .catch(() => !cancelled && setState({ status: 'error', data: null }));
    return () => {
      cancelled = true;
    };
  }, [surah, ayah]);

  return (
    <div className="mt-3 rounded-2xl border border-amber-300/60 bg-amber-50 p-4 text-[0.95rem] leading-relaxed text-amber-950 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-50">
      {state.status === 'loading' && <p className="animate-pulse text-sm">তাফসীর লোড হচ্ছে…</p>}
      {state.status === 'error' && <p className="text-sm">তাফসীর লোড করা যায়নি। একটু পরে আবার চেষ্টা করুন।</p>}
      {state.status === 'ready' && (
        <>
          <p className="text-xs font-bold text-amber-800 dark:text-amber-300">{state.data.source}</p>
          <div className="mt-2 space-y-2">
            {state.data.paragraphs.length ? state.data.paragraphs.map((p, i) => <p key={i}>{p}</p>) : <p>এই আয়াতের আলাদা তাফসীর নেই।</p>}
          </div>
        </>
      )}
    </div>
  );
}
