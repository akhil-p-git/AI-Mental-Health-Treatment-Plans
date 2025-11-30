# Task 23: Safety Disclaimers and Crisis Resources

## Overview
- **ID:** 23
- **Priority:** HIGH
- **Status:** pending
- **Dependencies:** 5

## Description
Implement required safety disclaimers and crisis resource components throughout the app

## Implementation Details
Add safety disclaimers: Therapist dashboard banner ('AI-generated content is a draft tool...'), Client plan header ('This plan was created in partnership...'), Risk flag alert ('Potential risk language detected...'), Crisis resources footer with 988 hotline, CrisisResources component for emergency info.

## Test Strategy
Verify disclaimers appear in correct locations, links work, styling appropriate

## Subtasks (7 total)

### 23.1: Create TherapistDisclaimer component
- **Status:** pending

Create src/components/shared/TherapistDisclaimer.tsx with banner: 'AI-generated content is a draft tool for clinical review. All treatment plans require professional clinical judgment and must be reviewed before use.'

### 23.2: Create ClientPlanDisclaimer component
- **Status:** pending

Create src/components/shared/ClientPlanDisclaimer.tsx with header: 'This plan was created in partnership with your therapist. It's a guide for our work together, not a replacement for professional care.'

### 23.3: Create RiskFlagAlert component
- **Status:** pending

Create src/components/shared/RiskFlagAlert.tsx with warning styling: 'Potential risk language detected. This is an AI assessment and requires clinical review.'

### 23.4: Create CrisisResources component
- **Status:** pending

Create src/components/shared/CrisisResources.tsx with emergency resources: 988 Suicide & Crisis Lifeline, Crisis Text Line (text HOME to 741741), emergency contact info.

### 23.5: Add disclaimer to therapist dashboard
- **Status:** pending
- **Depends on:** 23.1

Add TherapistDisclaimer to therapist layout, dismissible with localStorage persistence.

### 23.6: Add disclaimer to client plan view
- **Status:** pending
- **Depends on:** 23.2, 23.4

Add ClientPlanDisclaimer to client plan header and CrisisResources to footer, always visible.

### 23.7: Add alert to risk flag UI
- **Status:** pending
- **Depends on:** 23.3

Add RiskFlagAlert to risk flag queue and individual flag views.

