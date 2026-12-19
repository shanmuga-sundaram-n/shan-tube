/** Shared by feed and search. `video` needs title, channel_title/channelTitle, duration_s/durationS. */
export function isShort(durationS, settings) {
  return durationS != null && durationS <= settings.shortsMaxSeconds;
}

export function passesFilters(video, settings) {
  const dur = video.duration_s ?? video.durationS ?? null;
  if (settings.hideShorts && isShort(dur, settings)) return false;
  if (dur != null) {
    if (settings.minDurationSeconds != null && dur < settings.minDurationSeconds) return false;
    if (settings.maxDurationSeconds != null && dur > settings.maxDurationSeconds) return false;
  }
  const hay = `${video.title || ''} ${video.channel_title ?? video.channelTitle ?? ''}`.toLowerCase();
  for (const kw of settings.blockedKeywords || []) {
    const k = String(kw).trim().toLowerCase();
    if (k && hay.includes(k)) return false;
  }
  return true;
}

export function sanitizeSettings(patch) {
  const out = {};
  const num = (v) => (v === null || v === '' || v === undefined ? null : Math.max(0, Math.floor(Number(v))));
  if ('hideShorts' in patch) out.hideShorts = Boolean(patch.hideShorts);
  if ('hideWatched' in patch) out.hideWatched = Boolean(patch.hideWatched);
  if ('shortsMaxSeconds' in patch) out.shortsMaxSeconds = num(patch.shortsMaxSeconds) ?? 180;
  if ('minDurationSeconds' in patch) out.minDurationSeconds = num(patch.minDurationSeconds);
  if ('maxDurationSeconds' in patch) out.maxDurationSeconds = num(patch.maxDurationSeconds);
  if (Array.isArray(patch.blockedKeywords) || patch.blockedKeywords === null) {
    out.blockedKeywords = [...new Set((patch.blockedKeywords || []).map((k) => String(k).trim()).filter(Boolean))];
  }
  for (const [k, v] of Object.entries(out)) if (Number.isNaN(v)) delete out[k];
  return out;
}
