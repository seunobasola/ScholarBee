'use client';

import { useLayoutEffect, useSyncExternalStore } from 'react';
import { THEME_KEY, readTheme } from '../lib/theme.js';
import Icon from './Icon.jsx';

// The current theme lives on <html data-theme>, set before first paint by the script in layout.jsx
const subscribe = (onChange) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
};
const getTheme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
const getServerTheme = () => 'light';

/** Sun and moon button in the header that switches between light and dark mode and remembers the choice. */
export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);
  const dark = theme === 'dark';

  // In development React's Strict Mode remount clears the attribute the head script set; put it back.
  // In production this changes nothing.
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = readTheme();
  }, []);

  const toggle = () => {
    const next = dark ? 'light' : 'dark';
    const root = document.documentElement;
    // Fade colours for the switch only, so normal hovers keep their own timing
    root.classList.add('theme-switching');
    root.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Private browsing can block storage: the switch still works for this visit
    }
    window.setTimeout(() => root.classList.remove('theme-switching'), 350);
  };

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <Icon name="sun" size={20} className="theme-toggle__icon theme-toggle__sun" />
      <Icon name="moon" size={19} className="theme-toggle__icon theme-toggle__moon" />
    </button>
  );
}
