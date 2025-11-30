# Task 19: Risk Detection System

## Overview
- **ID:** 19
- **Priority:** HIGH
- **Status:** pending
- **Dependencies:** 11, 12

## Description
Implement AI-powered risk detection from transcripts with flag storage and severity classification

## Implementation Details
Build risk detection: Process transcript chunks through risk detection prompt, Detect categories (self-harm, suicide ideation, harm to others, substance abuse, domestic violence, child abuse, psychosis), Classify severity (low, medium, high, critical), Store RiskFlag records with context, Flag text excerpts with surrounding context.

## Test Strategy
Test detection on sample transcripts with known risk language, verify classification accuracy

## Subtasks (7 total)

### 19.1: Create risk detection prompt template
- **Status:** pending

Create src/services/ai/prompts/risk-detection.ts with detailed prompt: categories to check, severity definitions, output format (JSON array of flags with category, severity, flaggedText, reasoning, confidence).

### 19.2: Create risk detection Zod schema
- **Status:** pending

Create src/types/risk.ts with Zod schemas for RiskFlag output, RiskCategory enum, RiskSeverity enum.

### 19.3: Create risk detector service
- **Status:** pending
- **Depends on:** 19.1, 19.2

Create src/services/ai/risk-detector.ts with detectRisks function: accept transcript chunks, process each through prompt, aggregate results, deduplicate overlapping flags.

### 19.4: Create risk flag storage service
- **Status:** pending

Create src/services/risk.service.ts with createFlags function: store RiskFlag records with transcript reference, context (before/after text from chunk).

### 19.5: Integrate risk detection into transcript processing
- **Status:** pending
- **Depends on:** 19.3, 19.4

Update transcript processor worker to call risk detector after chunking, store flags, update transcript metadata with flag counts.

### 19.6: Create risk flags API endpoint
- **Status:** pending
- **Depends on:** 19.4

Create src/app/api/risk-flags/route.ts GET endpoint with filters: clientId, severity, category, reviewed status. Return flags with transcript and client info.

### 19.7: Create flag review API endpoint
- **Status:** pending

Create src/app/api/risk-flags/[id]/review/route.ts PATCH endpoint: update reviewedAt, reviewedBy, isConfirmed, reviewNotes.

