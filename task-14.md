# Task 14: Treatment Plan Generation - Plan Updates

## Overview
- **ID:** 14
- **Priority:** HIGH
- **Status:** pending
- **Dependencies:** 13

## Description
Implement plan update generation from new session transcripts with diff tracking

## Implementation Details
Build plan update service: Fetch existing plan and transcript, Construct update prompt with existing context, Parse updated plan, Generate diff summary (goals added/modified/completed, interventions changed, risk level changes), Create new TreatmentPlanVersion with diffFromPrevious field.

## Test Strategy
Test updates incorporate new info, diff correctly identifies changes, versions tracked

## Subtasks (6 total)

### 14.1: Create plan update prompt template
- **Status:** pending

Create src/services/ai/prompts/plan-update.ts with prompt that includes existing plan context, instructs to preserve progress, update based on new session, track what changed.

### 14.2: Create diff generation utility
- **Status:** pending

Create src/utils/diff.ts with functions to compare plan versions: goalsAdded, goalsModified, goalsCompleted, interventionsChanged, riskLevelChange. Return structured diff summary.

### 14.3: Create plan update generator service
- **Status:** pending
- **Depends on:** 14.1

Extend src/services/ai/plan-generator.ts with updatePlan function: fetch current plan and new transcript, construct update prompt, generate updated plan with diff summary.

### 14.4: Create version creation service
- **Status:** pending
- **Depends on:** 14.2

Extend src/services/plan.service.ts with createVersion function: increment version number, store diffFromPrevious, update TreatmentPlan.currentVersionId.

### 14.5: Create plan update API endpoint
- **Status:** pending
- **Depends on:** 14.3, 14.4

Create src/app/api/plans/[id]/update/route.ts POST endpoint: validate existing plan and new transcript, call update generator, create new version, return updated plan.

### 14.6: Update plan generation hook
- **Status:** pending
- **Depends on:** 14.5

Extend src/hooks/usePlanGeneration.ts with updatePlan mutation, handle mode (initial vs update) based on existing plan presence.

