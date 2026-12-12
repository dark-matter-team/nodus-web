'use client';

import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'nodispace-theme';
const THEME_EVENT = 'nodispace-theme-change';

function subscribe(callback) {
  window.addEventListener('storage', callback);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function getSnapshot() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'light';
  } catch {
    return true;
  }
}

function getServerSnapshot() {
  return true;
}

export function useTheme() {
  const isDark = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  function toggleTheme() {
    const next = !isDark;
    try {
      localStorage.setItem(STORAGE_KEY, next ? 'dark' : 'light');
    } catch {
      // Ігноруємо помилки запису
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  return [isDark, toggleTheme];
}