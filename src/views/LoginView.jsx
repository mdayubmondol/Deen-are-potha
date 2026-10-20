'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { FaSyncAlt } from 'react-icons/fa';
import useAuth from '@/hooks/useAuth';
import { safeRedirect } from '@/lib/redirect';
import { api } from '@/lib/api-client';
import AuthCard, { AuthButton, AuthError, AuthInput } from '@/components/auth/AuthCard';

export default function LoginView() {
  const { signIn } = useAuth();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [captcha, setCaptcha] = useState(null); // { question, token }
  const [answer, setAnswer] = useState('');
  const from = searchParams?.get('from') || '';

  // Each question works once, so a new one is loaded after every failed attempt
  const loadCaptcha = useCallback(() => {
    return api
      .get('/auth/captcha')
      .then((res) => {
        setCaptcha(res.data.data);
        setAnswer('');
      })
      .catch(() => setCaptcha({ question: '', token: '' }));
  }, []);

  useEffect(() => {
    loadCaptcha();
  }, [loadCaptcha]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const { user, redirectTo } = await signIn(email, password, { captchaToken: captcha?.token, captchaAnswer: answer });
      // Full reload so the proxy sees the new cookie
      window.location.assign(safeRedirect(from, user.role, redirectTo));
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
      loadCaptcha();
    }
  };

  return (
    <AuthCard title="আসসালামু আলাইকুম" subtitle={from.startsWith('/deen-ai') ? 'দ্বীন এআই ব্যবহার করতে লগইন করুন।' : 'আপনার অ্যাকাউন্টে লগইন করুন।'} footer={
        <>
          অ্যাকাউন্ট নেই?{' '}
          <Link href={from ? `/register?from=${encodeURIComponent(from)}` : '/register'} className="font-semibold text-brand-700 hover:underline dark:text-brand-300">
            নতুন অ্যাকাউন্ট খুলুন
          </Link>
          <span className="mx-2 text-faint">•</span>
          <Link href="/" className="hover:underline">হোম পেজ</Link>
        </>
      }>
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthError>{error}</AuthError>
        <AuthInput label="ইমেইল অথবা মোবাইল নম্বর" name="email" type="text" autoComplete="username" placeholder="you@example.com / 01XXXXXXXXX" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <AuthInput label="পাসওয়ার্ড" name="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <div>
          <span className="mb-1.5 block text-sm font-medium text-body">নিরাপত্তা যাচাই</span>
          <div className="flex items-center gap-2">
            <span
              aria-live="polite"
              className="flex h-11 min-w-[7.5rem] select-none items-center justify-center rounded-lg border border-brand-500/30 bg-brand-500/10 px-3 font-mono text-base font-bold tracking-wider text-brand-700 dark:text-brand-300"
            >
              {captcha ? (captcha.question ? `${captcha.question} = ?` : 'পাওয়া যায়নি') : '…'}
            </span>
            <button
              type="button"
              onClick={loadCaptcha}
              aria-label="নতুন প্রশ্ন"
              title="নতুন প্রশ্ন"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line/10 text-muted transition-colors hover:border-brand-500/50 hover:text-brand-600 dark:hover:text-brand-400"
            >
              <FaSyncAlt aria-hidden />
            </button>
            <input
              id="captcha"
              name="captcha"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              aria-label={captcha?.question ? `${captcha.question} = কত?` : 'উত্তর'}
              placeholder="উত্তর"
              value={answer}
              onChange={(e) => setAnswer(e.target.value.replace(/\D/g, '').slice(0, 3))}
              required
              className="h-11 w-full min-w-0 rounded-lg border border-line/10 bg-canvas/60 px-3 text-sm text-ink outline-none transition-colors placeholder:text-faint hover:border-brand-500/50 focus:border-brand-500"
            />
          </div>
        </div>
        <AuthButton disabled={submitting || !captcha?.token}>{submitting ? 'লগইন হচ্ছে…' : 'লগইন করুন'}</AuthButton>
      </form>
    </AuthCard>
  );
}
