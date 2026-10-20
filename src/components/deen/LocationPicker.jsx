'use client';
import { useState } from 'react';
import { FaCrosshairs, FaMapMarkerAlt, FaSearch } from 'react-icons/fa';
import { CITY_PRESETS } from '@/data/cities';
import { useLocation } from '@/providers/LocationProvider';
import { cn } from '@/lib/utils';
import Modal from './Modal';

// Pick a location: GPS, one of the Bangladesh cities, or search any place (Open-Meteo geocoding)
export default function LocationPicker({ onClose }) {
  const { location, status, error, detect, choose } = useLocation();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);

  async function search(e) {
    e.preventDefault();
    const name = query.trim();
    if (name.length < 2) return;
    setSearching(true);
    try {
      const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=8&language=en`);
      const data = await res.json();
      setResults(data.results || []);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  }

  const pickResult = (r) =>
    choose({
      lat: Number(r.latitude.toFixed(4)),
      lng: Number(r.longitude.toFixed(4)),
      city: r.name,
      country: r.country || '',
      label: [r.name, r.admin1 !== r.name ? r.admin1 : '', r.country].filter(Boolean).join(', '),
      source: 'search',
    });

  return (
    <Modal title="লোকেশন নির্বাচন করুন" onClose={onClose}>
      <h2 className="pr-8 text-xl font-bold text-ink">আপনার লোকেশন</h2>
      <p className="mt-1 text-sm text-muted">সঠিক নামাজের সময় ও আবহাওয়া জানতে লোকেশন দিন।</p>

      <button
        type="button"
        onClick={detect}
        disabled={status === 'locating'}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 px-4 py-3 font-semibold text-white transition hover:bg-brand-700 disabled:opacity-70"
      >
        <FaCrosshairs className={cn(status === 'locating' && 'animate-spin')} />
        {status === 'locating' ? 'লোকেশন খোঁজা হচ্ছে…' : 'GPS দিয়ে আমার লোকেশন নিন'}
      </button>
      {error && <p className="mt-3 rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">{error}</p>}

      <form onSubmit={search} className="mt-5 flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="শহরের নাম ইংরেজিতে লিখুন (যেমন: Bogra)"
          className="min-w-0 flex-1 rounded-xl border border-line/15 bg-surface px-3 py-2.5 text-sm text-ink outline-none focus:border-brand-500"
        />
        <button type="submit" aria-label="খুঁজুন" className="rounded-xl bg-brand-100 px-4 text-brand-700 hover:bg-brand-200 dark:bg-brand-900/50 dark:text-brand-300">
          <FaSearch />
        </button>
      </form>

      {searching && <p className="mt-3 text-sm text-muted">খোঁজা হচ্ছে…</p>}
      {results && !searching && (
        <ul className="mt-3 space-y-1">
          {results.length === 0 && <li className="text-sm text-muted">কোনো জায়গা পাওয়া যায়নি।</li>}
          {results.map((r) => (
            <li key={r.id}>
              <button type="button" onClick={() => pickResult(r)} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-body hover:bg-brand-500/10">
                <FaMapMarkerAlt className="shrink-0 text-brand-600" />
                {[r.name, r.admin1, r.country].filter(Boolean).join(', ')}
              </button>
            </li>
          ))}
        </ul>
      )}

      <h3 className="mt-6 text-sm font-semibold text-muted">বাংলাদেশের শহর</h3>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {CITY_PRESETS.map((c) => {
          const active = location.source === 'city' && location.city === c.city;
          return (
            <button
              key={c.city}
              type="button"
              onClick={() => choose(c)}
              className={cn(
                'rounded-xl border px-2 py-2 text-sm font-medium transition',
                active ? 'border-brand-600 bg-brand-600 text-white' : 'border-line/10 bg-surface text-body hover:border-brand-500'
              )}
            >
              {c.label}
            </button>
          );
        })}
      </div>
    </Modal>
  );
}
