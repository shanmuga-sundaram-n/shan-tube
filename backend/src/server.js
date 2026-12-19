import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fastifyStatic from '@fastify/static';
import { loadConfig } from './config.js';
import { openDb } from './db.js';
import { createYouTubeClient } from './youtube.js';
import { fetchChannelFeed } from './rss.js';
import { buildApp } from './app.js';
import { refreshFeed } from './feed.js';

const config = loadConfig();
const db = openDb(config.dbPath);
const yt = createYouTubeClient({ apiKey: config.apiKey });
const fetchRss = (id) => fetchChannelFeed(id);
const app = buildApp({ config, db, yt, fetchRss, logger: { level: 'info' } });

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../frontend/dist');
if (fs.existsSync(dist)) {
  await app.register(fastifyStatic, { root: dist });
  app.setNotFoundHandler((req, reply) => {
    if (req.url.startsWith('/api/')) return reply.code(404).send({ error: 'Not found' });
    return reply.sendFile('index.html');
  });
}

if (!config.apiKey) app.log.warn('YOUTUBE_API_KEY is not set: search, handle lookup and durations are disabled.');
await app.listen({ port: config.port, host: config.host });

if (config.refreshMinutes > 0) {
  setInterval(() => refreshFeed({ db, yt, fetchRss }).catch((e) => app.log.warn(e.message)), config.refreshMinutes * 60_000).unref();
}
