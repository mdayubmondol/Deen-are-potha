'use client';
import { useEffect, useMemo, useState } from 'react';
import { FaClock, FaPalette, FaLock, FaImages, FaTrash } from 'react-icons/fa';
import useApi from '@/hooks/useApi';
import { apiSecure, apiError } from '@/lib/api-client';
import { DEFAULT_TIME_ZONE, offsetLabel, setTimeZone } from '@/lib/timezone';
import PageTitle from '@/components/dashboard/PageTitle';
import ThemeToggle from '@/components/layout/ThemeToggle';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';
import { Input } from '@/components/forms/FormField';
import { FormSkeleton } from '@/components/loading/PageSkeletons';

const PINNED_ZONES = ['Asia/Dhaka', 'Asia/Kolkata', 'Asia/Dubai', 'Asia/Singapore', 'Europe/London', 'America/New_York', 'UTC'];

function allTimeZones() {
  try {
    const zones = Intl.supportedValuesOf('timeZone');
    return [...PINNED_ZONES, ...zones.filter((z) => !PINNED_ZONES.includes(z))];
  } catch {
    return PINNED_ZONES;
  }
}

function useClock(timeZone) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    const tick = () => setNow(new Intl.DateTimeFormat('en-GB', { timeZone, dateStyle: 'full', timeStyle: 'medium' }).format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [timeZone]);
  return now;
}

function Section({ icon: Icon, title, description, children, footer }) {
  return (
    <Card className="p-0">
      <div className="flex items-start gap-3 border-b border-line/10 px-5 py-4">
        <span className="rounded-lg bg-primary-50 p-2.5 text-primary-600 dark:bg-primary-500/15 dark:text-primary-300"><Icon /></span>
        <div>
          <h2 className="text-base">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-subtle">{description}</p>}
        </div>
      </div>
      <div className="px-5 py-5">{children}</div>
      {footer && <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line/10 px-5 py-3">{footer}</div>}
    </Card>
  );
}

function TimezoneSettings() {
  const loaded = useApi('/settings/site', { select: (res) => res.data });
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const zones = useMemo(() => allTimeZones(), []);
  const timeZone = draft ?? loaded.data?.timezone ?? DEFAULT_TIME_ZONE;
  const clock = useClock(timeZone);

  const save = async () => {
    setSaving(true);
    setStatus({ type: '', message: '' });
    try {
      const res = await apiSecure.put('/settings/site', { timezone: timeZone });
      loaded.setData(res.data.data);
      setDraft(null);
      setTimeZone(res.data.data.timezone); // dates in this tab use the new zone right away
      setStatus({ type: 'success', message: 'Saved.' });
    } catch (err) {
      setStatus({ type: 'error', message: apiError(err, 'Could not save.') });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Section
      icon={FaClock}
      title="Timezone"
      description="Used for every date and time on the site and dashboard."
      footer={
        <>
          <Alert type={status.type || 'info'} className="mr-auto py-1.5">{status.message}</Alert>
          <Button onClick={save} disabled={saving || draft === null}>{saving ? 'Saving…' : 'Save timezone'}</Button>
        </>
      }
    >
      {loaded.loading ? (
        <FormSkeleton cards={1} />
      ) : (
        <>
          <label htmlFor="timezone" className="mb-1 block text-sm font-medium text-body">Site timezone</label>
          <select
            id="timezone"
            value={timeZone}
            onChange={(e) => setDraft(e.target.value)}
            className="w-full rounded-lg border border-line/20 bg-surface px-3 py-2 text-sm text-ink focus:border-primary-500 focus:outline-none"
          >
            {zones.map((z) => (
              <option key={z} value={z}>
                {z.replace(/_/g, ' ')} ({offsetLabel(z)})
              </option>
            ))}
          </select>
          <div className="mt-4 rounded-lg border border-line/10 bg-canvas px-4 py-3">
            <p className="text-xs uppercase tracking-wide text-subtle">Current time in {timeZone.replace(/_/g, ' ')}</p>
            <p className="mt-1 font-mono text-sm text-ink">{clock || '…'}</p>
          </div>
        </>
      )}
    </Section>
  );
}

// Photos users can pick as the background of the 4:5 share banner (site → “৪:৫ ব্যানার শেয়ার”)
function BannerBackgrounds() {
  const loaded = useApi('/banner-bg/images', { select: (res) => res.data, initialData: [] });
  const [label, setLabel] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const items = loaded.data || [];

  const upload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const body = new FormData();
    body.append('file', file);
    body.append('label', label);
    setBusy(true);
    setStatus({ type: '', message: '' });
    try {
      const res = await apiSecure.post('/banner-bg/images', body);
      loaded.setData(res.data.data.items);
      setLabel('');
      setStatus({ type: 'success', message: 'Background added.' });
    } catch (err) {
      setStatus({ type: 'error', message: apiError(err, 'Could not upload.') });
    } finally {
      setBusy(false);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Remove “${item.label}”?`)) return;
    setBusy(true);
    try {
      const res = await apiSecure.delete(`/banner-bg/images/${item.id}`);
      loaded.setData(res.data.data.items);
      setStatus({ type: 'success', message: 'Background removed.' });
    } catch (err) {
      setStatus({ type: 'error', message: apiError(err, 'Could not remove.') });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Section
      icon={FaImages}
      title="Banner backgrounds"
      description="Upload 4–8 photos (portrait 4:5, about 1080×1350, JPG/PNG/WebP up to 3 MB). Visitors pick one in the banner maker and download."
      footer={<Alert type={status.type || 'info'} className="mr-auto py-1.5">{status.message}</Alert>}
    >
      {loaded.loading ? (
        <FormSkeleton cards={1} />
      ) : (
        <>
          {items.length ? (
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {items.map((item) => (
                <li key={item.id} className="group relative overflow-hidden rounded-lg border border-line/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.url} alt={item.label} className="aspect-[4/5] w-full object-cover" />
                  <p className="truncate px-2 py-1 text-xs text-body">{item.label}</p>
                  <button
                    type="button"
                    onClick={() => remove(item)}
                    disabled={busy}
                    aria-label={`Remove ${item.label}`}
                    className="absolute right-1.5 top-1.5 rounded-full bg-black/60 p-2 text-white transition hover:bg-red-600"
                  >
                    <FaTrash size={11} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-subtle">No photos yet — the banner maker uses its built-in AI backgrounds until you add some.</p>
          )}
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <div className="min-w-[12rem] flex-1">
              <Input label="Name (optional, shown to visitors)" name="bannerLabel" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="যেমন: মসজিদে নববী" maxLength={60} />
            </div>
            <label className={`inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 ${busy ? 'pointer-events-none opacity-60' : ''}`}>
              {busy ? 'Working…' : 'Upload photo'}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} className="sr-only" />
            </label>
          </div>
        </>
      )}
    </Section>
  );
}

const EMPTY_PASSWORDS = { currentPassword: '', newPassword: '', confirm: '' };

function PasswordSettings() {
  const [form, setForm] = useState(EMPTY_PASSWORDS);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirm) {
      setStatus({ type: 'error', message: 'The new passwords do not match.' });
      return;
    }
    setSaving(true);
    setStatus({ type: '', message: '' });
    try {
      const res = await apiSecure.put('/auth/password', { currentPassword: form.currentPassword, newPassword: form.newPassword });
      setForm(EMPTY_PASSWORDS);
      setStatus({ type: 'success', message: res.data?.message || 'Password updated.' });
    } catch (err) {
      setStatus({ type: 'error', message: apiError(err, 'Could not change the password.') });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Section icon={FaLock} title="Password" description="Change the password you use to sign in.">
      <form onSubmit={save} className="space-y-4">
        <Input label="Current password" name="currentPassword" type="password" autoComplete="current-password" value={form.currentPassword} onChange={update} required />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="New password" name="newPassword" type="password" autoComplete="new-password" minLength={8} value={form.newPassword} onChange={update} required />
          <Input label="Repeat new password" name="confirm" type="password" autoComplete="new-password" minLength={8} value={form.confirm} onChange={update} required />
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Alert type={status.type || 'info'} className="mr-auto py-1.5">{status.message}</Alert>
          <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Update password'}</Button>
        </div>
      </form>
    </Section>
  );
}

export default function SettingsView() {
  return (
    <>
      <PageTitle title="Settings" description="Site-wide options for the website and dashboard." />
      <div className="grid gap-6 xl:grid-cols-2">
        <TimezoneSettings />
        <PasswordSettings />
        <BannerBackgrounds />
        <Section icon={FaPalette} title="Appearance" description="Light, dark or follow the device. Saved in this browser for each visitor.">
          <ThemeToggle variant="row" />
          <p className="mt-3 text-xs text-subtle">Visitors switch the theme with the sun / moon button in the site header.</p>
        </Section>
      </div>
    </>
  );
}
