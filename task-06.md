# Task 6: Therapist Dashboard Home

## Overview
- **ID:** 6
- **Priority:** HIGH
- **Status:** pending
- **Dependencies:** 4, 5

## Description
Build therapist dashboard with quick stats, upcoming sessions, recent activity, and clients needing attention

## Implementation Details
Create dashboard home page with: Quick Stats Card (active clients, sessions this week, plans needing review, risk flags), Upcoming Sessions List (next 5 sessions with quick actions), Recent Activity Feed (plan generations, risk flags, client activity), and Clients Needing Attention section.

## Test Strategy
Verify all stats calculate correctly, quick actions work, responsive design

## Subtasks (7 total)

### 6.1: Create dashboard API endpoint
- **Status:** pending

Create src/app/api/therapist/dashboard/route.ts GET endpoint returning: clientCount, sessionsThisWeek, plansNeedingReview, unreviewedRiskFlags, upcomingSessions, recentActivity, clientsNeedingAttention.

### 6.2: Create QuickStatsCard component
- **Status:** pending

Create src/components/therapist/QuickStatsCard.tsx displaying 4 stat cards in a grid: Active Clients, Sessions This Week, Plans to Review, Risk Flags. Use shadcn Card with icons.

### 6.3: Create UpcomingSessionsList component
- **Status:** pending

Create src/components/therapist/UpcomingSessionsList.tsx showing next 5 sessions with client name, avatar, time, session number. Quick action buttons: Start, View Client, Upload Transcript.

### 6.4: Create RecentActivityFeed component
- **Status:** pending

Create src/components/therapist/RecentActivityFeed.tsx showing recent events: plan generations, risk flags created, client activity. Timestamp, icon per activity type, click to navigate.

### 6.5: Create ClientsNeedingAttention component
- **Status:** pending

Create src/components/therapist/ClientsNeedingAttention.tsx listing clients with: plans >30 days old, unreviewed risk flags, approaching milestones. Priority badge, quick action to view.

### 6.6: Create therapist dashboard page
- **Status:** pending
- **Depends on:** 6.1, 6.2, 6.3, 6.4, 6.5

Create src/app/(dashboard)/therapist/dashboard/page.tsx composing all dashboard components. Use React Query for data fetching. Responsive grid layout.

### 6.7: Create useDashboard hook
- **Status:** pending
- **Depends on:** 6.1

Create src/hooks/useDashboard.ts using React Query to fetch dashboard data with proper caching, refetch intervals, and loading states.

