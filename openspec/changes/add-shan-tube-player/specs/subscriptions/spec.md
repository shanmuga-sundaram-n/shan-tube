# Spec Delta

## Purpose

Lets the user maintain a personal list of subscribed channels, added from a URL, handle or channel id, and stored persistently on the backend.

## ADDED Requirements

### Requirement: Add a channel by URL, handle or id
The system SHALL accept a channel URL, an `@handle`, or a raw channel id and resolve it to a single channel with id, title and thumbnail.

#### Scenario: Add by handle
- **WHEN** the user submits `@somehandle`
- **THEN** the channel is resolved, saved and appears in the subscription list

#### Scenario: Add by channel URL
- **WHEN** the user submits `https://www.youtube.com/channel/UC...`
- **THEN** the channel id is extracted and the channel is saved

#### Scenario: Unresolvable input
- **WHEN** the input matches no channel
- **THEN** the system shows an error and saves nothing

### Requirement: No duplicate subscriptions
The system SHALL store each channel at most once.

#### Scenario: Re-adding a channel
- **WHEN** the user adds a channel already subscribed
- **THEN** the list is unchanged and the user is told it already exists

### Requirement: Remove a subscription
The system SHALL let the user remove a channel and stop showing its videos in the feed.

#### Scenario: Unsubscribe
- **WHEN** the user removes a channel
- **THEN** it disappears from the list and its videos no longer appear in the feed

### Requirement: Persistent storage
Subscriptions SHALL persist across restarts in the local SQLite database.

#### Scenario: Restart
- **WHEN** the backend restarts
- **THEN** all subscriptions are still present
