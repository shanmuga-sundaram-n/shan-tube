import { openDb } from '../src/db.js';
import { buildApp } from '../src/app.js';

export const CH_A = 'UCaaaaaaaaaaaaaaaaaaaaaa';
export const CH_B = 'UCbbbbbbbbbbbbbbbbbbbbbb';

export function fakeYt(overrides = {}) {
  const calls = { videoDetails: [], searchVideoIds: 0 };
  const durations = overrides.durations || {};
  const yt = {
    calls,
    async channelByHandle(h) {
      if (h === '@a') return { id: CH_A, title: 'Chan A', handle: '@a', thumbnail: null };
      if (h === '@b') return { id: CH_B, title: 'Chan B', handle: '@b', thumbnail: null };
      return null;
    },
    async channelById(id) {
      return id === CH_A ? { id, title: 'Chan A', handle: '@a', thumbnail: null } : null;
    },
    async searchChannels() {
      return [];
    },
    async videoDetails(ids) {
      calls.videoDetails.push(ids);
      const m = new Map();
      for (const id of ids) {
        m.set(id, {
          id,
          title: `Title ${id}`,
          channelId: CH_A,
          channelTitle: 'Chan A',
          publishedAt: 1000,
          thumbnail: null,
          durationS: durations[id] ?? 600,
          description: `About ${id}`,
        });
      }
      return m;
    },
    async searchVideoIds(q, order) {
      calls.searchVideoIds++;
      if (overrides.searchError) throw overrides.searchError;
      return overrides.searchIds || ['sss00000001', 'sss00000002'];
    },
  };
  return yt;
}

export function vid(id, channelId, publishedAt, title = `T ${id}`) {
  return { id, channelId, channelTitle: channelId === CH_A ? 'Chan A' : 'Chan B', title, publishedAt, thumbnail: null };
}

export function makeApp({ yt = fakeYt(), feeds = {} } = {}) {
  const db = openDb();
  const fetchRss = async (channelId) => {
    const f = feeds[channelId];
    if (f instanceof Error) throw f;
    return { channelTitle: channelId, videos: f || [] };
  };
  const app = buildApp({ config: { apiKey: 'k' }, db, yt, fetchRss });
  return { app, db, yt };
}

export const post = (app, url, payload) => app.inject({ method: 'POST', url, payload });
export const put = (app, url, payload) => app.inject({ method: 'PUT', url, payload });
export const get = (app, url) => app.inject({ method: 'GET', url });
export const del = (app, url) => app.inject({ method: 'DELETE', url });
