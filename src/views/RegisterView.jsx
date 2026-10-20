'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { FaSyncAlt } from 'react-icons/fa';
import { safeRedirect } from '@/lib/redirect';
import { api } from '@/lib/api-client';
import AuthCard, { AuthButton, AuthError, AuthInput } from '@/components/auth/AuthCard';

const EMPTY = { name: '', mobile: '', email: '', password: '', confirm: '' };

// Public sign-up: creates a 'user' account (Deen AI, profile) and signs in
export default function RegisterView() {
  const searchParams = useSearchParams();
  const from = searchParams?.get('from') || '';
  const [form, setForm] = useState(EMPTY);
  const [captcha, setCaptcha] = useState(null);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const loadCaptcha = useCallback(
    () =>
      api
        .get('/auth/captcha')
        .then((res) => {
          setCaptcha(res.data.data);
          setAnswer('');
        })
        .catch(() => setCaptcha({ question: '', token: '' })),
    []
  );

  useEffect(() => {
    loadCaptcha();
  }, [loadCaptcha]);

  async function submit(e) {
    e.preventDefault();
    if (form.password !== form.confirm) return setError('পাসওয়ার্ড দুটি মেলেনি।');
    setSubmitting(true);
    setError('');
    try {
      const { confirm, ...body } = form;
      void confirm;
      const res = await api.post('/auth/register', { ...body, captchaToken: captcha?.token, captchaAnswer: answer }, { withCredentials: true });
      // Full reload so the proxy and header see the new session cookie
      window.location.assign(safeRedirect(from, 'user', res.data.data.redirectTo));
    } catch (err) {
      setError(err?.response?.data?.message || 'অ্যাকাউন্ট তৈরি করা যায়নি।');
      setSubmitting(false);
      loadCaptcha();
    }
  }

  const loginHref = from ? `/login?from=${encodeURIComponent(from)}` : '/login';

  return (
    <AuthCard
      title="নতুন অ্যাকাউন্ট খুলুন"
      subtitle="ফ্রি অ্যাকাউন্ট খুলে দ্বীন এআই ও অন্যান্য সুবিধা ব্যবহার করুন।"
      footer={
        <>
          আগে থেকেই অ্যাকাউন্ট আছে? <Link href={loginHref} className="font-semibold text-brand-700 hover:underline dark:text-brand-300">লগইন করুন</Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <AuthError>{error}</AuthError>
        <AuthInput label="পূর্ণ নাম" name="name" autoComplete="name" value={form.name} onChange={set('name')} required maxLength={120} />
        <AuthInput label="মোবাইল নম্বর" name="mobile" type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" value={form.mobile} onChange={set('mobile')} required />
        <AuthInput label="ইমেইল" name="email" type="email" autoComplete="email" value={form.email} onChange={set('email')} required />
        <div className="grid gap-4 sm:grid-cols-2">
          <AuthInput label="পাসওয়ার্ড" name="password" type="password" autoComplete="new-password" minLength={8} placeholder="কমপক্ষে ৮ অক্ষর" value={form.password} onChange={set('password')} required />
          <AuthInput label="আবার পাসওয়ার্ড" name="confirm" type="password" autoComplete="new-password" minLength={8} value={form.confirm} onChange={set('confirm')} required />
        </div>
        <div>
          <span className="mb-1.5 block text-sm font-medium text-body">নিরাপত্তা যাচাই</span>
          <div className="flex items-center gap-2">
            <span aria-live="polite" className="flex h-11 min-w-[7.5rem] select-none items-center justify-center rounded-lg border border-brand-500/30 bg-brand-500/10 px-3 font-mono text-base font-bold tracking-wider text-brand-700 dark:text-brand-300">
              {captcha ? (captcha.question ? `${captcha.question} = ?` : 'পাওয়া যায়নি') : '…'}
            </span>
            <button type="button" onClick={loadCaptcha} aria-label="নতুন প্রশ্ন" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line/10 text-muted hover:text-brand-600">
              <FaSyncAlt aria-hidden />
            </button>
            <input
              inputMode="numeric"
              autoComplete="off"
              aria-label="উত্তর"
              placeholder="উত্তর"
              value={answer}
              onChange={(e) => setAnswer(e.target.value.replace(/\D/g, '').slice(0, 3))}
              required
              className="h-11 w-full min-w-0 rounded-lg border border-line/10 bg-canvas/60 px-3 text-sm text-ink outline-none focus:border-brand-500"
            />
          </div>
        </div>
        <AuthButton disabled={submitting || !captcha?.token}>{submitting ? 'তৈরি হচ্ছে…' : 'অ্যাকাউন্ট খুলুন'}</AuthButton>
      </form>
    </AuthCard>
  );
}
