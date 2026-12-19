import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Clock, Eye, EyeOff, ListPlus, Trash2 } from 'lucide-react';
import { api } from '../api.js';
import { clockTime, formatDuration, thumbUrl, timeAgo } from '../util.js';
import { Icon, IconButton } from './Icon.jsx';

const actionBtn =
  'rounded-control p-2 text-muted hover:bg-raised hover:text-ink focus-visible:bg-raised focus-visible:text-ink';

/** Small popover listing playlists. Closes on Escape and outside click. */
function PlaylistMenu({ lists, onPick, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && onClose();
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    ref.current?.querySelector('button')?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [onClose]);
  return (
    <div ref={ref} role="menu" aria-label="Add to playlist" className="fade-in absolute right-0 top-full z-10 mt-1 min-w-44 rounded-control border border-line bg-raised p-1 shadow-soft">
      {lists.length === 0 && <p className="px-3 py-2 text-sm text-muted">No playlists yet.</p>}
      {lists.map((l) => (
        <button key={l.id} role="menuitem" onClick={() => onPick(l.id)} className="block w-full rounded-control px-3 py-1.5 text-left text-sm hover:bg-surface focus-visible:bg-surface">
          {l.name}
        </button>
      ))}
    </div>
  );
}

/**
 * One row of the schedule. `when="time"` shows the upload clock time in its own
 * column (the feed groups rows by day); `when="ago"` puts "3 days ago" in the meta line.
 * `trailing` is an always-visible slot at the far right (list reordering).
 */
export default function VideoCard({ video, lists = [], onChange, listId, onRemove, when = 'ago', trailing, layout = 'row' }) {
  const [v, setV] = useState(video);
  const [msg, setMsg] = useState('');
  const [menu, setMenu] = useState(false);
  const flash = (m) => {
    setMsg(m);
    setTimeout(() => setMsg(''), 2000);
  };
  const toggleWatched = async () => {
    await api(`/watched/${v.id}`, { method: v.watched ? 'DELETE' : 'PUT' });
    setV({ ...v, watched: !v.watched });
    onChange?.();
  };
  const addTo = async (id) => {
    setMenu(false);
    const r = await api(`/lists/${id}/items`, { method: 'POST', body: { videoId: v.id } });
    flash(r.added ? 'Added' : 'Already there');
    onChange?.();
  };
  const watchLater = lists.find((l) => l.kind === 'watch_later');
  const playlists = lists.filter((l) => l.kind !== 'watch_later');
  const to = `/watch/${v.id}${listId ? `?list=${listId}` : ''}`;

  const actions = (
    <div className="quick-actions flex gap-1 opacity-0 transition-opacity duration-fast group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100">
      {watchLater && (
        <IconButton icon={Clock} label="Add to Watch Later" className={actionBtn} onClick={() => addTo(watchLater.id)} />
      )}
      <div className="relative">
        <IconButton icon={ListPlus} label="Add to playlist" className={actionBtn} aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)} />
        {menu && <PlaylistMenu lists={playlists} onPick={addTo} onClose={() => setMenu(false)} />}
      </div>
      <IconButton icon={v.watched ? EyeOff : Eye} label={v.watched ? 'Mark unwatched' : 'Mark watched'} className={actionBtn} onClick={toggleWatched} />
      {onRemove && <IconButton icon={Trash2} label="Remove from list" className={actionBtn} onClick={() => onRemove(v)} />}
    </div>
  );

  if (layout === 'card') {
    return (
      <article className="group relative flex flex-col gap-3">
        <div className="relative">
          <Link to={to} aria-label={v.title} className="thumb block overflow-hidden rounded-card bg-raised transition-[transform,box-shadow] duration-fast hover:-translate-y-0.5 hover:shadow-soft">
            <img src={thumbUrl(v)} alt="" loading="lazy" data-testid="thumb" className={`aspect-video w-full object-cover ${v.watched ? 'opacity-50' : ''}`} />
          </Link>
          {v.duration_s != null && (
            <span className="num pointer-events-none absolute bottom-2.5 right-2 rounded-[4px] bg-theater/80 px-1.5 py-px font-mono text-xs font-medium text-ink">
              {formatDuration(v.duration_s)}
            </span>
          )}
          {v.watched && (
            <span data-testid="watched-check" title="Watched" className="pointer-events-none absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-success text-bg">
              <Icon as={Check} size={14} aria-label="Watched" />
            </span>
          )}
          <div className="absolute right-1.5 top-1.5 rounded-control bg-theater/80 backdrop-blur">{actions}</div>
        </div>
        <div className="flex gap-3">
          <span aria-hidden="true" className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-accent text-xs font-semibold text-bg">
            {initials(v.channel_title)}
          </span>
          <div className="min-w-0">
            <Link to={to} className="line-clamp-2 break-words font-serif text-[17px] font-medium leading-snug text-ink hover:text-accent">
              {v.title}
            </Link>
            <p className="mt-1 truncate text-[13px] text-muted">
              {v.channel_title}{v.published_at ? ` · ${timeAgo(v.published_at)}` : ''}
            </p>
            <p role="status" className="text-xs text-success empty:hidden">{msg}</p>
          </div>
        </div>
      </article>
    );
  }

  // Grid, not flex: below `lg` the actions sit under the text so the title keeps its width.
  const cols = when === 'time'
    ? 'grid-cols-[8rem_minmax(0,1fr)] sm:grid-cols-[3rem_11rem_minmax(0,1fr)] lg:grid-cols-[3rem_11rem_minmax(0,1fr)_auto]'
    : 'grid-cols-[8rem_minmax(0,1fr)] sm:grid-cols-[11rem_minmax(0,1fr)] lg:grid-cols-[11rem_minmax(0,1fr)_auto]';
  return (
    <article className={`group relative grid items-start gap-x-4 gap-y-1 py-3 ${cols}`}>
      {when === 'time' && (
        <time className="num row-span-2 hidden w-12 pt-0.5 text-sm text-muted sm:block lg:row-span-1" dateTime={v.published_at ? new Date(v.published_at).toISOString() : undefined}>
          {v.published_at ? clockTime(v.published_at) : ''}
        </time>
      )}
      <div className="relative row-span-2 lg:row-span-1">
        <Link to={to} aria-label={v.title} className="block overflow-hidden rounded-card bg-raised">
          <img
            src={thumbUrl(v)}
            alt=""
            loading="lazy"
            data-testid="thumb"
            className={`aspect-video w-full object-cover ${v.watched ? 'opacity-50' : ''}`}
          />
        </Link>
        {v.duration_s != null && (
          <span className="num pointer-events-none absolute bottom-1.5 right-1.5 rounded-[4px] bg-theater/80 px-1.5 py-0.5 font-mono text-xs font-medium leading-none text-white">
            {formatDuration(v.duration_s)}
          </span>
        )}
        {v.watched && (
          <span data-testid="watched-check" title="Watched" className="pointer-events-none absolute bottom-1.5 left-1.5 rounded-full bg-surface p-1 text-success">
            <Icon as={Check} size={12} aria-label="Watched" />
          </span>
        )}
      </div>
      <div className="min-w-0">
        <Link to={to} className="line-clamp-2 break-words font-serif text-[17px] font-medium leading-snug text-ink hover:underline">
          {v.title}
        </Link>
        <p className="mt-1 truncate text-sm text-muted">
          {v.channel_title}
          {when === 'ago' && v.published_at ? ` · ${timeAgo(v.published_at)}` : ''}
        </p>
        <p role="status" className="text-xs text-success empty:hidden">{msg}</p>
      </div>
      <div className="col-start-2 flex items-start gap-1 sm:col-start-[-2] sm:col-end-[-1] lg:col-start-auto lg:col-end-auto">
        {actions}
        {trailing && <div className="flex gap-1 lg:flex-col">{trailing}</div>}
      </div>
    </article>
  );
}

const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

/** Responsive grid of `layout="card"` cards (the feed). */
export const VideoGrid = ({ children }) => (
  <div data-testid="video-grid" className="fade-in grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-x-6 gap-y-7">{children}</div>
);

/** A schedule: rows separated by hairlines, one video per row. */
export const VideoList = ({ children }) => (
  <div data-testid="video-grid" className="fade-in divide-y divide-line">{children}</div>
);
