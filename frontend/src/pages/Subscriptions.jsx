import React, { useCallback, useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { api } from '../api.js';
import { EmptyState, ErrorMsg } from '../components/Status.jsx';
import { IconButton } from '../components/Icon.jsx';
import { Page } from '../components/AppShell.jsx';

export default function Subscriptions() {
  const [subs, setSubs] = useState(null);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const load = useCallback(() => api('/subscriptions').then(setSubs), []);
  useEffect(() => {
    load();
  }, [load]);

  const add = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api('/subscriptions', { method: 'POST', body: { input } });
      setInput('');
      load();
    } catch (err) {
      setError(err.message);
    }
  };
  const remove = async (id) => {
    await api(`/subscriptions/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <Page className="max-w-3xl">
      <h1 className="mb-6 text-2xl">Subscriptions</h1>
      <form onSubmit={add} className="mb-4 flex gap-2">
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Channel URL, @handle or channel id" aria-label="Channel" className="field min-w-0 flex-1" />
        <IconButton icon={Plus} label="Add channel" type="submit" className="btn btn-primary px-4">Add</IconButton>
      </form>
      <ErrorMsg error={error} />
      {subs &&
        (subs.length === 0 ? (
          <EmptyState illustration="shelf" title="No channels yet.">Add a channel above by URL, @handle or id.</EmptyState>
        ) : (
          <ul className="fade-in divide-y divide-line rounded-card border border-line bg-surface">
            {subs.map((c) => (
              <li key={c.id} className="flex items-center gap-3 px-4 py-3">
                {c.thumbnail && <img src={c.thumbnail} alt="" className="h-8 w-8 rounded-full" />}
                <div className="min-w-0 flex-1">
                  <p className="truncate">{c.title}</p>
                  <p className="truncate text-xs text-muted">{c.handle || c.id}</p>
                </div>
                <IconButton icon={X} label={`Remove ${c.title}`} onClick={() => remove(c.id)} className="btn p-1.5" />
              </li>
            ))}
          </ul>
        ))}
    </Page>
  );
}
