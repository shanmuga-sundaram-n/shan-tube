# Proposal

## Why

The app works but looks like a default dark list: hard-coded `neutral-*` classes, no light mode, a narrow single-column feed, and always-visible buttons on every card. The product goal is a personal reading room, not a feed that holds attention. The interface should match that goal: content first, minimal chrome, and no attention-seeking signals. Doing it now, before more UI is built on the old classes, avoids a larger restyle later.

## What Changes

- Introduce a "Quiet Library" theme defined entirely by design tokens (colors, spacing, radii, fonts) exposed as CSS variables and mapped into the Tailwind theme, so the theme can be swapped later.
- Add light, dark and system theme modes (default: system) with a Light / Dark / System toggle in Settings, persisted in the browser.
- Load Fraunces (titles), Inter (UI) and JetBrains Mono (durations, timestamps), self-hosted so the app stays offline-capable. Base size 15px, line-height 1.6, titles clamp at 2 lines.
- Replace the top nav with a collapsible left sidebar: Feed, Subscriptions, Watch Later, Playlists, History, Settings. Search stays reachable from a minimal control in the page chrome. The current "Filters" page becomes part of Settings.
- Replace the list of horizontal cards with a responsive grid of vertical video cards (4 / 2 / 1 columns), 24px gap, 32px page padding, 1440px max width.
- Redesign the video card: 16:9 thumbnail with 10px radius, mono duration badge, watched videos dim the thumbnail with a sage checkmark, and hover/focus reveals quick actions (Watch Later, Add to playlist, Mark watched) with a 2px lift and soft shadow.
- Redesign the watch page as a theater layout: player centered on a dark background, max width 1280px, title, channel and date below, no side column.
- Add friendly empty states with a line illustration, calm fade-in on load (no skeleton shimmer), 150-200ms ease-out transitions, and `prefers-reduced-motion` support.
- Replace the red error styling with a quiet, non-red treatment, and replace text-only controls with Lucide icons at 1.5px stroke, each with a label or tooltip.
- WCAG AA contrast in both themes, visible amber focus rings. Where the brief conflicts with AA, apply the fixes recorded in design.md (dim the thumbnail rather than the text on watched cards; amber is never used for text in light mode).

Out of scope (planned as a follow-up change): amber progress bars and stored playback position, channel avatars and the 64px channel page, player keyboard shortcuts (Space, J/L, F, W), the collapsible description, and the optional "Up next from Watch Later" panel. No backend or database changes are made here.

## Capabilities

### New Capabilities
- `ui-theme`: design tokens, light/dark/system modes and the Settings toggle, typography, motion and reduced motion, accessibility (contrast, focus rings, icon labels).
- `app-shell`: the collapsible sidebar navigation, page chrome, responsive content width and spacing, and empty states.
- `video-card`: the grid of video cards, card visuals, watched treatment and hover/focus quick actions, shared by feed, search, lists and history.
- `watch-layout`: the theater layout of the watch page (presentation only; playback behavior stays in the `player` capability).

### Modified Capabilities

None. The `player`, `collections` and `watch-history` capabilities from `add-shan-tube-player` are not yet in main specs, and this change only restyles how they are presented without changing their requirements.

## Impact

- Code: `frontend/` only (`tailwind.config.js`, `index.css`, `index.html`, `App.jsx`, `VideoCard.jsx`, `Status.jsx`, all pages, `Settings.jsx`). New frontend dependencies: `lucide-react` and `@fontsource` packages for the three fonts.
- Tests: existing component and page tests (`Player.test.jsx`, `Watch.test.jsx`, `Search.test.jsx`) must keep passing; new tests cover the theme toggle and card states.
- Sequencing: `add-shan-tube-player` has four open UI tasks (3.3, 4.4, 7.3, 8.3). Finish and archive that change first so this one builds on the finished UI.
- No API, database or `.env` changes.
