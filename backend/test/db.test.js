import test from 'node:test';
import assert from 'node:assert/strict';
import { openDb, getSettings, saveSettings } from '../src/db.js';

test('fresh DB has all tables and default settings', () => {
  const db = openDb();
  const names = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map((r) => r.name);
  for (const t of ['channels', 'videos', 'watched', 'lists', 'list_items', 'settings', 'search_cache']) {
    assert.ok(names.includes(t), `missing ${t}`);
  }
  assert.equal(getSettings(db).hideShorts, false);
  assert.equal(db.prepare("SELECT COUNT(*) c FROM lists WHERE kind='watch_later'").get().c, 1);
});

test('settings persist and merge', () => {
  const db = openDb();
  saveSettings(db, { hideShorts: true });
  saveSettings(db, { blockedKeywords: ['x'] });
  const s = getSettings(db);
  assert.equal(s.hideShorts, true);
  assert.deepEqual(s.blockedKeywords, ['x']);
});
