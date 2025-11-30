# Task 8: Client Detail View

## Overview
- **ID:** 8
- **Priority:** HIGH
- **Status:** pending
- **Dependencies:** 7

## Description
Create comprehensive client detail page with tabs for overview, sessions, plan, risks, and notes

## Implementation Details
Implement tabbed client detail view: Overview tab (demographics, timeline, plan summary, risk summary), Sessions tab (history list, upload transcript), Treatment Plan tab (current plan, version history, edit), Risk Flags tab (flags list, review interface), Notes tab (private notes, case formulation).

## Test Strategy
Verify all tabs load correctly, data displays accurately, edit functions work

## Subtasks (8 total)

### 8.1: Create client detail API endpoint
- **Status:** pending

Create src/app/api/clients/[id]/route.ts GET returning full client data including profile, relationship, sessions count, current plan summary, risk flags count.

### 8.2: Create ClientOverviewTab component
- **Status:** pending

Create src/components/therapist/ClientOverviewTab.tsx with client demographics, relationship timeline, current treatment plan summary card, risk assessment summary.

### 8.3: Create ClientSessionsTab component
- **Status:** pending

Create src/components/therapist/ClientSessionsTab.tsx with sessions history list (date, number, status, summary preview), upload transcript button, create new session button.

### 8.4: Create ClientPlanTab component
- **Status:** pending

Create src/components/therapist/ClientPlanTab.tsx showing current treatment plan with all sections, version history sidebar, edit button, generate/update plan button.

### 8.5: Create ClientRisksTab component
- **Status:** pending

Create src/components/therapist/ClientRisksTab.tsx listing all risk flags for client, filter by status (unreviewed, confirmed, dismissed), quick review interface.

### 8.6: Create ClientNotesTab component
- **Status:** pending

Create src/components/therapist/ClientNotesTab.tsx with rich text editor for therapist private notes, case formulation section, supervision notes.

### 8.7: Create client detail page
- **Status:** pending
- **Depends on:** 8.1, 8.2, 8.3, 8.4, 8.5, 8.6

Create src/app/(dashboard)/therapist/clients/[clientId]/page.tsx with client header (name, status, quick actions), shadcn Tabs component with all 5 tabs.

### 8.8: Create useClientDetail hook
- **Status:** pending
- **Depends on:** 8.1

Create src/hooks/useClientDetail.ts with React Query for fetching client detail, related data for each tab on demand.

