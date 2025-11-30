# Task 24: Therapist AI Preferences

## Overview
- **ID:** 24
- **Priority:** MEDIUM
- **Status:** pending
- **Dependencies:** 4, 12

## Description
Build AI preferences settings page with modality, detail level, and custom instructions

## Implementation Details
Create AI preferences UI and storage: Default therapeutic modality dropdown (CBT, DBT, ACT, etc.), Plan detail level (concise, detailed, comprehensive), Client language level (simple, accessible, standard), Content toggles (homework, risk assessment, session summaries), Custom instructions text field, Store in TherapistAIPreference.

## Test Strategy
Test preferences save correctly, are applied to plan generation

## Subtasks (5 total)

### 24.1: Create preferences API endpoints
- **Status:** pending

Create src/app/api/therapist/preferences/route.ts GET and PATCH endpoints for TherapistAIPreference model.

### 24.2: Create AIPreferencesForm component
- **Status:** pending

Create src/components/therapist/AIPreferencesForm.tsx with: modality dropdown, detail level radio, language level radio, content toggles, custom instructions textarea.

### 24.3: Create AI settings page
- **Status:** pending
- **Depends on:** 24.1, 24.2

Create src/app/(dashboard)/therapist/settings/ai/page.tsx with AIPreferencesForm, save button, success toast.

### 24.4: Integrate preferences into plan generation
- **Status:** pending
- **Depends on:** 24.1

Update plan generator to fetch therapist preferences, incorporate into prompt (preferred modality, detail level, custom instructions).

### 24.5: Create useAIPreferences hook
- **Status:** pending
- **Depends on:** 24.1

Create src/hooks/useAIPreferences.ts with React Query for fetching and updating preferences.

