'use client';
// Browser helpers for online donations (quick bar, announcement popup).
import { useEffect, useState } from 'react';

// Public donation info (online on/off, presets, minimum), fetched once per page load
let infoRequest;
export function loadDonationInfo() {
  infoRequest ??= fetch('/api/donation-settings')
    .then((res) => res.json())
    .then((json) => json.data?.online || { enabled: false })
    .catch(() => {
      infoRequest = undefined;
      return { enabled: false };
    });
  return infoRequest;
}

export function useDonationInfo() {
  const [online, setOnline] = useState(null); // null while loading
  useEffect(() => {
    let cancelled = false;
    loadDonationInfo().then((value) => !cancelled && setOnline(value));
    return () => {
      cancelled = true;
    };
  }, []);
  return online;
}

// Mobile number (01XXXXXXXXX / +8801…) or an email address
export function validContact(value) {
  const v = String(value || '').trim();
  if (v.includes('@')) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  return /^(?:\+?88)?01[3-9]\d{8}$/.test(v.replace(/[\s-]/g, ''));
}

// Starts the payment on the active gateway and sends the browser to its payment page.
// Resolves only on failure (with the error message); on success the page navigates away.
export async function startDonation(body) {
  const res = await fetch('/api/donations/sslcommerz/init', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!data.success || !data.data?.url) throw new Error(data.message || 'পেমেন্ট শুরু করা যায়নি।');
  window.location.href = data.data.url;
}
