# Spec Delta

## Purpose

Plays a chosen video through the official YouTube embed while suppressing autoplay and post-playback suggestions.

## ADDED Requirements

### Requirement: Official privacy-enhanced embed
Videos SHALL play only through the official `youtube-nocookie.com` embed.

#### Scenario: Open a video
- **WHEN** the user opens a video
- **THEN** it plays in the youtube-nocookie.com iframe

### Requirement: No autoplay
Playback SHALL start only on the user's action, and the next video SHALL never start automatically.

#### Scenario: Video ends
- **WHEN** a video finishes
- **THEN** no other video starts

### Requirement: No suggestions after playback
When playback ends the system SHALL replace the player with a neutral finished view so end-screen suggestions are not shown.

#### Scenario: Ended state
- **WHEN** the player reports the ended state
- **THEN** the embed is removed and a plain "finished" card with replay and back actions is shown

### Requirement: Embed restrictions
If a video cannot be embedded, the system SHALL show a link to open it on YouTube instead.

#### Scenario: Embedding disabled
- **WHEN** the player reports an embed error
- **THEN** a "watch on YouTube" link is shown

### Requirement: No related content in the app
The watch page SHALL show only the video, its title and channel, and the user's own actions (watched, add to list).

#### Scenario: Watch page
- **WHEN** a video is open
- **THEN** no suggested videos are listed
