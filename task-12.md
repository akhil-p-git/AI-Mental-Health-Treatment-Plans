# Task 12: OpenAI Integration Service

## Overview
- **ID:** 12
- **Priority:** HIGH
- **Status:** pending
- **Dependencies:** 1

## Description
Create OpenAI client wrapper with retry logic, error handling, and structured output parsing

## Implementation Details
Build OpenAI service with: GPT-4o client configuration, Whisper API integration for audio transcription, Embeddings API integration, Retry logic with exponential backoff, Structured JSON output parsing with validation, Token usage tracking, Error handling for rate limits and timeouts.

## Test Strategy
Test API calls succeed, retry logic works, errors handled gracefully

## Subtasks (8 total)

### 12.1: Create OpenAI client singleton
- **Status:** pending

Create src/lib/openai.ts with OpenAI client initialization using OPENAI_API_KEY env var. Export singleton instance.

### 12.2: Create retry utility
- **Status:** pending

Create src/utils/retry.ts with exponential backoff function: maxRetries (3), initialDelay (1000ms), maxDelay (30000ms). Handle rate limit (429) and server errors (5xx).

### 12.3: Create chat completion service
- **Status:** pending
- **Depends on:** 12.1, 12.2

Create src/services/ai/chat.service.ts with generateCompletion function: accepts messages, model (default gpt-4o), temperature, max_tokens. Wraps with retry logic. Returns response text and usage stats.

### 12.4: Create JSON output parser
- **Status:** pending

Create src/utils/jsonParser.ts to extract JSON from AI responses (handle markdown code blocks, plain JSON). Validate against Zod schema. Throw ParseError on failure.

### 12.5: Create structured output service
- **Status:** pending
- **Depends on:** 12.3, 12.4

Create src/services/ai/structured.service.ts that wraps chat completion with JSON parsing. Accept Zod schema, prompt, validate output. Retry on parse failures (up to 2 times).

### 12.6: Create Whisper transcription service
- **Status:** pending
- **Depends on:** 12.1, 12.2

Create src/services/ai/whisper.service.ts for audio transcription: accept audio file buffer, call openai.audio.transcriptions.create, return transcript text with timestamps.

### 12.7: Create embeddings service
- **Status:** pending
- **Depends on:** 12.1, 12.2

Create src/services/ai/embeddings.service.ts: accept text or text array, call openai.embeddings.create with text-embedding-3-small, return embeddings array.

### 12.8: Create token usage tracker
- **Status:** pending

Create src/services/ai/usage.service.ts to track and store token usage per request. Log to console in dev, optionally store in database for billing.

