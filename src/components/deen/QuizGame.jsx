'use client';
import { useState } from 'react';
import { FaCheck, FaRedo, FaTimes, FaTrophy } from 'react-icons/fa';
import { QUIZ, QUIZ_LENGTH } from '@/data/quiz';
import { shareBanner } from '@/lib/banner';
import { toBn } from '@/lib/bn';
import { cn } from '@/lib/utils';

function pickRound() {
  const pool = [...QUIZ];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, QUIZ_LENGTH);
}

function level(score) {
  if (score >= 9) return 'মাশাআল্লাহ! অসাধারণ জ্ঞান';
  if (score >= 7) return 'আলহামদুলিল্লাহ! খুব ভালো';
  if (score >= 5) return 'ভালো — আরও শিখতে থাকুন';
  return 'চেষ্টা চালিয়ে যান, ইনশাআল্লাহ উন্নতি হবে';
}

// 10 random questions → score → shareable 4:5 certificate
export default function QuizGame() {
  const [round, setRound] = useState(null); // null = not started
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [name, setName] = useState('');

  const start = () => {
    setRound(pickRound());
    setIndex(0);
    setPicked(null);
    setScore(0);
  };

  if (!round) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-line/10 bg-surface p-6 text-center shadow-sm sm:p-10">
        <FaTrophy className="mx-auto text-5xl text-amber-500" aria-hidden />
        <h2 className="mt-4 text-2xl font-bold text-ink">ইসলামিক নলেজ অলিম্পিয়াড</h2>
        <p className="mt-2 text-muted">{toBn(QUIZ.length)}টি প্রশ্নের ব্যাংক থেকে প্রতি রাউন্ডে র‍্যান্ডম {toBn(QUIZ_LENGTH)}টি প্রশ্ন।</p>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="সার্টিফিকেটের জন্য আপনার নাম (ঐচ্ছিক)" className="mt-6 w-full rounded-xl border border-line/15 bg-canvas px-4 py-3 text-ink outline-none focus:border-brand-500" />
        <button type="button" onClick={start} className="mt-4 w-full rounded-xl bg-brand-700 py-3 text-lg font-bold text-white hover:bg-brand-800">কুইজ শুরু করুন</button>
      </div>
    );
  }

  const done = index >= round.length;
  if (done) {
    const certificate = () =>
      shareBanner(
        {
          label: 'ইসলামিক নলেজ অলিম্পিয়াড',
          bangla: `${name.trim() || 'অংশগ্রহণকারী'}\n\nস্কোর: ${toBn(score)}/${toBn(round.length)}\n${level(score)}`,
          reference: 'দীন এর পথে কুইজ চ্যালেঞ্জ',
        },
        'deen-er-pothe-quiz.png'
      );
    return (
      <div className="mx-auto max-w-xl rounded-3xl bg-gradient-to-br from-[#04301f] via-brand-800 to-brand-600 p-8 text-center text-white shadow-xl">
        <FaTrophy className="mx-auto text-5xl text-amber-300" aria-hidden />
        <p className="mt-4 text-lg">আপনার স্কোর</p>
        <p className="text-6xl font-bold">{toBn(score)}/{toBn(round.length)}</p>
        <p className="mt-2 text-xl font-semibold text-amber-300">{level(score)}</p>
        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          <button type="button" onClick={certificate} className="rounded-xl bg-amber-400 py-3 font-bold text-brand-900 hover:bg-amber-300">৪:৫ সার্টিফিকেট ডাউনলোড</button>
          <button type="button" onClick={start} className="flex items-center justify-center gap-2 rounded-xl bg-white/10 py-3 font-semibold hover:bg-white/20">
            <FaRedo aria-hidden /> নতুন রাউন্ড
          </button>
        </div>
      </div>
    );
  }

  const question = round[index];
  const answered = picked !== null;
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between text-sm text-muted">
        <span>প্রশ্ন {toBn(index + 1)}/{toBn(round.length)}</span>
        <span>স্কোর: {toBn(score)}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-canvas-2">
        <div className="h-full bg-brand-600 transition-all" style={{ width: `${(index / round.length) * 100}%` }} />
      </div>
      <div className="mt-6 rounded-3xl border border-line/10 bg-surface p-6 shadow-sm">
        <h2 className="text-xl font-bold leading-relaxed text-ink">{question.q}</h2>
        <ul className="mt-5 space-y-3">
          {question.options.map((option, i) => {
            const correct = i === question.answer;
            return (
              <li key={option}>
                <button
                  type="button"
                  disabled={answered}
                  onClick={() => {
                    setPicked(i);
                    if (correct) setScore((s) => s + 1);
                  }}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-2xl border px-5 py-3.5 text-left text-lg font-semibold transition',
                    !answered && 'border-line/15 hover:border-brand-500 hover:bg-brand-500/5',
                    answered && correct && 'border-brand-600 bg-brand-600 text-white',
                    answered && !correct && i === picked && 'border-red-500 bg-red-500 text-white',
                    answered && !correct && i !== picked && 'border-line/10 opacity-60'
                  )}
                >
                  {option}
                  {answered && correct && <FaCheck aria-hidden />}
                  {answered && !correct && i === picked && <FaTimes aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>
        {answered && (
          <button
            type="button"
            onClick={() => {
              setIndex(index + 1);
              setPicked(null);
            }}
            className="mt-6 w-full rounded-xl bg-brand-700 py-3 font-bold text-white hover:bg-brand-800"
          >
            {index + 1 < round.length ? 'পরের প্রশ্ন →' : 'ফলাফল দেখুন'}
          </button>
        )}
      </div>
    </div>
  );
}
