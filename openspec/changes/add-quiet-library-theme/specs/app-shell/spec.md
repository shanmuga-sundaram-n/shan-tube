# Spec Delta

## Purpose

Defines the app frame around every page: the collapsible sidebar, content width and spacing, search access and empty states.

## ADDED Requirements

### Requirement: Sidebar navigation
The app SHALL show a left sidebar with Feed, Subscriptions, Watch Later, Playlists, History and Settings, and SHALL mark the current page.

#### Scenario: Navigate to Watch Later
- **WHEN** the user selects Watch Later in the sidebar
- **THEN** the Watch Later list opens and its sidebar item is marked current

### Requirement: Collapsible sidebar
The sidebar SHALL collapse to an icon-only rail and expand again, and SHALL remember its state across reloads.

#### Scenario: Collapse
- **WHEN** the user collapses the sidebar
- **THEN** only icons remain, each with a tooltip and accessible name, and the content area widens

#### Scenario: Small screens
- **WHEN** the viewport is narrower than the tablet breakpoint
- **THEN** the sidebar is hidden behind a menu control and opens as a panel over the content

### Requirement: Brand mark returns home
The app SHALL show the shan-tube logo (mark and wordmark) at the top of the sidebar, and activating it SHALL open the Feed at `/` from any page.

#### Scenario: Logo from another page
- **WHEN** the user activates the logo while on Settings
- **THEN** the Feed opens

#### Scenario: Collapsed sidebar and mobile menu
- **WHEN** the sidebar is collapsed, or the mobile menu is open
- **THEN** the logo is still shown (mark only when collapsed, with an accessible name "shan-tube home") and still opens the Feed, closing the mobile menu

#### Scenario: Browser tab
- **WHEN** the app is open in a browser tab
- **THEN** the tab shows the shan-tube mark as its icon, legible in light and dark browser themes

### Requirement: Search remains reachable
The app SHALL provide a search entry point on every page without adding a sidebar item.

#### Scenario: Search from the feed
- **WHEN** the user types a query in the search control and submits
- **THEN** the search results page opens with that query

### Requirement: Page layout
Page content SHALL be centered with a maximum width of 1440px and 32px page padding.

#### Scenario: Wide screen
- **WHEN** the window is wider than 1440px plus the sidebar
- **THEN** the content stays 1440px wide and centered

### Requirement: Settings page
Settings SHALL hold the theme control and the existing content filters (hide watched, Shorts threshold, duration limits, blocked keywords), and the former separate Filters page SHALL no longer appear in navigation.

#### Scenario: Change a filter
- **WHEN** the user edits a filter in Settings
- **THEN** the filter is saved and applied exactly as before this change

### Requirement: Friendly empty states
Each list page SHALL show a short friendly message with a simple line illustration when it has no content, and the message SHALL say what to do next.

#### Scenario: Empty feed
- **WHEN** the user has no feed videos
- **THEN** the page shows "Your feed is quiet. Add a channel to get started." with a link to Subscriptions

#### Scenario: Empty Watch Later
- **WHEN** Watch Later has no videos
- **THEN** a short message explains how to add one from a video card
