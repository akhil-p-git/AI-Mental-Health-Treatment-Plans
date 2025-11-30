# Task 33: Model Evaluation Dashboard (Bonus)

## Overview
- **ID:** 33
- **Priority:** LOW
- **Status:** pending
- **Dependencies:** 13, 12

## Description
Build evaluation harness to compare models/prompts with quality metrics

## Implementation Details
Implement evaluation system: Create evaluation run with configs, Select models and prompt variations, Run on sample transcripts, Track metrics (parsing success, schema compliance, reading level, completeness, generation time, token usage), Side-by-side output comparison, Aggregate statistics, Export report.

## Test Strategy
Test evaluation runs complete, metrics calculated correctly, results stored

## Subtasks (5 total)

### 33.1: Create evaluation API endpoints
- **Status:** pending

Create src/app/api/evaluations/route.ts GET (list), POST (create run). Create run execution and results endpoints.

### 33.2: Create evaluation runner service
- **Status:** pending

Create src/services/evaluation.service.ts to execute evaluation runs: iterate sample transcripts, generate plans with different configs, compute metrics.

### 33.3: Create metrics calculator
- **Status:** pending

Create src/utils/metrics.ts with functions: calculateReadingLevel (Flesch-Kincaid), schemaComplianceScore, completenessScore.

### 33.4: Create EvaluationDashboard component
- **Status:** pending

Create src/components/therapist/EvaluationDashboard.tsx with run list, create run form, results visualization (charts, comparison tables).

### 33.5: Create evaluation page
- **Status:** pending
- **Depends on:** 33.1, 33.2, 33.3, 33.4

Create src/app/(dashboard)/therapist/evaluation/page.tsx with EvaluationDashboard.

