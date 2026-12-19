import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search as SearchIcon } from 'lucide-react';
import { api } from '../api.js';
import VideoCard, { VideoList } from '../components/VideoCard.jsx';
import { EmptyState, ErrorMsg } from '../components/Status.jsx';
import { IconButton } from '../components/Icon.jsx';
import { Page } from '../components/AppShell.jsx';
import { useLists } from '../components/useLists.js';

export default function Search() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [order, setOrder] = useState(params.get('order') || 'relevance');
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const lists = useLists();
  const lastRun = useRef('');

  const exec = async (query, ord) => {
    lastRun.current = `${query}|${ord}`;
    setError('');
    try {
      setResults((await api(`/search?q=${encodeURIComponent(query)}&order=${ord}`)).videos);
    } catch (err) {
      setResults(null);
      setError(err.message);
    }
  };

  const run = (e) => {
    e?.preventDefault();
    setParams({ q, order });
    return exec(q, order);
  };

  // A query arriving from the top bar (or the URL) runs automatically once.
  const urlQ = params.get('q') || '';
  const urlOrder = params.get('order') || 'relevance';
  useEffect(() => {
    if (!urlQ || lastRun.current === `${urlQ}|${urlOrder}`) return;
    setQ(urlQ);
    setOrder(urlOrder);
    exec(urlQ, urlOrder);
  }, [urlQ, urlOrder]);

  return (
    <Page>
      <h1 className="mb-6 text-2xl">Search</h1>
      <form onSubmit={run} className="mb-6 flex flex-wrap gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search videos" aria-label="Search" className="field min-w-0 flex-1" />
        <select value={order} onChange={(e) => setOrder(e.target.value)} aria-label="Sort by" className="field">
          <option value="relevance">Relevance</option>
          <option value="date">Upload date</option>
        </select>
        <IconButton icon={SearchIcon} label="Run search" type="submit" className="btn btn-primary px-4">Search</IconButton>
      </form>
      <ErrorMsg error={error} />
      {results &&
        (results.length === 0 ? (
          <EmptyState illustration="magnifier" title="Nothing found.">Try different words, or sort by upload date.</EmptyState>
        ) : (
          <VideoList>
            {results.map((v) => (
              <VideoCard key={v.id} video={v} lists={lists} />
            ))}
          </VideoList>
        ))}
    </Page>
  );
}
