# Task 25: Golden Examples System

## Overview
- **ID:** 25
- **Priority:** LOW
- **Status:** pending
- **Dependencies:** 24

## Description
Implement golden examples CRUD for therapist-guided AI customization

## Implementation Details
Build golden examples feature: Examples library page, Add example from existing plan (anonymized) or create from scratch, Tag examples for categorization, Active/inactive toggle, Include examples in plan generation prompts as few-shot examples.

## Test Strategy
Test CRUD operations, examples included in prompts, affect output quality

## Subtasks (5 total)

### 25.1: Create golden examples API endpoints
- **Status:** pending

Create src/app/api/therapist/examples/route.ts GET (list), POST (create). Create src/app/api/therapist/examples/[id]/route.ts PATCH, DELETE.

### 25.2: Create GoldenExampleCard component
- **Status:** pending

Create src/components/therapist/GoldenExampleCard.tsx showing title, description, tags, active status toggle, edit/delete buttons.

### 25.3: Create GoldenExampleEditor component
- **Status:** pending

Create src/components/therapist/GoldenExampleEditor.tsx with form: title, description, plan content (JSON or structured editor), tags input.

### 25.4: Create golden examples page
- **Status:** pending
- **Depends on:** 25.1, 25.2, 25.3

Create src/app/(dashboard)/therapist/settings/examples/page.tsx with examples list, add button, GoldenExampleEditor modal.

### 25.5: Integrate examples into plan generation
- **Status:** pending
- **Depends on:** 25.1

Update plan generator to fetch active golden examples, include in prompt as few-shot examples.

