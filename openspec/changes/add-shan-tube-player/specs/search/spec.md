# Spec Delta

## Purpose

Provides plain keyword search over YouTube videos with user-chosen ordering and no recommendation content.

## ADDED Requirements

### Requirement: Keyword search
The system SHALL return video results for a keyword query using the YouTube Data API, restricted to videos.

#### Scenario: Basic search
- **WHEN** the user searches "rust async"
- **THEN** a list of matching videos is shown

### Requirement: Sort order
The user SHALL be able to sort results by relevance or upload date.

#### Scenario: Sort by date
- **WHEN** the user selects upload date
- **THEN** results are ordered newest first

### Requirement: No recommendations
The search view SHALL NOT show recommended, trending or related sections.

#### Scenario: Results page
- **WHEN** results render
- **THEN** only the query's results are present

### Requirement: Quota awareness
The system SHALL cache identical queries briefly and report a clear message when the API quota is exhausted.

#### Scenario: Quota exceeded
- **WHEN** the API returns a quota error
- **THEN** the user sees a quota message and the app keeps working otherwise

### Requirement: Key stays server-side
The API key MUST be read from the backend environment and MUST NOT be sent to or bundled in the frontend.

#### Scenario: Frontend inspection
- **WHEN** the frontend bundle and network responses are inspected
- **THEN** the API key does not appear
