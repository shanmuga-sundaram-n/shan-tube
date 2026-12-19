import test from 'node:test';
import assert from 'node:assert/strict';
import { createYouTubeClient, parseDuration, YouTubeError } from '../src/youtube.js';
import { parseFeed } from '../src/rss.js';
import { SAMPLE_FEED } from './fixtures.js';

const jsonRes = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });

test('parseDuration', () => {
  assert.equal(parseDuration('PT45S'), 45);
  assert.equal(parseDuration('PT1H2M3S'), 3723);
  assert.equal(parseDuration('PT10M'), 600);
  assert.equal(parseDuration('P0D'), 0);
  assert.equal(parseDuration('junk'), null);
});

test('videoDetails batches by 50', async () => {
  const calls = [];
  const yt = createYouTubeClient({
    apiKey: 'k',
    fetchImpl: async (url) => {
      calls.push(url);
      const ids = url.searchParams.get('id').split(',');
      return jsonRes({ items: ids.map((id) => ({ id, snippet: { title: id }, contentDetails: { duration: 'PT1M' } })) });
    },
  });
  const ids = Array.from({ length: 120 }, (_, i) => `v${i}`);
  const map = await yt.videoDetails(ids);
  assert.equal(calls.length, 3);
  assert.equal(map.size, 120);
  assert.equal(map.get('v5').durationS, 60);
});

test('quota error is mapped', async () => {
  const yt = createYouTubeClient({
    apiKey: 'k',
    fetchImpl: async () => jsonRes({ error: { message: 'x', errors: [{ reason: 'quotaExceeded' }] } }, 403),
  });
  await assert.rejects(yt.searchVideoIds('a'), (e) => e instanceof YouTubeError && e.code === 'quota' && e.status === 429);
});

test('missing key is reported', async () => {
  const yt = createYouTubeClient({ apiKey: '' });
  await assert.rejects(yt.channelByHandle('@a'), (e) => e.code === 'no_key');
});

test('channelByHandle uses forHandle', async () => {
  let seen;
  const yt = createYouTubeClient({
    apiKey: 'k',
    fetchImpl: async (url) => {
      seen = url;
      return jsonRes({ items: [{ id: 'UC1', snippet: { title: 'T', customUrl: '@t', thumbnails: { default: { url: 'u' } } } }] });
    },
  });
  const ch = await yt.channelByHandle('t');
  assert.equal(seen.searchParams.get('forHandle'), '@t');
  assert.equal(ch.id, 'UC1');
});

test('parseFeed reads entries', () => {
  const f = parseFeed(SAMPLE_FEED);
  assert.equal(f.videos.length, 2);
  assert.equal(f.videos[0].id, 'vid00000001');
  assert.equal(f.videos[0].title, 'First & Best');
  assert.equal(f.videos[0].channelId, 'UCtest0000000000000000AA');
  assert.equal(f.videos[0].publishedAt, Date.parse('2025-01-02T10:00:00+00:00'));
});
