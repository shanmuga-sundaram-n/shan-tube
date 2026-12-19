# Spec Delta

## Purpose

Defines the "Quiet Library" visual identity: swappable design tokens, light/dark/system modes, typography, motion and accessibility rules that every screen follows.

## ADDED Requirements

### Requirement: Design tokens
All colors, spacing values, radii and font families SHALL be defined once as named tokens, and components SHALL consume the tokens instead of literal values.

#### Scenario: Swap the theme
- **WHEN** the token values are changed in one place
- **THEN** every screen reflects the new values without editing component code

### Requirement: Dark palette
The dark theme SHALL use background `#0F1115`, surface `#171A21`, raised surface `#1F232C`, border `#2A2F3A`, primary text `#E8E6E1`, secondary text `#9AA0AA`, accent `#D4A657` and success `#7FA88B`.

#### Scenario: Dark mode active
- **WHEN** the dark theme is active
- **THEN** the page background, cards, modals/hover surfaces, borders and text use the dark palette values

### Requirement: Light palette
The light theme SHALL use background `#F7F5F0`, surface `#FFFFFF`, border `#E4E0D8`, primary text `#1C1B19`, secondary text `#6B6862` and accent `#A8741A`, with a raised-surface color and a success color that meet the contrast rules below.

#### Scenario: Light mode active
- **WHEN** the light theme is active
- **THEN** the page and components use the light palette values

### Requirement: Accent use is restricted
The accent color SHALL be used only for active states, progress indicators and focus rings, and SHALL NOT be used for body or link text.

#### Scenario: Active navigation item
- **WHEN** a sidebar item is the current page
- **THEN** an accent indicator marks it while its label keeps the primary text color

### Requirement: Theme mode with system default
The app SHALL support Light, Dark and System modes and SHALL default to System, following the operating system's color scheme.

#### Scenario: First visit
- **WHEN** the user opens the app with no saved preference and the OS prefers dark
- **THEN** the dark theme is shown

#### Scenario: OS preference changes
- **WHEN** the mode is System and the OS color scheme changes
- **THEN** the app switches theme without a reload

### Requirement: Theme toggle in Settings
Settings SHALL include a Light / Dark / System control, and the choice SHALL persist across reloads in the browser.

#### Scenario: Choose Light
- **WHEN** the user selects Light in Settings and reloads the page
- **THEN** the light theme is shown

#### Scenario: No flash of the wrong theme
- **WHEN** the page loads with a saved or system-derived theme
- **THEN** the correct theme is applied before first paint

### Requirement: Typography
Headings and video titles SHALL use a serif face (Fraunces), UI text, metadata and buttons SHALL use Inter, and durations and timestamps SHALL use JetBrains Mono at a small size. Base text SHALL be 15px with line-height 1.6, and video titles SHALL clamp at two lines.

#### Scenario: Long title
- **WHEN** a video title is longer than two lines
- **THEN** it is truncated with an ellipsis after the second line

#### Scenario: Fonts available offline
- **WHEN** the app runs without internet access to font hosts
- **THEN** all three fonts still render, because they are served by the app

### Requirement: Subtle motion
Hover and panel-opening transitions SHALL last between 150 and 200 ms with ease-out easing. Content SHALL appear with a calm fade-in when loaded, and loading placeholders SHALL NOT use shimmer animation.

#### Scenario: Content loads
- **WHEN** a page's data arrives
- **THEN** the content fades in without any shimmer skeleton

### Requirement: Reduced motion
When the user's system requests reduced motion, the app SHALL remove lift, slide and fade animations and show state changes instantly.

#### Scenario: Reduced motion on hover
- **WHEN** reduced motion is requested and the user hovers a card
- **THEN** the card does not move and quick actions appear without animation

### Requirement: No attention-seeking signals
The app SHALL NOT show red notification badges, view counts, trending labels or any other signal intended to draw attention. Error messages SHALL use a calm non-red treatment with an icon and text.

#### Scenario: Feed refresh fails for a channel
- **WHEN** a channel fails to refresh
- **THEN** a quiet inline message explains it, with no red badge or counter elsewhere in the UI

### Requirement: Contrast
Text SHALL meet WCAG AA contrast (4.5:1, or 3:1 for large text) and UI components and focus indicators SHALL meet 3:1 against their background in both themes.

#### Scenario: Secondary text on a card
- **WHEN** secondary text is shown on a surface in either theme
- **THEN** its contrast ratio is at least 4.5:1

### Requirement: Visible focus
Every interactive element SHALL show an accent-colored focus ring when focused by keyboard.

#### Scenario: Tabbing through the sidebar
- **WHEN** the user presses Tab to move between sidebar items
- **THEN** each focused item shows a visible amber focus ring

### Requirement: Labeled icons
Icons SHALL be drawn with a 1.5px stroke, and every icon-only control SHALL have an accessible name and a tooltip.

#### Scenario: Icon-only button
- **WHEN** a screen reader or hover reaches an icon-only button
- **THEN** its label (for example "Add to Watch Later") is announced or shown
