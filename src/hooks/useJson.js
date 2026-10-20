'use client';
import { useEffect, useState } from 'react';

// GET a JSON URL in the browser. Responses are cached in memory per URL for the session,
// so moving between pages doesn't refetch. Pass null to skip.
const cache = new Map();

export default function useJson(url) {
  const [state, setState] = useState({ url: null, data: null, error: null });

  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    const request = cache.get(url) || fetch(url).then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    });
    cache.set(url, request);
    request
      .then((data) => !cancelled && setState({ url, data, error: null }))
      .catch((error) => {
        cache.delete(url);
        if (!cancelled) setState({ url, data: null, error });
      });
    return () => {
      cancelled = true;
    };
  }, [url]);

  const fresh = state.url === url;
  return { data: fresh ? state.data : null, error: fresh ? state.error : null, loading: Boolean(url) && !fresh };
}
