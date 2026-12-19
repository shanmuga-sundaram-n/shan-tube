import { getSettings } from './db.js';
import { passesFilters } from './filters.js';

const upsertVideo = (db) =>
  db.prepare(`INSERT INTO videos (id, channel_id, channel_title, title, published_at, duration_s, thumbnail, description)
    VALUES (@id, @channelId, @channelTitle, @title, @publishedAt, @durationS, @thumbnail, @description)
    ON CONFLICT(id) DO UPDATE SET title = excluded.title, channel_title = excluded.channel_title,
      thumbnail = COALESCE(excluded.thumbnail, videos.thumbnail),
      published_at = COALESCE(excluded.published_at, videos.published_at),
      duration_s = COALESCE(videos.duration_s, excluded.duration_s),
      description = COALESCE(excluded.description, videos.description)`);

/** Ensure every id has a cached duration; one videos.list call per 50 uncached ids. */
export async function backfillDurations(db, yt, ids) {
  if (!ids.length) return;
  const missing = ids.filter((id) => {
    const r = db.prepare('SELECT duration_s FROM videos WHERE id = ?').get(id);
    return !r || r.duration_s == null;
  });
  if (!missing.length) return;
  const details = await yt.videoDetails(missing);
  const up = upsertVideo(db);
  db.transaction(() => {
    for (const d of details.values()) up.run({ description: null, ...d });
  })();
}

let refreshing = null;

/** Fetch RSS for all channels, store videos, backfill durations. Returns {errors}. */
export function refreshFeed({ db, yt, fetchRss }) {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    const channels = db.prepare('SELECT id, title FROM channels').all();
    const errors = [];
    const fresh = [];
    const up = upsertVideo(db);
    await Promise.all(
      channels.map(async (ch) => {
        try {
          const feed = await fetchRss(ch.id);
          db.transaction(() => {
            for (const v of feed.videos) {
              up.run({ description: null, ...v, durationS: null });
              fresh.push(v.id);
            }
          })();
        } catch (e) {
          errors.push({ channelId: ch.id, channelTitle: ch.title, error: e.message });
        }
      }),
    );
    try {
      await backfillDurations(db, yt, fresh);
    } catch (e) {
      errors.push({ channelId: null, channelTitle: null, error: `Durations unavailable: ${e.message}` });
    }
    db.prepare("INSERT INTO settings (key, value) VALUES ('last_refresh', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(
      String(Date.now()),
    );
    return { errors };
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

export function queryFeed(db, { limit = 100, offset = 0 } = {}) {
  const settings = getSettings(db);
  const rows = db
    .prepare(
      `SELECT v.*, (w.video_id IS NOT NULL) AS watched
       FROM videos v
       JOIN channels c ON c.id = v.channel_id
       LEFT JOIN watched w ON w.video_id = v.id
       ORDER BY v.published_at DESC`,
    )
    .all();
  const filtered = rows
    .filter((r) => !(settings.hideWatched && r.watched))
    .filter((r) => passesFilters(r, settings))
    .map((r) => ({ ...r, watched: Boolean(r.watched) }));
  return filtered.slice(offset, offset + limit);
}
