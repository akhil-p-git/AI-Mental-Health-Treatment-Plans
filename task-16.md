# Task 16: Treatment Plan Viewer - Client View

## Overview
- **ID:** 16
- **Priority:** HIGH
- **Status:** pending
- **Dependencies:** 13

## Description
Create client-friendly treatment plan viewer with accessible language

## Implementation Details
Build client plan viewer: 'What Brought Me Here' section, 'My Goals' with visual cards and progress, 'How We're Working Together' (plain language interventions), 'My Action Items' (homework checklist), 'My Strengths' section, Encouraging framing throughout, Crisis resources footer.

## Test Strategy
Verify plain language used, all sections display, mobile-friendly layout

## Subtasks (8 total)

### 16.1: Create ClientPlanHeader component
- **Status:** pending

Create src/components/client/ClientPlanHeader.tsx with 'Your Treatment Plan' title, last updated date, therapist name, encouraging subtitle.

### 16.2: Create WhatBroughtMeHere component
- **Status:** pending

Create src/components/client/WhatBroughtMeHere.tsx displaying clientPresentingConcerns in warm, first-person language.

### 16.3: Create MyGoalsSection component
- **Status:** pending

Create src/components/client/MyGoalsSection.tsx with visual goal cards, friendly icons, progress indicators (if enabled), plain language descriptions.

### 16.4: Create HowWeWorkTogether component
- **Status:** pending

Create src/components/client/HowWeWorkTogether.tsx explaining interventions in plain language, what to expect in sessions, why this approach helps.

### 16.5: Create MyActionItems component
- **Status:** pending

Create src/components/client/MyActionItems.tsx with homework checklist (interactive checkboxes), between-session actions, due dates in friendly format.

### 16.6: Create MyStrengths component
- **Status:** pending

Create src/components/client/MyStrengths.tsx highlighting client strengths in encouraging, empowering way.

### 16.7: Create CrisisResourcesFooter component
- **Status:** pending

Create src/components/shared/CrisisResourcesFooter.tsx with disclaimer about professional care, 988 hotline, emergency resources. Always visible on client plan.

### 16.8: Create ClientPlanViewer component
- **Status:** pending
- **Depends on:** 16.1, 16.2, 16.3, 16.4, 16.5, 16.6, 16.7

Create src/components/client/ClientPlanViewer.tsx composing all client sections with friendly styling, mobile-optimized layout, CrisisResourcesFooter.

