/**
 * Transcript Upload API Endpoint
 * POST /api/transcripts/upload
 * 
 * Accepts:
 * - Multipart form data with file upload
 * - JSON body with text content
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { z } from 'zod';
import { 
  createTranscript, 
  updateTranscriptContent,
  queueTranscriptProcessing,
} from '@/services/transcript.service';
import {
  uploadFile,
  getMimeTypeFromExtension,
  validateFileType,
  ALLOWED_TEXT_TYPES,
  FILE_SIZE_LIMITS,
} from '@/services/storage.service';
import { prisma } from '@/lib/prisma';

// Schema for JSON text upload
const textUploadSchema = z.object({
  sessionId: z.string().min(1, 'Session ID is required'),
  content: z.string().min(1, 'Content is required'),
  source: z.enum(['TEXT_PASTE']).default('TEXT_PASTE'),
});

// Maximum file size for text uploads (10MB)
const MAX_TEXT_FILE_SIZE = FILE_SIZE_LIMITS.text;

/**
 * Validates the session exists and belongs to the therapist
 */
async function validateSession(sessionId: string, therapistUserId: string): Promise<boolean> {
  const session = await prisma.therapySession.findUnique({
    where: { id: sessionId },
    include: {
      therapist: true,
    },
  });

  if (!session) {
    return false;
  }

  return session.therapist.userId === therapistUserId;
}

/**
 * Checks if a transcript already exists for the session
 */
async function checkExistingTranscript(sessionId: string): Promise<boolean> {
  const existing = await prisma.transcript.findUnique({
    where: { sessionId },
  });
  return !!existing;
}

export async function POST(request: NextRequest) {
  try {
    // Authenticate user
    const authSession = await getServerSession(authOptions);
    
    if (!authSession || authSession.user.role !== 'THERAPIST') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const contentType = request.headers.get('content-type') || '';

    // Handle JSON text upload
    if (contentType.includes('application/json')) {
      return handleTextUpload(request, authSession.user.id);
    }

    // Handle multipart form data file upload
    if (contentType.includes('multipart/form-data')) {
      return handleFileUpload(request, authSession.user.id);
    }

    return NextResponse.json(
      { error: 'Unsupported content type' },
      { status: 415 }
    );
  } catch (error) {
    console.error('[TranscriptUpload] Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * Handles text content upload (paste)
 */
async function handleTextUpload(
  request: NextRequest,
  userId: string
): Promise<NextResponse> {
  const body = await request.json();
  
  // Validate input
  const validation = textUploadSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: validation.error.flatten() },
      { status: 400 }
    );
  }

  const { sessionId, content } = validation.data;

  // Validate session belongs to therapist
  const isValidSession = await validateSession(sessionId, userId);
  if (!isValidSession) {
    return NextResponse.json(
      { error: 'Session not found or access denied' },
      { status: 404 }
    );
  }

  // Check for existing transcript
  const hasExisting = await checkExistingTranscript(sessionId);
  if (hasExisting) {
    return NextResponse.json(
      { error: 'A transcript already exists for this session' },
      { status: 409 }
    );
  }

  // Create transcript record
  const transcript = await createTranscript({
    sessionId,
    source: 'TEXT_PASTE',
    rawContent: content,
  });

  // Queue for processing
  const { jobId } = await queueTranscriptProcessing(transcript.id);

  return NextResponse.json({
    success: true,
    transcript: {
      id: transcript.id,
      status: 'PROCESSING',
      jobId,
    },
  }, { status: 201 });
}

/**
 * Handles file upload
 */
async function handleFileUpload(
  request: NextRequest,
  userId: string
): Promise<NextResponse> {
  const formData = await request.formData();
  const file = formData.get('file') as File | null;
  const sessionId = formData.get('sessionId') as string | null;

  if (!file) {
    return NextResponse.json(
      { error: 'No file provided' },
      { status: 400 }
    );
  }

  if (!sessionId) {
    return NextResponse.json(
      { error: 'Session ID is required' },
      { status: 400 }
    );
  }

  // Validate file type
  const mimeType = file.type || getMimeTypeFromExtension(file.name);
  const isValidType = validateFileType(mimeType, ALLOWED_TEXT_TYPES);
  
  if (!isValidType) {
    return NextResponse.json(
      { error: 'Invalid file type. Allowed: .txt, .md' },
      { status: 400 }
    );
  }

  // Validate file size
  if (file.size > MAX_TEXT_FILE_SIZE) {
    return NextResponse.json(
      { error: `File too large. Maximum size: ${MAX_TEXT_FILE_SIZE / 1024 / 1024}MB` },
      { status: 400 }
    );
  }

  // Validate session belongs to therapist
  const isValidSession = await validateSession(sessionId, userId);
  if (!isValidSession) {
    return NextResponse.json(
      { error: 'Session not found or access denied' },
      { status: 404 }
    );
  }

  // Check for existing transcript
  const hasExisting = await checkExistingTranscript(sessionId);
  if (hasExisting) {
    return NextResponse.json(
      { error: 'A transcript already exists for this session' },
      { status: 409 }
    );
  }

  // Read file content
  const buffer = Buffer.from(await file.arrayBuffer());
  const content = buffer.toString('utf-8');

  // Upload file to storage
  const uploadResult = await uploadFile(buffer, file.name, mimeType);

  // Create transcript record
  const transcript = await createTranscript({
    sessionId,
    source: 'TEXT_UPLOAD',
    rawContent: content,
    filePath: uploadResult.filePath,
    fileName: uploadResult.fileName,
    mimeType: uploadResult.mimeType,
  });

  // Queue for processing
  const { jobId } = await queueTranscriptProcessing(transcript.id);

  return NextResponse.json({
    success: true,
    transcript: {
      id: transcript.id,
      status: 'PROCESSING',
      fileName: file.name,
      fileSize: file.size,
      jobId,
    },
  }, { status: 201 });
}

