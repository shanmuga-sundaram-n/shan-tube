import test from 'node:test';
import assert from 'node:assert/strict';
import { parseChannelInput, InputError } from '../src/resolve.js';
import { makeApp, post, get, del, CH_A } from './helpers.js';

test('parseChannelInput forms', () => {
  assert.deepEqual(parseChannelInput(CH_A), { type: 'id', value: CH_A });
  assert.deepEqual(parseChannelInput('@somehandle'), { type: 'handle', value: '@somehandle' });
  assert.deepEqual(parseChannelInput('https://www.youtube.com/@somehandle/videos'), { type: 'handle', value: '@somehandle' });
  assert.deepEqual(parseChannelInput(`https://www.youtube.com/channel/${CH_A}`), { type: 'id', value: CH_A });
  assert.deepEqual(parseChannelInput('youtube.com/c/Legacy'), { type: 'legacy', value: 'Legacy' });
  assert.deepEqual(parseChannelInput('https://www.youtube.com/user/Old'), { type: 'legacy', value: 'Old' });
  assert.throws(() => parseChannelInput(''), InputError);
  assert.throws(() => parseChannelInput('https://example.com/x/y'), InputError);
  assert.throws(() => parseChannelInput('https://www.youtube.com/watch?v=abc'), InputError);
});

test('add by handle, list, dedupe, remove', async () => {
  const { app } = makeApp();
  const r = await post(app, '/api/subscriptions', { input: '@a' });
  assert.equal(r.statusCode, 201);
  assert.equal((await get(app, '/api/subscriptions')).json().length, 1);

  const dup = await post(app, '/api/subscriptions', { input: `https://www.youtube.com/channel/${CH_A}` });
  assert.equal(dup.statusCode, 409);
  assert.match(dup.json().error, /Already subscribed/);
  assert.equal((await get(app, '/api/subscriptions')).json().length, 1);

  assert.equal((await del(app, `/api/subscriptions/${CH_A}`)).statusCode, 204);
  assert.equal((await get(app, '/api/subscriptions')).json().length, 0);
});

test('unresolvable input saves nothing', async () => {
  const { app } = makeApp();
  const r = await post(app, '/api/subscriptions', { input: '@nobody' });
  assert.equal(r.statusCode, 404);
  assert.equal((await get(app, '/api/subscriptions')).json().length, 0);
});

test('subscriptions persist across app restarts on the same DB file', async () => {
  const os = await import('node:os');
  const path = await import('node:path');
  const fs = await import('node:fs');
  const { openDb } = await import('../src/db.js');
  const { buildApp } = await import('../src/app.js');
  const { fakeYt } = await import('./helpers.js');
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'st-')), 'x.db');
  const mk = () => buildApp({ config: { apiKey: 'k' }, db: openDb(file), yt: fakeYt(), fetchRss: async () => ({ videos: [] }) });
  const a = mk();
  await post(a, '/api/subscriptions', { input: '@a' });
  const b = mk();
  assert.equal((await get(b, '/api/subscriptions')).json().length, 1);
});
