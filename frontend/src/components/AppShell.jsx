import React, { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Clock, History, Library, ListVideo, Menu, PanelLeftClose, PanelLeftOpen, Search, Settings, Users, X } from 'lucide-react';
import { api } from '../api.js';
import { Icon, IconButton } from './Icon.jsx';
import { useLists } from './useLists.js';
import Logo from './Logo.jsx';

export const SIDEBAR_KEY = 'shan-tube-sidebar';

export const NAV = [
  { to: '/', label: 'Feed', icon: Library, end: true },
  { to: '/subscriptions', label: 'Subscriptions', icon: Users },
  { to: '/watch-later', label: 'Watch Later', icon: Clock },
  { to: '/lists', label: 'Playlists', icon: ListVideo },
  { to: '/history', label: 'History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const readCollapsed = () => {
  try {
    return localStorage.getItem(SIDEBAR_KEY) === 'collapsed';
  } catch {
    return false;
  }
};

const AVATARS = ['#D4A657', '#7FA88B', '#A9B4D0', '#D9A38F', '#C9B99A'];
const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

const linkCls = (collapsed) => ({ isActive }) =>
  `relative flex min-h-11 items-center gap-3 rounded-control px-3 text-sm transition-colors duration-fast before:absolute before:bottom-2 before:left-0 before:top-2 before:w-[3px] before:rounded-full ${
    isActive ? 'bg-raised font-medium text-ink before:bg-accent' : 'text-muted hover:bg-raised hover:text-ink'
  } ${collapsed ? 'justify-center' : ''}`;

function NavLinkItem({ item, collapsed, onNavigate, count }) {
  const { to, label, icon, end } = item;
  return (
    <NavLink to={to} end={end} aria-label={label} title={collapsed ? label : undefined} onClick={onNavigate} className={linkCls(collapsed)}>
      <Icon as={icon} />
      {!collapsed && <span>{label}</span>}
      {!collapsed && count > 0 && <span className="num ml-auto font-mono text-xs text-muted">{count}</span>}
    </NavLink>
  );
}

function SidebarBody({ collapsed, onNavigate }) {
  const lists = useLists();
  const [channels, setChannels] = useState([]);
  useEffect(() => {
    api('/subscriptions').then((c) => setChannels(Array.isArray(c) ? c : [])).catch(() => {});
  }, []);
  const later = lists.find((l) => l.kind === 'watch_later');
  const settings = NAV.find((n) => n.to === '/settings');
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-7 overflow-y-auto px-3">
      <nav aria-label="Main" className="flex flex-col gap-0.5">
        {NAV.filter((n) => n !== settings).map((item) => (
          <NavLinkItem key={item.to} item={item} collapsed={collapsed} onNavigate={onNavigate} count={item.to === '/watch-later' ? later?.count : 0} />
        ))}
      </nav>
      {!collapsed && channels.length > 0 && (
        <section aria-labelledby="channels-h" className="flex flex-col gap-1.5">
          <h2 id="channels-h" className="px-3 font-sans text-xs font-semibold uppercase tracking-[0.08em] text-muted">Channels</h2>
          <ul className="flex flex-col">
            {channels.slice(0, 12).map((c, i) => (
              <li key={c.id}>
                <NavLink to="/subscriptions" onClick={onNavigate} className="flex min-h-10 items-center gap-3 rounded-control px-3 text-sm text-ink/80 hover:bg-raised hover:text-ink">
                  <span aria-hidden="true" style={{ background: AVATARS[i % AVATARS.length] }} className="flex h-[26px] w-[26px] flex-none items-center justify-center rounded-full text-[11px] font-semibold text-[#0F1115]">
                    {initials(c.title)}
                  </span>
                  <span className="truncate">{c.title}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </section>
      )}
      <nav aria-label="Settings" className="mt-auto">
        <NavLinkItem item={settings} collapsed={collapsed} onNavigate={onNavigate} />
      </nav>
    </div>
  );
}

export function TopSearch() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const { pathname } = useLocation();
  const [q, setQ] = useState(pathname === '/search' ? params.get('q') || '' : '');
  const submit = (e) => {
    e.preventDefault();
    if (q.trim()) nav(`/search?q=${encodeURIComponent(q.trim())}`);
  };
  return (
    <form onSubmit={submit} role="search" className="relative w-full max-w-sm">
      <Icon as={Search} size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label="Search all videos"
        placeholder="Search videos"
        className="field w-full py-1.5 pl-9 text-sm"
      />
    </form>
  );
}

/** Centers page content: max 1440px, 32px padding. */
export const Page = ({ children, className = '' }) => (
  <div className={`mx-auto w-full max-w-content px-page py-8 ${className}`}>{children}</div>
);

export default function AppShell({ children }) {
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem(SIDEBAR_KEY, next ? 'collapsed' : 'expanded');
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="flex min-h-screen">
      <aside
        data-testid="sidebar"
        data-collapsed={collapsed}
        className="sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-bg py-7 transition-[width] duration-fast md:flex"
        style={{ width: collapsed ? 'var(--sidebar-w-collapsed)' : 'var(--sidebar-w)' }}
      >
        <div className={`mb-7 flex items-center ${collapsed ? 'flex-col gap-3' : 'justify-between px-5'}`}>
          <Logo compact={collapsed} />
          <IconButton
            icon={collapsed ? PanelLeftOpen : PanelLeftClose}
            label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={toggle}
            className="rounded-control p-1.5 text-muted hover:bg-raised hover:text-ink"
          />
        </div>
        <SidebarBody collapsed={collapsed} />
      </aside>

      {open && (
        <div className="fixed inset-0 z-30 md:hidden">
          <button aria-label="Close menu" className="absolute inset-0 bg-theater/60" onClick={() => setOpen(false)} />
          <aside data-testid="mobile-menu" className="fade-in relative h-full w-64 border-r border-line bg-bg py-4">
            <div className="mb-6 flex items-center justify-between px-5">
              <Logo onNavigate={() => setOpen(false)} />
              <IconButton icon={X} label="Close menu" onClick={() => setOpen(false)} className="rounded-control p-1.5 text-muted hover:bg-raised hover:text-ink" />
            </div>
            <SidebarBody collapsed={false} onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className={`sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-bg/95 px-4 py-2.5 backdrop-blur md:px-page ${pathname === '/' ? 'md:hidden' : ''}`}>
          <IconButton icon={Menu} label="Open menu" onClick={() => setOpen(true)} className="rounded-control p-1.5 text-muted hover:bg-raised hover:text-ink md:hidden" />
          <TopSearch />
        </header>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
