'use client';
import { useEffect, useState } from 'react';
import { FaSearch } from 'react-icons/fa';
import { toBn } from '@/lib/bn';
import { cn } from '@/lib/utils';
import ShareButton from './ShareButton';

const PAGE = 10;

// Book tabs + hadith list with "আরও লোড করুন" (loads PAGE more from /api/hadith)
export default function HadithBrowser({ books }) {
  const [bookId, setBookId] = useState(books[0].id);
  const [start, setStart] = useState(1);
  const [state, setState] = useState({ key: '', items: [], next: 1, loading: true, error: '' });
  const [jump, setJump] = useState('');
  const book = books.find((b) => b.id === bookId);
  const key = `${bookId}:${start}`;

  // Load the first page whenever the book or starting number changes
  useEffect(() => {
    let cancelled = false;
    fetch(`/api/hadith?book=${bookId}&range=${start}-${start + PAGE - 1}`)
      .then((res) => res.json())
      .then((res) => {
        if (cancelled) return;
        setState({ key, items: res.data?.items || [], next: start + PAGE, loading: false, error: res.data?.items?.length ? '' : 'হাদিস পাওয়া যায়নি।' });
      })
      .catch(() => !cancelled && setState({ key, items: [], next: start, loading: false, error: 'হাদিস লোড করা যায়নি।' }));
    return () => {
      cancelled = true;
    };
  }, [bookId, start, key]);

  async function loadMore() {
    setState((s) => ({ ...s, loading: true }));
    try {
      const res = await (await fetch(`/api/hadith?book=${bookId}&range=${state.next}-${state.next + PAGE - 1}`)).json();
      setState((s) => ({ ...s, items: [...s.items, ...(res.data?.items || [])], next: s.next + PAGE, loading: false }));
    } catch {
      setState((s) => ({ ...s, loading: false, error: 'হাদিস লোড করা যায়নি।' }));
    }
  }

  const fresh = state.key === key;
  const items = fresh ? state.items : [];
  const loading = !fresh || state.loading;

  return (
    <div>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2">
        {books.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => {
              setBookId(b.id);
              setStart(1);
            }}
            className={cn('shrink-0 rounded-full px-4 py-2 font-semibold transition', b.id === bookId ? 'bg-brand-600 text-white' : 'bg-brand-50 text-brand-700 hover:bg-brand-100 dark:bg-brand-900/40 dark:text-brand-300')}
          >
            {b.name}
          </button>
        ))}
      </div>

      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const n = Number(jump);
          if (n >= 1 && n <= book.total) setStart(n);
        }}
      >
        <input
          type="number"
          min={1}
          max={book.total}
          value={jump}
          onChange={(e) => setJump(e.target.value)}
          placeholder={`হাদিস নম্বর (১–${toBn(book.total)})`}
          className="min-w-0 flex-1 rounded-xl border border-line/15 bg-surface px-4 py-2.5 text-ink outline-none focus:border-brand-500"
        />
        <button type="submit" className="flex items-center gap-2 rounded-xl bg-brand-600 px-4 font-semibold text-white hover:bg-brand-700">
          <FaSearch aria-hidden /> যান
        </button>
      </form>

      <ul className="mt-6 space-y-4">
        {items.map((h) => (
          <li key={h.number} className="overflow-hidden rounded-3xl border border-line/5 bg-surface shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-line/5 bg-brand-50 px-5 py-3 dark:bg-brand-900/30">
              <span className="font-bold text-brand-700 dark:text-brand-300">{book.name} : {toBn(h.number)}</span>
              {h.grade && <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-semibold', h.grade === 'সহিহ' || h.grade === 'হাসান' ? 'bg-brand-100 text-brand-800 dark:bg-brand-500/20 dark:text-brand-200' : 'bg-amber-100 text-amber-800')}>{h.grade}</span>}
            </div>
            <div className="space-y-4 p-5">
              {h.arabic && <p className="arabic text-right text-2xl text-ink">{h.arabic}</p>}
              {h.bangla && <p className="whitespace-pre-line text-lg leading-relaxed text-body">{h.bangla}</p>}
            </div>
            <ShareButton title={`${book.name} : ${h.number}`} text={`${h.bangla || h.arabic}\n\n— ${book.name}: ${toBn(h.number)}`} url="/hadith" label="হাদিস শেয়ার করুন" className="py-3" />
          </li>
        ))}
      </ul>

      {state.error && fresh && !items.length && <p className="py-10 text-center text-muted">{state.error}</p>}
      {loading && <p className="py-8 text-center text-muted">লোড হচ্ছে…</p>}
      {!loading && items.length > 0 && state.next <= book.total && (
        <button type="button" onClick={loadMore} className="mx-auto mt-6 block rounded-full bg-brand-600 px-8 py-3 font-semibold text-white hover:bg-brand-700">
          আরও লোড করুন
        </button>
      )}
    </div>
  );
}
