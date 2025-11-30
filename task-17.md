# Task 17: Treatment Plan Editor

## Overview
- **ID:** 17
- **Priority:** MEDIUM
- **Status:** pending
- **Dependencies:** 15

## Description
Implement rich plan editing with section editors for goals, interventions, and risk assessment

## Implementation Details
Build plan editor: TipTap rich text editor for narrative fields, Goal editor (type, descriptions, status, milestones, linked interventions), Intervention editor (modality dropdown, technique, descriptions, frequency), Risk assessment editor with level selector, Auto-save drafts every 30 seconds, Manual save creates new version.

## Test Strategy
Test editing all field types, auto-save works, version creation on save

## Subtasks (8 total)

### 17.1: Install and configure TipTap
- **Status:** pending

Install @tiptap/react, @tiptap/starter-kit, @tiptap/extension-placeholder. Create src/components/ui/RichTextEditor.tsx wrapper with basic formatting toolbar.

### 17.2: Create GoalEditor component
- **Status:** pending

Create src/components/therapist/editor/GoalEditor.tsx with fields: type dropdown, clinical description (textarea), client description (textarea), target date picker, status selector, milestones list (add/remove), linked interventions multi-select.

### 17.3: Create InterventionEditor component
- **Status:** pending

Create src/components/therapist/editor/InterventionEditor.tsx with fields: modality dropdown (CBT, DBT, ACT, etc.), technique input with suggestions, descriptions, frequency selector, status.

### 17.4: Create RiskAssessmentEditor component
- **Status:** pending

Create src/components/therapist/editor/RiskAssessmentEditor.tsx with level selector (confirm for HIGH/CRITICAL), risk factors list (add/remove), mitigation strategies list.

### 17.5: Create PlanEditForm component
- **Status:** pending
- **Depends on:** 17.1, 17.2, 17.3, 17.4

Create src/components/therapist/editor/PlanEditForm.tsx using react-hook-form with all sections: presenting concerns, goals (dynamic list), interventions (dynamic list), risk assessment, strengths, homework.

### 17.6: Implement auto-save functionality
- **Status:** pending
- **Depends on:** 17.5

Add auto-save hook that saves draft to localStorage every 30 seconds. Show 'Draft saved' indicator. Restore from draft on page load if newer than DB version.

### 17.7: Create plan update API for manual edits
- **Status:** pending

Create src/app/api/plans/[id]/route.ts PATCH endpoint: validate changes, create new TreatmentPlanVersion with triggerType 'manual_edit', update currentVersionId.

### 17.8: Create plan editor page
- **Status:** pending
- **Depends on:** 17.5, 17.6, 17.7

Create src/app/(dashboard)/therapist/clients/[clientId]/plan/edit/page.tsx with PlanEditForm, save/cancel buttons, edit summary input (required before save).

