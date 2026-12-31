export type Theme = 'light' | 'dark';

const KEY = 'theme';
const EVENT = 'themechange';

/**
 * Runs inline in <head> before first paint so a saved choice never flashes.
 * Without a saved choice, CSS follows prefers-color-scheme.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem('${KEY}');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch(e){}})()`;

export function resolvedTheme(): Theme {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'light' || attr === 'dark') return attr;
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export function setTheme(theme: Theme) {
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* private mode: choice lasts for this page only */
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Calls back with the resolved theme now and whenever it changes. */
export function subscribeTheme(cb: (t: Theme) => void) {
  const media = window.matchMedia('(prefers-color-scheme: light)');
  const run = () => cb(resolvedTheme());
  run();
  media.addEventListener('change', run);
  window.addEventListener(EVENT, run);
  return () => {
    media.removeEventListener('change', run);
    window.removeEventListener(EVENT, run);
  };
}
