# Task 26: Transcript Viewer Component

## Overview
- **ID:** 26
- **Priority:** MEDIUM
- **Status:** pending
- **Dependencies:** 10, 19

## Description
Create full transcript viewer with speaker labels, timestamps, risk highlights, and search

## Implementation Details
Build transcript viewer: Full transcript display with formatting, Speaker labels (Therapist/Client) with color coding, Timestamp markers for audio/video, Risk flag highlights with click-to-review, Search within transcript, Chunk navigation, Audio/video sync playback (if source available).

## Test Strategy
Test display formatting, speaker colors, risk highlights, search functionality

## Subtasks (5 total)

### 26.1: Create TranscriptLine component
- **Status:** pending

Create src/components/therapist/TranscriptLine.tsx displaying single line/chunk with speaker label (color-coded), timestamp (if available), content, risk highlight background if flagged.

### 26.2: Create TranscriptSearch component
- **Status:** pending

Create src/components/therapist/TranscriptSearch.tsx with search input, highlight matches in transcript, navigate between matches.

### 26.3: Create TranscriptViewer component
- **Status:** pending
- **Depends on:** 26.1, 26.2

Create src/components/therapist/TranscriptViewer.tsx composing TranscriptLines, TranscriptSearch, chunk navigation sidebar, risk flag indicators.

### 26.4: Create risk flag click handler
- **Status:** pending
- **Depends on:** 26.3

Add click handler to highlighted risk flags that opens RiskFlagReviewModal with context.

### 26.5: Create transcript viewer modal
- **Status:** pending
- **Depends on:** 26.3, 26.4

Create src/components/therapist/TranscriptViewerModal.tsx for full-screen transcript viewing with all features.

