'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { FaSignInAlt, FaSignOutAlt, FaTachometerAlt, FaUserCircle } from 'react-icons/fa';
import { cn } from '@/lib/utils';

// Round photo, or the first letter of the name
export function Avatar({ user, size = 36, className }) {
  const initial = (user?.name || '?').trim().charAt(0).toUpperCase();
  return user?.photo ? (
    // eslint-disable-next-line @next/next/no-img-element -- profile photos come from /api/media or any URL
    <img src={user.photo} alt="" width={size} height={size} className={cn('shrink-0 rounded-full object-cover ring-2 ring-brand-500/30', className)} style={{ width: size, height: size }} />
  ) : (
    <span className={cn('flex shrink-0 items-center justify-center rounded-full bg-brand-600 font-bold text-white', className)} style={{ width: size, height: size, fontSize: size * 0.42 }}>
      {initial}
    </span>
  );
}

// Full reload after the cookie is cleared, so every part of the page sees the signed-out state
export async function logout(to = '/') {
  await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
  window.location.assign(to);
}

// Header: "লগইন" when signed out; avatar + menu (ড্যাশবোর্ড / প্রোফাইল / লগআউট) when signed in.
// variant="row" = full-width version for the mobile menu.
export default function AccountMenu({ variant = 'button', className }) {
  const [user, setUser] = useState(undefined); // undefined = loading, null = signed out
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    fetch('/api/auth/session')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setUser(data?.data?.user || null))
      .catch(() => setUser(null));
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  if (user === undefined) return <span className={cn('h-10 w-24 animate-pulse rounded-full bg-line/5', variant === 'row' && 'w-full', className)} />;

  const home = user?.role === 'admin' ? { href: '/dashboard', label: 'ড্যাশবোর্ড', icon: FaTachometerAlt } : { href: '/profile', label: 'আমার প্রোফাইল', icon: FaUserCircle };

  if (!user) {
    return (
      <Link
        href="/login"
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-full border border-brand-600 px-4 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-600 hover:text-white dark:text-brand-300',
          variant === 'row' && 'w-full py-3',
          className
        )}
      >
        <FaSignInAlt aria-hidden /> লগইন
      </Link>
    );
  }

  if (variant === 'row') {
    return (
      <div className={cn('rounded-2xl border border-line/10 p-3', className)}>
        <div className="flex items-center gap-3">
          <Avatar user={user} size={40} />
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">{user.name}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link href={home.href} className="flex items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white">
            <home.icon aria-hidden /> {home.label}
          </Link>
          <button type="button" onClick={() => logout()} className="flex items-center justify-center gap-2 rounded-xl border border-line/15 py-2.5 text-sm font-semibold text-body">
            <FaSignOutAlt aria-hidden /> লগআউট
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label="অ্যাকাউন্ট মেনু"
        className="flex items-center gap-2 rounded-full border border-line/10 py-1 pl-1 pr-3 transition hover:border-brand-500/50"
      >
        <Avatar user={user} size={32} />
        <span className="max-w-[7rem] truncate text-sm font-semibold text-ink">{user.name.split(' ')[0]}</span>
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-60 animate-fade-up rounded-2xl border border-line/10 bg-surface p-2 shadow-xl">
          <div className="flex items-center gap-3 border-b border-line/5 px-3 pb-3 pt-2">
            <Avatar user={user} size={40} />
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink">{user.name}</p>
              <p className="truncate text-xs text-muted">{user.role === 'admin' ? 'অ্যাডমিন' : 'ব্যবহারকারী'}</p>
            </div>
          </div>
          <Link href={home.href} onClick={() => setOpen(false)} className="mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-body hover:bg-brand-500/10">
            <home.icon className="text-brand-600" aria-hidden /> {home.label}
          </Link>
          {user.role === 'admin' && (
            <Link href="/profile" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-body hover:bg-brand-500/10">
              <FaUserCircle className="text-brand-600" aria-hidden /> আমার প্রোফাইল
            </Link>
          )}
          <button type="button" onClick={() => logout()} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-500/10">
            <FaSignOutAlt aria-hidden /> লগআউট
          </button>
        </div>
      )}
    </div>
  );
}
