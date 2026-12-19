# Spec Delta

## Purpose

Defines how videos are presented in grids on the feed, search, history and list pages, including watched state and quick actions.

## ADDED Requirements

### Requirement: Responsive grid
Video lists SHALL render as a grid of 4 columns on desktop, 2 on tablet and 1 on mobile, with a 24px gap.

#### Scenario: Tablet width
- **WHEN** the viewport is at tablet width
- **THEN** videos are laid out in 2 columns

### Requirement: Card content
Each card SHALL show a 16:9 thumbnail with 10px rounded corners, and below it the title (two-line clamp), the channel name and a relative date such as "3 days ago".

#### Scenario: Card for a recent video
- **WHEN** a video published three days ago is listed
- **THEN** the card shows its title, channel and "3 days ago", and no view count

### Requirement: Duration badge
When the duration is known, the card SHALL show it in the thumbnail's bottom-right corner in the monospace face on a semi-transparent dark background.

#### Scenario: Known duration
- **WHEN** a video's duration is 12 minutes 4 seconds
- **THEN** the badge reads "12:04"

#### Scenario: Unknown duration
- **WHEN** a video has no stored duration
- **THEN** no badge is shown

### Requirement: Watched treatment
A watched video's thumbnail SHALL be dimmed to 50% opacity and a small success-colored checkmark SHALL be shown, while its title and metadata text keep full contrast.

#### Scenario: Watched video in the feed
- **WHEN** a watched video appears in a list
- **THEN** its thumbnail is dimmed, a sage checkmark is visible, and its text remains readable at AA contrast

### Requirement: Quick actions
A card SHALL offer Watch Later, Add to playlist and Mark watched/unwatched, revealed on pointer hover and on keyboard focus within the card, and always reachable on touch devices.

#### Scenario: Hover
- **WHEN** the pointer hovers over a card
- **THEN** the card lifts 2px with a soft shadow and the three quick actions appear

#### Scenario: Keyboard
- **WHEN** keyboard focus enters a card
- **THEN** the quick actions appear and each is operable by keyboard

#### Scenario: Add to Watch Later
- **WHEN** the user activates Watch Later on a card
- **THEN** the video is added to the Watch Later list and a brief confirmation is shown, or "Already there" if it was present

#### Scenario: Add to a playlist
- **WHEN** the user opens Add to playlist and picks a playlist
- **THEN** the video is added to that playlist with the same confirmation behavior

### Requirement: List-specific card actions
Cards on a playlist or Watch Later page SHALL keep Remove and reorder actions with the behavior defined in `collections`.

#### Scenario: Remove from a playlist
- **WHEN** the user activates Remove on a card in a playlist
- **THEN** the video is removed from that playlist as before this change
