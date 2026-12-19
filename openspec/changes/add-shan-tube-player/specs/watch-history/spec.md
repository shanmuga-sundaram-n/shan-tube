# Spec Delta

## Purpose

Tracks which videos the user has watched and optionally hides them from the feed.

## ADDED Requirements

### Requirement: Mark watched and unwatched
The user SHALL be able to mark any video watched or unwatched.

#### Scenario: Mark watched
- **WHEN** the user marks a video watched
- **THEN** it is shown as watched everywhere it appears

### Requirement: Hide watched
A setting SHALL let the user hide watched videos from the feed.

#### Scenario: Hide enabled
- **WHEN** hide-watched is on
- **THEN** watched videos do not appear in the feed

### Requirement: Watched history view
The system SHALL provide a history view of watched videos, most recent first.

#### Scenario: Open history
- **WHEN** the user opens history
- **THEN** watched videos are listed by watched time descending

### Requirement: Clear history
The user SHALL be able to remove entries or clear all history.

#### Scenario: Clear
- **WHEN** the user clears history
- **THEN** no videos are marked watched
