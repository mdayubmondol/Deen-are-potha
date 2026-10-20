'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FaCamera, FaEnvelope, FaLock, FaMobileAlt, FaSignOutAlt, FaTachometerAlt, FaUserShield, FaThLarge, FaChartLine, FaHandHoldingHeart, FaCog } from 'react-icons/fa';
import { Avatar, logout } from '@/components/layout/AccountMenu';
import { GiPrayerBeads } from 'react-icons/gi';
import { AiStat, DonationsPanel, ProgressPanel } from './ProfilePanels';
import TasbihPanel from './TasbihPanel';
import { cn } from '@/lib/utils';

const errorOf = async (res, fallback) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) throw new Error(data.message || fallback);
  return data;
};

const inputClass = 'w-full rounded-xl border border-line/15 bg-canvas px-4 py-2.5 text-ink outline-none focus:border-brand-500';

function Message({ status }) {
  if (!status.message) return null;
  return <p className={cn('rounded-xl px-4 py-2.5 text-sm', status.type === 'error' ? 'bg-red-500/10 text-red-700 dark:text-red-300' : 'bg-brand-500/10 text-brand-800 dark:text-brand-200')}>{status.message}</p>;
}

function ProfileForm({ user, onSaved }) {
  const [form, setForm] = useState({ name: user.name, mobile: user.mobile, photo: user.photo });
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  async function upload(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const body = new FormData();
      body.append('file', file);
      const data = await errorOf(await fetch('/api/media', { method: 'POST', body }), 'ছবি আপলোড করা যায়নি।');
      setForm((f) => ({ ...f, photo: data.data.url }));
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setBusy(false);
    }
  }

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setStatus({ type: '', message: '' });
    try {
      const data = await errorOf(
        await fetch('/api/auth/profile', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) }),
        'সংরক্ষণ করা যায়নি।'
      );
      onSaved(data.data);
      setStatus({ type: 'success', message: data.message });
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-4 rounded-3xl border border-line/5 bg-surface p-6 shadow-sm">
      <h2 className="text-xl font-bold text-ink">প্রোফাইল সম্পাদনা</h2>
      <div className="flex items-center gap-4">
        <Avatar user={{ ...user, photo: form.photo }} size={72} />
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line/15 px-4 py-2 text-sm font-semibold text-body hover:border-brand-500">
          <FaCamera aria-hidden /> {busy ? 'অপেক্ষা করুন…' : 'ছবি পরিবর্তন'}
          <input type="file" accept="image/*" className="hidden" onChange={upload} disabled={busy} />
        </label>
      </div>
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-body">পূর্ণ নাম</span>
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={120} className={inputClass} />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-body">মোবাইল নম্বর</span>
        <input value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} placeholder="01XXXXXXXXX" inputMode="tel" className={inputClass} />
      </label>
      <Message status={status} />
      <button type="submit" disabled={busy} className="rounded-xl bg-brand-600 px-6 py-2.5 font-semibold text-white hover:bg-brand-700 disabled:opacity-60">সংরক্ষণ করুন</button>
    </form>
  );
}

function PasswordForm() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [busy, setBusy] = useState(false);

  async function save(e) {
    e.preventDefault();
    if (form.newPassword !== form.confirm) return setStatus({ type: 'error', message: 'নতুন পাসওয়ার্ড দুটি মেলেনি।' });
    setBusy(true);
    try {
      await errorOf(
        await fetch('/api/auth/password', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ currentPassword: form.currentPassword, newPassword: form.newPassword }),
        }),
        'পাসওয়ার্ড পরিবর্তন করা যায়নি।'
      );
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
      setStatus({ type: 'success', message: 'পাসওয়ার্ড পরিবর্তন হয়েছে।' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-4 rounded-3xl border border-line/5 bg-surface p-6 shadow-sm">
      <h2 className="flex items-center gap-2 text-xl font-bold text-ink"><FaLock className="text-brand-600" aria-hidden /> পাসওয়ার্ড পরিবর্তন</h2>
      {[
        ['currentPassword', 'বর্তমান পাসওয়ার্ড', 'current-password'],
        ['newPassword', 'নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)', 'new-password'],
        ['confirm', 'নতুন পাসওয়ার্ড আবার লিখুন', 'new-password'],
      ].map(([key, label, autoComplete]) => (
        <label key={key} className="block">
          <span className="mb-1 block text-sm font-medium text-body">{label}</span>
          <input type="password" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} autoComplete={autoComplete} minLength={key === 'currentPassword' ? undefined : 8} required className={inputClass} />
        </label>
      ))}
      <Message status={status} />
      <button type="submit" disabled={busy} className="rounded-xl bg-brand-600 px-6 py-2.5 font-semibold text-white hover:bg-brand-700 disabled:opacity-60">পাসওয়ার্ড পরিবর্তন</button>
    </form>
  );
}

const TABS = [
  { key: 'overview', label: 'ড্যাশবোর্ড', icon: FaThLarge },
  { key: 'progress', label: 'আমার অগ্রগতি', icon: FaChartLine },
  { key: 'tasbih', label: 'তাসবিহ', icon: GiPrayerBeads },
  { key: 'donations', label: 'অনুদানের ইতিহাস', icon: FaHandHoldingHeart },
  { key: 'settings', label: 'প্রোফাইল সেটিংস', icon: FaCog },
];

export default function ProfileView() {
  const router = useRouter();
  const [user, setUser] = useState(undefined);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    fetch('/api/auth/session')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.data?.user) setUser(data.data.user);
        else router.replace('/login?from=/profile');
      })
      .catch(() => setUser(null));
  }, [router]);

  if (!user) return <div className="mx-auto h-64 max-w-5xl animate-pulse rounded-3xl bg-line/5" />;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="flex flex-col items-center gap-5 rounded-3xl border border-line/5 bg-surface p-6 text-center shadow-sm sm:flex-row sm:text-left">
        <Avatar user={user} size={96} />
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold text-ink">{user.name}</h2>
          <p className="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-muted sm:justify-start">
            <span className="flex items-center gap-1.5"><FaEnvelope aria-hidden /> {user.email}</span>
            {user.mobile && <span className="flex items-center gap-1.5"><FaMobileAlt aria-hidden /> {user.mobile}</span>}
            <span className="flex items-center gap-1.5"><FaUserShield aria-hidden /> {user.role === 'admin' ? 'অ্যাডমিন' : 'ব্যবহারকারী'}</span>
          </p>
        </div>
        <div className="flex gap-2">
          {user.role === 'admin' && (
            <Link href="/dashboard" className="flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
              <FaTachometerAlt aria-hidden /> ড্যাশবোর্ড
            </Link>
          )}
          <button
            type="button"
            onClick={() => logout()}
            className="flex items-center gap-2 rounded-xl border border-line/15 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-500/10"
          >
            <FaSignOutAlt aria-hidden /> লগআউট
          </button>
        </div>
      </section>
      <nav className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4" role="tablist" aria-label="প্রোফাইল">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${tab === t.key ? 'bg-brand-600 text-white shadow' : 'bg-surface text-body ring-1 ring-line/10 hover:text-brand-700'}`}
          >
            <t.icon aria-hidden /> {t.label}
          </button>
        ))}
      </nav>

      {tab === 'overview' && (
        <div className="space-y-6">
          <ProgressPanel compact />
          <TasbihPanel compact />
          <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
            <DonationsPanel compact />
            <AiStat />
          </div>
        </div>
      )}
      {tab === 'progress' && <ProgressPanel />}
      {tab === 'tasbih' && <TasbihPanel />}
      {tab === 'donations' && <DonationsPanel />}
      {tab === 'settings' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <ProfileForm user={user} onSaved={setUser} />
          <PasswordForm />
        </div>
      )}
    </div>
  );
}
