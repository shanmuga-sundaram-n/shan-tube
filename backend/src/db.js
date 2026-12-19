import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const SCHEMA = `
CREATE TABLE IF NOT EXISTS channels (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  handle TEXT,
  thumbnail TEXT,
  added_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS videos (
  id TEXT PRIMARY KEY,
  channel_id TEXT,
  channel_title TEXT,
  title TEXT NOT NULL,
  published_at INTEGER,
  duration_s INTEGER,
  thumbnail TEXT
);
CREATE INDEX IF NOT EXISTS idx_videos_channel ON videos(channel_id, published_at DESC);
CREATE TABLE IF NOT EXISTS watched (
  video_id TEXT PRIMARY KEY,
  watched_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS lists (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'playlist',
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS list_items (
  list_id INTEGER NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
  video_id TEXT NOT NULL,
  position INTEGER NOT NULL,
  added_at INTEGER NOT NULL,
  PRIMARY KEY (list_id, video_id)
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS search_cache (
  cache_key TEXT PRIMARY KEY,
  payload TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
`;

export function openDb(file = ':memory:') {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(SCHEMA);
  // Additive migration: video descriptions (null = not fetched yet, '' = none).
  if (!db.prepare("SELECT 1 FROM pragma_table_info('videos') WHERE name = 'description'").get()) {
    db.exec('ALTER TABLE videos ADD COLUMN description TEXT');
  }
  // Fixed Watch Later list.
  db.prepare(
    `INSERT INTO lists (id, name, kind, created_at)
     SELECT 1, 'Watch Later', 'watch_later', ? WHERE NOT EXISTS (SELECT 1 FROM lists WHERE kind = 'watch_later')`,
  ).run(Date.now());
  return db;
}

export const DEFAULT_SETTINGS = {
  hideShorts: false,
  shortsMaxSeconds: 180,
  minDurationSeconds: null,
  maxDurationSeconds: null,
  blockedKeywords: [],
  hideWatched: false,
};

export function getSettings(db) {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get('app');
  return { ...DEFAULT_SETTINGS, ...(row ? JSON.parse(row.value) : {}) };
}

export function saveSettings(db, patch) {
  const next = { ...getSettings(db), ...patch };
  db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(
    'app',
    JSON.stringify(next),
  );
  return next;
}
