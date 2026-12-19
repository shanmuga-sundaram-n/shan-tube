# Spec Delta

## Purpose

Defines the theater presentation of the watch page. Playback behavior itself stays governed by the `player` capability.

## ADDED Requirements

### Requirement: Theater layout
The watch page SHALL center the player on a dark background with a maximum width of 1280px, regardless of the active theme.

#### Scenario: Light theme
- **WHEN** the user opens a video while the light theme is active
- **THEN** the player area still has a dark background

### Requirement: Details below the player
Below the player the page SHALL show the title, channel and publish date, together with Mark watched, Watch Later and Add to playlist actions.

#### Scenario: Open a video
- **WHEN** the user opens a video
- **THEN** the title, channel and date appear under the player

### Requirement: No related content column
The watch page SHALL NOT show related, recommended or up-next videos, and the space beside the player SHALL stay empty.

#### Scenario: Wide screen
- **WHEN** the watch page is shown on a wide screen
- **THEN** no list of other videos appears beside or below the player

### Requirement: Ended and blocked states keep the theme
The finished card and the embed-blocked card SHALL use the theme's surface, text and border tokens and SHALL keep their existing behavior.

#### Scenario: Video ends
- **WHEN** playback ends
- **THEN** the themed finished card replaces the player and nothing plays next
