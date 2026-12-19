import React from 'react';
import { render, waitFor, cleanup } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import Player, { PLAYER_HOST, PLAYER_VARS } from './Player.jsx';

afterEach(cleanup);

function fakeApi() {
  const created = [];
  class FakePlayer {
    constructor(el, opts) {
      this.opts = opts;
      this.destroyed = false;
      created.push(this);
    }
    destroy() {
      this.destroyed = true;
    }
  }
  return { created, loadApi: () => Promise.resolve({ Player: FakePlayer }) };
}

test('uses youtube-nocookie.com, no autoplay, no related', async () => {
  const { created, loadApi } = fakeApi();
  render(<Player videoId="abc12345678" loadApi={loadApi} />);
  await waitFor(() => expect(created.length).toBe(1));
  const o = created[0].opts;
  expect(o.host).toBe('https://www.youtube-nocookie.com');
  expect(PLAYER_HOST).toBe('https://www.youtube-nocookie.com');
  expect(o.videoId).toBe('abc12345678');
  expect(o.playerVars.autoplay).toBe(0);
  expect(o.playerVars.rel).toBe(0);
  expect(PLAYER_VARS.autoplay).toBe(0);
});

test('ENDED triggers onEnded', async () => {
  const { created, loadApi } = fakeApi();
  const onEnded = vi.fn();
  render(<Player videoId="abc12345678" loadApi={loadApi} onEnded={onEnded} />);
  await waitFor(() => expect(created.length).toBe(1));
  created[0].opts.events.onStateChange({ data: 1 });
  expect(onEnded).not.toHaveBeenCalled();
  created[0].opts.events.onStateChange({ data: 0 });
  expect(onEnded).toHaveBeenCalledTimes(1);
});

test('embed errors 101/150 trigger onEmbedBlocked, others onError', async () => {
  const { created, loadApi } = fakeApi();
  const onEmbedBlocked = vi.fn();
  const onError = vi.fn();
  render(<Player videoId="abc12345678" loadApi={loadApi} onEmbedBlocked={onEmbedBlocked} onError={onError} />);
  await waitFor(() => expect(created.length).toBe(1));
  created[0].opts.events.onError({ data: 150 });
  created[0].opts.events.onError({ data: 101 });
  created[0].opts.events.onError({ data: 5 });
  expect(onEmbedBlocked).toHaveBeenCalledTimes(2);
  expect(onError).toHaveBeenCalledWith(5);
});

test('unmount destroys the player', async () => {
  const { created, loadApi } = fakeApi();
  const { unmount } = render(<Player videoId="abc12345678" loadApi={loadApi} />);
  await waitFor(() => expect(created.length).toBe(1));
  unmount();
  expect(created[0].destroyed).toBe(true);
});
