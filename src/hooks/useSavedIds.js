'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';

/** Saved opportunity ids, kept in localStorage so bookmarks survive a refresh without an account. */
const KEY = 'scholarbee:saved';
const listeners = new Set();

function subscribe(onChange) {
  listeners.add(onChange);
  // Keep other open tabs in sync
  const onStorage = (event) => {
    if (event.key === KEY) onChange();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onStorage);
  };
}

function read() {
  try {
    return window.localStorage.getItem(KEY) ?? '[]';
  } catch {
    return '[]'; // storage blocked (e.g. some private modes)
  }
}

function write(ids) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    // Storage full or blocked: the bookmark simply won't persist
  }
  listeners.forEach((l) => l());
}

export function useSavedIds() {
  const raw = useSyncExternalStore(subscribe, read, () => '[]');
  const savedIds = useMemo(() => {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
    } catch {
      return [];
    }
  }, [raw]);

  const toggleSaved = useCallback(
    (id) => write(savedIds.includes(id) ? savedIds.filter((x) => x !== id) : [...savedIds, id]),
    [savedIds],
  );

  return { savedIds, toggleSaved };
}
