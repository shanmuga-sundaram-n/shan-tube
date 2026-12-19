# Tasks

## 1. Project scaffold

- [x] 1.1 Create monorepo (`backend/`, `frontend/`, root scripts, `.gitignore`, `.env.example`) and verify `npm install` succeeds in each package
- [x] 1.2 Scaffold backend (Fastify, TypeScript or ESM JS, config loader reading `.env`) and verify `GET /api/health` returns 200
- [x] 1.3 Scaffold frontend (React + Vite + Tailwind, router, Vite `/api` proxy) and verify the dev server renders an empty shell that calls `/api/health`

## 2. Storage and YouTube clients

- [x] 2.1 Add SQLite schema and migrations (channels, videos, watched, lists, list_items, settings, search_cache) and verify a test creates a fresh DB with all tables
- [x] 2.2 Implement YouTube API client (channels forHandle, videos.list batching, search) with quota-error mapping and verify unit tests with mocked HTTP
- [x] 2.3 Implement RSS fetcher/parser and verify a unit test against a saved sample feed

## 3. Subscriptions

- [x] 3.1 Implement input parser (URL / @handle / channel id) and resolver, with unit tests for each input form and an unresolvable case
- [x] 3.2 Implement subscription endpoints (add, list, remove, dedupe) with API tests covering the spec scenarios
- [ ] 3.3 Build subscriptions UI (add box, list, remove) and verify add/remove manually against a real handle

## 4. Content filters and feed

- [x] 4.1 Implement shared filter function (Shorts threshold, min/max duration, blocked keywords) and settings endpoints with unit tests for each scenario
- [x] 4.2 Implement feed refresh (parallel RSS, per-channel failure isolation, duration backfill and cache, interval + manual) with tests using mocked network
- [x] 4.3 Implement `GET /api/feed` (newest first, filters, hide-watched) and verify ordering and filter tests
- [ ] 4.4 Build feed UI and filter settings UI; verify manually that filters change the feed

## 5. Search

- [x] 5.1 Implement `GET /api/search` (query, order, duration lookup, filters, 10-min cache, quota message) with tests for cache hit and quota error
- [x] 5.2 Build search UI (input, relevance/date toggle, results only) and verify no recommended section renders

## 6. Player

- [x] 6.1 Build player component using IFrame Player API on youtube-nocookie.com with `rel=0`, no autoplay; verify the iframe src host and params in a component test
- [x] 6.2 Handle ENDED (replace with finished card) and embed errors (open-on-YouTube link); verify with component tests simulating player events
- [x] 6.3 Build watch page showing only video, title, channel and user actions; verify no related list is rendered

## 7. Watch history and collections

- [x] 7.1 Implement watched endpoints (mark/unmark, history list, clear) and hide-watched in feed, with API tests
- [x] 7.2 Implement Watch Later and playlist endpoints (CRUD, add/remove, order, no duplicates) with API tests
- [ ] 7.3 Build UI for watched toggle, history page, Watch Later and playlists (including reorder); verify manually that nothing auto-advances

## 8. Documentation and integration

- [x] 8.1 Write README (setup, scripts, project structure, limitations) and verify a clean checkout follows it to a running app
- [x] 8.2 Document getting a YouTube Data API v3 key (Cloud project, enable API, create/restrict key, put in `.env`) and quota costs in README
- [ ] 8.3 End-to-end check: add channel, see feed, search, play, mark watched, add to list, restart and confirm persistence; confirm API key absent from frontend bundle (`grep` the build)
