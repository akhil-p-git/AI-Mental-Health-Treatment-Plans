# Task 31: Mobile Responsive Design

## Overview
- **ID:** 31
- **Priority:** MEDIUM
- **Status:** pending
- **Dependencies:** 6, 22

## Description
Ensure all pages are mobile-responsive with appropriate layouts and touch targets

## Implementation Details
Implement mobile responsiveness: Collapsible sidebar to bottom navigation, Cards stack vertically on mobile, Tables become card lists on mobile, Modals become full-screen sheets, Touch-friendly tap targets (min 44px), Test all breakpoints (mobile <640px, tablet 640-1024px, desktop >1024px).

## Test Strategy
Test on various device sizes, verify touch interactions, no horizontal scroll

## Subtasks (6 total)

### 31.1: Audit current responsive behavior
- **Status:** pending

Test all pages at mobile, tablet, desktop breakpoints. Document issues with layout, touch targets, text overflow.

### 31.2: Fix therapist dashboard responsive
- **Status:** pending
- **Depends on:** 31.1

Update therapist dashboard: stack stats cards, adjust session list, ensure bottom nav works on mobile.

### 31.3: Fix client list responsive
- **Status:** pending
- **Depends on:** 31.1

Convert table to card list on mobile, ensure search/filter works, add responsive pagination.

### 31.4: Fix plan viewer responsive
- **Status:** pending
- **Depends on:** 31.1

Stack plan sections vertically, adjust goal/intervention cards, ensure all text readable.

### 31.5: Fix modals for mobile
- **Status:** pending
- **Depends on:** 31.1

Convert modals to full-screen sheets on mobile using shadcn Sheet component.

### 31.6: Ensure touch targets
- **Status:** pending
- **Depends on:** 31.1

Audit all interactive elements for 44px minimum touch target, add padding where needed.

