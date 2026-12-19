import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Info } from 'lucide-react';
import { afterEach, expect, test } from 'vitest';
import { EmptyState, ErrorMsg } from './Status.jsx';
import { IconButton } from './Icon.jsx';

afterEach(cleanup);

test('ErrorMsg is an alert with text and icon, and renders nothing without an error', () => {
  const { container, rerender } = render(<ErrorMsg error="" />);
  expect(container.firstChild).toBeNull();
  rerender(<ErrorMsg error="Quota used up" />);
  const alert = screen.getByRole('alert');
  expect(alert.textContent).toContain('Quota used up');
  expect(alert.querySelector('svg')).toBeTruthy();
  expect(alert.className).not.toMatch(/red/);
});

test('EmptyState shows message, illustration and a next-step link', () => {
  const { container } = render(
    <MemoryRouter>
      <EmptyState illustration="shelf" title="Your feed is quiet." to="/subscriptions" action="Add a channel">
        Add a channel to get started.
      </EmptyState>
    </MemoryRouter>,
  );
  expect(screen.getByText('Your feed is quiet.')).toBeTruthy();
  expect(container.querySelector('svg')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Add a channel' }).getAttribute('href')).toBe('/subscriptions');
});

test('IconButton exposes its accessible name and tooltip, with a 1.5px stroke icon', () => {
  render(<IconButton icon={Info} label="Add to Watch Later" />);
  const btn = screen.getByRole('button', { name: 'Add to Watch Later' });
  expect(btn.getAttribute('title')).toBe('Add to Watch Later');
  expect(btn.querySelector('svg').getAttribute('stroke-width')).toBe('1.5');
});
