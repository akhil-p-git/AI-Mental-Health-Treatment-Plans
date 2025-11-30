import { Queue, Worker, Job, QueueEvents } from 'bullmq';
import { redisConnection } from './redis';

/**
 * Queue names
 */
export const QUEUE_NAMES = {
  TRANSCRIPT_PROCESSING: 'transcript-processing',
} as const;

export type QueueName = typeof QUEUE_NAMES[keyof typeof QUEUE_NAMES];

/**
 * Job data types
 */
export interface TranscriptProcessingJobData {
  transcriptId: string;
  sessionId: string;
  source: 'TEXT_UPLOAD' | 'TEXT_PASTE' | 'AUDIO_UPLOAD' | 'VIDEO_UPLOAD';
}

/**
 * Job result types
 */
export interface TranscriptProcessingJobResult {
  chunksCreated: number;
  wordCount: number;
  processedAt: Date;
}

// Prevent multiple instances in development
const globalForQueues = globalThis as unknown as {
  transcriptQueue: Queue<TranscriptProcessingJobData, TranscriptProcessingJobResult> | undefined;
  transcriptQueueEvents: QueueEvents | undefined;
};

/**
 * Creates the transcript processing queue
 */
function createTranscriptQueue(): Queue<TranscriptProcessingJobData, TranscriptProcessingJobResult> {
  return new Queue<TranscriptProcessingJobData, TranscriptProcessingJobResult>(
    QUEUE_NAMES.TRANSCRIPT_PROCESSING,
    {
      connection: redisConnection,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
        removeOnComplete: {
          count: 100, // Keep last 100 completed jobs
          age: 24 * 3600, // Keep for 24 hours
        },
        removeOnFail: {
          count: 50, // Keep last 50 failed jobs
          age: 7 * 24 * 3600, // Keep for 7 days
        },
      },
    }
  );
}

/**
 * Transcript processing queue instance
 */
export const transcriptQueue =
  globalForQueues.transcriptQueue ?? createTranscriptQueue();

if (process.env.NODE_ENV !== 'production') {
  globalForQueues.transcriptQueue = transcriptQueue;
}

/**
 * Creates queue events listener for a queue
 */
export function createQueueEvents(queueName: QueueName): QueueEvents {
  return new QueueEvents(queueName, {
    connection: redisConnection,
  });
}

/**
 * Gets or creates transcript queue events
 */
export function getTranscriptQueueEvents(): QueueEvents {
  if (!globalForQueues.transcriptQueueEvents) {
    globalForQueues.transcriptQueueEvents = createQueueEvents(QUEUE_NAMES.TRANSCRIPT_PROCESSING);
  }
  return globalForQueues.transcriptQueueEvents;
}

/**
 * Helper type for creating workers
 */
export type TranscriptWorker = Worker<TranscriptProcessingJobData, TranscriptProcessingJobResult>;
export type TranscriptJob = Job<TranscriptProcessingJobData, TranscriptProcessingJobResult>;

/**
 * Creates a worker for the transcript processing queue
 */
export function createTranscriptWorker(
  processor: (job: TranscriptJob) => Promise<TranscriptProcessingJobResult>
): TranscriptWorker {
  const worker = new Worker<TranscriptProcessingJobData, TranscriptProcessingJobResult>(
    QUEUE_NAMES.TRANSCRIPT_PROCESSING,
    processor,
    {
      connection: redisConnection,
      concurrency: 2, // Process 2 jobs at a time
    }
  );

  worker.on('completed', (job) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[TranscriptWorker] Job ${job.id} completed`);
    }
  });

  worker.on('failed', (job, error) => {
    console.error(`[TranscriptWorker] Job ${job?.id} failed:`, error.message);
  });

  worker.on('error', (error) => {
    console.error('[TranscriptWorker] Worker error:', error.message);
  });

  return worker;
}

/**
 * Adds a job to the transcript processing queue
 */
export async function addTranscriptProcessingJob(
  data: TranscriptProcessingJobData,
  options?: { priority?: number; delay?: number }
): Promise<Job<TranscriptProcessingJobData, TranscriptProcessingJobResult>> {
  return transcriptQueue.add('process-transcript', data, {
    priority: options?.priority,
    delay: options?.delay,
  });
}

/**
 * Gets a job by ID from the transcript queue
 */
export async function getTranscriptJob(
  jobId: string
): Promise<Job<TranscriptProcessingJobData, TranscriptProcessingJobResult> | undefined> {
  return transcriptQueue.getJob(jobId);
}

/**
 * Closes all queue connections (for graceful shutdown)
 */
export async function closeQueues(): Promise<void> {
  await transcriptQueue.close();
  if (globalForQueues.transcriptQueueEvents) {
    await globalForQueues.transcriptQueueEvents.close();
  }
}

