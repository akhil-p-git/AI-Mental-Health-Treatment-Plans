# Task 10: Transcript Upload System

## Overview
- **ID:** 10
- **Priority:** HIGH
- **Status:** pending
- **Dependencies:** 9

## Description
Implement transcript upload with text file, paste, and optional audio upload support

## Implementation Details
Build transcript upload component supporting: Text file upload (.txt, .md), Text paste input, File validation and size limits (100MB audio, 500MB video), Progress indicators, Processing status tracking. Create Transcript model storage and status management.

## Test Strategy
Test file uploads, paste input, size limits, error handling, status updates

## Subtasks (7 total)

### 10.1: Create transcript upload API endpoint
- **Status:** pending

Create src/app/api/transcripts/upload/route.ts POST endpoint accepting multipart form data (file) or JSON (text content). Validate file types, size limits, create Transcript record with UPLOADING status.

### 10.2: Create transcript status API endpoint
- **Status:** pending

Create src/app/api/transcripts/[id]/status/route.ts GET endpoint returning current processing status, error messages if any.

### 10.3: Create TranscriptUploader component
- **Status:** pending

Create src/components/therapist/TranscriptUploader.tsx with tabs: File Upload (drag-drop zone), Paste Text (textarea). File type validation (.txt, .md, .doc), size display, upload progress.

### 10.4: Create UploadProgressIndicator component
- **Status:** pending

Create src/components/therapist/UploadProgressIndicator.tsx showing upload progress bar, processing status (uploading, processing, ready, error), estimated time.

### 10.5: Create file storage service
- **Status:** pending

Create src/services/storage.service.ts with functions: uploadFile, getFileUrl, deleteFile. Use local filesystem for dev, prepare for S3 in production.

### 10.6: Create TranscriptUploadModal component
- **Status:** pending
- **Depends on:** 10.1, 10.2, 10.3, 10.4

Create src/components/therapist/TranscriptUploadModal.tsx combining TranscriptUploader with session selection (existing or create new), submit handling, status polling.

### 10.7: Create useTranscriptUpload hook
- **Status:** pending
- **Depends on:** 10.1, 10.2

Create src/hooks/useTranscriptUpload.ts with upload mutation, status polling with React Query, progress tracking state.

