# Task 21: Session Summary Generation

## Overview
- **ID:** 21
- **Priority:** MEDIUM
- **Status:** pending
- **Dependencies:** 11, 12

## Description
Implement AI session summary generation with clinical and client-friendly versions

## Implementation Details
Build session summary service: Generate clinical summary (key themes, interventions used, client mood, engagement level, progress notes), Generate client summary ('Here's what we worked on...', key takeaways, encouragement), Store SessionSummary record, Display in session detail modal.

## Test Strategy
Test summary generation produces both versions, stored correctly, displays in UI

## Subtasks (7 total)

### 21.1: Create session summary prompt template
- **Status:** pending

Create src/services/ai/prompts/session-summary.ts with prompt to generate both clinical and client-friendly summaries from transcript.

### 21.2: Create session summary Zod schema
- **Status:** pending

Create src/types/summary.ts with schemas for ClinicalSummary (summary, keyThemes, interventionsUsed, clientMood, clientEngagement, progressNotes) and ClientSummary (summary, keyTakeaways, encouragement).

### 21.3: Create summary generator service
- **Status:** pending
- **Depends on:** 21.1, 21.2

Create src/services/ai/summary-generator.ts with generateSummary function: fetch transcript, call AI with prompt, parse both summaries, return structured output.

### 21.4: Create summary storage service
- **Status:** pending

Extend src/services/session.service.ts with createSummary function: create SessionSummary record with all fields, link to session.

### 21.5: Create summarize API endpoint
- **Status:** pending
- **Depends on:** 21.3, 21.4

Create src/app/api/sessions/[id]/summarize/route.ts POST endpoint: validate session has transcript, call summary generator, store, return summary.

### 21.6: Create SessionSummaryView component
- **Status:** pending

Create src/components/therapist/SessionSummaryView.tsx displaying clinical summary with sections for themes, interventions, mood, engagement, progress notes.

### 21.7: Update SessionDetailModal with summary
- **Status:** pending
- **Depends on:** 21.5, 21.6

Add summary section to SessionDetailModal: show summary if exists, 'Generate Summary' button if not, loading state during generation.

