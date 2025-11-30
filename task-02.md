# Task 2: Database Schema Implementation

## Overview
- **ID:** 2
- **Priority:** HIGH
- **Status:** pending
- **Dependencies:** 1

## Description
Create complete Prisma schema with all models for users, sessions, transcripts, treatment plans, and risk flags

## Implementation Details
Implement the full database schema including: User, AuthSession, TherapistProfile, ClientProfile, ClientTherapistRelation, TherapySession, Transcript, TranscriptChunk, RiskFlag, SessionSummary, TreatmentPlan, TreatmentPlanVersion, TherapistAIPreference, GoldenExample, EvaluationRun, EvaluationSample, and AuditLog models. Set up pgvector extension for embeddings.

## Test Strategy
Run migrations successfully, verify all relations work with seed data, test cascade deletes

## Subtasks (15 total)

### 2.1: Configure Prisma with pgvector extension
- **Status:** pending

In schema.prisma, add generator with previewFeatures = ['postgresqlExtensions'], datasource with extensions = [pgvector(map: 'vector')]

### 2.2: Create User and Auth models
- **Status:** pending
- **Depends on:** 2.1

Create User model with id (cuid), email (unique), passwordHash, firstName, lastName, role (enum: THERAPIST, CLIENT, ADMIN), avatarUrl, phone, isActive, emailVerified, timestamps. Create AuthSession model with token, expiresAt, ipAddress, userAgent.

### 2.3: Create TherapistProfile model
- **Status:** pending
- **Depends on:** 2.2

Create TherapistProfile with id, userId (unique), licenseNumber, licenseState, specializations (String[]), preferredModalities (String[]), yearsExperience, bio, timestamps. Add relation to User.

### 2.4: Create ClientProfile model
- **Status:** pending
- **Depends on:** 2.2

Create ClientProfile with id, userId (unique), dateOfBirth, emergencyContact, emergencyPhone, preferredName, pronouns, timestamps. Add relation to User.

### 2.5: Create ClientTherapistRelation model
- **Status:** pending
- **Depends on:** 2.3, 2.4

Create ClientTherapistRelation with id, clientId, therapistId, status (active/paused/terminated), startDate, endDate, notes. Add unique constraint on [clientId, therapistId].

### 2.6: Create TherapySession model
- **Status:** pending
- **Depends on:** 2.5

Create TherapySession with id, clientId, therapistId, sessionNumber, scheduledAt, startedAt, endedAt, durationMinutes, status (enum: SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED, NO_SHOW), sessionType, location, notes, timestamps.

### 2.7: Create Transcript and TranscriptChunk models
- **Status:** pending
- **Depends on:** 2.6

Create Transcript with id, sessionId (unique), source (enum: TEXT_UPLOAD, TEXT_PASTE, AUDIO_UPLOAD, VIDEO_UPLOAD), status (enum: UPLOADING, PROCESSING, READY, ERROR), rawContent, processedContent, wordCount, durationSeconds, file metadata, processing metadata. Create TranscriptChunk with embedding field using Unsupported('vector(1536)').

### 2.8: Create RiskFlag model
- **Status:** pending
- **Depends on:** 2.7

Create RiskFlag with id, transcriptId, category (enum: SELF_HARM, SUICIDE_IDEATION, HARM_TO_OTHERS, etc.), severity (enum: LOW, MEDIUM, HIGH, CRITICAL), flaggedText, contextBefore, contextAfter, aiReasoning, confidence, review fields.

### 2.9: Create SessionSummary model
- **Status:** pending
- **Depends on:** 2.6

Create SessionSummary with id, sessionId (unique), clinicalSummary, keyThemes (String[]), interventionsUsed (String[]), clientMood, clientEngagement, progressNotes, clientSummary, keyTakeaways (String[]), encouragement, modelUsed, promptVersion, tokensUsed.

### 2.10: Create TreatmentPlan and TreatmentPlanVersion models
- **Status:** pending
- **Depends on:** 2.7

Create TreatmentPlan with id, clientId, status (enum: DRAFT, ACTIVE, ARCHIVED, SUPERSEDED), currentVersionId. Create TreatmentPlanVersion with all clinical fields (presentingConcerns, goals as Json, interventions as Json, riskAssessment as Json, etc.) and all client-facing fields.

### 2.11: Create TherapistAIPreference model
- **Status:** pending
- **Depends on:** 2.3

Create TherapistAIPreference with id, therapistId (unique), preferredModel, defaultModality, planDetailLevel, includeHomework, includeRiskAssessment, clientLanguageLevel, customInstructions.

### 2.12: Create GoldenExample model
- **Status:** pending
- **Depends on:** 2.3

Create GoldenExample with id, therapistId, title, description, planContent (Json), tags (String[]), isActive, timestamps.

### 2.13: Create AuditLog model
- **Status:** pending
- **Depends on:** 2.2

Create AuditLog with id, userId, action, entityType, entityId, metadata (Json), ipAddress, userAgent, createdAt. Add indexes for efficient querying.

### 2.14: Run initial migration
- **Status:** pending
- **Depends on:** 2.13

Run npx prisma migrate dev --name init to create database tables. Verify migration succeeds and all tables are created.

### 2.15: Create Prisma client singleton
- **Status:** pending
- **Depends on:** 2.14

Create src/lib/prisma.ts with singleton pattern for Prisma client to prevent multiple instances in development.

