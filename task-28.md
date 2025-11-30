# Task 28: Unit Tests for Core Services

## Overview
- **ID:** 28
- **Priority:** MEDIUM
- **Status:** pending
- **Dependencies:** 11, 13, 19

## Description
Write unit tests for plan parser, risk detector, and transcript processor

## Implementation Details
Implement unit tests: Plan parser tests (valid JSON extraction, schema validation, edge cases, fallback behavior), Risk detection tests (pattern matching, severity classification, false positive handling), Transcript processor tests (chunking, speaker detection, embedding generation).

## Test Strategy
Achieve 80%+ coverage on core services, all tests pass

## Subtasks (6 total)

### 28.1: Set up test utilities
- **Status:** pending

Create __tests__/utils/setup.ts with test helpers, mock factories for Prisma models, mock OpenAI responses.

### 28.2: Write JSON parser tests
- **Status:** pending
- **Depends on:** 28.1

Create __tests__/unit/utils/jsonParser.test.ts testing: extract from markdown blocks, handle plain JSON, invalid JSON throws ParseError, schema validation.

### 28.3: Write plan generator tests
- **Status:** pending
- **Depends on:** 28.1

Create __tests__/unit/services/plan-generator.test.ts testing: prompt construction, response parsing, schema validation, error handling, client content generation.

### 28.4: Write risk detector tests
- **Status:** pending
- **Depends on:** 28.1

Create __tests__/unit/services/risk-detector.test.ts testing: category detection, severity classification, confidence scores, false positive handling.

### 28.5: Write transcript processor tests
- **Status:** pending
- **Depends on:** 28.1

Create __tests__/unit/services/transcript-processor.test.ts testing: text cleaning, speaker detection, chunking logic, embedding generation calls.

### 28.6: Write diff utility tests
- **Status:** pending
- **Depends on:** 28.1

Create __tests__/unit/utils/diff.test.ts testing: goal changes detection, intervention changes, risk level changes.

