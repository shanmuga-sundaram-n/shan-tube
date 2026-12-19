import React, { useCallback, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { api } from '../api.js';
import VideoCard, { VideoList } from '../components/VideoCard.jsx';
import { EmptyState } from '../components/Status.jsx';
import { IconButton } from '../components/Icon.jsx';
import { Page } from '../components/AppShell.jsx';
import { useLists } from '../components/useLists.js';

export default function History() {
  const [videos, setVideos] = useState(null);
  const lists = useLists();
  const load = useCallback(() => api('/history').then(setVideos), []);
  useEffect(() => {
    load();
  }, [load]);
  const clear = async () => {
    if (window.confirm('Clear all watched history?')) {
      await api('/watched', { method: 'DELETE' });
      load();
    }
  };
  return (
    <Page>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl">History</h1>
        {videos?.length > 0 && <IconButton icon={Trash2} label="Clear history" onClick={clear}>Clear all</IconButton>}
      </div>
      {videos &&
        (videos.length === 0 ? (
          <EmptyState illustration="clock" title="Nothing watched yet.">Videos you mark as watched will rest here.</EmptyState>
        ) : (
          <VideoList>
            {videos.map((v) => (
              <VideoCard key={`${v.id}-${v.watched}`} video={v} lists={lists} onChange={load} />
            ))}
          </VideoList>
        ))}
    </Page>
  );
}
