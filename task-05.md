# Task 5: Base Layout Components

## Overview
- **ID:** 5
- **Priority:** HIGH
- **Status:** pending
- **Dependencies:** 1

## Description
Create responsive layout components for therapist and client dashboards with navigation

## Implementation Details
Implement TherapistLayout with sidebar navigation (Dashboard, Clients, Sessions, Plans, Risk Flags, Settings), ClientLayout with top navigation (Home, My Plan, Sessions, Goals), Header component with notifications and user menu, and mobile-responsive navigation with bottom nav for mobile.

## Test Strategy
Visual testing across breakpoints, keyboard navigation works, responsive behavior correct

## Subtasks (10 total)

### 5.1: Create Header component
- **Status:** pending

Create src/components/layout/Header.tsx with logo, search bar (optional), notification bell with badge, user avatar dropdown with profile link and logout. Use shadcn DropdownMenu.

### 5.2: Create Sidebar component
- **Status:** pending
- **Depends on:** 5.1

Create src/components/layout/Sidebar.tsx with collapsible navigation. Items: Dashboard, Clients, Sessions, Risk Flags, Settings. Use lucide-react icons. Active state styling.

### 5.3: Create TherapistLayout component
- **Status:** pending
- **Depends on:** 5.1, 5.2

Create src/components/layout/TherapistLayout.tsx combining Header and Sidebar. Implement responsive behavior: full sidebar on desktop, collapsible on tablet, bottom nav on mobile.

### 5.4: Create ClientNavigation component
- **Status:** pending
- **Depends on:** 5.1

Create src/components/layout/ClientNavigation.tsx with horizontal tab-style nav: Home, My Plan, Sessions, Goals. Mobile: bottom navigation bar.

### 5.5: Create ClientLayout component
- **Status:** pending
- **Depends on:** 5.1, 5.4

Create src/components/layout/ClientLayout.tsx with Header (simplified, no notifications) and ClientNavigation. Clean, friendly styling with more whitespace.

### 5.6: Create mobile bottom navigation
- **Status:** pending
- **Depends on:** 5.2

Create src/components/layout/MobileNav.tsx fixed bottom navigation for mobile breakpoint (<640px). Show only on mobile, icons with labels.

### 5.7: Create therapist dashboard layout route
- **Status:** pending
- **Depends on:** 5.3

Create src/app/(dashboard)/therapist/layout.tsx using TherapistLayout. Wrap children with layout component.

### 5.8: Create client dashboard layout route
- **Status:** pending
- **Depends on:** 5.5

Create src/app/(dashboard)/client/layout.tsx using ClientLayout. Wrap children with layout component.

### 5.9: Create loading and error components
- **Status:** pending

Create src/components/shared/LoadingSpinner.tsx, src/components/shared/ErrorBoundary.tsx, src/components/shared/EmptyState.tsx for consistent loading/error states.

### 5.10: Configure global styles and theme
- **Status:** pending

Update src/app/globals.css with CSS variables for colors (primary, therapist accent, client accent, semantic colors, risk severity colors). Configure dark mode support if desired.

