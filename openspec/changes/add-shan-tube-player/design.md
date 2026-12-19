# Design

## Context

Greenfield, single-user, run locally. See proposal.md for motivation. Constraints: official YouTube embeds/APIs only, API key never in frontend, SQLite storage, RSS for the feed.

```
 Browser (React/Vite/Tailwind)
        | /api/*  (same origin via Vite proxy / static serve)
        v
 Node API (Fastify) --- SQLite (better-sqlite3)
        |
        +--> youtube.com/feeds/videos.xml?channel_id=...   (no key)
        +--> YouTube Data API v3 (key from .env)
               channels.list(forHandle) 1u | videos.list 1u/50 | search.list 100u
 Browser iframe --> youtube-nocookie.com/embed  (IFrame Player API)
```

## Goals / Non-Goals

**Goals:** zero recommendation surface; minimal quota use; simple local setup (`npm install && npm run dev`).

**Non-Goals:** multi-user, auth, public hosting, offline playback, importing Google subscriptions, mobile app.

## Decisions

- **Node + Fastify + better-sqlite3 over FastAPI.** Same language as the frontend, one toolchain, synchronous SQLite is simple for one user.
- **Monorepo with `frontend/` and `backend/`**, root scripts run both. Backend serves the built frontend in production mode.
- **Data in SQLite on the backend, not browser storage.** Survives browser changes; satisfies "store locally" as local to the machine running the app. Tables: `channels`, `videos` (id, channel_id, title, published_at, duration_s, thumbnail), `watched`, `lists`, `list_items`, `settings`, `search_cache`.
- **Feed via RSS, durations via `videos.list`.** RSS has no duration or Shorts flag, so new video ids are batched (50 per call, 1 unit) and durations cached forever. Alternative rejected: probing `/shorts/<id>` redirects, which is scraping-adjacent.
- **Shorts detection = duration threshold** (default 180s, configurable), since Shorts can be up to 3 minutes. Trade-off: a short regular video can be hidden; user can lower the threshold.
- **Handle resolution via `channels.list?forHandle=`** (1 unit). Channel URLs with `/channel/UC...` need no API call; `/@handle` URLs reuse the handle path. Legacy `/c/` and `/user/` URLs fall back to `search.list` type=channel, with a clear error if ambiguous.
- **Search via `search.list` (100 units)** with `type=video`, `order=relevance|date`, followed by `videos.list` for duration. Results cached ~10 min per (query, order). Default quota 10k/day allows ~100 searches.
- **Player via IFrame Player API on `youtube-nocookie.com`** with `rel=0`, `autoplay=0`, `playsinline=1`. Since `rel=0` cannot remove same-channel suggestions, on ENDED state the iframe is destroyed and a neutral finished card is shown. Embed errors 101/150 show an "open on YouTube" link.
- **Filtering done server-side in the query layer** so feed and search share one filter function; settings stored in `settings`.
- **Feed refresh:** background interval (default 30 min) plus manual refresh; per-channel fetch in parallel with timeout; failures isolated.
- **Config:** `.env` with `YOUTUBE_API_KEY`, `PORT`, `DB_PATH`; `.env` gitignored, `.env.example` committed. Server binds to `127.0.0.1` by default.
- **Auth:** none. A single `requireAuth` hook is the extension point if the user later hosts it.

## Risks / Trade-offs

- [Embed cannot fully hide same-channel suggestions] → destroy iframe on ENDED; documented limitation.
- [Search quota is small] → caching, quota error message, remaining-use hint in README.
- [RSS returns only latest 15 per channel] → acceptable for a "latest" feed; stored videos keep older history.
- [RSS endpoint is unofficial-ish and could change] → it is a documented public feed; failures are isolated and surfaced.
- [Exposure without auth would leak quota] → bind to localhost by default; README warns.
- [Some videos block embedding] → fallback link.
