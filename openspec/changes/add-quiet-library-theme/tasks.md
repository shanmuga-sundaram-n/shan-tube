# Tasks

## 1. Dependencies and tokens

- [x] 1.1 Add `lucide-react` and `@fontsource` packages (Fraunces, Inter, JetBrains Mono) to `frontend/` and verify `npm install` and `npm run build --prefix frontend` succeed
- [x] 1.2 Define dark and light token sets (colors as RGB channels, spacing, radii, font stacks, motion duration, `--border-strong`, `--theater-bg`) in `index.css` and map them in `tailwind.config.js`; verify with a test or script that every palette value in the `ui-theme` spec appears in the token file
- [x] 1.3 Add a script that computes WCAG contrast for the text/surface and component/surface pairs in both themes and verify it reports AA (4.5:1 text, 3:1 components and rings) for all pairs
- [x] 1.4 Import fonts in `main.jsx`, set base size 15px and line-height 1.6, add the global reduced-motion rule and the fade-in utility; verify fonts load with the network blocked and that no `animate-pulse` or shimmer class exists (`grep`)

## 2. Theme modes and Settings toggle

- [x] 2.1 Add the inline pre-paint script in `index.html` and a `useTheme` hook (Light / Dark / System, default System, live `matchMedia` updates, `localStorage` persistence); verify with unit tests for each mode and for an OS preference change
- [x] 2.2 Restructure `Settings.jsx` into an Appearance section (theme toggle) plus the existing filters using tokens; verify a component test that choosing Light sets `data-theme` and survives a remount, and that filter saving still works

## 3. Shared components

- [x] 3.1 Build `IconButton` (aria-label plus tooltip) and an icon defaults wrapper at 1.5px stroke; verify a test that an icon-only button exposes its accessible name
- [x] 3.2 Rework `Status.jsx`: non-red `ErrorMsg` with icon and `role="alert"`, and an `EmptyState` with inline line illustrations; verify tests for both and that no red color classes remain in `src/` (`grep`)

## 4. App shell

- [x] 4.1 Build `AppShell` with the collapsible sidebar (Feed, Subscriptions, Watch Later, Playlists, History, Settings), accent indicator for the current page, persisted collapsed state and the mobile overlay panel; verify tests for current-item marking, collapse persistence and keyboard focus rings
- [x] 4.2 Add the top bar search control that navigates to `/search?q=...`, apply the 1440px max width and 32px padding, remove the Filters nav item; verify the existing `Search.test.jsx` passes and a new test covers submitting from another page

- [x] 4.3 Add the shan-tube logo (`Logo.jsx` mark + wordmark, `public/favicon.svg`) as a home link in the expanded rail, collapsed rail and mobile menu; verified by an AppShell test for all three placements and a browser check that it navigates from Settings to `/`

## 5. Video card and grid

- [x] 5.1 Rebuild `VideoCard` as a vertical card: 16:9 thumbnail with 10px radius, mono duration badge, two-line serif title, channel, relative date; verify component tests for the badge, the missing-duration case and the clamp class
- [x] 5.2 Add the watched treatment (thumbnail at 50% opacity, sage checkmark, text unchanged); verify a test that watched cards render the checkmark and that the text elements are not dimmed
- [x] 5.3 Add hover and focus-within quick actions (Watch Later, Add to playlist popover, Mark watched), always visible under `(hover: none)`, with 2px lift and soft shadow disabled by reduced motion; verify tests for keyboard operation, "Added" and "Already there" messages, and popover Escape/click-outside close
- [x] 5.4 Create the responsive grid (4 / 2 / 1 columns, 24px gap) and use it on Feed, Search, History and list detail pages, keeping `listId`, `onRemove` and reorder behavior; verify the existing page tests pass and manually check column counts at 1440, 900 and 400px widths

## 6. Pages and watch layout

- [ ] 6.1 Apply tokens and the fade-in to Feed, Subscriptions, Lists index, History and Search, and use `EmptyState` with the copy from the `app-shell` spec; verify each empty case with a test and manually in both themes
- [x] 6.2 Rebuild the Watch page as the theater layout (dark band, 1280px max, title/channel/date below, no side column) and theme the finished and blocked cards; verify `Watch.test.jsx` and `Player.test.jsx` still pass and a new test confirms no related-video list renders

## 7. Integration checks

- [ ] 7.1 Manually walk every page in light, dark and system modes, with keyboard only and with reduced motion enabled; verify focus rings are visible, nothing moves under reduced motion, and no red badge, count or trending element appears
- [x] 7.2 Run `npm test` from the repo root and `npm run build`, then run the contrast script from 1.3; verify all pass and the build contains no API key (`grep` the `dist` folder)

## Workflow follow-up

- Finish and archive `add-shan-tube-player` before starting this change's implementation.
- After implementing, open a follow-up change for playback progress, channel avatars and channel page, player shortcuts, the description panel and the optional "Up next" panel.
