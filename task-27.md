# Task 27: Audio Upload with Whisper Transcription

## Overview
- **ID:** 27
- **Priority:** MEDIUM
- **Status:** pending
- **Dependencies:** 10, 12

## Description
Add audio file upload with OpenAI Whisper speech-to-text transcription

## Implementation Details
Extend transcript upload: Accept audio files (.mp3, .wav, .m4a, .webm), Validate file size (max 100MB), Queue for Whisper API processing, Handle transcription response, Store both audio file and transcript text, Display processing progress.

## Test Strategy
Test audio upload, transcription produces text, audio stored correctly

## Subtasks (5 total)

### 27.1: Update transcript upload for audio files
- **Status:** pending

Extend upload API to accept audio files (.mp3, .wav, .m4a, .webm), validate file size (max 100MB), store audio file.

### 27.2: Create audio transcription worker
- **Status:** pending

Create src/workers/audio-transcriber.ts BullMQ worker: fetch audio file, call Whisper API, store transcript text, update Transcript record.

### 27.3: Update TranscriptUploader for audio
- **Status:** pending

Add audio file tab to TranscriptUploader, show audio preview, file size, format validation.

### 27.4: Create AudioPlayer component
- **Status:** pending

Create src/components/shared/AudioPlayer.tsx for playing uploaded audio with playback controls, timestamp display.

### 27.5: Add audio playback to transcript viewer
- **Status:** pending
- **Depends on:** 27.4

If transcript has audio source, show AudioPlayer synced with transcript (click line to jump to timestamp).

