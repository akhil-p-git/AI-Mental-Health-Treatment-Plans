# Task 9: Session Management

## Overview
- **ID:** 9
- **Priority:** HIGH
- **Status:** pending
- **Dependencies:** 7

## Description
Build session management with calendar view, session detail modal, and CRUD operations

## Implementation Details
Create session management features: Sessions list page, Calendar view (month/week/day), Session detail modal with metadata, transcript viewer, summary, and plan generation trigger. Implement session CRUD APIs and status management.

## Test Strategy
Test session creation, editing, status changes, calendar navigation

## Subtasks (7 total)

### 9.1: Create sessions API endpoints
- **Status:** pending

Create src/app/api/sessions/route.ts GET (list with filters), POST (create). Create src/app/api/sessions/[id]/route.ts GET, PATCH, DELETE.

### 9.2: Create SessionsList component
- **Status:** pending

Create src/components/therapist/SessionsList.tsx with filterable list of sessions, client name, date, status badge, quick actions (view, edit, delete).

### 9.3: Create SessionCalendar component
- **Status:** pending

Create src/components/therapist/SessionCalendar.tsx using a calendar library (react-big-calendar or custom). Month/week/day views, color-coded by status, click to open detail.

### 9.4: Create SessionDetailModal component
- **Status:** pending

Create src/components/therapist/SessionDetailModal.tsx showing session metadata, client info, transcript (if exists), summary (if exists), buttons: Upload Transcript, Generate Summary, Generate/Update Plan.

### 9.5: Create CreateSessionModal component
- **Status:** pending

Create src/components/therapist/CreateSessionModal.tsx with form: select client, date/time picker, session type, location. Validation and creation.

### 9.6: Create sessions page
- **Status:** pending
- **Depends on:** 9.1, 9.2, 9.3, 9.4, 9.5

Create src/app/(dashboard)/therapist/sessions/page.tsx with toggle between list and calendar view, filters, create session button.

### 9.7: Create useSessions hook
- **Status:** pending
- **Depends on:** 9.1

Create src/hooks/useSessions.ts with React Query for sessions list, CRUD mutations, calendar data formatting.

