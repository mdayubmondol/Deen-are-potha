'use client';
import { useEffect, useSyncExternalStore } from 'react';
import { dateKey } from '@/lib/bn';
import useStoredState, { writeStored } from './useStoredState';
import useSession from './useSession';

// Tasbih counts per day: { subhanallah: 99, … }.
//   Signed out → this browser (localStorage "deen:tasbih:<date>").
//   Signed in  → the account (/api/tasbih). Taps are batched and sent every ~1.5 s (and when the page closes).
//                On the first signed-in visit, counts saved in this browser are added to the account.
const LOCAL_PREFIX = 'deen:tasbih:';
const LEGACY_KEY = 'deen:tasbih-counts'; // older all-time counter → counted as today
const EMPTY = {};

const remote = new Map(); // date → counts
const loading = new Set();
const pending = new Map(); // date → counts not yet sent
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

let flushTimer;
function flush(keepalive = false) {
  clearTimeout(flushTimer);
  for (const [date, counts] of pending) {
    pending.delete(date);
    fetch('/api/tasbih', { method: 'PUT', keepalive, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ date, counts }) }).catch(() => {
      // Put them back so the next flush retries
      const again = pending.get(date) || {};
      for (const [k, n] of Object.entries(counts)) again[k] = (again[k] || 0) + n;
      pending.set(date, again);
    });
  }
}
if (typeof window !== 'undefined') window.addEventListener('pagehide', () => flush(true));

let migration;
function migrateLocal() {
  if (!migration) {
    migration = (async () => {
      const entries = [];
      const keys = [];
      try {
        for (let i = 0; i < localStorage.length; i += 1) {
          const key = localStorage.key(i);
          if (key?.startsWith(LOCAL_PREFIX)) {
            entries.push({ date: key.slice(LOCAL_PREFIX.length), counts: JSON.parse(localStorage.getItem(key)) });
            keys.push(key);
          }
        }
        const legacy = localStorage.getItem(LEGACY_KEY);
        if (legacy) {
          entries.push({ date: dateKey(new Date()), counts: JSON.parse(legacy) });
          keys.push(LEGACY_KEY);
        }
      } catch {
        return;
      }
      if (!entries.length) return;
      const res = await fetch('/api/tasbih', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ entries }) });
      if (res.ok) keys.forEach((k) => writeStored(k, undefined));
    })().catch(() => {});
  }
  return migration;
}

function loadRemote(date) {
  if (remote.has(date) || loading.has(date)) return;
  loading.add(date);
  migrateLocal()
    .then(() => fetch(`/api/tasbih?date=${date}`))
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      // Keep taps made while loading
      const counts = { ...(data?.data?.counts || {}) };
      for (const [k, n] of Object.entries(pending.get(date) || {})) counts[k] = (counts[k] || 0) + n;
      remote.set(date, counts);
      emit();
    })
    .catch(() => {})
    .finally(() => loading.delete(date));
}

export default function useTasbih(date = new Date()) {
  const key = dateKey(date);
  const user = useSession();
  const [local, setLocal] = useStoredState(LOCAL_PREFIX + key, EMPTY);
  const saved = useSyncExternalStore(subscribe, () => remote.get(key), () => undefined);

  useEffect(() => {
    if (user) loadRemote(key);
  }, [user, key]);

  const counts = user ? saved || EMPTY : local;
  const total = Object.values(counts).reduce((t, n) => t + n, 0);

  function add(dhikrKey) {
    if (!user) return setLocal((c) => ({ ...c, [dhikrKey]: (c[dhikrKey] || 0) + 1 }));
    remote.set(key, { ...counts, [dhikrKey]: (counts[dhikrKey] || 0) + 1 });
    emit();
    const p = pending.get(key) || {};
    p[dhikrKey] = (p[dhikrKey] || 0) + 1;
    pending.set(key, p);
    clearTimeout(flushTimer);
    flushTimer = setTimeout(() => flush(), 1500);
  }

  return { counts, total, add, user, syncing: Boolean(user) && !saved };
}
