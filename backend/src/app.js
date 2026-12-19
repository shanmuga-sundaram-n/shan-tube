import Fastify from 'fastify';
import { registerRoutes } from './routes.js';

// Single extension point for auth if the app is ever hosted beyond localhost.
export function requireAuth() {}

export function buildApp({ config, db, yt, fetchRss, logger = false }) {
  const app = Fastify({ logger });
  app.decorate('ctx', { config, db, yt, fetchRss });
  app.addHook('onRequest', async (req) => requireAuth(req));
  app.get('/api/health', async () => ({ ok: true, hasApiKey: Boolean(config.apiKey) }));
  if (db) registerRoutes(app);
  return app;
}
