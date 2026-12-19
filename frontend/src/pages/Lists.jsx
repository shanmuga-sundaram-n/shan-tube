import React, { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../api.js';
import VideoCard, { VideoList } from '../components/VideoCard.jsx';
import { EmptyState, ErrorMsg } from '../components/Status.jsx';
import { IconButton } from '../components/Icon.jsx';
import { Page } from '../components/AppShell.jsx';
import { useLists } from '../components/useLists.js';

export function ListsIndex() {
  const [lists, setLists] = useState(null);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const load = useCallback(() => api('/lists').then(setLists), []);
  useEffect(() => {
    load();
  }, [load]);
  const create = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api('/lists', { method: 'POST', body: { name } });
      setName('');
      load();
    } catch (err) {
      setError(err.message);
    }
  };
  const playlists = (lists || []).filter((l) => l.kind !== 'watch_later');
  return (
    <Page className="max-w-3xl">
      <h1 className="mb-6 text-2xl">Playlists</h1>
      <form onSubmit={create} className="mb-4 flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New playlist name" aria-label="Playlist name" className="field min-w-0 flex-1" />
        <IconButton icon={Plus} label="Create playlist" type="submit" className="btn btn-primary px-4">Create</IconButton>
      </form>
      <ErrorMsg error={error} />
      {lists &&
        (playlists.length === 0 ? (
          <EmptyState illustration="stack" title="No playlists yet.">Name one above, then add videos from any card.</EmptyState>
        ) : (
          <ul className="fade-in divide-y divide-line rounded-card border border-line bg-surface">
            {playlists.map((l) => (
              <li key={l.id}>
                <Link to={`/lists/${l.id}`} className="flex justify-between gap-3 px-4 py-3 hover:bg-raised">
                  <span className="min-w-0 break-words font-medium">{l.name}</span>
                  <span className="num text-sm text-muted">{l.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        ))}
    </Page>
  );
}

/** Watch Later lives at its own sidebar destination; this resolves its list id. */
export function WatchLater() {
  const [id, setId] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api('/lists')
      .then((ls) => setId(ls.find((l) => l.kind === 'watch_later')?.id ?? null))
      .catch((e) => setError(e.message));
  }, []);
  if (error) return <Page><ErrorMsg error={error} /></Page>;
  if (id === null) return null;
  return <ListDetail listId={id} />;
}

export function ListDetail({ listId }) {
  const params = useParams();
  const id = listId ?? params.id;
  const nav = useNavigate();
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const lists = useLists();
  const load = useCallback(() => api(`/lists/${id}`).then(setList).catch((e) => setError(e.message)), [id]);
  useEffect(() => {
    load();
  }, [load]);

  const move = async (idx, dir) => {
    const ids = list.items.map((v) => v.id);
    const j = idx + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[idx], ids[j]] = [ids[j], ids[idx]];
    await api(`/lists/${id}/order`, { method: 'PUT', body: { videoIds: ids } });
    load();
  };
  const remove = async (v) => {
    await api(`/lists/${id}/items/${v.id}`, { method: 'DELETE' });
    load();
  };
  const rename = async () => {
    const name = window.prompt('Rename playlist', list.name);
    if (name) {
      await api(`/lists/${id}`, { method: 'PATCH', body: { name } });
      load();
    }
  };
  const del = async () => {
    if (window.confirm(`Delete "${list.name}"?`)) {
      await api(`/lists/${id}`, { method: 'DELETE' });
      nav('/lists');
    }
  };

  if (error) return <Page><ErrorMsg error={error} /></Page>;
  if (!list) return null;
  const fixed = list.kind === 'watch_later';
  if (fixed && !listId) return <Navigate to="/watch-later" replace />;
  return (
    <Page>
      <div className="mb-6 flex items-center gap-2">
        <h1 className="min-w-0 flex-1 break-words text-2xl">{list.name}</h1>
        {!fixed && (
          <>
            <IconButton icon={Pencil} label="Rename playlist" onClick={rename}>Rename</IconButton>
            <IconButton icon={Trash2} label="Delete playlist" onClick={del}>Delete</IconButton>
          </>
        )}
      </div>
      {list.items.length === 0 ? (
        fixed ? (
          <EmptyState illustration="clock" title="Nothing saved for later.">Use the clock on any video card to keep it here.</EmptyState>
        ) : (
          <EmptyState illustration="stack" title="This playlist is empty.">Use "Add to playlist" on any video card.</EmptyState>
        )
      ) : (
        <VideoList>
          {list.items.map((v, i) => (
            <VideoCard
              key={v.id}
              video={v}
              lists={lists}
              listId={id}
              onRemove={remove}
              onChange={load}
              trailing={
                <>
                  <IconButton icon={ArrowUp} label="Move up" onClick={() => move(i, -1)} disabled={i === 0} className="btn p-1" />
                  <IconButton icon={ArrowDown} label="Move down" onClick={() => move(i, 1)} disabled={i === list.items.length - 1} className="btn p-1" />
                </>
              }
            />
          ))}
        </VideoList>
      )}
    </Page>
  );
}
