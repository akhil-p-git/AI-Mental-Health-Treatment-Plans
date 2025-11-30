/**
 * Transcript Service
 * Handles transcript upload, processing queue, and status management
 */

import { prisma } from '@/lib/prisma';
import { addTranscriptProcessingJob, getTranscriptJob } from '@/lib/queue';
import type { TranscriptSource, TranscriptStatus } from '@prisma/client';

export interface CreateTranscriptInput {
  sessionId: string;
  source: TranscriptSource;
  rawContent?: string;
  filePath?: string;
  fileName?: string;
  mimeType?: string;
}

export interface TranscriptWithStatus {
  id: string;
  sessionId: string;
  status: TranscriptStatus;
  source: TranscriptSource;
  wordCount: number | null;
  fileName: string | null;
  processingError: string | null;
  createdAt: Date;
  updatedAt: Date;
  jobId?: string;
  jobProgress?: number;
}

/**
 * Creates a new transcript record
 */
export async function createTranscript(
  input: CreateTranscriptInput
): Promise<{ id: string; status: TranscriptStatus }> {
  const transcript = await prisma.transcript.create({
    data: {
      sessionId: input.sessionId,
      source: input.source,
      status: 'UPLOADING',
      rawContent: input.rawContent,
      filePath: input.filePath,
      fileName: input.fileName,
      mimeType: input.mimeType,
    },
  });

  return {
    id: transcript.id,
    status: transcript.status,
  };
}

/**
 * Queues a transcript for processing
 * Returns the job ID for status tracking
 */
export async function queueTranscriptProcessing(
  transcriptId: string
): Promise<{ jobId: string }> {
  // Get transcript to validate it exists and get session info
  const transcript = await prisma.transcript.findUnique({
    where: { id: transcriptId },
  });

  if (!transcript) {
    throw new Error(`Transcript ${transcriptId} not found`);
  }

  if (!transcript.rawContent) {
    throw new Error(`Transcript ${transcriptId} has no content to process`);
  }

  // Update status to PROCESSING
  await prisma.transcript.update({
    where: { id: transcriptId },
    data: { status: 'PROCESSING' },
  });

  // Add job to queue
  const job = await addTranscriptProcessingJob({
    transcriptId,
    sessionId: transcript.sessionId,
    source: transcript.source,
  });

  return { jobId: job.id ?? transcriptId };
}

/**
 * Gets transcript status including job progress if available
 */
export async function getTranscriptStatus(
  transcriptId: string
): Promise<TranscriptWithStatus | null> {
  const transcript = await prisma.transcript.findUnique({
    where: { id: transcriptId },
  });

  if (!transcript) {
    return null;
  }

  const result: TranscriptWithStatus = {
    id: transcript.id,
    sessionId: transcript.sessionId,
    status: transcript.status,
    source: transcript.source,
    wordCount: transcript.wordCount,
    fileName: transcript.fileName,
    processingError: transcript.processingError,
    createdAt: transcript.createdAt,
    updatedAt: transcript.updatedAt,
  };

  // If processing, try to get job progress
  if (transcript.status === 'PROCESSING') {
    try {
      // Try to find the most recent job for this transcript
      const jobs = await prisma.$queryRaw<Array<{ job_id: string }>>`
        SELECT DISTINCT ON (transcript_id) job_id 
        FROM (
          SELECT ${transcriptId} as transcript_id, 'pending' as job_id
        ) t
        LIMIT 1
      `;
      
      // This is a simplified version - in production you'd track job IDs
      // For now, we just return the status without job details
    } catch {
      // Ignore job lookup errors
    }
  }

  return result;
}

/**
 * Gets job progress for a transcript
 */
export async function getJobProgress(jobId: string): Promise<{
  state: string;
  progress: number;
  failedReason?: string;
} | null> {
  try {
    const job = await getTranscriptJob(jobId);
    
    if (!job) {
      return null;
    }

    const state = await job.getState();
    const progress = typeof job.progress === 'number' ? job.progress : 0;

    return {
      state,
      progress,
      failedReason: job.failedReason ?? undefined,
    };
  } catch {
    return null;
  }
}

/**
 * Updates transcript with content (for text paste or after file upload)
 */
export async function updateTranscriptContent(
  transcriptId: string,
  content: string
): Promise<void> {
  await prisma.transcript.update({
    where: { id: transcriptId },
    data: {
      rawContent: content,
      wordCount: content.split(/\s+/).filter((w) => w.length > 0).length,
    },
  });
}

/**
 * Gets transcript with its chunks
 */
export async function getTranscriptWithChunks(transcriptId: string) {
  return prisma.transcript.findUnique({
    where: { id: transcriptId },
    include: {
      chunks: {
        orderBy: { createdAt: 'asc' },
        select: {
          id: true,
          content: true,
          speaker: true,
          startTime: true,
          endTime: true,
        },
      },
    },
  });
}

/**
 * Deletes a transcript and its chunks
 */
export async function deleteTranscript(transcriptId: string): Promise<void> {
  await prisma.transcript.delete({
    where: { id: transcriptId },
  });
}

/**
 * Lists transcripts for a therapist's sessions
 */
export async function listTranscriptsByTherapist(
  therapistUserId: string,
  options?: {
    status?: TranscriptStatus;
    limit?: number;
    offset?: number;
  }
) {
  const { status, limit = 50, offset = 0 } = options || {};

  const transcripts = await prisma.transcript.findMany({
    where: {
      session: {
        therapist: {
          userId: therapistUserId,
        },
      },
      ...(status ? { status } : {}),
    },
    include: {
      session: {
        include: {
          client: {
            include: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
    skip: offset,
  });

  return transcripts.map((t) => ({
    id: t.id,
    sessionId: t.sessionId,
    status: t.status,
    source: t.source,
    wordCount: t.wordCount,
    fileName: t.fileName,
    createdAt: t.createdAt,
    clientName: t.session.client
      ? `${t.session.client.user.firstName} ${t.session.client.user.lastName}`
      : null,
    sessionDate: t.session.scheduledAt,
  }));
}

