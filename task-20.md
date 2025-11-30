# Task 20: Risk Flag Management UI

## Overview
- **ID:** 20
- **Priority:** HIGH
- **Status:** pending
- **Dependencies:** 19

## Description
Build risk flag queue, review interface, and safety dashboard

## Implementation Details
Create risk flag UI: Flag queue sorted by severity (unreviewed first), Filter by client, category, severity, Review interface with transcript context, One-click expand to full transcript, Confirm/Dismiss buttons with notes, Safety dashboard with high-risk clients overview, Recent critical flags.

## Test Strategy
Test queue displays correctly, review actions work, filters function

## Subtasks (7 total)

### 20.1: Create RiskFlagCard component
- **Status:** pending

Create src/components/therapist/RiskFlagCard.tsx showing severity badge (color-coded), category, client name, flagged text excerpt, timestamp, review status.

### 20.2: Create RiskFlagFilters component
- **Status:** pending

Create src/components/therapist/RiskFlagFilters.tsx with dropdowns: client selector, severity filter, category filter, status filter (all, unreviewed, confirmed, dismissed).

### 20.3: Create RiskFlagQueue component
- **Status:** pending
- **Depends on:** 20.1, 20.2

Create src/components/therapist/RiskFlagQueue.tsx displaying list of flags sorted by severity (critical first) then by unreviewed status. Use virtualized list for performance.

### 20.4: Create RiskFlagReviewModal component
- **Status:** pending

Create src/components/therapist/RiskFlagReviewModal.tsx showing full flag details, transcript context (before/after), expand to full transcript button, Confirm/Dismiss buttons, notes textarea.

### 20.5: Create SafetyDashboard component
- **Status:** pending

Create src/components/therapist/SafetyDashboard.tsx showing: high-risk clients count, recent critical flags, review completion stats, quick links to clients with unreviewed flags.

### 20.6: Create risk flags page
- **Status:** pending
- **Depends on:** 20.3, 20.4, 20.5

Create src/app/(dashboard)/therapist/risk-flags/page.tsx with SafetyDashboard at top, RiskFlagFilters, RiskFlagQueue, RiskFlagReviewModal.

### 20.7: Create useRiskFlags hook
- **Status:** pending

Create src/hooks/useRiskFlags.ts with React Query for fetching flags, review mutation, optimistic updates.

