import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { THEME_KEY, getStoredMode, resolveTheme, useTheme } from './theme.js';

let listeners;
let prefersDark;
beforeEach(() => {
  listeners = [];
  prefersDark = false;
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
  window.matchMedia = vi.fn(() => ({
    get matches() { return prefersDark; },
    addEventListener: (_t, fn) => listeners.push(fn),
    removeEventListener: (_t, fn) => { listeners = listeners.filter((l) => l !== fn); },
  }));
});
afterEach(cleanup);

let api;
function Probe() {
  api = useTheme();
  return null;
}
const theme = () => document.documentElement.getAttribute('data-theme');

test('defaults to Dark even when the OS prefers light', () => {
  prefersDark = false;
  render(<Probe />);
  expect(api[0]).toBe('dark');
  expect(theme()).toBe('dark');
});

test('System reacts to OS preference changes without reload', () => {
  localStorage.setItem(THEME_KEY, 'system');
  render(<Probe />);
  expect(theme()).toBe('light');
  prefersDark = true;
  act(() => listeners.forEach((l) => l()));
  expect(theme()).toBe('dark');
});

test('Light and Dark override the OS and persist', () => {
  prefersDark = true;
  render(<Probe />);
  act(() => api[1]('light'));
  expect(theme()).toBe('light');
  expect(localStorage.getItem(THEME_KEY)).toBe('light');
  cleanup();
  render(<Probe />); // remount = reload
  expect(api[0]).toBe('light');
  expect(theme()).toBe('light');
  act(() => api[1]('dark'));
  expect(theme()).toBe('dark');
});

test('choosing System stores it and follows the OS', () => {
  localStorage.setItem(THEME_KEY, 'dark');
  render(<Probe />);
  act(() => api[1]('system'));
  expect(localStorage.getItem(THEME_KEY)).toBe('system');
  expect(getStoredMode()).toBe('system');
});

test('resolveTheme maps modes', () => {
  expect(resolveTheme('system', true)).toBe('dark');
  expect(resolveTheme('light', true)).toBe('light');
  expect(resolveTheme('dark', false)).toBe('dark');
});

test('pre-paint script in index.html uses the same storage key', () => {
  const html = fs.readFileSync(path.resolve(__dirname, '../../index.html'), 'utf8');
  expect(html).toContain(`'${THEME_KEY}'`);
  expect(html).toContain('data-theme');
});
