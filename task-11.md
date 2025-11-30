# Task 11: Transcript Processing Pipeline

## Overview
- **ID:** 11
- **Priority:** HIGH
- **Status:** pending
- **Dependencies:** 10

## Description
Create async transcript processing with text cleaning, chunking, and embedding generation

## Implementation Details
Implement background processing pipeline: Text cleaning and normalization, Chunk creation with speaker detection (Therapist/Client), Embedding generation using OpenAI text-embedding-3-small, Store chunks with embeddings in pgvector. Use BullMQ for async job processing.

## Test Strategy
Test processing completes successfully, chunks created correctly, embeddings stored

## Subtasks (8 total)

### 11.1: Set up BullMQ and Redis connection
- **Status:** pending

Create src/lib/redis.ts with ioredis client. Create src/lib/queue.ts with BullMQ Queue and Worker setup for transcript processing.

### 11.2: Create text cleaning utility
- **Status:** pending

Create src/utils/textCleaning.ts with functions: normalizeWhitespace, removeSpecialCharacters, detectLanguage (basic), formatTranscript.

### 11.3: Create speaker detection utility
- **Status:** pending

Create src/utils/speakerDetection.ts to identify Therapist/Client speakers from transcript patterns (e.g., 'Therapist:', 'Client:', 'T:', 'C:', or alternating turns).

### 11.4: Create transcript chunking utility
- **Status:** pending
- **Depends on:** 11.3

Create src/utils/chunking.ts to split transcript into semantic chunks (~500 tokens each), preserving speaker context, sentence boundaries. Return chunks with speaker, startTime if available.

### 11.5: Create embedding generation service
- **Status:** pending

Create src/services/embedding.service.ts using OpenAI text-embedding-3-small. Batch process chunks, handle rate limits, return embeddings as Float32Array.

### 11.6: Create transcript processor worker
- **Status:** pending
- **Depends on:** 11.1, 11.2, 11.4, 11.5

Create src/workers/transcript-processor.ts BullMQ worker: fetch transcript, clean text, detect speakers, create chunks, generate embeddings, store TranscriptChunk records, update Transcript status to READY.

### 11.7: Create transcript processing service
- **Status:** pending
- **Depends on:** 11.6

Create src/services/transcript.service.ts with queueProcessing function that adds job to BullMQ queue, returns job ID for status tracking.

### 11.8: Update transcript upload to trigger processing
- **Status:** pending
- **Depends on:** 11.7

Modify transcript upload API to call transcript.service.queueProcessing after successful upload, set status to PROCESSING.

