import React from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

const calls = [];
vi.mock('../api.js', () => ({
  api: vi.fn(async (path, opts = {}) => {
    calls.push([opts.method || 'GET', path]);
    if (path.endsWith('/items')) return { added: !calls.some(([, p], i) => p === path && i < calls.length - 1) };
    return null;
  }),
}));

import VideoCard, { VideoList } from './VideoCard.jsx';

const lists = [
  { id: 1, name: 'Watch Later', kind: 'watch_later' },
  { id: 7, name: 'Rust', kind: 'playlist' },
];
const base = { id: 'abc12345678', title: 'A very long title', channel_title: 'Chan', duration_s: 724, published_at: Date.now() - 3 * 86400000, watched: false };
const renderCard = (video = base, props = {}) =>
  render(<MemoryRouter><VideoCard video={video} lists={lists} {...props} /></MemoryRouter>);

beforeEach(() => { calls.length = 0; });
afterEach(cleanup);

test('shows title, channel, relative date and a tabular duration badge; no counts', () => {
  renderCard();
  expect(screen.getByText('A very long title').className).toMatch(/line-clamp-2/);
  expect(screen.getByText('A very long title').className).toMatch(/font-serif/);
  expect(screen.getByText(/Chan · 3 days ago/)).toBeTruthy();
  const badge = screen.getByText('12:04');
  expect(badge.className).toMatch(/\bnum\b/);
  expect(screen.queryByText(/views?/i)).toBeNull();
});

test('no duration badge when the duration is unknown', () => {
  renderCard({ ...base, duration_s: null });
  expect(screen.queryByText(/^\d+:\d\d$/)).toBeNull();
});

test('watched: thumbnail dimmed, sage check shown, text not dimmed', () => {
  renderCard({ ...base, watched: true });
  expect(screen.getByTestId('thumb').className).toMatch(/opacity-50/);
  expect(screen.getByTestId('watched-check').className).toMatch(/text-success/);
  const article = screen.getByRole('article');
  expect(article.className).not.toMatch(/opacity/);
  expect(screen.getByText('A very long title').closest('div').className).not.toMatch(/opacity/);
});

test('unwatched cards show no check and an undimmed thumbnail', () => {
  renderCard();
  expect(screen.queryByTestId('watched-check')).toBeNull();
  expect(screen.getByTestId('thumb').className).not.toMatch(/opacity-50/);
});

test('quick actions are keyboard-reachable buttons revealed on hover and focus-within', () => {
  renderCard();
  const actions = document.querySelector('.quick-actions');
  expect(actions.className).toMatch(/group-hover:opacity-100/);
  expect(actions.className).toMatch(/group-focus-within:opacity-100/);
  expect(actions.className).toMatch(/hover:none/);
  for (const name of ['Add to Watch Later', 'Add to playlist', 'Mark watched']) {
    expect(screen.getByRole('button', { name }).getAttribute('title')).toBe(name);
  }
});

test('Watch Later adds to the watch_later list and confirms, then says Already there', async () => {
  renderCard();
  fireEvent.click(screen.getByRole('button', { name: 'Add to Watch Later' }));
  await waitFor(() => expect(screen.getByRole('status').textContent).toBe('Added'));
  expect(calls).toContainEqual(['POST', '/lists/1/items']);
  fireEvent.click(screen.getByRole('button', { name: 'Add to Watch Later' }));
  await waitFor(() => expect(screen.getByRole('status').textContent).toBe('Already there'));
});

test('playlist popover lists playlists only, picks one, and closes with Escape or outside click', async () => {
  renderCard();
  fireEvent.click(screen.getByRole('button', { name: 'Add to playlist' }));
  const menu = screen.getByRole('menu');
  expect(within(menu).queryByText('Watch Later')).toBeNull();
  expect(document.activeElement.textContent).toBe('Rust');
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(screen.queryByRole('menu')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Add to playlist' }));
  fireEvent.mouseDown(document.body);
  expect(screen.queryByRole('menu')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Add to playlist' }));
  await act(async () => fireEvent.click(screen.getByRole('menuitem', { name: 'Rust' })));
  expect(calls).toContainEqual(['POST', '/lists/7/items']);
  expect(screen.queryByRole('menu')).toBeNull();
});

test('Mark watched toggles via the API and flips the label', async () => {
  renderCard();
  fireEvent.click(screen.getByRole('button', { name: 'Mark watched' }));
  await screen.findByRole('button', { name: 'Mark unwatched' });
  expect(calls).toContainEqual(['PUT', '/watched/abc12345678']);
  expect(screen.getByTestId('watched-check')).toBeTruthy();
});

test('list pages: Remove keeps working and the link carries the list id', () => {
  const onRemove = vi.fn();
  renderCard(base, { onRemove, listId: '7' });
  fireEvent.click(screen.getByRole('button', { name: 'Remove from list' }));
  expect(onRemove).toHaveBeenCalled();
  expect(screen.getAllByRole('link')[0].getAttribute('href')).toBe('/watch/abc12345678?list=7');
});

test('feed rows show the upload clock time in a column and drop "ago" from the meta line', () => {
  const at = new Date(2026, 11, 14, 14, 5).getTime();
  renderCard({ ...base, published_at: at }, { when: 'time' });
  expect(screen.getByText('14:05').tagName).toBe('TIME');
  expect(screen.queryByText(/ago/)).toBeNull();
  expect(screen.getByText('Chan')).toBeTruthy();
});

test('trailing slot renders always-visible controls', () => {
  renderCard(base, { trailing: <button>Move up</button> });
  expect(screen.getByRole('button', { name: 'Move up' })).toBeTruthy();
});

test('the list is a single column of hairline-separated rows', () => {
  render(<VideoList><div /></VideoList>);
  const cls = screen.getByTestId('video-grid').className;
  expect(cls).toMatch(/divide-y/);
  expect(cls).not.toMatch(/grid-cols/);
});

// Regression: ISSUE-003 — below 1024px the always-reserved action buttons squeezed the title column to ~35px
// Found by /qa on 2026-12-16
// Report: .gstack/qa-reports/run-20261216T134806Z/
// Class-level guard only (jsdom has no layout); the real check is the 375/768px screenshots in the report.
test('rows are a grid whose title column can shrink and whose actions drop under the text below lg', () => {
  renderCard(base, { when: 'time', trailing: <button>Move up</button> });
  const article = screen.getByRole('article');
  expect(article.className).toMatch(/\bgrid\b/);
  expect(article.className).toMatch(/minmax\(0,1fr\)/);
  expect(article.className).not.toMatch(/\bflex\b/);
  const actions = document.querySelector('.quick-actions').parentElement;
  expect(actions.className).toMatch(/col-start-2/);
  expect(actions.className).toMatch(/lg:col-start-auto/);
  expect(screen.getByText('A very long title').parentElement.className).toMatch(/min-w-0/);
});
