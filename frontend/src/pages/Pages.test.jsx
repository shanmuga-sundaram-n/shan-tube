import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, expect, test, vi } from 'vitest';

let data = {};
vi.mock('../api.js', () => ({
  api: vi.fn(async (path) => {
    if (path in data) return data[path];
    return null;
  }),
}));

import Feed from './Feed.jsx';
import History from './History.jsx';
import Subscriptions from './Subscriptions.jsx';
import { ListDetail, ListsIndex, WatchLater } from './Lists.jsx';

afterEach(() => {
  cleanup();
  data = {};
});

const at = (el, url = '/') => render(<MemoryRouter initialEntries={[url]}><Routes><Route path="/lists/:id" element={el} /><Route path="*" element={el} /></Routes></MemoryRouter>);

test('empty feed: friendly message with a link to Subscriptions', async () => {
  data = { '/feed': { videos: [] }, '/lists': [] };
  at(<Feed />);
  await screen.findByText('Your feed is quiet.');
  expect(screen.getByText('Add a channel to get started.')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Add a channel' }).getAttribute('href')).toBe('/subscriptions');
});

test('empty history, subscriptions, playlists show a short message and say what to do', async () => {
  data = { '/history': [], '/lists': [] };
  at(<History />);
  await screen.findByText('Nothing watched yet.');
  cleanup();
  data = { '/subscriptions': [] };
  at(<Subscriptions />);
  await screen.findByText('No channels yet.');
  cleanup();
  data = { '/lists': [{ id: 1, name: 'Watch Later', kind: 'watch_later', count: 0 }] };
  at(<ListsIndex />);
  await screen.findByText('No playlists yet.');
});

test('empty Watch Later explains how to add a video', async () => {
  data = {
    '/lists': [{ id: 1, name: 'Watch Later', kind: 'watch_later', count: 0 }],
    '/lists/1': { id: 1, name: 'Watch Later', kind: 'watch_later', items: [] },
  };
  at(<WatchLater />);
  await screen.findByText('Nothing saved for later.');
  expect(screen.getByText(/clock on any video card/)).toBeTruthy();
});

test('playlist page keeps remove and reorder controls', async () => {
  const v = (id) => ({ id, title: `T${id}`, channel_title: 'C', duration_s: 60, published_at: 1, watched: false });
  data = {
    '/lists': [{ id: 1, name: 'Watch Later', kind: 'watch_later' }, { id: 3, name: 'Mine', kind: 'playlist' }],
    '/lists/3': { id: 3, name: 'Mine', kind: 'playlist', items: [v('aaaaaaaaaaa'), v('bbbbbbbbbbb')] },
  };
  at(<ListDetail />, '/lists/3');
  await screen.findByText('T' + 'aaaaaaaaaaa');
  expect(screen.getAllByRole('button', { name: 'Remove from list' })).toHaveLength(2);
  expect(screen.getAllByRole('button', { name: 'Move up' })[0].disabled).toBe(true);
  expect(screen.getAllByRole('button', { name: 'Move down' })[0].disabled).toBe(false);
  expect(screen.getByRole('button', { name: 'Rename playlist' })).toBeTruthy();
});

test('feed with videos renders a grid of cards', async () => {
  data = { '/feed': { videos: [{ id: 'aaaaaaaaaaa', title: 'One', channel_title: 'C', duration_s: 60, published_at: 1, watched: false }] }, '/lists': [] };
  at(<Feed />);
  await screen.findByText('One');
  expect(screen.getByTestId('video-grid')).toBeTruthy();
});

test('feed filter chips narrow the grid', async () => {
  const v = (id, o) => ({ id, title: id, channel_title: 'Some Channel', duration_s: 60, published_at: Date.now(), watched: false, ...o });
  data = { '/feed': { videos: [v('seen', { watched: true }), v('fresh', {}), v('longone', { duration_s: 1500 })] }, '/lists': [] };
  at(<Feed />);
  await screen.findByText('fresh');
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Your feed');
  fireEvent.click(screen.getByRole('button', { name: 'Unwatched' }));
  expect(screen.queryByText('seen')).toBeNull();
  expect(screen.getByText('fresh')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Over 20 min' }));
  expect(screen.queryByText('fresh')).toBeNull();
  expect(screen.getByText('longone')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Over 20 min' }).getAttribute('aria-pressed')).toBe('true');
});

// Regression: ISSUE-002 — a long unbroken playlist name overflowed the list and the page header
// Found by /qa on 2026-12-16
// Report: .gstack/qa-reports/run-20261216T134806Z/
test('long playlist names wrap instead of overflowing (index row and detail header)', async () => {
  const name = 'x'.repeat(300);
  data = { '/lists': [{ id: 1, name: 'Watch Later', kind: 'watch_later' }, { id: 3, name, kind: 'playlist', count: 0 }], '/lists/3': { id: 3, name, kind: 'playlist', items: [] } };
  at(<ListsIndex />);
  expect((await screen.findByText(name)).className).toMatch(/break-words/);
  cleanup();
  at(<ListDetail />, '/lists/3');
  expect((await screen.findByRole('heading', { level: 1 })).className).toMatch(/break-words/);
});
