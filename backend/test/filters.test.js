import test from 'node:test';
import assert from 'node:assert/strict';
import { passesFilters } from '../src/filters.js';
import { DEFAULT_SETTINGS } from '../src/db.js';
import { makeApp, get, put } from './helpers.js';

const S = (o) => ({ ...DEFAULT_SETTINGS, ...o });
const v = (o) => ({ title: 'Hello', channel_title: 'Chan', duration_s: 600, ...o });

test('defaults hide nothing', () => {
  assert.equal(passesFilters(v({ duration_s: 5 }), S({})), true);
});
test('hide shorts by threshold', () => {
  assert.equal(passesFilters(v({ duration_s: 45 }), S({ hideShorts: true })), false);
  assert.equal(passesFilters(v({ duration_s: 181 }), S({ hideShorts: true })), true);
  assert.equal(passesFilters(v({ duration_s: 100 }), S({ hideShorts: true, shortsMaxSeconds: 60 })), true);
});
test('duration range', () => {
  assert.equal(passesFilters(v({ duration_s: 7200 }), S({ maxDurationSeconds: 1800 })), false);
  assert.equal(passesFilters(v({ duration_s: 100 }), S({ minDurationSeconds: 300 })), false);
  assert.equal(passesFilters(v({ duration_s: 600 }), S({ minDurationSeconds: 300, maxDurationSeconds: 1800 })), true);
});
test('blocked keywords, case-insensitive, title or channel', () => {
  assert.equal(passesFilters(v({ title: 'My Reaction video' }), S({ blockedKeywords: ['reaction'] })), false);
  assert.equal(passesFilters(v({ channel_title: 'ReactionTV' }), S({ blockedKeywords: ['reaction'] })), false);
  assert.equal(passesFilters(v({}), S({ blockedKeywords: ['reaction'] })), true);
});
test('settings API validates and persists', async () => {
  const { app } = makeApp();
  const r = await put(app, '/api/settings', { hideShorts: true, blockedKeywords: [' a ', 'a', ''], maxDurationSeconds: '1800', evil: 1 });
  const s = r.json();
  assert.equal(s.hideShorts, true);
  assert.deepEqual(s.blockedKeywords, ['a']);
  assert.equal(s.maxDurationSeconds, 1800);
  assert.equal('evil' in s, false);
  assert.equal((await get(app, '/api/settings')).json().hideShorts, true);
});

// Regression: ISSUE-001 — PUT /api/settings returned 500 when blockedKeywords was not an array
// Found by /qa on 2026-12-16
// Report: .gstack/qa-reports/run-20261216T134806Z/
test('settings: a non-array blockedKeywords is ignored, not a 500, and keeps the saved list', async () => {
  const { app } = makeApp();
  await put(app, '/api/settings', { blockedKeywords: ['keep'] });
  for (const bad of ['notarray', 42, { a: 1 }, true]) {
    const r = await put(app, '/api/settings', { blockedKeywords: bad });
    assert.equal(r.statusCode, 200, `blockedKeywords=${JSON.stringify(bad)}`);
    assert.deepEqual(r.json().blockedKeywords, ['keep']);
  }
});
