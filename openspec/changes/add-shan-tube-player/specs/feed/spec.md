# Spec Delta

## Purpose

Shows the latest videos from only the user's subscribed channels in strict reverse-chronological order, with no ranking or suggestions.

## ADDED Requirements

### Requirement: Feed contains only subscribed channels
The feed SHALL include only videos published by subscribed channels.

#### Scenario: Unsubscribed channel
- **WHEN** a channel is not subscribed
- **THEN** none of its videos appear in the feed

### Requirement: Newest first
The feed SHALL be ordered by publish time, newest first, with no other ranking.

#### Scenario: Mixed channels
- **WHEN** two channels publish videos at different times
- **THEN** the feed lists them strictly by publish time descending

### Requirement: Source and quota
The feed SHALL be built from each channel's public RSS feed. Video duration SHALL be looked up via the Data API in batches and cached permanently, so RSS refreshes consume no quota.

#### Scenario: Cached video
- **WHEN** a video's duration is already cached
- **THEN** no further API call is made for it

### Requirement: Resilience to channel failures
A failure fetching one channel SHALL NOT prevent the rest of the feed from loading.

#### Scenario: One channel errors
- **WHEN** one RSS fetch fails
- **THEN** other channels' videos are shown and the failure is indicated

### Requirement: Cached refresh
The system SHALL serve the last stored feed immediately and refresh on demand or on a timer.

#### Scenario: Manual refresh
- **WHEN** the user presses refresh
- **THEN** new videos are fetched and merged into the feed
