import { XMLParser } from 'fast-xml-parser';

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_' });

export function parseFeed(xml) {
  const feed = parser.parse(xml).feed;
  if (!feed) throw new Error('Not an Atom feed');
  const entries = [].concat(feed.entry || []);
  return {
    channelTitle: feed.title,
    videos: entries.map((e) => ({
      id: e['yt:videoId'],
      channelId: e['yt:channelId'],
      channelTitle: e.author?.name || feed.title,
      title: e.title,
      publishedAt: Date.parse(e.published),
      thumbnail: e['media:group']?.['media:thumbnail']?.['@_url'] || null,
    })),
  };
}

export async function fetchChannelFeed(channelId, { fetchImpl = fetch, timeoutMs = 10000 } = {}) {
  const url = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;
  const res = await fetchImpl(url, { signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) throw new Error(`RSS ${res.status} for ${channelId}`);
  return parseFeed(await res.text());
}
