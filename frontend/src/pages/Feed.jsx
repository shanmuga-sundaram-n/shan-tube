import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { api } from '../api.js';
import VideoCard, { VideoGrid } from '../components/VideoCard.jsx';
import { EmptyState, ErrorMsg } from '../components/Status.jsx';
import { IconButton } from '../components/Icon.jsx';
import { Page, TopSearch } from '../components/AppShell.jsx';
import { useLists } from '../components/useLists.js';

const FILTERS = [
  ['all', 'All', () => true],
  ['unwatched', 'Unwatched', (v) => !v.watched],
  ['long', 'Over 20 min', (v) => (v.duration_s || 0) > 20 * 60],
  ['today', 'Today', (v) => v.published_at && new Date(v.published_at).toDateString() === new Date().toDateString()],
];

export default function Feed() {
  const [filter, setFilter] = useState('all');
  const [videos, setVideos] = useState(null);
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lists = useLists();

  const load = useCallback(() => api('/feed').then((d) => setVideos(d.videos)).catch((e) => setError(e.message)), []);
  useEffect(() => {
    load();
  }, [load]);

  const shown = useMemo(() => {
    const test = FILTERS.find(([id]) => id === filter)[2];
    return (videos || []).filter(test);
  }, [videos, filter]);

  const refresh = async () => {
    setBusy(true);
    setError('');
    try {
      const r = await api('/feed/refresh', { method: 'POST' });
      setErrors(r.errors || []);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="text-[40px] leading-[1.15]">Your feed</h1>
          <p className="mt-1.5 text-muted">New videos from the channels you follow, newest first. Nothing else.</p>
        </div>
        <div className="flex w-full items-center gap-3 sm:w-auto">
          <div className="hidden w-80 max-w-full md:block"><TopSearch /></div>
          <IconButton icon={RefreshCw} label={busy ? 'Refreshing' : 'Refresh feed'} onClick={refresh} disabled={busy}>
            {busy ? 'Refreshing…' : 'Refresh'}
          </IconButton>
        </div>
      </div>
      <div role="group" aria-label="Filters" className="mb-7 flex flex-wrap items-center gap-2">
        {FILTERS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
            className={`min-h-9 rounded-full border px-4 text-sm transition-colors duration-fast ${
              filter === id ? 'border-accent bg-accent font-semibold text-bg' : 'border-line text-ink/80 hover:bg-raised'
            }`}
          >
            {label}
          </button>
        ))}
        <span className="ml-auto text-[13px] text-muted">Shorts hidden · Sorted by upload date</span>
      </div>
      <ErrorMsg error={error} />
      {errors.map((e, i) => (
        <ErrorMsg key={i} error={`${e.channelTitle || 'Feed'}: ${e.error}`} />
      ))}
      {videos === null ? null : videos.length === 0 ? (
        <EmptyState illustration="shelf" title="Your feed is quiet." to="/subscriptions" action="Add a channel">
          Add a channel to get started.
        </EmptyState>
      ) : (
        shown.length === 0 ? (
          <p className="text-muted">Nothing matches this filter.</p>
        ) : (
          <VideoGrid>
            {shown.map((v) => (
              <VideoCard key={v.id} video={v} lists={lists} onChange={load} layout="card" />
            ))}
          </VideoGrid>
        )
      )}
    </Page>
  );
}
