# Task 22: Client Dashboard

## Overview
- **ID:** 22
- **Priority:** HIGH
- **Status:** pending
- **Dependencies:** 4, 5, 16

## Description
Build client dashboard with welcome banner, goals, action items, and session info

## Implementation Details
Create client dashboard: Welcome banner with personalized greeting and encouragement, My Goals card with active goals and progress indicators, Upcoming Actions (homework with due dates, between-session actions, completion checkboxes), Next Session info, Recent Session Summary with takeaways.

## Test Strategy
Verify all sections display client-specific data, interactive elements work

## Subtasks (8 total)

### 22.1: Create client dashboard API endpoint
- **Status:** pending

Create src/app/api/client/dashboard/route.ts GET endpoint returning: user info, current plan summary, active goals, homework items, next session, recent session summary.

### 22.2: Create WelcomeBanner component
- **Status:** pending

Create src/components/client/WelcomeBanner.tsx with personalized greeting ('Good morning, [preferredName]!'), encouraging message from plan, decorative styling.

### 22.3: Create MyGoalsCard component
- **Status:** pending

Create src/components/client/MyGoalsCard.tsx showing active goals as visual cards with icons, progress bars (if tracking enabled), click to expand details.

### 22.4: Create UpcomingActionsCard component
- **Status:** pending

Create src/components/client/UpcomingActionsCard.tsx with homework items (interactive checkboxes), between-session actions, due dates in friendly format ('Due tomorrow').

### 22.5: Create NextSessionCard component
- **Status:** pending

Create src/components/client/NextSessionCard.tsx showing next session date/time, therapist name, session type, countdown or friendly date format.

### 22.6: Create RecentSessionCard component
- **Status:** pending

Create src/components/client/RecentSessionCard.tsx with client-friendly summary of last session, key takeaways, encouragement message.

### 22.7: Create homework completion API
- **Status:** pending

Create src/app/api/client/homework/[id]/route.ts PATCH endpoint to mark homework item as complete/incomplete.

### 22.8: Create client dashboard page
- **Status:** pending
- **Depends on:** 22.1, 22.2, 22.3, 22.4, 22.5, 22.6, 22.7

Create src/app/(dashboard)/client/dashboard/page.tsx composing all components with responsive grid layout, mobile-friendly stacking.

