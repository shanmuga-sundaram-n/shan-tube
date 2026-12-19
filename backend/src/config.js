import path from 'node:path';

export function loadConfig(env = process.env) {
  return {
    apiKey: env.YOUTUBE_API_KEY || '',
    port: Number(env.PORT) || 3001,
    host: env.HOST || '127.0.0.1',
    dbPath: env.DB_PATH || path.resolve(process.cwd(), '../data/shan-tube.db'),
    refreshMinutes: env.REFRESH_MINUTES === undefined ? 30 : Number(env.REFRESH_MINUTES),
  };
}
