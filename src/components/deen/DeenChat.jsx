'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FaHistory, FaPaperPlane, FaPlus, FaRobot } from 'react-icons/fa';
import { cn } from '@/lib/utils';
import { formatPostDate } from './ContentCards';
import AiAnswer from './AiAnswer';

const SUGGESTIONS = [
  'নামাজে সূরা ফাতিহা ভুলে গেলে কী করতে হবে?',
  'যাকাত কাদের উপর ফরজ?',
  'রোজা ভঙ্গের কারণগুলো কী কী?',
  'ঘুমানোর আগে কোন আমলগুলো সুন্নত?',
];

// Signed-in users only (the proxy sends visitors to /login). Every Q&A is saved on the server;
// "আমার আগের প্রশ্ন" lists this user's previous questions.
export default function DeenChat() {
  const [messages, setMessages] = useState([]);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef(null);
  const params = useSearchParams();
  const router = useRouter();
  const askedFromLink = useRef(false);

  const loadHistory = useCallback(
    () =>
      fetch('/api/deen-ai')
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => setHistory(data?.data?.items || []))
        .catch(() => {}),
    []
  );

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    if (messages.length) endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, sending]);

  async function send(text) {
    const question = text.trim();
    if (!question || sending) return;
    const next = [...messages, { role: 'user', text: question }];
    setMessages(next);
    setInput('');
    setError('');
    setSending(true);
    try {
      const res = await fetch('/api/deen-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next }),
      });
      if (res.status === 401) {
        router.push(`/login?from=${encodeURIComponent(`/deen-ai?q=${question}`)}`);
        return;
      }
      // A host timeout or crash page is HTML, not JSON
      const data = await res.json().catch(() => null);
      if (!data?.success) throw new Error(data?.message || 'সার্ভার থেকে উত্তর পাওয়া যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।');
      setMessages([...next, { role: 'model', text: data.data.text }]);
      loadHistory();
    } catch (err) {
      setError(err.message || 'উত্তর পাওয়া যায়নি।');
    } finally {
      setSending(false);
    }
  }

  // /deen-ai?q=… (from the home page) → ask it right away, once
  useEffect(() => {
    const q = params.get('q');
    if (!q || askedFromLink.current) return;
    // Marked as asked inside the timer: React's dev double-mount cancels the first timer
    const id = setTimeout(() => {
      askedFromLink.current = true;
      router.replace('/deen-ai', { scroll: false });
      send(q);
    }, 0);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once for the link's question
  }, [params]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setShowHistory(!showHistory)}
          className="inline-flex items-center gap-2 rounded-full border border-line/15 px-4 py-2 text-sm font-semibold text-body hover:border-brand-500"
          aria-expanded={showHistory}
        >
          <FaHistory aria-hidden /> আমার আগের প্রশ্ন ({history.length})
        </button>
        {messages.length > 0 && (
          <button type="button" onClick={() => setMessages([])} className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
            <FaPlus aria-hidden /> নতুন চ্যাট
          </button>
        )}
      </div>

      {showHistory && (
        <div className="max-h-96 space-y-2 overflow-y-auto rounded-3xl border border-line/10 bg-surface p-3">
          {!history.length && <p className="p-4 text-center text-sm text-muted">এখনো কোনো প্রশ্ন করেননি।</p>}
          {history.map((h) => (
            <details key={h._id} className="rounded-2xl bg-canvas-2 px-4 py-3">
              <summary className="cursor-pointer font-semibold text-ink">
                {h.question} <span className="ml-2 text-xs font-normal text-subtle">{formatPostDate(h.createdAt)}</span>
              </summary>
              <div className="mt-2 text-sm text-body"><AiAnswer text={h.answer} /></div>
            </details>
          ))}
        </div>
      )}

      <div className="flex min-h-[60vh] flex-col rounded-3xl border border-line/10 bg-surface">
        <div className="flex-1 space-y-4 p-4 sm:p-6">
          {!messages.length && (
            <div className="py-6 text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-3xl text-brand-600 dark:bg-brand-900/50"><FaRobot /></span>
              <p className="mt-4 text-lg font-semibold text-ink">আপনার ইসলামিক প্রশ্ন লিখুন</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => send(s)} className="rounded-full bg-brand-50 px-4 py-2 text-sm text-brand-800 hover:bg-brand-100 dark:bg-brand-900/40 dark:text-brand-200">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
              <div className={cn('min-w-0 max-w-[85%] rounded-2xl px-4 py-3 leading-relaxed', m.role === 'user' ? 'whitespace-pre-line rounded-br-sm bg-brand-600 text-white' : 'rounded-bl-sm bg-canvas-2 text-body')}>
                {m.role === 'model' ? <AiAnswer text={m.text} /> : m.text}
              </div>
            </div>
          ))}
          {sending && <p className="text-sm text-muted">উত্তর লেখা হচ্ছে…</p>}
          {error && <p className="rounded-xl bg-red-500/10 px-4 py-2 text-sm text-red-700 dark:text-red-300">{error}</p>}
          <div ref={endRef} />
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="sticky bottom-16 flex gap-2 border-t border-line/10 bg-surface p-3 lg:bottom-0"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="প্রশ্ন লিখুন…"
            maxLength={2000}
            className="min-w-0 flex-1 rounded-xl border border-line/15 bg-canvas px-4 py-3 text-ink outline-none focus:border-brand-500"
          />
          <button type="submit" disabled={sending || !input.trim()} aria-label="পাঠান" className="rounded-xl bg-brand-600 px-5 text-white hover:bg-brand-700 disabled:opacity-50">
            <FaPaperPlane />
          </button>
        </form>
      </div>
    </div>
  );
}
