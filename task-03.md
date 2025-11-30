# Task 3: Database Seed Script

## Overview
- **ID:** 3
- **Priority:** MEDIUM
- **Status:** pending
- **Dependencies:** 2

## Description
Create seed script with sample therapists, clients, sessions, transcripts, and treatment plans

## Implementation Details
Implement comprehensive seed script that creates: 2-3 therapists with profiles, 5-10 clients with various presenting concerns, sample therapy sessions with synthetic transcripts, and example treatment plans. Use realistic but fully synthetic data.

## Test Strategy
Seed script runs without errors, verify data integrity and relationships

## Subtasks (8 total)

### 3.1: Create seed script structure
- **Status:** pending

Create prisma/seed.ts with async main function. Update package.json with prisma.seed configuration pointing to ts-node execution.

### 3.2: Create sample therapist users
- **Status:** pending
- **Depends on:** 3.1

Create 2-3 therapist users with hashed passwords (bcrypt), complete profiles with specializations (anxiety, depression, trauma), preferred modalities (CBT, DBT, ACT), license info.

### 3.3: Create sample client users
- **Status:** pending
- **Depends on:** 3.2

Create 5-10 client users with profiles including preferred names, pronouns, emergency contacts. Assign to therapists via ClientTherapistRelation.

### 3.4: Create sample therapy sessions
- **Status:** pending
- **Depends on:** 3.3

Create 3-5 completed sessions per client with sequential session numbers, realistic dates, durations (45-50 min), various statuses.

### 3.5: Create sample transcripts
- **Status:** pending
- **Depends on:** 3.4

Create realistic synthetic transcripts (500-1000 words each) showing therapist-client dialogue. Include various presenting concerns: anxiety, depression, relationship issues, work stress.

### 3.6: Create sample treatment plans
- **Status:** pending
- **Depends on:** 3.5

Create TreatmentPlan and TreatmentPlanVersion records with realistic clinical content: presenting concerns, SMART goals, evidence-based interventions, risk assessments, homework assignments.

### 3.7: Create sample risk flags
- **Status:** pending
- **Depends on:** 3.5

Add a few sample risk flags with different severities and categories for testing the risk management UI.

### 3.8: Add seed script execution command
- **Status:** pending
- **Depends on:** 3.7

Add npm script 'db:seed' that runs prisma db seed. Test seed script runs successfully and creates all data.

