# Task 29: Integration Tests for API Routes

## Overview
- **ID:** 29
- **Priority:** MEDIUM
- **Status:** pending
- **Dependencies:** 4, 10, 13

## Description
Write integration tests for authentication, plan generation, and transcript upload APIs

## Implementation Details
Implement integration tests: Auth flow tests (registration, login, logout, refresh), Plan generation tests (from transcript, updates, permissions), Transcript upload tests (file handling, processing status), Use test database and mocked AI responses.

## Test Strategy
All API routes tested, mock AI calls, verify database state

## Subtasks (6 total)

### 29.1: Set up test database
- **Status:** pending

Configure separate test database URL, create test setup/teardown scripts to reset DB between tests.

### 29.2: Create API test helpers
- **Status:** pending
- **Depends on:** 29.1

Create __tests__/integration/helpers.ts with authenticated request helpers, user factory, session factory.

### 29.3: Write auth API tests
- **Status:** pending
- **Depends on:** 29.2

Create __tests__/integration/api/auth.test.ts testing: registration validation, login success/failure, token refresh, logout.

### 29.4: Write clients API tests
- **Status:** pending
- **Depends on:** 29.2

Create __tests__/integration/api/clients.test.ts testing: list clients, create client, get client detail, authorization (therapist can only see own clients).

### 29.5: Write transcript API tests
- **Status:** pending
- **Depends on:** 29.2

Create __tests__/integration/api/transcripts.test.ts testing: upload file, upload text, status polling, error handling.

### 29.6: Write plan API tests
- **Status:** pending
- **Depends on:** 29.2

Create __tests__/integration/api/plans.test.ts testing: generate plan (with mocked AI), update plan, get versions, edit plan.

