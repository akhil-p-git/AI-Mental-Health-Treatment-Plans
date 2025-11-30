/**
 * Transcript Processing Worker
 * BullMQ worker that processes uploaded transcripts
 * 
 * Pipeline:
 * 1. Fetch transcript from database
 * 2. Clean and format text
 * 3. Detect speakers
 * 4. Create chunks
 * 5. Generate embeddings
 * 6. Store chunks with embeddings in database
 * 7. Update transcript status
 */

import { 
  createTranscriptWorker, 
  type TranscriptJob, 
  type TranscriptProcessingJobResult 
} from '@/lib/queue';
import { prisma } from '@/lib/prisma';
import { normalizeWhitespace, formatTranscript, countWords } from '@/utils/textCleaning';
import { assignSpeakers, formatSegmentsAsTranscript } from '@/utils/speakerDetection';
import { chunkTranscript } from '@/utils/chunking';
import { generateChunkEmbeddings, type EmbeddedChunk } from '@/services/embedding.service';
import { embeddingToPgVector } from '@/services/ai/embeddings.service';
import { detectRisks } from '@/services/ai/risk-detector';
import { createFlags } from '@/services/risk.service';
import { Prisma } from '@prisma/client';

/**
 * Generates a CUID-like ID for chunks
 */
function generateId(): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 15);
  return `c${timestamp}${randomPart}`;
}

/**
 * Main processing function for a transcript
 */
async function processTranscript(
  job: TranscriptJob
): Promise<TranscriptProcessingJobResult> {
  const { transcriptId, sessionId } = job.data;
  
  console.log(`[TranscriptProcessor] Starting job ${job.id} for transcript ${transcriptId}`);
  
  try {
    // 1. Fetch transcript from database
    await job.updateProgress(10);
    const transcript = await prisma.transcript.findUnique({
      where: { id: transcriptId },
    });
    
    if (!transcript) {
      throw new Error(`Transcript ${transcriptId} not found`);
    }
    
    if (!transcript.rawContent) {
      throw new Error(`Transcript ${transcriptId} has no content`);
    }
    
    // 2. Clean and format text
    await job.updateProgress(20);
    const cleanedText = normalizeWhitespace(transcript.rawContent);
    const formattedText = formatTranscript(cleanedText);
    
    // 3. Detect speakers
    await job.updateProgress(30);
    const segments = assignSpeakers(formattedText);
    const processedContent = formatSegmentsAsTranscript(segments);
    
    // Count words
    const wordCount = countWords(processedContent);
    
    // 4. Create chunks
    await job.updateProgress(40);
    const chunks = chunkTranscript(processedContent, {
      targetTokens: 500,
      minTokens: 100,
      maxTokens: 1000,
      overlap: 50,
      preserveSpeakerContext: true,
    });
    
    console.log(`[TranscriptProcessor] Created ${chunks.length} chunks for transcript ${transcriptId}`);
    
    // 5. Generate embeddings
    await job.updateProgress(50);
    const embeddedChunks = await generateChunkEmbeddings(chunks, 50);
    
    console.log(`[TranscriptProcessor] Generated embeddings for ${embeddedChunks.length} chunks`);
    
    // 6. Store chunks with embeddings using raw SQL for pgvector
    await job.updateProgress(70);
    const storedChunks = await storeChunksWithEmbeddings(transcriptId, embeddedChunks);

    // Risk detection
    await job.updateProgress(80);
    try {
      const detectedRisks = await detectRisks({
        transcriptId,
        chunks: storedChunks,
      });
  
      if (detectedRisks.length) {
        const createdFlags = await createFlags({
          transcriptId,
          flags: detectedRisks,
          chunks: storedChunks,
        });
  
        if (createdFlags.length) {
          console.log(
            `[TranscriptProcessor] Created ${createdFlags.length} risk flag(s) for transcript ${transcriptId}`
          );
        }
      }
    } catch (riskError) {
      console.error('[TranscriptProcessor] Risk detection failed', riskError);
    }
    
    // 7. Update transcript status to READY
    await job.updateProgress(90);
    await prisma.transcript.update({
      where: { id: transcriptId },
      data: {
        status: 'READY',
        processedContent,
        wordCount,
        processingError: null,
      },
    });
    
    await job.updateProgress(100);
    console.log(`[TranscriptProcessor] Completed processing transcript ${transcriptId}`);
    
    return {
      chunksCreated: embeddedChunks.length,
      wordCount,
      processedAt: new Date(),
    };
    
  } catch (error) {
    console.error(`[TranscriptProcessor] Error processing transcript ${transcriptId}:`, error);
    
    // Update transcript with error status
    await prisma.transcript.update({
      where: { id: transcriptId },
      data: {
        status: 'ERROR',
        processingError: error instanceof Error ? error.message : 'Unknown error',
      },
    });
    
    throw error;
  }
}

/**
 * Stores chunks with embeddings using raw SQL for pgvector support
 */
async function storeChunksWithEmbeddings(
  transcriptId: string,
  chunks: EmbeddedChunk[]
): Promise<Array<{ id: string; content: string; speaker: string | null }>> {
  // Delete existing chunks for this transcript
  await prisma.transcriptChunk.deleteMany({
    where: { transcriptId },
  });

  const prepared = chunks.map((chunk) => ({
    id: generateId(),
    transcriptId,
    content: chunk.content,
    speaker: chunk.speaker ?? null,
    startTime: chunk.startTime ?? null,
    endTime: chunk.endTime ?? null,
    embeddingVector: embeddingToPgVector(chunk.embedding),
  }));

  for (const row of prepared) {
    await prisma.$executeRaw`
      INSERT INTO transcript_chunks (id, transcript_id, content, speaker, start_time, end_time, embedding, created_at)
      VALUES (
        ${row.id},
        ${row.transcriptId},
        ${row.content},
        ${row.speaker},
        ${row.startTime},
        ${row.endTime},
        ${row.embeddingVector}::vector,
        NOW()
      )
    `;
  }

  return prepared.map(({ id, content, speaker }) => ({ id, content, speaker }));
}

/**
 * Creates and starts the transcript processing worker
 */
export function startTranscriptWorker() {
  const worker = createTranscriptWorker(processTranscript);
  
  console.log('[TranscriptProcessor] Worker started and listening for jobs');
  
  // Handle graceful shutdown
  process.on('SIGTERM', async () => {
    console.log('[TranscriptProcessor] Shutting down worker...');
    await worker.close();
    process.exit(0);
  });
  
  process.on('SIGINT', async () => {
    console.log('[TranscriptProcessor] Shutting down worker...');
    await worker.close();
    process.exit(0);
  });
  
  return worker;
}

// Export for testing
export { processTranscript, storeChunksWithEmbeddings };

