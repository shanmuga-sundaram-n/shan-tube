# Spec Delta

## Purpose

Lets the user keep their own lists of videos: a Watch Later list and named playlists, stored locally.

## ADDED Requirements

### Requirement: Watch Later
The system SHALL provide a Watch Later list to which the user can add and remove videos.

#### Scenario: Add to Watch Later
- **WHEN** the user adds a video
- **THEN** it appears in Watch Later and persists across restarts

### Requirement: Playlists
The user SHALL be able to create, rename and delete playlists and add or remove videos in them.

#### Scenario: Create and fill
- **WHEN** the user creates a playlist and adds a video
- **THEN** the playlist contains that video

### Requirement: Order
Playlist items SHALL keep a user-controlled order, and a video SHALL appear at most once per list.

#### Scenario: Reorder
- **WHEN** the user moves an item
- **THEN** the new order persists

### Requirement: No auto-advance
Playing from a list SHALL NOT automatically start the next item.

#### Scenario: Finish list item
- **WHEN** an item ends
- **THEN** the user must choose the next item manually
