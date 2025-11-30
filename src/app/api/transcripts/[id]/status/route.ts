/**
 * Transcript Status API Endpoint
 * GET /api/transcripts/[id]/status
 * 
 * Returns current processing status, error messages if any
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getTranscriptStatus, getJobProgress } from '@/services/transcript.service';
import { prisma } from '@/lib/prisma';

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { id } = await params;
    
    // Authenticate user
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get transcript status
    const transcript = await getTranscriptStatus(id);

    if (!transcript) {
      return NextResponse.json(
        { error: 'Transcript not found' },
        { status: 404 }
      );
    }

    // Verify user has access to this transcript
    const hasAccess = await verifyAccess(transcript.sessionId, session.user.id, session.user.role);
    
    if (!hasAccess) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      );
    }

    // Build response
    const response: TranscriptStatusResponse = {
      id: transcript.id,
      status: transcript.status,
      source: transcript.source,
      wordCount: transcript.wordCount,
      fileName: transcript.fileName,
      createdAt: transcript.createdAt.toISOString(),
      updatedAt: transcript.updatedAt.toISOString(),
    };

    // Include error if present
    if (transcript.status === 'ERROR' && transcript.processingError) {
      response.error = transcript.processingError;
    }

    // Include job progress if processing
    if (transcript.status === 'PROCESSING' && transcript.jobId) {
      const jobStatus = await getJobProgress(transcript.jobId);
      if (jobStatus) {
        response.progress = {
          state: jobStatus.state,
          percent: jobStatus.progress,
        };
      }
    }

    return NextResponse.json(response);
  } catch (error) {
    console.error('[TranscriptStatus] Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

interface TranscriptStatusResponse {
  id: string;
  status: string;
  source: string;
  wordCount: number | null;
  fileName: string | null;
  createdAt: string;
  updatedAt: string;
  error?: string;
  progress?: {
    state: string;
    percent: number;
  };
}

/**
 * Verifies user has access to the transcript
 */
async function verifyAccess(
  sessionId: string,
  userId: string,
  role: string
): Promise<boolean> {
  const therapySession = await prisma.therapySession.findUnique({
    where: { id: sessionId },
    include: {
      therapist: true,
      client: true,
    },
  });

  if (!therapySession) {
    return false;
  }

  // Therapist can access their own session transcripts
  if (role === 'THERAPIST' && therapySession.therapist.userId === userId) {
    return true;
  }

  // Client can access their own session transcripts
  if (role === 'CLIENT' && therapySession.client.userId === userId) {
    return true;
  }

  // Admin can access all
  if (role === 'ADMIN') {
    return true;
  }

  return false;
}

