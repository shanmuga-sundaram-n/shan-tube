import React from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, test, vi } from 'vitest';

const calls = [];
vi.mock('../api.js', () => ({
  api: vi.fn(async (path) => {
    calls.push(path);
    if (path === '/lists') return [];
    if (path.startsWith('/search')) {
      return { videos: [{ id: 'abc12345678', title: 'Result One', channel_title: 'Chan', duration_s: 90, published_at: 1, watched: false }] };
    }
    return null;
  }),
}));

import Search from './Search.jsx';

afterEach(() => {
  cleanup();
  calls.length = 0;
});

test('search shows only results, honours sort order, and has no recommendation section', async () => {
  render(<MemoryRouter><Search /></MemoryRouter>);
  fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'rust' } });
  fireEvent.change(screen.getByLabelText('Sort by'), { target: { value: 'date' } });
  fireEvent.click(screen.getByText('Search', { selector: 'button' }));
  await screen.findByText('Result One');
  expect(calls).toContain('/search?q=rust&order=date');
  expect(screen.queryByText(/recommended|trending|related|for you/i)).toBeNull();
  expect(screen.getAllByRole('article')).toHaveLength(1);
});
