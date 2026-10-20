'use client';
import { useEffect, useSyncExternalStore } from 'react';

// Who is signed in, fetched once per page load and shared by every component.
// undefined = still checking, null = signed out, otherwise the public user object.
let value;
let request;
const listeners = new Set();

function load() {
  if (!request) {
    request = fetch('/api/auth/session')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => data?.data?.user || null)
      .catch(() => null)
      .then((user) => {
        value = user;
        listeners.forEach((l) => l());
      });
  }
  return request;
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export default function useSession() {
  const user = useSyncExternalStore(subscribe, () => value, () => undefined);
  useEffect(() => {
    load();
  }, []);
  return user;
}
