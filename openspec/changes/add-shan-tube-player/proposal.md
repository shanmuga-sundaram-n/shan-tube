# Proposal

## Why

Mainstream YouTube front-ends steer viewing with recommendations, autoplay, trending feeds and Shorts. I want a personal player where I only watch what I explicitly choose: channels I subscribed to, searches I typed, lists I curated. Nothing suggests or plays the next video for me.

## What Changes

- New single-user web app (React + Vite + Tailwind frontend, small Node.js backend, SQLite storage), run locally.
- Channel subscriptions added by URL, handle or channel id.
- Chronological feed built from subscribed channels' public RSS feeds.
- Keyword search through the YouTube Data API v3, sortable by date or relevance, with no recommended section.
- Playback through the official `youtube-nocookie.com` embed with autoplay and end-of-video suggestions suppressed.
- Watch Later and user-created playlists.
- Watched marking with optional hiding from the feed.
- Optional filters: hide Shorts, min/max duration, blocked keywords.
- README with setup steps and instructions for getting a YouTube API key.
- API key lives only in the backend `.env`.

Out of scope: video downloading, ad blocking, ToS-breaking scraping, multi-user accounts, a hosted/public deployment (the design keeps auth as one swappable middleware but does not build it), comments, ratings, and any recommendation logic.

## Capabilities

### New Capabilities
- `subscriptions`: add, list and remove subscribed channels; resolve URL/handle/id to a channel.
- `feed`: chronological feed of videos from subscribed channels only.
- `search`: keyword search with date/relevance ordering and no recommendations.
- `player`: embedded playback with no autoplay and no suggestions after playback.
- `collections`: Watch Later and user playlists.
- `watch-history`: watched state and optional hiding of watched videos.
- `content-filters`: Shorts, duration and keyword filters applied to feed and search.

### Modified Capabilities

None (greenfield project).

## Impact

- New code: `frontend/`, `backend/`, SQLite database file, `.env.example`, `README.md`.
- External dependencies: YouTube RSS feeds (no key), YouTube Data API v3 (key; used for handle resolution, search and video durations), YouTube IFrame Player API.
- Assumption recorded: runs locally on one machine with no login. Exposing it on a server requires adding auth first.
