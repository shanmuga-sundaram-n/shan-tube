import React, { useEffect, useState } from 'react';
import { Monitor, Moon, Sun, X } from 'lucide-react';
import { api } from '../api.js';
import { ErrorMsg } from '../components/Status.jsx';
import { Icon } from '../components/Icon.jsx';
import { Page } from '../components/AppShell.jsx';
import { useTheme } from '../theme/theme.js';

const Check = ({ label, checked, onChange }) => (
  <label className="flex items-center gap-2 py-1">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[rgb(var(--accent))]" /> {label}
  </label>
);

const THEME_OPTIONS = [
  ['light', 'Light', Sun],
  ['dark', 'Dark', Moon],
  ['system', 'System', Monitor],
];

export function ThemeToggle() {
  const [mode, setMode] = useTheme();
  return (
    <div role="radiogroup" aria-label="Theme" className="inline-flex rounded-control border border-strong bg-surface p-0.5">
      {THEME_OPTIONS.map(([value, label, icon]) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={mode === value}
          onClick={() => setMode(value)}
          className={`flex items-center gap-2 rounded-[6px] px-3 py-1.5 text-sm transition-colors duration-fast ${
            mode === value ? 'bg-raised text-ink shadow-[inset_0_-2px_0_rgb(var(--accent))]' : 'text-muted hover:text-ink'
          }`}
        >
          <Icon as={icon} size={16} />
          {label}
        </button>
      ))}
    </div>
  );
}

export default function Settings() {
  const [s, setS] = useState(null);
  const [kw, setKw] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    api('/settings').then(setS).catch((e) => setError(e.message));
  }, []);

  const save = async (patch) => {
    try {
      setS(await api('/settings', { method: 'PUT', body: patch }));
    } catch (e) {
      setError(e.message);
    }
  };
  const mins = (sec) => (sec == null ? '' : Math.round(sec / 60));
  const toSec = (v) => (v === '' ? null : Math.round(Number(v) * 60));

  return (
    <Page className="max-w-2xl">
      <h1 className="mb-8 text-2xl">Settings</h1>
      <section aria-labelledby="appearance" className="mb-10">
        <h2 id="appearance" className="mb-3 text-lg">Appearance</h2>
        <ThemeToggle />
      </section>
      <ErrorMsg error={error} />
      {s && (
        <section aria-labelledby="filters" className="fade-in">
          <h2 id="filters" className="mb-3 text-lg">Filters</h2>
          <Check label="Hide watched videos in the feed" checked={s.hideWatched} onChange={(v) => save({ hideWatched: v })} />
          <Check label="Hide Shorts" checked={s.hideShorts} onChange={(v) => save({ hideShorts: v })} />
          <label className="flex items-center gap-2 py-1 text-sm text-muted">
            Shorts are videos up to
            <input type="number" min="0" defaultValue={s.shortsMaxSeconds} onBlur={(e) => save({ shortsMaxSeconds: e.target.value })} className="field w-20 py-1" />
            seconds
          </label>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <label className="text-sm">Min length (min)
              <input type="number" min="0" defaultValue={mins(s.minDurationSeconds)} onBlur={(e) => save({ minDurationSeconds: toSec(e.target.value) })} className="field mt-1 w-full" />
            </label>
            <label className="text-sm">Max length (min)
              <input type="number" min="0" defaultValue={mins(s.maxDurationSeconds)} onBlur={(e) => save({ maxDurationSeconds: toSec(e.target.value) })} className="field mt-1 w-full" />
            </label>
          </div>
          <h3 className="mb-2 mt-6 font-sans text-base font-medium">Blocked keywords</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (kw.trim()) save({ blockedKeywords: [...s.blockedKeywords, kw.trim()] });
              setKw('');
            }}
            className="flex gap-2"
          >
            <input value={kw} onChange={(e) => setKw(e.target.value)} aria-label="Keyword" placeholder="Add keyword" className="field min-w-0 flex-1" />
            <button className="btn btn-primary px-4">Add</button>
          </form>
          <ul className="mt-3 flex flex-wrap gap-2">
            {s.blockedKeywords.map((k) => (
              <li key={k} className="flex items-center gap-1 rounded-full border border-line bg-surface py-1 pl-3 pr-1 text-sm">
                {k}
                <button aria-label={`Remove ${k}`} title={`Remove ${k}`} onClick={() => save({ blockedKeywords: s.blockedKeywords.filter((x) => x !== k) })} className="rounded-full p-1 text-muted hover:bg-raised hover:text-ink">
                  <Icon as={X} size={14} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Page>
  );
}
