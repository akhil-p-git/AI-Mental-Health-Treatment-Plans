# Task 35: Ask AI Feature (Bonus)

## Overview
- **ID:** 35
- **Priority:** LOW
- **Status:** pending
- **Dependencies:** 12, 15, 16

## Description
Add contextual AI chat for therapists and clients to ask questions about plans

## Implementation Details
Implement Ask AI feature: Chat interface within plan view, Context-aware responses using plan and transcript, Therapist questions: 'Suggest alternative interventions', 'Why this recommendation?', Client questions: 'Explain this goal simply', 'What does X mean?', Store Q&A history for reference.

## Test Strategy
Test chat generates relevant responses, context used appropriately

## Subtasks (5 total)

### 35.1: Create chat API endpoint
- **Status:** pending

Create src/app/api/ai/ask/route.ts POST endpoint accepting context (plan, transcript), question, userRole. Generate contextual response.

### 35.2: Create ChatInterface component
- **Status:** pending

Create src/components/shared/ChatInterface.tsx with message list, input field, send button, typing indicator, suggested questions.

### 35.3: Create AskAIPanel component
- **Status:** pending
- **Depends on:** 35.1, 35.2

Create src/components/shared/AskAIPanel.tsx as slide-out panel containing ChatInterface, positioned within plan view.

### 35.4: Add Ask AI to therapist plan view
- **Status:** pending
- **Depends on:** 35.3

Add 'Ask AI' button to therapist plan viewer that opens AskAIPanel with plan context.

### 35.5: Add Ask AI to client plan view
- **Status:** pending
- **Depends on:** 35.3

Add 'Questions?' button to client plan viewer that opens simplified AskAIPanel for explanations.

