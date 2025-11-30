# Task 30: E2E Tests for Main User Flows

## Overview
- **ID:** 30
- **Priority:** MEDIUM
- **Status:** pending
- **Dependencies:** 6, 22

## Description
Write Playwright E2E tests for therapist and client main workflows

## Implementation Details
Implement E2E tests with Playwright: Therapist registration and onboarding, Client creation and assignment, Transcript upload and processing, Plan generation and review, Plan editing and versioning, Client login and plan viewing, Risk flag detection and review.

## Test Strategy
All critical user flows tested end-to-end, tests pass in CI

## Subtasks (6 total)

### 30.1: Set up Playwright
- **Status:** pending

Install @playwright/test, create playwright.config.ts with baseURL, browsers (chromium, firefox), test directory.

### 30.2: Create E2E test helpers
- **Status:** pending
- **Depends on:** 30.1

Create e2e/helpers.ts with login helper, user creation, navigation helpers.

### 30.3: Write therapist registration E2E test
- **Status:** pending
- **Depends on:** 30.2

Create e2e/therapist-registration.spec.ts testing full registration flow, redirect to dashboard.

### 30.4: Write client management E2E test
- **Status:** pending
- **Depends on:** 30.2

Create e2e/client-management.spec.ts testing: create client, assign to therapist, view client detail.

### 30.5: Write plan generation E2E test
- **Status:** pending
- **Depends on:** 30.2

Create e2e/plan-generation.spec.ts testing: upload transcript, generate plan, view plan, edit plan.

### 30.6: Write client dashboard E2E test
- **Status:** pending
- **Depends on:** 30.2

Create e2e/client-dashboard.spec.ts testing: client login, view dashboard, view plan, mark homework complete.

