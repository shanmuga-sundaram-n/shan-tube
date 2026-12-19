import test from 'node:test';
import assert from 'node:assert/strict';
import { makeApp, post, get, put, del } from './helpers.js';

const V1 = 'vvv00000001';
const V2 = 'vvv00000002';
const V3 = 'vvv00000003';

test('watched mark, history order, unmark, clear', async () => {
  const { app } = makeApp();
  await put(app, `/api/watched/${V1}`);
  await new Promise((r) => setTimeout(r, 5));
  await put(app, `/api/watched/${V2}`);
  assert.deepEqual((await get(app, '/api/history')).json().map((v) => v.id), [V2, V1]);
  assert.equal((await get(app, `/api/videos/${V1}`)).json().watched, true);
  await del(app, `/api/watched/${V1}`);
  assert.equal((await get(app, `/api/videos/${V1}`)).json().watched, false);
  await del(app, '/api/watched');
  assert.equal((await get(app, '/api/history')).json().length, 0);
});

test('invalid video id rejected', async () => {
  const { app } = makeApp();
  assert.equal((await put(app, '/api/watched/bad')).statusCode, 400);
});

test('Watch Later add/remove/persist, no duplicates', async () => {
  const { app } = makeApp();
  const lists = (await get(app, '/api/lists')).json();
  assert.equal(lists[0].kind, 'watch_later');
  const wl = lists[0].id;
  assert.equal((await post(app, `/api/lists/${wl}/items`, { videoId: V1 })).statusCode, 201);
  assert.equal((await post(app, `/api/lists/${wl}/items`, { videoId: V1 })).json().added, false);
  assert.equal((await get(app, `/api/lists/${wl}`)).json().items.length, 1);
  await del(app, `/api/lists/${wl}/items/${V1}`);
  assert.equal((await get(app, `/api/lists/${wl}`)).json().items.length, 0);
  assert.equal((await del(app, `/api/lists/${wl}`)).statusCode, 400);
});

test('playlist create, rename, fill, reorder, delete', async () => {
  const { app } = makeApp();
  const created = (await post(app, '/api/lists', { name: 'Study' })).json();
  const id = created.id;
  for (const v of [V1, V2, V3]) await post(app, `/api/lists/${id}/items`, { videoId: v });
  assert.deepEqual((await get(app, `/api/lists/${id}`)).json().items.map((i) => i.id), [V1, V2, V3]);

  const ok = await put(app, `/api/lists/${id}/order`, { videoIds: [V3, V1, V2] });
  assert.equal(ok.statusCode, 204);
  assert.deepEqual((await get(app, `/api/lists/${id}`)).json().items.map((i) => i.id), [V3, V1, V2]);
  assert.equal((await put(app, `/api/lists/${id}/order`, { videoIds: [V1] })).statusCode, 400);

  const ren = await app.inject({ method: 'PATCH', url: `/api/lists/${id}`, payload: { name: 'Learn' } });
  assert.equal(ren.json().name, 'Learn');
  assert.equal((await del(app, `/api/lists/${id}`)).statusCode, 204);
  assert.equal((await get(app, `/api/lists/${id}`)).statusCode, 404);
});
