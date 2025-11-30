# Task 34: Explainability - Source Attribution (Bonus)

## Overview
- **ID:** 34
- **Priority:** LOW
- **Status:** pending
- **Dependencies:** 13, 26

## Description
Add click-to-view source attribution for plan elements showing influencing transcript snippets

## Implementation Details
Implement source attribution: Track which transcript chunks influenced each plan element during generation, Store attribution metadata in plan version, Make plan elements clickable in UI, Display relevant transcript quotes on click, Show AI reasoning and confidence score.

## Test Strategy
Test attribution tracking, UI displays sources correctly

## Subtasks (3 total)

### 34.1: Update plan generation for attribution
- **Status:** pending

Modify plan generation prompt to include source references for each element. Store attribution data in plan version metadata.

### 34.2: Create AttributionPopover component
- **Status:** pending

Create src/components/therapist/AttributionPopover.tsx showing transcript quotes, AI reasoning, confidence score when clicking plan element.

### 34.3: Update plan viewer for attributions
- **Status:** pending
- **Depends on:** 34.1, 34.2

Make goals, interventions, concerns clickable in therapist plan viewer. Show AttributionPopover on click.

