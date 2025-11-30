# Task 13: Treatment Plan Generation - Initial Plan

## Overview
- **ID:** 13
- **Priority:** HIGH
- **Status:** pending
- **Dependencies:** 11, 12

## Description
Implement AI-powered initial treatment plan generation from session transcript

## Implementation Details
Build plan generation service: Construct comprehensive prompt with transcript content, Parse AI response into structured plan (presenting concerns, goals, interventions, risk assessment, strengths, homework), Validate output against schema, Create TreatmentPlan and TreatmentPlanVersion records, Generate client-facing content in second pass.

## Test Strategy
Test plan generation produces valid output, all fields populated correctly, stored properly

## Subtasks (8 total)

### 13.1: Create treatment plan Zod schemas
- **Status:** pending

Create src/types/plan.ts with Zod schemas for: Goal, Intervention, RiskAssessment, Homework, TreatmentPlanContent, ClientFacingContent. Export TypeScript types.

### 13.2: Create initial plan prompt template
- **Status:** pending
- **Depends on:** 13.1

Create src/services/ai/prompts/plan-initial.ts with detailed system prompt for initial plan generation. Include: role definition, output schema, clinical guidelines, example structure.

### 13.3: Create client content prompt template
- **Status:** pending
- **Depends on:** 13.1

Create src/services/ai/prompts/client-content.ts with prompt to transform clinical plan into client-friendly language (8th grade reading level, warm tone, no jargon).

### 13.4: Create plan generator service
- **Status:** pending
- **Depends on:** 13.2

Create src/services/ai/plan-generator.ts with generateInitialPlan function: fetch transcript, therapist preferences, construct prompt, call structured output service, validate response.

### 13.5: Create client content generator
- **Status:** pending
- **Depends on:** 13.3

Create src/services/ai/client-content-generator.ts to generate clientPresentingConcerns, clientGoalsSummary, clientNextSteps, clientStrengths, clientEncouragement from clinical plan.

### 13.6: Create plan storage service
- **Status:** pending
- **Depends on:** 13.1

Create src/services/plan.service.ts with createPlan function: create TreatmentPlan record (status: DRAFT), create TreatmentPlanVersion with all content, set currentVersionId.

### 13.7: Create plan generation API endpoint
- **Status:** pending
- **Depends on:** 13.4, 13.5, 13.6

Create src/app/api/plans/generate/route.ts POST endpoint: validate session has transcript, call plan generator, store plan, return plan data. Handle errors gracefully.

### 13.8: Create usePlanGeneration hook
- **Status:** pending
- **Depends on:** 13.7

Create src/hooks/usePlanGeneration.ts with mutation for triggering generation, loading state, error handling, success callback to refresh client data.

