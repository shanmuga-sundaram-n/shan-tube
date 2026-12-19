import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

const saved = [];
vi.mock('../api.js', () => ({
  api: vi.fn(async (path, opts = {}) => {
    if (path === '/settings' && opts.method === 'PUT') {
      saved.push(opts.body);
      return { hideWatched: false, hideShorts: true, shortsMaxSeconds: 180, minDurationSeconds: null, maxDurationSeconds: null, blockedKeywords: [], ...opts.body };
    }
    if (path === '/settings') return { hideWatched: false, hideShorts: false, shortsMaxSeconds: 180, minDurationSeconds: null, maxDurationSeconds: null, blockedKeywords: ['spoilers'] };
    return null;
  }),
}));

import Settings from './Settings.jsx';

beforeEach(() => {
  saved.length = 0;
  localStorage.clear();
  window.matchMedia = vi.fn(() => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
});
afterEach(cleanup);

const renderSettings = () => render(<MemoryRouter><Settings /></MemoryRouter>);

test('Appearance offers Light / Dark / System with Dark selected by default', () => {
  renderSettings();
  const group = screen.getByRole('radiogroup', { name: 'Theme' });
  expect(group.querySelectorAll('[role=radio]')).toHaveLength(3);
  expect(screen.getByRole('radio', { name: 'Dark' }).getAttribute('aria-checked')).toBe('true');
});

test('choosing Light sets data-theme and survives a remount', () => {
  window.matchMedia = vi.fn(() => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
  const { unmount } = renderSettings();
  expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  fireEvent.click(screen.getByRole('radio', { name: 'Light' }));
  expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  unmount();
  document.documentElement.removeAttribute('data-theme');
  renderSettings();
  expect(screen.getByRole('radio', { name: 'Light' }).getAttribute('aria-checked')).toBe('true');
  expect(document.documentElement.getAttribute('data-theme')).toBe('light');
});

test('filters still load and save as before', async () => {
  renderSettings();
  await screen.findByText('spoilers');
  fireEvent.click(screen.getByLabelText('Hide Shorts'));
  await waitFor(() => expect(saved).toContainEqual({ hideShorts: true }));
  fireEvent.change(screen.getByLabelText('Keyword'), { target: { value: 'ads' } });
  fireEvent.submit(screen.getByLabelText('Keyword').closest('form'));
  await waitFor(() => expect(saved.some((b) => b.blockedKeywords?.includes('ads'))).toBe(true));
});
