/** Light and dark mode: where the choice is saved and how the starting theme is picked. */

export const THEME_KEY = 'scholarbee-theme';

/**
 * The theme to show: the visitor's saved choice, or else their device setting (light or dark).
 * Runs only in the browser.
 */
export function readTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Storage can be blocked (private browsing): fall back to the device setting
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * The same logic as readTheme, as a tiny script for <head>. It runs while the page is still loading,
 * before anything is drawn, so a dark-mode visitor never sees a flash of the light page.
 */
export const THEME_SCRIPT = `(function(){var t;try{t=localStorage.getItem(${JSON.stringify(
  THEME_KEY,
)})}catch(e){}if(t!=="light"&&t!=="dark"){t=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.setAttribute("data-theme",t)})()`;
