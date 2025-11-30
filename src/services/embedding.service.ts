/**
 * Embedding generation service for transcripts
 * Handles batch processing of transcript chunks with rate limiting
 */

import { 
  generateEmbeddings, 
  generateEmbeddingsInBatches,
  embeddingToFloat32Array,
  embeddingToPgVector,
} from './ai/embeddings.service';
import { type TranscriptChunk } from '@/utils/chunking';
import { prepareForEmbedding } from '@/utils/textCleaning';

export interface EmbeddedChunk extends TranscriptChunk {
  embedding: number[];
}

export interface EmbeddingBatchResult {
  embeddings: Float32Array[];
  tokenCount: number;
  batchCount: number;
}

/**
 * Generates embeddings for transcript chunks
 * 
 * @param chunks - Array of transcript chunks
 * @param batchSize - Number of chunks to process per API call (default: 50)
 * @returns Chunks with embeddings
 */
export async function generateChunkEmbeddings(
  chunks: TranscriptChunk[],
  batchSize = 50
): Promise<EmbeddedChunk[]> {
  if (chunks.length === 0) {
    return [];
  }

  // Prepare texts for embedding
  const texts = chunks.map((chunk) => prepareForEmbedding(chunk.content));
  
  // Generate embeddings in batches
  const embeddings = await generateEmbeddingsInBatches(texts, batchSize);
  
  // Combine chunks with their embeddings
  return chunks.map((chunk, index) => ({
    ...chunk,
    embedding: embeddings[index] || [],
  }));
}

/**
 * Generates embeddings and returns as Float32Array for efficient storage
 */
export async function generateEmbeddingsAsFloat32(
  texts: string[],
  batchSize = 50
): Promise<EmbeddingBatchResult> {
  if (texts.length === 0) {
    return { embeddings: [], tokenCount: 0, batchCount: 0 };
  }

  const preparedTexts = texts.map(prepareForEmbedding);
  const batchCount = Math.ceil(preparedTexts.length / batchSize);
  
  let totalTokens = 0;
  const allEmbeddings: Float32Array[] = [];
  
  for (let i = 0; i < preparedTexts.length; i += batchSize) {
    const batch = preparedTexts.slice(i, i + batchSize);
    const result = await generateEmbeddings(batch);
    
    totalTokens += result.usage.totalTokens;
    
    for (const embedding of result.embeddings) {
      allEmbeddings.push(embeddingToFloat32Array(embedding));
    }
    
    // Small delay between batches to avoid rate limits
    if (i + batchSize < preparedTexts.length) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  
  return {
    embeddings: allEmbeddings,
    tokenCount: totalTokens,
    batchCount,
  };
}

/**
 * Prepares chunk data for PostgreSQL insert with pgvector
 */
export function prepareChunkForPgInsert(
  chunk: EmbeddedChunk,
  transcriptId: string
): {
  id: string;
  transcriptId: string;
  content: string;
  speaker: string | null;
  embeddingVector: string;
  startTime: number | null;
  endTime: number | null;
} {
  return {
    id: generateChunkId(),
    transcriptId,
    content: chunk.content,
    speaker: chunk.speaker,
    embeddingVector: embeddingToPgVector(chunk.embedding),
    startTime: chunk.startTime ?? null,
    endTime: chunk.endTime ?? null,
  };
}

/**
 * Generates a unique chunk ID
 */
function generateChunkId(): string {
  return `chunk_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Processes transcript content and generates chunk embeddings
 * Complete pipeline from raw text to embedded chunks
 */
export async function processTranscriptEmbeddings(
  content: string,
  options?: {
    batchSize?: number;
    onProgress?: (progress: { current: number; total: number }) => void;
  }
): Promise<{
  chunks: EmbeddedChunk[];
  stats: {
    chunkCount: number;
    totalTokens: number;
    processingTime: number;
  };
}> {
  const { batchSize = 50, onProgress } = options || {};
  const startTime = Date.now();
  
  // Import chunking dynamically to avoid circular deps
  const { chunkTranscript } = await import('@/utils/chunking');
  
  // Create chunks
  const chunks = chunkTranscript(content);
  
  if (chunks.length === 0) {
    return {
      chunks: [],
      stats: {
        chunkCount: 0,
        totalTokens: 0,
        processingTime: Date.now() - startTime,
      },
    };
  }
  
  // Prepare texts
  const texts = chunks.map((chunk) => prepareForEmbedding(chunk.content));
  
  // Generate embeddings in batches with progress reporting
  const allEmbeddings: number[][] = [];
  let totalTokens = 0;
  const totalBatches = Math.ceil(texts.length / batchSize);
  
  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    const result = await generateEmbeddings(batch);
    
    allEmbeddings.push(...result.embeddings);
    totalTokens += result.usage.totalTokens;
    
    if (onProgress) {
      const currentBatch = Math.floor(i / batchSize) + 1;
      onProgress({ current: currentBatch, total: totalBatches });
    }
    
    // Rate limiting delay between batches
    if (i + batchSize < texts.length) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  
  // Combine chunks with embeddings
  const embeddedChunks: EmbeddedChunk[] = chunks.map((chunk, index) => ({
    ...chunk,
    embedding: allEmbeddings[index] || [],
  }));
  
  return {
    chunks: embeddedChunks,
    stats: {
      chunkCount: embeddedChunks.length,
      totalTokens,
      processingTime: Date.now() - startTime,
    },
  };
}

/**
 * Searches for similar chunks using cosine similarity
 * Note: For production, use pgvector's built-in similarity search
 */
export function findSimilarChunks(
  queryEmbedding: number[],
  chunks: EmbeddedChunk[],
  topK = 5
): Array<{ chunk: EmbeddedChunk; similarity: number }> {
  // Inline cosine similarity calculation to avoid circular dependency
  const calculateSimilarity = (a: number[], b: number[]): number => {
    if (a.length !== b.length) {
      throw new Error('Embeddings must have the same dimensions');
    }
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  };
  
  const similarities = chunks.map((chunk) => ({
    chunk,
    similarity: calculateSimilarity(queryEmbedding, chunk.embedding),
  }));
  
  // Sort by similarity descending
  similarities.sort((a, b) => b.similarity - a.similarity);
  
  return similarities.slice(0, topK);
}

