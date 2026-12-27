// Light, dark or system appearance. Stored beside the language setting, never in the career.
import {useSyncExternalStore} from 'react';

export const THEME_KEY = 'jetrise.theme';
export const THEMES = ['system', 'light', 'dark'];
const CHANGED = 'jetrise:theme';

/** @param {{getItem(key: string): string | null} | undefined} storage */
export function readTheme(storage) {
  try {
    const value = storage?.getItem(THEME_KEY);
    return value && THEMES.includes(value) ? value : 'system';
  } catch {
    return 'system';
  }
}
export const resolveTheme = (theme, systemDark) => theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;

const local = () => { try { return window.localStorage; } catch { return undefined; } };
let session = null;
const current = () => session ?? readTheme(local());

function apply() {
  const theme = resolveTheme(current(), window.matchMedia?.('(prefers-color-scheme: dark)').matches), root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0B1220' : '#F3F6FB');
}

export function setTheme(theme) {
  if (!THEMES.includes(theme)) return;
  session = theme;
  try { local()?.setItem(THEME_KEY, theme); } catch { /* Storage blocked: the choice lasts for this page load. */ }
  apply();
  window.dispatchEvent(new Event(CHANGED));
}

/** Call once before the first render. */
export function startTheme() {
  apply();
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', apply);
  window.addEventListener('storage', event => { if (event.key === THEME_KEY) { session = null; apply(); window.dispatchEvent(new Event(CHANGED)); } });
}

const subscribe = callback => { window.addEventListener(CHANGED, callback); return () => window.removeEventListener(CHANGED, callback); };
export const useTheme = () => useSyncExternalStore(subscribe, current, () => 'system');
