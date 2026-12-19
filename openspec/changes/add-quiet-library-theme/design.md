# Design

## Context

Frontend-only restyle of the React + Vite + Tailwind 3 app (see proposal.md for motivation). Today every component hard-codes `neutral-*` classes, `App.jsx` renders a top nav inside a `max-w-4xl` column, `VideoCard.jsx` is a horizontal row with always-visible buttons, and `Settings.jsx` only holds filters. The backend already exposes everything the new cards need (`thumbnail`, `duration_s`, `watched`, `published_at`, and a fixed Watch Later list with `kind = 'watch_later'`). No data changes are needed, which is why progress bars, avatars and shortcuts are deferred.

## Goals / Non-Goals

**Goals:** one token layer that fully determines the look; light, dark and system modes with no flash; AA contrast verified rather than assumed; existing behavior and tests keep working.

**Non-Goals:** new data or endpoints, playback position, avatars and channel page, player shortcuts, description panel, "Up next". Not a component library; no new state management.

## Decisions

- **Tokens as CSS variables, mapped into Tailwind.** Semantic names (`--bg`, `--surface`, `--raised`, `--border`, `--text`, `--text-2`, `--accent`, `--success`, plus `--space-*`, `--radius-*`, font stacks) are defined under `:root` (light) and `.dark` / `[data-theme]` overrides in `index.css`. `tailwind.config.js` maps them (`bg-surface`, `text-text-2`, `rounded-card`). Colors are stored as space-separated RGB channels so Tailwind opacity modifiers (`bg-surface/80`) keep working. Alternative rejected: Tailwind `dark:` variants with literal colors, because swapping the theme would mean editing every component.
- **Theme selection via a `data-theme` attribute on `<html>`**, set by a tiny inline script in `index.html` before first paint from `localStorage` (`light | dark | system`, default `system`). A `matchMedia('(prefers-color-scheme: dark)')` listener updates it live in System mode. Stored in the browser, not the DB, because it is a per-device display preference and needs no backend change. Alternative rejected: storing in the `settings` table, which would add a flash while waiting for the API.
- **Contrast fixes where the brief conflicts with AA** (ratios computed from the given hex values):
  - Dark palette passes as given: secondary text on surface 6.6:1, on raised 6.0:1, amber on background 8.5:1, sage on surface 6.5:1.
  - Light amber `#A8741A` is 4.1:1 on white and 3.7:1 on paper. That passes for rings, progress bars and indicators (3:1) but fails for text, so the spec forbids accent text. Active nav uses an indicator bar plus primary-colored text.
  - Light success: a deeper sage `#3F7A52` (5.1:1 on white, 4.7:1 on paper) is used because the dark sage would be too pale on paper.
  - Light raised surface is not specified; use `#FBFAF7` with a soft shadow, since light mode signals elevation mostly by shadow, not tint. The border tokens are decorative (about 1.2:1 and 1.4:1), so inputs and buttons that rely on their outline use a separate stronger `--border-strong` token to reach 3:1.
  - **Watched cards dim only the thumbnail to 50%.** Dimming the whole card would put the title and metadata below 4.5:1. The sage checkmark and unchanged text carry the state.
- **Fonts self-hosted via `@fontsource` packages** (Fraunces variable, Inter variable, JetBrains Mono), imported in `main.jsx`. Fraunces over Newsreader because it was named first and is available as a variable font; swapping is a token change. Alternative rejected: Google Fonts link, which breaks offline use and sends requests to a third party.
- **Icons: `lucide-react`** with `strokeWidth={1.5}` set through a single `Icon` wrapper/defaults so the stroke is not repeated. Icon-only buttons get `aria-label` plus a `title` tooltip through one shared `IconButton` component.
- **Shell:** an `AppShell` component replaces the top nav. Sidebar state (expanded/collapsed) persists in `localStorage`. Below the tablet breakpoint it becomes an overlay panel opened from a menu button. Search is a compact input in a slim top bar inside the shell, so no sidebar slot is needed. "Playlists" and "Watch Later" are separate sidebar items: Watch Later links to the existing list with `kind = 'watch_later'` (id 1), Playlists links to `/lists`.
- **Card:** `VideoCard` becomes vertical (thumbnail, then title, channel, relative date). The container is a `group`; quick actions show on `group-hover` and `group-focus-within`, and are always visible under `(hover: none)` so touch users can reach them. "Add to playlist" opens a small popover (replacing the native `<select>`) with a 150ms ease-out fade. The existing `onChange`, `listId` and `onRemove` props keep working so list pages need no logic change.
- **Grid:** `grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6` inside a `max-w-[1440px]` container with 32px padding (token-backed).
- **Motion:** a single `--motion-fast: 180ms` token with `ease-out`. A global `@media (prefers-reduced-motion: reduce)` rule zeroes transition and animation durations and removes the lift transform. Loading uses a plain opacity fade-in on content, with no skeleton shimmer.
- **Theater layout:** the watch page wraps the player in a full-width dark band (`--theater-bg`, same in both themes) with a 1280px inner width. Details sit below on the normal page background.
- **Errors:** `ErrorMsg` becomes a surface-colored block with a left border using a muted warm tone (not red) and an icon, keeping `role="alert"`.
- **Empty states:** one `EmptyState` component taking an illustration, message and optional action. A small set of inline SVG line drawings drawn with `currentColor` so they follow the theme.

## Risks / Trade-offs

- [Restyle breaks existing tests that query by text or role] → keep accessible names stable (for example "Mark watched", "Add to list"), run the existing suites after each page, and add tests for the toggle and card states.
- [Popover for "Add to playlist" adds interaction code the `<select>` did not] → keep it minimal (button, list of options, Escape and click-outside close) and test keyboard operation.
- [Dimmed thumbnail alone may feel weaker than a fully dimmed card] → acceptable for AA; the checkmark compensates, and the dim level is a token if it needs tuning.
- [Self-hosted fonts add to the bundle] → load only the weights actually used and rely on variable fonts with `font-display: swap`.
- [Sidebar plus 1440px content leaves narrow grids on small laptops] → the 4-column breakpoint is based on content width, not viewport, so a collapsed or expanded sidebar still gives readable cards; verify at 1280 and 1440 widths.
- [Building on the old UI before `add-shan-tube-player` is finished would double the work] → sequence this change after that one is archived.

## Open Questions

- Whether to keep the Search input always visible in the top bar or collapse it to an icon on narrow widths. It can be decided during implementation without changing the specs.
