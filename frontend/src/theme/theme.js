import { useCallback, useEffect, useState } from 'react';

export const THEME_KEY = 'shan-tube-theme';
export const MODES = ['light', 'dark', 'system'];
const DARK_QUERY = '(prefers-color-scheme: dark)';

const systemPrefersDark = () => typeof window !== 'undefined' && !!window.matchMedia?.(DARK_QUERY).matches;

export function getStoredMode() {
  try {
    const v = localStorage.getItem(THEME_KEY);
    // The Quiet design is dark; follow the OS only when the user asks for it.
    return v === 'light' || v === 'system' ? v : 'dark';
  } catch {
    return 'dark';
  }
}

export const resolveTheme = (mode, prefersDark = systemPrefersDark()) =>
  mode === 'dark' || (mode === 'system' && prefersDark) ? 'dark' : 'light';

export function applyTheme(mode) {
  document.documentElement.setAttribute('data-theme', resolveTheme(mode));
}

/** Light / Dark / System with persistence and live OS-preference updates. */
export function useTheme() {
  const [mode, setModeState] = useState(getStoredMode);

  useEffect(() => {
    applyTheme(mode);
    if (mode !== 'system' || !window.matchMedia) return undefined;
    const mq = window.matchMedia(DARK_QUERY);
    const onChange = () => applyTheme('system');
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, [mode]);

  const setMode = useCallback((next) => {
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* storage unavailable: keep the choice for this session only */
    }
    setModeState(next);
  }, []);

  return [mode, setMode];
}
