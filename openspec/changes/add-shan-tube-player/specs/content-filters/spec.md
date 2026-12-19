# Spec Delta

## Purpose

Lets the user exclude unwanted videos from the feed and search results using Shorts, duration and keyword rules.

## ADDED Requirements

### Requirement: Hide Shorts
When enabled, the system SHALL hide videos whose duration is at or below a configurable Shorts threshold (default 180 seconds) or whose watch path is a Shorts path.

#### Scenario: Shorts hidden
- **WHEN** hide-Shorts is on and a video is 45 seconds long
- **THEN** it is not shown in feed or search

### Requirement: Duration range
The user SHALL be able to set a minimum and/or maximum duration; videos outside the range are hidden.

#### Scenario: Maximum set
- **WHEN** max duration is 30 minutes and a video is 2 hours
- **THEN** the video is hidden

### Requirement: Blocked keywords
The user SHALL be able to manage blocked keywords; videos whose title or channel name contain one (case-insensitive) are hidden.

#### Scenario: Keyword match
- **WHEN** "reaction" is blocked and a title contains "Reaction"
- **THEN** the video is hidden

### Requirement: Filters off by default and persistent
All filters SHALL be optional, persist across restarts, and apply consistently to feed and search.

#### Scenario: Fresh install
- **WHEN** the app first runs
- **THEN** no filter hides anything
