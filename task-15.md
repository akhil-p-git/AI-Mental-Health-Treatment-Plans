# Task 15: Treatment Plan Viewer - Therapist View

## Overview
- **ID:** 15
- **Priority:** HIGH
- **Status:** pending
- **Dependencies:** 13

## Description
Create therapist treatment plan viewer with all clinical sections

## Implementation Details
Build therapist plan viewer component: Presenting Concerns section, Clinical Impressions, Diagnoses with ICD codes, Goals (short/long term) with status indicators, Interventions with modality tags, Risk Assessment with severity badge, Strengths & Protective Factors, Homework assignments, Clinical Notes.

## Test Strategy
Verify all sections render correctly, data displays accurately, styling consistent

## Subtasks (8 total)

### 15.1: Create PlanSection component
- **Status:** pending

Create src/components/therapist/PlanSection.tsx as reusable section wrapper with title, optional icon, collapsible content, consistent styling.

### 15.2: Create PresentingConcernsList component
- **Status:** pending
- **Depends on:** 15.1

Create src/components/therapist/plan/PresentingConcernsList.tsx displaying bullet list of concerns with clinical impressions below.

### 15.3: Create GoalsList component
- **Status:** pending
- **Depends on:** 15.1

Create src/components/therapist/plan/GoalsList.tsx with goals grouped by type (short/long term), status badge (not started, in progress, achieved), progress bar if applicable, milestones list.

### 15.4: Create InterventionsList component
- **Status:** pending
- **Depends on:** 15.1

Create src/components/therapist/plan/InterventionsList.tsx with modality badge (CBT, DBT, etc.), technique name, description, frequency, status.

### 15.5: Create RiskAssessmentCard component
- **Status:** pending
- **Depends on:** 15.1

Create src/components/therapist/plan/RiskAssessmentCard.tsx with severity badge (color-coded), risk factors list, mitigation strategies.

### 15.6: Create StrengthsSection component
- **Status:** pending
- **Depends on:** 15.1

Create src/components/therapist/plan/StrengthsSection.tsx displaying strengths and protective factors as chips/tags.

### 15.7: Create HomeworkList component
- **Status:** pending
- **Depends on:** 15.1

Create src/components/therapist/plan/HomeworkList.tsx with task, due date, notes. Checkbox for completion tracking.

### 15.8: Create TherapistPlanViewer component
- **Status:** pending
- **Depends on:** 15.2, 15.3, 15.4, 15.5, 15.6, 15.7

Create src/components/therapist/TherapistPlanViewer.tsx composing all plan sections with header (client name, last updated, version), action buttons (Edit, Export, Generate Update).

