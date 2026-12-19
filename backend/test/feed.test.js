import test from 'node:test';
import assert from 'node:assert/strict';
import { makeApp, fakeYt, vid, post, get, put, del, CH_A, CH_B } from './helpers.js';

async function setup(opts) {
  const ctx = makeApp(opts);
  await post(ctx.app, '/api/subscriptions', { input: '@a' });
  if (opts?.both) await post(ctx.app, '/api/subscriptions', { input: '@b' });
  await ctx.app.inject({ method: 'POST', url: '/api/feed/refresh' }); // awaits shared in-flight refresh
  return ctx;
}

test('feed is newest first across channels, only subscribed', async () => {
  const feeds = {
    [CH_A]: [vid('aaa00000001', CH_A, 1000), vid('aaa00000003', CH_A, 3000)],
    [CH_B]: [vid('bbb00000002', CH_B, 2000)],
  };
  const { app } = await setup({ feeds, both: true });
  const ids = (await get(app, '/api/feed')).json().videos.map((v) => v.id);
  assert.deepEqual(ids, ['aaa00000003', 'bbb00000002', 'aaa00000001']);

  await del(app, `/api/subscriptions/${CH_B}`);
  const after = (await get(app, '/api/feed')).json().videos.map((v) => v.id);
  assert.deepEqual(after, ['aaa00000003', 'aaa00000001']);
});

test('durations are cached: second refresh makes no videoDetails call', async () => {
  const yt = fakeYt();
  const feeds = { [CH_A]: [vid('aaa00000001', CH_A, 1000)] };
  const { app } = await setup({ yt, feeds });
  const first = yt.calls.videoDetails.length;
  assert.ok(first >= 1);
  await app.inject({ method: 'POST', url: '/api/feed/refresh' });
  assert.equal(yt.calls.videoDetails.length, first);
});

test('one failing channel does not break the feed', async () => {
  const feeds = { [CH_A]: [vid('aaa00000001', CH_A, 1000)], [CH_B]: new Error('boom') };
  const ctx = makeApp({ feeds });
  await post(ctx.app, '/api/subscriptions', { input: '@a' });
  await post(ctx.app, '/api/subscriptions', { input: '@b' });
  const r = await post(ctx.app, '/api/feed/refresh');
  assert.equal(r.json().errors.some((e) => e.channelId === CH_B), true);
  assert.deepEqual((await get(ctx.app, '/api/feed')).json().videos.map((v) => v.id), ['aaa00000001']);
});

test('filters and hide-watched apply to feed', async () => {
  const feeds = {
    [CH_A]: [
      vid('aaa00000001', CH_A, 3000, 'Long one'),
      vid('aaa00000002', CH_A, 2000, 'A short'),
      vid('aaa00000003', CH_A, 1000, 'Reaction time'),
    ],
  };
  const yt = fakeYt({ durations: { aaa00000002: 40 } });
  const { app } = await setup({ yt, feeds });
  const ids = async () => (await get(app, '/api/feed')).json().videos.map((v) => v.id);
  assert.equal((await ids()).length, 3);

  await put(app, '/api/settings', { hideShorts: true });
  assert.deepEqual(await ids(), ['aaa00000001', 'aaa00000003']);
  await put(app, '/api/settings', { blockedKeywords: ['reaction'] });
  assert.deepEqual(await ids(), ['aaa00000001']);

  await put(app, '/api/settings', { hideShorts: false, blockedKeywords: [] });
  await put(app, '/api/watched/aaa00000001');
  assert.equal((await ids()).length, 3); // shown (marked watched) unless hidden
  assert.equal((await get(app, '/api/feed')).json().videos[0].watched, true);
  await put(app, '/api/settings', { hideWatched: true });
  assert.deepEqual(await ids(), ['aaa00000002', 'aaa00000003']);
});
