import test from 'node:test';
import assert from 'node:assert/strict';
import { makeApp, fakeYt, get, put } from './helpers.js';
import { YouTubeError } from '../src/youtube.js';

test('search returns results and caches identical queries', async () => {
  const yt = fakeYt();
  const { app } = makeApp({ yt });
  const r1 = (await get(app, '/api/search?q=rust&order=date')).json();
  assert.equal(r1.videos.length, 2);
  assert.equal(r1.cached, false);
  const r2 = (await get(app, '/api/search?q=Rust&order=date')).json();
  assert.equal(r2.cached, true);
  assert.equal(yt.calls.searchVideoIds, 1);
  // different order is a different query
  await get(app, '/api/search?q=rust&order=relevance');
  assert.equal(yt.calls.searchVideoIds, 2);
});

test('search results honour filters and expose only results', async () => {
  const yt = fakeYt({ durations: { sss00000001: 30 } });
  const { app } = makeApp({ yt });
  await put(app, '/api/settings', { hideShorts: true });
  const r = (await get(app, '/api/search?q=x')).json();
  assert.deepEqual(Object.keys(r).sort(), ['cached', 'videos']);
  assert.deepEqual(r.videos.map((v) => v.id), ['sss00000002']);
});

test('empty query is rejected', async () => {
  const { app } = makeApp();
  assert.equal((await get(app, '/api/search?q=')).statusCode, 400);
});

test('quota exhaustion yields a clear 429', async () => {
  const yt = fakeYt({ searchError: new YouTubeError('quota gone', 'quota', 429) });
  const { app } = makeApp({ yt });
  const r = await get(app, '/api/search?q=x');
  assert.equal(r.statusCode, 429);
  assert.equal(r.json().code, 'quota');
  assert.equal((await get(app, '/api/health')).statusCode, 200);
});
