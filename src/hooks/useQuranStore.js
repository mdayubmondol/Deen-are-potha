'use client';
import useStoredState from './useStoredState';

// Last-read position and ayah bookmarks, saved in this browser
const NONE = null;
const NO_BOOKMARKS = [];

export function useLastRead() {
  return useStoredState('deen:last-read', NONE); // { surah, ayah }
}

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useStoredState('deen:bookmarks', NO_BOOKMARKS); // [{ surah, ayah, text }]
  const has = (surah, ayah) => bookmarks.some((b) => b.surah === surah && b.ayah === ayah);
  const toggle = (item) =>
    setBookmarks((list) =>
      list.some((b) => b.surah === item.surah && b.ayah === item.ayah)
        ? list.filter((b) => !(b.surah === item.surah && b.ayah === item.ayah))
        : [{ ...item, savedAt: Date.now() }, ...list]
    );
  return { bookmarks, has, toggle };
}
