'use client';
import { useEffect, useSyncExternalStore } from 'react';
import { PRAYERS } from '@/lib/prayer';
import { dateKey } from '@/lib/bn';
import { CHECKLIST, EMPTY_PROGRESS } from '@/lib/progress';
import useStoredState, { writeStored } from './useStoredState';
import useSession from './useSession';

export { CHECKLIST };

// Today's prayers and checklist.
//   Signed out → saved in this browser (localStorage "deen:progress:<date>").
//   Signed in  → saved to the account (/api/progress). The first time a signed-in user opens a page,
//                any days saved in this browser are merged into the account and removed locally.
const LOCAL_PREFIX = 'deen:progress:';
const remote = new Map(); // date → progress (shared by every component on the page)
const loading = new Map();
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

let migration;
function migrateLocal() {
  if (!migration) {
    migration = (async () => {
      const entries = [];
      try {
        for (let i = 0; i < localStorage.length; i += 1) {
          const key = localStorage.key(i);
          if (key?.startsWith(LOCAL_PREFIX)) entries.push({ date: key.slice(LOCAL_PREFIX.length), ...JSON.parse(localStorage.getItem(key)) });
        }
      } catch {
        return;
      }
      if (!entries.length) return;
      const res = await fetch('/api/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ entries }) });
      if (res.ok) entries.forEach((e) => writeStored(LOCAL_PREFIX + e.date, undefined));
    })().catch(() => {});
  }
  return migration;
}

function loadRemote(date) {
  if (remote.has(date) || loading.has(date)) return;
  const p = migrateLocal()
    .then(() => fetch(`/api/progress?date=${date}`))
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      remote.set(date, data?.data || EMPTY_PROGRESS);
      emit();
    })
    .catch(() => {})
    .finally(() => loading.delete(date));
  loading.set(date, p);
}

export default function useDailyProgress(date = new Date()) {
  const key = dateKey(date);
  const user = useSession();
  const [local, setLocal] = useStoredState(LOCAL_PREFIX + key, EMPTY_PROGRESS);
  const saved = useSyncExternalStore(subscribe, () => remote.get(key), () => undefined);

  useEffect(() => {
    if (user) loadRemote(key);
  }, [user, key]);

  const progress = user ? saved || EMPTY_PROGRESS : local;
  const prayersDone = PRAYERS.filter((p) => progress.prayers?.[p.key]).length;
  const checklistDone = CHECKLIST.filter((c) => progress.checklist?.[c.key]).length;
  const percent = Math.round(((prayersDone + checklistDone) / (PRAYERS.length + CHECKLIST.length)) * 100);

  function toggle(group, item) {
    const next = { ...EMPTY_PROGRESS, ...progress, [group]: { ...progress[group], [item]: !progress[group]?.[item] } };
    if (!user) return setLocal(next);
    remote.set(key, next); // update the screen right away, then save
    emit();
    fetch('/api/progress', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ date: key, ...next }) }).catch(() => {});
  }

  return { progress, prayersDone, checklistDone, percent, toggle, user, syncing: Boolean(user) && !saved };
}
