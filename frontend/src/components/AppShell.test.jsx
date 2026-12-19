import React from 'react';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, expect, test } from 'vitest';
import AppShell, { SIDEBAR_KEY } from './AppShell.jsx';

const Where = () => {
  const l = useLocation();
  return <p data-testid="where">{l.pathname + l.search}</p>;
};
const renderAt = (url = '/') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <AppShell>
        <Routes>
          <Route path="*" element={<Where />} />
        </Routes>
      </AppShell>
    </MemoryRouter>,
  );

beforeEach(() => localStorage.clear());
afterEach(cleanup);

test('sidebar lists the six destinations and marks the current page', () => {
  renderAt('/history');
  const nav = screen.getByRole('navigation', { name: 'Main' });
  const names = within(nav).getAllByRole('link').map((a) => a.getAttribute('aria-label'));
  expect(names).toEqual(['Feed', 'Subscriptions', 'Watch Later', 'Playlists', 'History']);
  // Settings is pinned to the bottom of the rail in its own nav.
  expect(within(screen.getByRole('navigation', { name: 'Settings' })).getByRole('link', { name: 'Settings' })).toBeTruthy();
  expect(within(nav).getByRole('link', { name: 'History' }).getAttribute('aria-current')).toBe('page');
  expect(within(nav).getByRole('link', { name: 'Feed' }).getAttribute('aria-current')).toBeNull();
});

test('the current item uses an accent indicator, not accent text', () => {
  renderAt('/');
  const cls = screen.getByRole('link', { name: 'Feed' }).className;
  expect(cls).toContain('before:bg-accent');
  expect(cls).toContain('text-ink');
  expect(cls).not.toMatch(/text-accent/);
});

test('a playlist page keeps Playlists current', () => {
  renderAt('/lists/5');
  expect(screen.getByRole('link', { name: 'Playlists' }).getAttribute('aria-current')).toBe('page');
});

test('collapsing leaves icons with names/tooltips, and the state persists', () => {
  const { unmount } = renderAt('/');
  fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
  expect(screen.getByTestId('sidebar').getAttribute('data-collapsed')).toBe('true');
  const link = screen.getByRole('link', { name: 'Watch Later' });
  expect(link.getAttribute('title')).toBe('Watch Later');
  expect(link.textContent).toBe('');
  expect(localStorage.getItem(SIDEBAR_KEY)).toBe('collapsed');
  unmount();
  renderAt('/');
  expect(screen.getByTestId('sidebar').getAttribute('data-collapsed')).toBe('true');
  fireEvent.click(screen.getByRole('button', { name: 'Expand sidebar' }));
  expect(screen.getByTestId('sidebar').getAttribute('data-collapsed')).toBe('false');
});

test('the menu button opens an overlay panel that closes on Escape and on navigation', () => {
  renderAt('/');
  expect(screen.queryByTestId('mobile-menu')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
  const menu = screen.getByTestId('mobile-menu');
  fireEvent.keyDown(window, { key: 'Escape' });
  expect(screen.queryByTestId('mobile-menu')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
  fireEvent.click(within(screen.getByTestId('mobile-menu')).getByRole('link', { name: 'History' }));
  expect(screen.queryByTestId('mobile-menu')).toBeNull();
  expect(screen.getByTestId('where').textContent).toBe('/history');
  expect(menu).toBeTruthy();
});

test('search from any page navigates to the results page with the query', () => {
  renderAt('/history');
  fireEvent.change(screen.getByLabelText('Search all videos'), { target: { value: 'rust lang' } });
  fireEvent.submit(screen.getByRole('search'));
  expect(screen.getByTestId('where').textContent).toBe('/search?q=rust%20lang');
});

test('there is no Filters entry in the navigation', () => {
  renderAt('/');
  expect(screen.queryByRole('link', { name: /filters/i })).toBeNull();
});

test('the logo is a home link in the expanded rail, the collapsed rail and the mobile menu', () => {
  renderAt('/history');
  const home = () => screen.getAllByRole('link', { name: 'shan-tube home' });
  expect(home()[0].getAttribute('href')).toBe('/');
  expect(home()[0].textContent).toBe('shan-tube');
  fireEvent.click(home()[0]);
  expect(screen.getByTestId('where').textContent).toBe('/');

  fireEvent.click(screen.getByRole('link', { name: 'History' }));
  fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
  const compact = home()[0];
  expect(compact.textContent).toBe(''); // mark only
  expect(compact.getAttribute('title')).toBe('shan-tube home');
  fireEvent.click(compact);
  expect(screen.getByTestId('where').textContent).toBe('/');

  fireEvent.click(screen.getByRole('link', { name: 'History' }));
  fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
  fireEvent.click(within(screen.getByTestId('mobile-menu')).getByRole('link', { name: 'shan-tube home' }));
  expect(screen.getByTestId('where').textContent).toBe('/');
  expect(screen.queryByTestId('mobile-menu')).toBeNull();
});
