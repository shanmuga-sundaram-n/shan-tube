import React from 'react';
import { Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell.jsx';
import Feed from './pages/Feed.jsx';
import Search from './pages/Search.jsx';
import Subscriptions from './pages/Subscriptions.jsx';
import Watch from './pages/Watch.jsx';
import { ListDetail, ListsIndex, WatchLater } from './pages/Lists.jsx';
import History from './pages/History.jsx';
import Settings from './pages/Settings.jsx';

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Feed />} />
        <Route path="/search" element={<Search />} />
        <Route path="/subscriptions" element={<Subscriptions />} />
        <Route path="/watch/:id" element={<Watch />} />
        <Route path="/watch-later" element={<WatchLater />} />
        <Route path="/lists" element={<ListsIndex />} />
        <Route path="/lists/:id" element={<ListDetail />} />
        <Route path="/history" element={<History />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </AppShell>
  );
}
