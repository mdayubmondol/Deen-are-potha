'use client';
import { useEffect, useState } from 'react';
import { useLocation } from '@/providers/LocationProvider';
import { timingsUrl, currentAndNext } from '@/lib/prayer';
import { dateKey } from '@/lib/bn';
import useJson from './useJson';

// Re-renders every minute so "current / next prayer" stays correct
export function useNow(intervalMs = 60 * 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

// Today's timings + Hijri date for the visitor's location (Aladhan API)
export default function usePrayerTimes() {
  const { location } = useLocation();
  const now = useNow();
  const today = dateKey(now); // the URL changes after midnight → refetch
  const url = timingsUrl(location, new Date(`${today}T12:00:00`));
  const { data, error, loading } = useJson(url);
  const timings = data?.data?.timings || null;
  return {
    location,
    timings,
    date: data?.data?.date || null,
    status: timings ? currentAndNext(timings, now) : null,
    now,
    error,
    loading,
  };
}

const WEATHER_TEXT = [
  [[0], 'পরিষ্কার আকাশ'],
  [[1, 2], 'আংশিক মেঘলা'],
  [[3], 'মেঘলা'],
  [[45, 48], 'কুয়াশা'],
  [[51, 53, 55, 56, 57], 'গুঁড়ি গুঁড়ি বৃষ্টি'],
  [[61, 63, 65, 66, 67, 80, 81, 82], 'বৃষ্টি'],
  [[71, 73, 75, 77, 85, 86], 'তুষারপাত'],
  [[95, 96, 99], 'বজ্রসহ বৃষ্টি'],
];

export function weatherText(code) {
  return WEATHER_TEXT.find(([codes]) => codes.includes(code))?.[1] || '';
}

// Current weather (Open-Meteo): { temperature, weathercode, humidity, feels, wind }
export function useWeather() {
  const { location } = useLocation();
  // `current=` (the newer form of current_weather=true) also gives humidity and feels-like
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m`;
  const { data } = useJson(url);
  const c = data?.current;
  if (!c) return null;
  return { temperature: c.temperature_2m, weathercode: c.weather_code, humidity: c.relative_humidity_2m, feels: c.apparent_temperature, wind: c.wind_speed_10m };
}
