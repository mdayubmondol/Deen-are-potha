'use client';
import { useCallback, useSyncExternalStore } from 'react';

// localStorage-backed state that is safe for server rendering: the server (and the first client
// render) sees `fallback`, then the stored value. Components using the same key stay in sync.
const EVENT = 'stored-state';
const cache = new Map(); // key → { raw, value } so snapshots stay referentially stable

function read(key, fallback) {
  let raw = null;
  try {
    raw = localStorage.getItem(key);
  } catch {}
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value;
  let value = fallback;
  if (raw != null) {
    try {
      value = JSON.parse(raw);
    } catch {}
  }
  cache.set(key, { raw, value });
  return value;
}

function subscribe(callback) {
  window.addEventListener(EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}

export function writeStored(key, value) {
  try {
    if (value === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

// `fallback` must be a constant (module-level value or primitive)
export default function useStoredState(key, fallback) {
  const value = useSyncExternalStore(subscribe, () => read(key, fallback), () => fallback);
  const setValue = useCallback(
    (next) => writeStored(key, typeof next === 'function' ? next(read(key, fallback)) : next),
    [key, fallback]
  );
  return [value, setValue];
}

// true after hydration — for UI that must not render on the server (e.g. "no location yet")
const noop = () => () => {};
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}
