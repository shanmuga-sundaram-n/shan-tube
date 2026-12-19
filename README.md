# shan-tube

A personal YouTube player with no recommendation algorithm. You only watch what you choose: channels you subscribed to, searches you typed, lists you made. No suggested videos, no autoplay, no trending feed, no Shorts (optional).

- **Feed**: latest videos from your subscriptions only, newest first, built from each channel's public RSS feed.
- **Search**: plain keyword search, sorted by relevance or upload date.
- **Player**: the official YouTube embed on `youtube-nocookie.com`. When a video ends the player is removed and a plain "Finished" card is shown, so end-screen suggestions never appear. Nothing plays next.
- **Lists**: Watch Later and playlists, with manual ordering.
- **Watched history**: mark videos watched; optionally hide them from the feed.
- **Filters**: hide Shorts, minimum/maximum length, blocked keywords.

It uses only official YouTube embeds and APIs. It does not download video, block ads or scrape.

## At a glance

```mermaid
flowchart LR
  subgraph Browser
    SPA[React SPA<br/>Feed, Search, Lists, History, Settings]
    EMB[YouTube embed<br/>youtube-nocookie.com]
  end
  subgraph "Your machine (127.0.0.1:3001)"
    API[Fastify API]
    DB[(SQLite file)]
    TIMER[Refresh timer<br/>every 30 min]
  end
  SPA -- "/api/*" --> API
  SPA --- EMB
  API --> DB
  TIMER --> API
  API -- "channel RSS (free)" --> RSS[youtube.com feeds]
  API -- "Data API v3 (quota)" --> YTA[YouTube Data API]
```

### How a video reaches your feed

```mermaid
sequenceDiagram
  actor You
  participant UI as React SPA
  participant API as Fastify API
  participant RSS as YouTube RSS
  participant YT as Data API v3
  participant DB as SQLite
  You->>UI: Subscribe to @handle
  UI->>API: POST /api/subscriptions
  API->>YT: resolve channel (1 unit)
  API->>DB: insert channel
  API-->>RSS: fetch latest 15 videos (0 units)
  API->>YT: durations, 50 per call (1 unit)
  API->>DB: store videos
  You->>UI: Open Feed
  UI->>API: GET /api/feed
  API->>DB: videos + watched, apply your filters
  API-->>UI: newest first, grouped by day
```

### What happens when a video ends

```mermaid
stateDiagram-v2
  [*] --> Playing: open /watch/:id
  Playing --> Finished: player reports ended
  Playing --> Blocked: embedding disallowed
  Finished --> [*]: player destroyed, plain "Finished" card, nothing plays next
  Blocked --> [*]: "Watch on YouTube" link
```

Deeper docs with more diagrams (modules, flows, data model, API, risks) are in [`docs/architecture/`](docs/architecture/README.md).

## Requirements

- Node.js 22.9 or newer (uses `--env-file-if-exists`)
- A YouTube Data API v3 key (see below)

## Setup

```bash
npm install            # root tooling (concurrently)
npm run install:all    # backend + frontend dependencies
cp .env.example .env   # then put your key in .env
```

Run in development (API on :3001, UI on http://localhost:5173):

```bash
npm run dev
```

Run as a single process (builds the UI, then serves UI + API on http://127.0.0.1:3001):

```bash
npm start
```

Run the tests:

```bash
npm test
```

### Configuration (`.env`)

| Variable | Default | Meaning |
|---|---|---|
| `YOUTUBE_API_KEY` | (none) | Your Data API key. Backend only; it is never sent to the browser. |
| `PORT` | `3001` | API/UI port |
| `HOST` | `127.0.0.1` | Bind address. Keep it local, see "Security". |
| `DB_PATH` | `../data/shan-tube.db` | SQLite file (relative to `backend/`) |
| `REFRESH_MINUTES` | `30` | Background feed refresh interval; `0` disables |

## Getting a YouTube API key

1. Go to <https://console.cloud.google.com/> and sign in.
2. Create a project (top bar, project picker, **New project**), e.g. "shan-tube".
3. Open **APIs & Services, Library**, search for **YouTube Data API v3**, and click **Enable**.
4. Open **APIs & Services, Credentials**, click **Create credentials, API key**.
5. Restrict the key (recommended): under **API restrictions** choose **Restrict key** and select only *YouTube Data API v3*. If you run the app from a fixed server, you can also add an IP restriction.
6. Copy the key into `.env` as `YOUTUBE_API_KEY=...` and restart the app.

### Quota

The default quota is 10,000 units per day (resets at midnight Pacific time).

| Action | Cost |
|---|---|
| Feed refresh (RSS) | 0 |
| New video durations (`videos.list`, up to 50 per call, cached forever) | 1 per 50 videos |
| Resolve a channel handle or id | 1 |
| Search | **100** per query (identical queries are cached for 10 minutes) |

That allows roughly 100 searches a day. When the quota runs out the app shows a message and everything except search, adding channels and new durations keeps working.

## Daily API quota budget

Illustrative split of the default 10,000 units per day, using the costs in the table above:

```mermaid
pie showData title Units if you run 40 searches, 20 channel lookups and 5,000 new videos
  "Searches (40 x 100)" : 4000
  "Channel lookups (20 x 1)" : 20
  "Durations (5,000 videos / 50)" : 100
  "Remaining headroom" : 5880
```

## Project structure

```
backend/   Fastify API, SQLite (better-sqlite3), RSS + YouTube clients, tests (node --test)
frontend/  React + Vite + Tailwind UI, tests (vitest)
openspec/  Specs and design for this project
data/      SQLite database (created at first run, gitignored)
.env       Your key (gitignored)
```

## Known limitations

- The embed's `rel=0` only limits end-of-video suggestions to the same channel; it cannot remove them. The app therefore destroys the player on end. Suggestions may still flash for a moment as the video finishes.
- Some videos disallow embedding. These show a "Watch on YouTube" link.
- "Shorts" are detected by duration (default up to 180 seconds, configurable in Filters), because the API has no Shorts flag. A regular short video can be hidden; lower the threshold if so.
- RSS provides the latest 15 videos per channel, so the feed shows recent uploads only. Videos stay stored once seen.
- Legacy `/c/Name` and `/user/Name` URLs are resolved by name search and may be ambiguous; use the `@handle` or `/channel/UC...` URL instead.

## Security

There is no login: this is a single-user app. The server binds to `127.0.0.1` by default. Do not expose it publicly as is, because anyone who reaches it can spend your API quota. If you host it, put it behind a reverse proxy with authentication, or add auth in `requireAuth` in `backend/src/app.js`.

## License

The shan-tube source code is released under the [MIT License](LICENSE).

The license covers this project's code only. It does not cover YouTube content, branding or APIs. By running shan-tube you agree to follow YouTube's terms yourself:

- [YouTube Terms of Service](https://www.youtube.com/t/terms)
- [YouTube API Services Terms of Service](https://developers.google.com/youtube/terms/api-services-terms-of-service) and [Developer Policies](https://developers.google.com/youtube/terms/developer-policies)
- [Google Privacy Policy](https://policies.google.com/privacy)

In line with those terms, shan-tube plays videos only through the official embedded player, does not download or store video or audio, does not hide or alter ads, and uses your own API key. Videos, thumbnails, titles and channel names belong to their creators and YouTube. YouTube is a trademark of Google LLC, and this project is not affiliated with or endorsed by YouTube or Google.
