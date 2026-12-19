import React from 'react';
import { render, screen, waitFor, cleanup, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, expect, test, vi } from 'vitest';

vi.mock('../api.js', () => ({
  api: vi.fn(async (path) => {
    if (path.startsWith('/videos/')) return { id: 'abc12345678', title: 'Hello', channel_title: 'Chan', watched: false };
    if (path === '/lists') return [{ id: 1, name: 'Watch Later', kind: 'watch_later' }];
    return null;
  }),
}));

import Watch from './Watch.jsx';

afterEach(cleanup);

let handlers;
function StubPlayer(props) {
  handlers = props;
  return <div data-testid="stub-player" />;
}

const renderWatch = (url = '/watch/abc12345678') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/watch/:id" element={<Watch PlayerComponent={StubPlayer} />} />
      </Routes>
    </MemoryRouter>,
  );

test('shows only the video, title, channel and user actions (no related list)', async () => {
  renderWatch();
  await screen.findByText('Hello');
  expect(screen.getByTestId('stub-player')).toBeTruthy();
  expect(screen.queryByText(/recommended|up next/i)).toBeNull();
  expect(screen.getByText(/No related videos/)).toBeTruthy();
  expect(screen.getByText('Mark watched')).toBeTruthy();
});

test('ENDED removes the player and shows the finished card; nothing auto-advances', async () => {
  renderWatch('/watch/abc12345678?list=3');
  await screen.findByText('Hello');
  handlers.onEnded();
  await waitFor(() => expect(screen.queryByTestId('stub-player')).toBeNull());
  expect(screen.getByTestId('finished')).toBeTruthy();
  expect(screen.getByText(/Nothing plays next/)).toBeTruthy();
  expect(await screen.findAllByRole('button', { name: 'Add to Watch Later' })).toHaveLength(2);
  expect(screen.getAllByText('Back to list').length).toBeGreaterThan(0);
  fireEvent.click(screen.getByText('Replay'));
  await waitFor(() => expect(screen.getByTestId('stub-player')).toBeTruthy());
});

test('embed blocked shows a watch-on-YouTube link', async () => {
  renderWatch();
  await screen.findByText('Hello');
  handlers.onEmbedBlocked();
  const link = await screen.findByText('Watch on YouTube');
  expect(link.getAttribute('href')).toBe('https://www.youtube.com/watch?v=abc12345678');
});

test('same shell as home: page column inside the app layout, queue beside, back link on top', async () => {
  renderWatch();
  await screen.findByText('Hello');
  const page = screen.getByTestId('watch');
  expect(page.className).toMatch(/max-w-content/);
  expect(page.className).not.toMatch(/theme-dark|bg-theater/);
  expect(page.contains(screen.getByTestId('stub-player'))).toBe(true);
  expect(screen.getByRole('complementary', { name: 'Your queue' })).toBeTruthy();
  expect(screen.getByText('Shortcuts')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Mark watched' })).toBeTruthy();
  expect(screen.getAllByText('Back to feed').length).toBeGreaterThan(0);
});

test('no description card when the video has none', async () => {
  renderWatch();
  await screen.findByText('Hello');
  expect(screen.queryByTestId('description')).toBeNull();
});

// Keep last: it replaces the module-level api mock.
test('description card collapses long text behind Show full description', async () => {
  const { api } = await import('../api.js');
  api.mockImplementation(async (path) => {
    if (path.startsWith('/videos/')) return { id: 'abc12345678', title: 'Hello', channel_title: 'Chan', watched: false, description: 'word '.repeat(100) };
    if (path === '/lists') return [{ id: 1, name: 'Watch Later', kind: 'watch_later' }];
    return { items: [] };
  });
  renderWatch();
  const card = await screen.findByTestId('description');
  expect(card.querySelector('p').className).toMatch(/line-clamp-3/);
  fireEvent.click(screen.getByRole('button', { name: 'Show full description' }));
  expect(card.querySelector('p').className).not.toMatch(/line-clamp-3/);
  expect(screen.getByRole('button', { name: 'Show less' }).getAttribute('aria-expanded')).toBe('true');
});
