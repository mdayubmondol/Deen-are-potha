'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import useStoredState, { useHydrated } from '@/hooks/useStoredState';
import { DEFAULT_LOCATION } from '@/data/cities';
import LocationPicker from '@/components/deen/LocationPicker';

// The visitor's location: { lat, lng, city, country, label, source: 'gps' | 'city' | 'search' }.
// First visit → ask the browser for GPS; if that is denied or fails, the city picker opens.
const LocationContext = createContext(null);
const STORAGE_KEY = 'deen:location';
const ASKED_KEY = 'deen:location-asked';

async function reverseGeocode(lat, lng) {
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
    );
    const data = await res.json();
    const city = data.city || data.locality || data.principalSubdivision || '';
    return { city, country: data.countryName || '' };
  } catch {
    return { city: '', country: '' };
  }
}

const GPS_ERRORS = {
  1: 'লোকেশন অনুমতি দেওয়া হয়নি। নিচ থেকে আপনার শহর বেছে নিন।',
  2: 'আপনার লোকেশন পাওয়া যায়নি। নিচ থেকে শহর বেছে নিন।',
  3: 'লোকেশন পেতে বেশি সময় লাগছে। আবার চেষ্টা করুন বা শহর বেছে নিন।',
};

export default function LocationProvider({ children }) {
  const hydrated = useHydrated();
  const [saved, setSaved] = useStoredState(STORAGE_KEY, null);
  const [asked, setAsked] = useStoredState(ASKED_KEY, false);
  const [status, setStatus] = useState('idle'); // idle | locating | error
  const [error, setError] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);

  const choose = useCallback(
    (loc) => {
      setSaved(loc);
      setStatus('idle');
      setError('');
      setPickerOpen(false);
    },
    [setSaved]
  );

  const detect = useCallback(() => {
    setAsked(true);
    if (!('geolocation' in navigator)) {
      setStatus('error');
      setError('আপনার ব্রাউজার GPS সাপোর্ট করে না। শহর বেছে নিন।');
      setPickerOpen(true);
      return;
    }
    setStatus('locating');
    setError('');
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const lat = Number(coords.latitude.toFixed(4));
        const lng = Number(coords.longitude.toFixed(4));
        const { city, country } = await reverseGeocode(lat, lng);
        choose({ lat, lng, city, country, label: [city, country].filter(Boolean).join(', ') || 'আমার লোকেশন', source: 'gps' });
      },
      (err) => {
        setStatus('error');
        setError(GPS_ERRORS[err.code] || GPS_ERRORS[2]);
        setPickerOpen(true);
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 30 * 60 * 1000 }
    );
  }, [choose, setAsked]);

  // First visit: ask for GPS once (deferred so it runs after hydration)
  useEffect(() => {
    if (!hydrated || saved || asked) return;
    const id = setTimeout(detect, 400);
    return () => clearTimeout(id);
  }, [hydrated, saved, asked, detect]);

  const value = useMemo(
    () => ({
      location: saved || DEFAULT_LOCATION,
      hasLocation: Boolean(saved),
      status,
      error,
      detect,
      choose,
      openPicker: () => setPickerOpen(true),
    }),
    [saved, status, error, detect, choose]
  );

  return (
    <LocationContext.Provider value={value}>
      {children}
      {pickerOpen && <LocationPicker onClose={() => setPickerOpen(false)} />}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocation must be used inside <LocationProvider>');
  return ctx;
}

// Short label for a location ("ঢাকা" / "Mirpur, Bangladesh")
export function locationLabel(loc) {
  if (loc.source === 'city') return `${loc.label}, বাংলাদেশ`;
  return loc.label;
}
