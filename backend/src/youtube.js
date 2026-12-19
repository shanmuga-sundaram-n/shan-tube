const BASE = 'https://www.googleapis.com/youtube/v3';

export class YouTubeError extends Error {
  constructor(message, code, status = 502) {
    super(message);
    this.code = code; // 'quota' | 'no_key' | 'api'
    this.status = status;
  }
}

export function parseDuration(iso) {
  const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso || '');
  if (!m) return null;
  const [, d = 0, h = 0, mi = 0, s = 0] = m.map((x) => (x === undefined ? undefined : Number(x)));
  return d * 86400 + h * 3600 + mi * 60 + s;
}

export function createYouTubeClient({ apiKey, fetchImpl = fetch }) {
  async function call(endpoint, params) {
    if (!apiKey) throw new YouTubeError('YOUTUBE_API_KEY is not set in .env', 'no_key', 503);
    const url = new URL(`${BASE}/${endpoint}`);
    for (const [k, v] of Object.entries({ ...params, key: apiKey })) {
      if (v !== undefined && v !== null) url.searchParams.set(k, v);
    }
    const res = await fetchImpl(url);
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      const reason = body?.error?.errors?.[0]?.reason || '';
      if (reason === 'quotaExceeded' || reason === 'rateLimitExceeded' || reason === 'dailyLimitExceeded') {
        throw new YouTubeError('YouTube API quota exhausted. It resets daily (Pacific time).', 'quota', 429);
      }
      throw new YouTubeError(body?.error?.message || `YouTube API error ${res.status}`, 'api');
    }
    return body;
  }

  const toChannel = (item) => ({
    id: item.id?.channelId || item.id,
    title: item.snippet?.title,
    handle: item.snippet?.customUrl || null,
    thumbnail: item.snippet?.thumbnails?.default?.url || null,
  });

  return {
    async channelByHandle(handle) {
      const h = handle.startsWith('@') ? handle : `@${handle}`;
      const body = await call('channels', { part: 'snippet', forHandle: h });
      return body.items?.[0] ? toChannel(body.items[0]) : null;
    },
    async channelById(id) {
      const body = await call('channels', { part: 'snippet', id });
      return body.items?.[0] ? toChannel(body.items[0]) : null;
    },
    async searchChannels(q) {
      const body = await call('search', { part: 'snippet', type: 'channel', q, maxResults: 5 });
      return (body.items || []).map(toChannel);
    },
    /** videos.list in batches of 50 (1 quota unit each). Returns Map id -> {durationS, ...}. */
    async videoDetails(ids) {
      const out = new Map();
      for (let i = 0; i < ids.length; i += 50) {
        const batch = ids.slice(i, i + 50);
        const body = await call('videos', { part: 'contentDetails,snippet', id: batch.join(',') });
        for (const it of body.items || []) {
          out.set(it.id, {
            id: it.id,
            title: it.snippet?.title,
            channelId: it.snippet?.channelId,
            channelTitle: it.snippet?.channelTitle,
            publishedAt: Date.parse(it.snippet?.publishedAt) || null,
            thumbnail: it.snippet?.thumbnails?.medium?.url || it.snippet?.thumbnails?.default?.url || null,
            durationS: parseDuration(it.contentDetails?.duration),
            description: it.snippet?.description ?? '',
          });
        }
      }
      return out;
    },
    /** search.list costs 100 units. Returns video ids in result order. */
    async searchVideoIds(q, order = 'relevance') {
      const body = await call('search', {
        part: 'snippet',
        type: 'video',
        q,
        order: order === 'date' ? 'date' : 'relevance',
        maxResults: 25,
      });
      return (body.items || []).map((i) => i.id?.videoId).filter(Boolean);
    },
  };
}
