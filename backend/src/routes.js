import { getSettings, saveSettings } from './db.js';
import { InputError, resolveChannel } from './resolve.js';
import { YouTubeError } from './youtube.js';
import { passesFilters, sanitizeSettings } from './filters.js';
import { backfillDurations, queryFeed, refreshFeed } from './feed.js';

const SEARCH_TTL_MS = 10 * 60 * 1000;
const VIDEO_ID_RE = /^[\w-]{11}$/;

export function registerRoutes(app) {
  const { db, yt, fetchRss } = app.ctx;

  app.setErrorHandler((err, req, reply) => {
    if (err instanceof InputError) return reply.code(err.status).send({ error: err.message });
    if (err instanceof YouTubeError) return reply.code(err.status).send({ error: err.message, code: err.code });
    if (err.validation || err.statusCode === 400) return reply.code(400).send({ error: err.message });
    req.log.error(err);
    return reply.code(500).send({ error: 'Internal error' });
  });

  const videoRow = (id) =>
    db
      .prepare(`SELECT v.*, (w.video_id IS NOT NULL) AS watched FROM videos v LEFT JOIN watched w ON w.video_id = v.id WHERE v.id = ?`)
      .get(id);
  const withWatched = (r) => ({ ...r, watched: Boolean(r.watched) });

  async function ensureVideo(id) {
    if (!VIDEO_ID_RE.test(id || '')) throw new InputError('Invalid video id');
    const row = db.prepare('SELECT duration_s FROM videos WHERE id = ?').get(id);
    if (row) return;
    await backfillDurations(db, yt, [id]);
    if (!db.prepare('SELECT 1 FROM videos WHERE id = ?').get(id)) throw new InputError('Video not found', 404);
  }

  // ---- subscriptions ----
  app.get('/api/subscriptions', async () => db.prepare('SELECT * FROM channels ORDER BY title COLLATE NOCASE').all());

  app.post('/api/subscriptions', async (req, reply) => {
    const channel = await resolveChannel(yt, req.body?.input);
    const exists = db.prepare('SELECT 1 FROM channels WHERE id = ?').get(channel.id);
    if (exists) return reply.code(409).send({ error: `Already subscribed to ${channel.title}`, channel });
    db.prepare('INSERT INTO channels (id, title, handle, thumbnail, added_at) VALUES (?, ?, ?, ?, ?)').run(
      channel.id,
      channel.title,
      channel.handle,
      channel.thumbnail,
      Date.now(),
    );
    refreshFeed({ db, yt, fetchRss }).catch(() => {});
    return reply.code(201).send(channel);
  });

  app.delete('/api/subscriptions/:id', async (req, reply) => {
    const r = db.prepare('DELETE FROM channels WHERE id = ?').run(req.params.id);
    if (!r.changes) return reply.code(404).send({ error: 'Not subscribed' });
    return reply.code(204).send();
  });

  // ---- settings ----
  app.get('/api/settings', async () => getSettings(db));
  app.put('/api/settings', async (req) => saveSettings(db, sanitizeSettings(req.body || {})));

  // ---- feed ----
  app.get('/api/feed', async (req) => {
    const last = db.prepare("SELECT value FROM settings WHERE key = 'last_refresh'").get();
    return {
      videos: queryFeed(db, { limit: Number(req.query.limit) || 100, offset: Number(req.query.offset) || 0 }),
      lastRefresh: last ? Number(last.value) : null,
    };
  });
  app.post('/api/feed/refresh', async () => refreshFeed({ db, yt, fetchRss }));

  // ---- search ----
  app.get('/api/search', async (req) => {
    const q = String(req.query.q || '').trim();
    const order = req.query.order === 'date' ? 'date' : 'relevance';
    if (!q) throw new InputError('Enter a search term');
    const key = `${order}:${q.toLowerCase()}`;
    const hit = db.prepare('SELECT payload, created_at FROM search_cache WHERE cache_key = ?').get(key);
    let ids;
    let cached = false;
    if (hit && Date.now() - hit.created_at < SEARCH_TTL_MS) {
      ids = JSON.parse(hit.payload);
      cached = true;
    } else {
      ids = await yt.searchVideoIds(q, order);
      await backfillDurations(db, yt, ids);
      db.prepare(
        'INSERT INTO search_cache (cache_key, payload, created_at) VALUES (?, ?, ?) ON CONFLICT(cache_key) DO UPDATE SET payload = excluded.payload, created_at = excluded.created_at',
      ).run(key, JSON.stringify(ids), Date.now());
    }
    const settings = getSettings(db);
    const videos = ids
      .map(videoRow)
      .filter(Boolean)
      .map(withWatched)
      .filter((v) => passesFilters(v, settings));
    return { videos, cached };
  });

  // ---- videos & watched ----
  app.get('/api/videos/:id', async (req) => {
    await ensureVideo(req.params.id);
    let row = videoRow(req.params.id);
    if (row.description == null) {
      // Older rows predate descriptions: fetch once (part of the same 1-unit call) and cache.
      try {
        const d = (await yt.videoDetails([row.id])).get(row.id);
        if (d) {
          db.prepare('UPDATE videos SET description = ? WHERE id = ?').run(d.description ?? '', row.id);
          row = videoRow(row.id);
        }
      } catch {
        /* no key / quota: the page just omits the card */
      }
    }
    return withWatched(row);
  });

  app.put('/api/watched/:id', async (req, reply) => {
    await ensureVideo(req.params.id);
    db.prepare('INSERT INTO watched (video_id, watched_at) VALUES (?, ?) ON CONFLICT(video_id) DO UPDATE SET watched_at = excluded.watched_at').run(
      req.params.id,
      Date.now(),
    );
    return reply.code(204).send();
  });
  app.delete('/api/watched/:id', async (req, reply) => {
    db.prepare('DELETE FROM watched WHERE video_id = ?').run(req.params.id);
    return reply.code(204).send();
  });
  app.delete('/api/watched', async (req, reply) => {
    db.prepare('DELETE FROM watched').run();
    return reply.code(204).send();
  });
  app.get('/api/history', async () =>
    db
      .prepare(
        `SELECT v.*, 1 AS watched, w.watched_at FROM watched w JOIN videos v ON v.id = w.video_id ORDER BY w.watched_at DESC`,
      )
      .all()
      .map(withWatched),
  );

  // ---- lists (Watch Later is list id 1, kind watch_later) ----
  const listItems = (listId) =>
    db
      .prepare(
        `SELECT v.*, (w.video_id IS NOT NULL) AS watched, li.position
         FROM list_items li JOIN videos v ON v.id = li.video_id LEFT JOIN watched w ON w.video_id = v.id
         WHERE li.list_id = ? ORDER BY li.position`,
      )
      .all(listId)
      .map(withWatched);
  const getList = (id) => {
    const l = db.prepare('SELECT * FROM lists WHERE id = ?').get(Number(id));
    if (!l) throw new InputError('List not found', 404);
    return l;
  };

  app.get('/api/lists', async () =>
    db
      .prepare(
        `SELECT l.id, l.name, l.kind, (SELECT COUNT(*) FROM list_items WHERE list_id = l.id) AS count
         FROM lists l ORDER BY (l.kind = 'watch_later') DESC, l.created_at`,
      )
      .all(),
  );
  app.post('/api/lists', async (req, reply) => {
    const name = String(req.body?.name || '').trim();
    if (!name) throw new InputError('Playlist name required');
    const r = db.prepare("INSERT INTO lists (name, kind, created_at) VALUES (?, 'playlist', ?)").run(name, Date.now());
    return reply.code(201).send({ id: r.lastInsertRowid, name, kind: 'playlist', count: 0 });
  });
  app.get('/api/lists/:id', async (req) => {
    const list = getList(req.params.id);
    return { ...list, items: listItems(list.id) };
  });
  app.patch('/api/lists/:id', async (req) => {
    const list = getList(req.params.id);
    if (list.kind === 'watch_later') throw new InputError('Watch Later cannot be renamed');
    const name = String(req.body?.name || '').trim();
    if (!name) throw new InputError('Playlist name required');
    db.prepare('UPDATE lists SET name = ? WHERE id = ?').run(name, list.id);
    return { ...list, name };
  });
  app.delete('/api/lists/:id', async (req, reply) => {
    const list = getList(req.params.id);
    if (list.kind === 'watch_later') throw new InputError('Watch Later cannot be deleted');
    db.prepare('DELETE FROM lists WHERE id = ?').run(list.id);
    return reply.code(204).send();
  });
  app.post('/api/lists/:id/items', async (req, reply) => {
    const list = getList(req.params.id);
    const videoId = req.body?.videoId;
    await ensureVideo(videoId);
    if (db.prepare('SELECT 1 FROM list_items WHERE list_id = ? AND video_id = ?').get(list.id, videoId)) {
      return reply.code(200).send({ added: false });
    }
    const pos = db.prepare('SELECT COALESCE(MAX(position), -1) + 1 AS p FROM list_items WHERE list_id = ?').get(list.id).p;
    db.prepare('INSERT INTO list_items (list_id, video_id, position, added_at) VALUES (?, ?, ?, ?)').run(list.id, videoId, pos, Date.now());
    return reply.code(201).send({ added: true });
  });
  app.delete('/api/lists/:id/items/:videoId', async (req, reply) => {
    const list = getList(req.params.id);
    db.prepare('DELETE FROM list_items WHERE list_id = ? AND video_id = ?').run(list.id, req.params.videoId);
    return reply.code(204).send();
  });
  app.put('/api/lists/:id/order', async (req, reply) => {
    const list = getList(req.params.id);
    const ids = req.body?.videoIds;
    if (!Array.isArray(ids)) throw new InputError('videoIds array required');
    const current = new Set(listItems(list.id).map((v) => v.id));
    if (ids.length !== current.size || !ids.every((i) => current.has(i)) || new Set(ids).size !== ids.length) {
      throw new InputError('videoIds must contain exactly the items in the list');
    }
    const up = db.prepare('UPDATE list_items SET position = ? WHERE list_id = ? AND video_id = ?');
    db.transaction(() => ids.forEach((id, i) => up.run(i, list.id, id)))();
    return reply.code(204).send();
  });
}
