# Task 18: Version History and Diff Viewer

## Overview
- **ID:** 18
- **Priority:** MEDIUM
- **Status:** pending
- **Dependencies:** 14, 17

## Description
Create version history timeline and visual diff comparison between versions

## Implementation Details
Build version history UI: Timeline view with version number, date, trigger type, edit summary, Diff viewer with side-by-side comparison, Inline diff with additions/deletions highlighting, Section-by-section navigation, Restore previous version functionality.

## Test Strategy
Test timeline displays correctly, diff shows changes, restore creates new version

## Subtasks (6 total)

### 18.1: Create versions list API endpoint
- **Status:** pending

Create src/app/api/plans/[id]/versions/route.ts GET endpoint returning all versions with metadata (version number, createdAt, triggerType, editSummary, editedBy).

### 18.2: Create diff API endpoint
- **Status:** pending

Create src/app/api/plans/[id]/diff/[v1]/[v2]/route.ts GET endpoint computing detailed diff between two versions.

### 18.3: Create VersionTimeline component
- **Status:** pending

Create src/components/therapist/VersionTimeline.tsx with vertical timeline, version cards showing number, date, trigger type icon, edit summary preview. Click to select for diff.

### 18.4: Create DiffViewer component
- **Status:** pending

Create src/components/therapist/DiffViewer.tsx with side-by-side or inline view toggle. Highlight additions (green), deletions (red). Section navigation tabs.

### 18.5: Create restore version API endpoint
- **Status:** pending

Create src/app/api/plans/[id]/restore/[versionId]/route.ts POST endpoint: fetch old version content, create new version with triggerType 'restoration', set as current.

### 18.6: Create version history page
- **Status:** pending
- **Depends on:** 18.1, 18.2, 18.3, 18.4, 18.5

Create src/app/(dashboard)/therapist/clients/[clientId]/plan/history/page.tsx with VersionTimeline, DiffViewer, restore button with confirmation dialog.

