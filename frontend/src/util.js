export function formatDuration(s) {
  if (s == null) return '';
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

export function timeAgo(ms) {
  if (!ms) return '';
  const d = (Date.now() - ms) / 1000;
  const units = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [name, secs] of units) {
    if (d >= secs) {
      const n = Math.floor(d / secs);
      return `${n} ${name}${n > 1 ? 's' : ''} ago`;
    }
  }
  return 'just now';
}

export const thumbUrl = (v) => v.thumbnail || `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`;

const sameDay = (a, b) => a.toDateString() === b.toDateString();

/** "Today", "Yesterday", or "Mon 14 Dec" (with the year when it isn't this year). */
export function dayLabel(ms, now = Date.now()) {
  const d = new Date(ms);
  const n = new Date(now);
  if (sameDay(d, n)) return 'Today';
  if (sameDay(d, new Date(n.getFullYear(), n.getMonth(), n.getDate() - 1))) return 'Yesterday';
  const opts = { weekday: 'short', day: 'numeric', month: 'short', ...(d.getFullYear() !== n.getFullYear() && { year: 'numeric' }) };
  return d.toLocaleDateString('en-GB', opts).replace(',', '');
}

/** Local clock time such as "14:05". */
export const clockTime = (ms) => new Date(ms).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

/** Groups videos (already newest first) into [{label, videos}] by upload day. */
export function groupByDay(videos, now = Date.now()) {
  const groups = [];
  for (const v of videos) {
    const label = v.published_at ? dayLabel(v.published_at, now) : 'Date unknown';
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.videos.push(v);
    else groups.push({ label, videos: [v] });
  }
  return groups;
}
