import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, Clock, Eye, EyeOff, ListPlus, RotateCcw } from 'lucide-react';
import { api } from '../api.js';
import Player from '../components/Player.jsx';
import { ErrorMsg } from '../components/Status.jsx';
import { Icon, IconButton } from '../components/Icon.jsx';
import { useLists } from '../components/useLists.js';
import { clockTime, formatDuration, thumbUrl, timeAgo } from '../util.js';

const stage = 'flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-xl border border-line bg-surface text-center text-ink';

/**
 * End slate. Replaces the player when a video finishes (so YouTube's end-screen
 * suggestions never render) and starts at the player's height, then settles.
 */
export function FinishedCard({ title, finishedAt, fromHeight, onReplay, onWatchLater, backTo, backLabel }) {
  return (
    <div
      data-testid="finished"
      className="slate-in flex min-h-72 w-full flex-col justify-end gap-6 rounded-xl border border-line bg-surface p-6 text-ink md:p-10"
      style={fromHeight ? { '--from-h': `${fromHeight}px` } : undefined}
    >
      <div className="max-w-2xl">
        {title && <p className="line-clamp-2 font-serif text-2xl font-medium leading-tight tracking-tight">{title}</p>}
        <p className="mt-2 text-muted">
          Finished at <span className="num">{finishedAt}</span>. Nothing plays next.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link to={backTo} className="btn btn-primary">
          <Icon as={ArrowLeft} size={16} />
          {backLabel}
        </Link>
        {onWatchLater && <IconButton icon={Clock} label="Add to Watch Later" onClick={onWatchLater}>Add to Watch Later</IconButton>}
        <IconButton icon={RotateCcw} label="Replay" onClick={onReplay}>Replay</IconButton>
      </div>
    </div>
  );
}

/** Collapsible description; links are plain text (no auto-linking of untrusted markup). */
function Description({ text }) {
  const [open, setOpen] = useState(false);
  const long = text.length > 280 || text.split('\n').length > 4;
  return (
    <div data-testid="description" className="rounded-xl border border-line bg-surface px-5 py-4">
      <p className={`max-w-[72ch] whitespace-pre-line break-words text-ink/80 ${open ? '' : 'line-clamp-3'}`}>{text}</p>
      {long && (
        <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="mt-2 min-h-9 text-sm font-medium text-accent hover:underline">
          {open ? 'Show less' : 'Show full description'}
        </button>
      )}
    </div>
  );
}

const SHORTCUTS = [
  ['Space', 'Play or pause'],
  ['J / L', 'Back or forward 10 seconds'],
  ['F', 'Fullscreen'],
  ['W', 'Add to Watch Later'],
];
const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
const pill = 'inline-flex min-h-11 items-center gap-2 rounded-control border border-line bg-surface px-4 text-sm text-ink transition-colors duration-fast hover:bg-raised disabled:opacity-60';

export default function Watch({ PlayerComponent = Player }) {
  const { id } = useParams();
  const [params] = useSearchParams();
  const listId = params.get('list');
  const [video, setVideo] = useState(null);
  const [queue, setQueue] = useState({ name: '', items: [] });
  const [phase, setPhase] = useState('playing'); // playing | ended | blocked
  const [replayKey, setReplayKey] = useState(0);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [ended, setEnded] = useState({ at: '', height: 0 });
  const stageRef = useRef(null);
  const lists = useLists();
  const watchLater = lists.find((l) => l.kind === 'watch_later');

  useEffect(() => {
    setPhase('playing');
    setVideo(null);
    setMsg('');
    api(`/videos/${id}`).then(setVideo).catch((e) => setError(e.message));
  }, [id]);

  const queueId = listId || watchLater?.id;
  useEffect(() => {
    if (!queueId) return;
    api(`/lists/${queueId}`)
      .then((l) => setQueue({ name: l?.name || '', items: (l?.items || []).filter((v) => v.id !== id).slice(0, 6) }))
      .catch(() => {});
  }, [queueId, id]);

  const toggleWatched = async () => {
    await api(`/watched/${id}`, { method: video.watched ? 'DELETE' : 'PUT' });
    setVideo({ ...video, watched: !video.watched });
  };
  const addTo = async (lid) => {
    if (!lid) return;
    const r = await api(`/lists/${lid}/items`, { method: 'POST', body: { videoId: id } });
    setMsg(r.added ? 'Added' : 'Already there');
  };

  // W adds to Watch Later (the other shortcuts belong to the YouTube player itself).
  useEffect(() => {
    const onKey = (e) => {
      if (e.key.toLowerCase() !== 'w' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || !watchLater) return;
      addTo(watchLater.id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const backTo = listId ? `/lists/${listId}` : '/';
  const backLabel = listId ? 'Back to list' : 'Back to feed';

  return (
    <section data-testid="watch" className="mx-auto w-full max-w-content px-4 py-8 md:px-page">
      <Link to={backTo} className="-ml-1 mb-5 inline-flex min-h-11 items-center gap-2 rounded-control pl-1 pr-3 text-sm font-medium text-muted hover:text-accent">
        <Icon as={ArrowLeft} size={18} />
        {backLabel}
      </Link>
      <div className="flex w-full flex-wrap items-start gap-8">
        <main className="flex min-w-0 flex-[999_1_640px] flex-col gap-5">
          <div ref={stageRef} className="w-full">
            {phase === 'playing' && (
              <PlayerComponent
                key={`${id}-${replayKey}`}
                videoId={id}
                onEnded={() => {
                  setEnded({ at: clockTime(Date.now()), height: stageRef.current?.offsetHeight || 0 });
                  setPhase('ended');
                }}
                onEmbedBlocked={() => setPhase('blocked')}
              />
            )}
            {phase === 'ended' && (
              <FinishedCard
                title={video?.title}
                finishedAt={ended.at}
                fromHeight={ended.height}
                onReplay={() => { setReplayKey((k) => k + 1); setPhase('playing'); }}
                onWatchLater={watchLater ? () => addTo(watchLater.id) : undefined}
                backTo={backTo}
                backLabel={backLabel}
              />
            )}
            {phase === 'blocked' && (
              <div className={stage}>
                <p>The owner doesn't allow this video to be embedded.</p>
                <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noreferrer noopener" className="btn">Watch on YouTube</a>
              </div>
            )}
          </div>
          <ErrorMsg error={error} />
          {video && (
            <div className="fade-in flex flex-col gap-5">
              <h1 className="mt-1 text-[32px] leading-tight">{video.title}</h1>
              <div className="flex flex-wrap items-center gap-4">
                <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-full bg-accent font-semibold text-bg">{initials(video.channel_title)}</span>
                <div>
                  <div className="font-semibold">{video.channel_title}</div>
                  <div className="text-[13px] text-muted">{video.published_at ? `Uploaded ${timeAgo(video.published_at)}` : ''}</div>
                </div>
                <div className="ml-auto flex flex-wrap items-center gap-2">
                  {watchLater && (
                    <IconButton icon={Clock} label="Add to Watch Later" onClick={() => addTo(watchLater.id)} className="inline-flex min-h-11 items-center gap-2 rounded-control border border-accent bg-accent px-4 text-sm font-semibold text-bg hover:opacity-90">
                      Watch Later
                    </IconButton>
                  )}
                  <label className={`${pill} relative`}>
                    <Icon as={ListPlus} size={16} />
                    <select aria-label="Add to list" value="" onChange={(e) => addTo(e.target.value)} className="max-w-[12rem] cursor-pointer appearance-none truncate bg-transparent pr-1 text-ink focus:outline-none">
                      <option value="">Add to playlist</option>
                      {lists.map((l) => (<option key={l.id} value={l.id}>{l.name}</option>))}
                    </select>
                  </label>
                  <IconButton icon={video.watched ? EyeOff : Check} label={video.watched ? 'Mark unwatched' : 'Mark watched'} onClick={toggleWatched} className={pill}>
                    {video.watched ? 'Mark unwatched' : 'Mark watched'}
                  </IconButton>
                  <span role="status" className="text-sm text-success empty:hidden">{msg}</span>
                </div>
              </div>
              {video.description?.trim() && <Description text={video.description.trim()} />}
            </div>
          )}
        </main>
        <aside aria-label="Your queue" className="flex min-w-0 max-w-full flex-[1_1_300px] flex-col gap-5">
          {queue.items.length > 0 && (
            <div className="flex flex-col gap-3.5 rounded-xl border border-line bg-surface p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-lg">Your {queue.name || 'list'}</h2>
                <span className="text-xs text-muted">Your list</span>
              </div>
              {queue.items.map((q) => (
                <Link key={q.id} to={`/watch/${q.id}${listId ? `?list=${listId}` : ''}`} className="flex gap-3 text-ink">
                  <span className="relative aspect-video w-[120px] flex-none overflow-hidden rounded-lg bg-raised">
                    <img src={thumbUrl(q)} alt="" loading="lazy" className="h-full w-full object-cover" />
                    {q.duration_s != null && <span className="num absolute bottom-1 right-1 rounded-[3px] bg-theater/80 px-1 font-mono text-[11px]">{formatDuration(q.duration_s)}</span>}
                  </span>
                  <span className="min-w-0">
                    <span className="line-clamp-2 block font-serif text-[15px] leading-snug">{q.title}</span>
                    <span className="mt-0.5 block truncate text-xs text-muted">{q.channel_title}</span>
                  </span>
                </Link>
              ))}
            </div>
          )}
          <div className="flex flex-col gap-2.5 rounded-xl border border-dashed border-line p-5">
            <h2 className="font-sans text-[13px] font-semibold uppercase tracking-[0.08em] text-muted">Shortcuts</h2>
            {SHORTCUTS.map(([k, label]) => (
              <div key={k} className="flex items-center gap-3 text-sm text-ink/80">
                <kbd className="min-w-11 rounded-md border border-line bg-raised px-2 py-px text-center font-mono text-xs text-ink">{k}</kbd>
                {label}
              </div>
            ))}
          </div>
          <p className="text-[13px] text-muted">No related videos. When this one ends, the player stops.</p>
        </aside>
      </div>
    </section>
  );
}
