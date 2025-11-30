/**
 * Embeddings service for OpenAI
 * Generates vector embeddings for text using text-embedding-3-small
 */

import { openai } from '@/lib/openai';
import { withRetry } from '@/utils/retry';
import { trackUsage, createEmbeddingUsage } from './usage.service';

export interface EmbeddingOptions {
  /** Model to use (defaults to text-embedding-3-small) */
  model?: string;
  /** Number of dimensions for the embedding */
  dimensions?: number;
}

export interface EmbeddingResult {
  embedding: number[];
  index: number;
}

export interface BatchEmbeddingResult {
  embeddings: number[][];
  usage: {
    promptTokens: number;
    totalTokens: number;
  };
}

const DEFAULT_MODEL = 'text-embedding-3-small';
const DEFAULT_DIMENSIONS = 1536;

/**
 * Generates an embedding for a single text
 * 
 * @param text - Text to embed
 * @param options - Embedding options
 * @returns Embedding vector as number array
 * 
 * @example
 * const embedding = await generateEmbedding('Hello, world!');
 * console.log(embedding.length); // 1536
 */
export async function generateEmbedding(
  text: string,
  options: EmbeddingOptions = {}
): Promise<number[]> {
  const result = await generateEmbeddings([text], options);
  return result.embeddings[0];
}

/**
 * Generates embeddings for multiple texts in a single API call
 * 
 * @param texts - Array of texts to embed
 * @param options - Embedding options
 * @returns Array of embedding vectors and usage stats
 * 
 * @example
 * const result = await generateEmbeddings([
 *   'First document',
 *   'Second document',
 *   'Third document',
 * ]);
 * console.log(result.embeddings.length); // 3
 */
export async function generateEmbeddings(
  texts: string[],
  options: EmbeddingOptions = {}
): Promise<BatchEmbeddingResult> {
  const {
    model = DEFAULT_MODEL,
    dimensions = DEFAULT_DIMENSIONS,
  } = options;

  if (texts.length === 0) {
    return {
      embeddings: [],
      usage: { promptTokens: 0, totalTokens: 0 },
    };
  }

  // Filter out empty strings
  const validTexts = texts.map((t) => t.trim()).filter((t) => t.length > 0);
  
  if (validTexts.length === 0) {
    return {
      embeddings: [],
      usage: { promptTokens: 0, totalTokens: 0 },
    };
  }

  const response = await withRetry(
    () =>
      openai.embeddings.create({
        model,
        input: validTexts,
        dimensions,
      }),
    { maxRetries: 3, initialDelay: 1000 }
  );

  // Track usage
  const usage = createEmbeddingUsage(response, { textCount: validTexts.length });
  trackUsage(usage);

  // Sort by index to maintain order
  const sortedData = [...response.data].sort((a, b) => a.index - b.index);
  const embeddings = sortedData.map((d) => d.embedding);

  return {
    embeddings,
    usage: {
      promptTokens: response.usage.prompt_tokens,
      totalTokens: response.usage.total_tokens,
    },
  };
}

/**
 * Generates embeddings in batches to avoid rate limits
 * 
 * @param texts - Array of texts to embed
 * @param batchSize - Number of texts per batch (default: 100)
 * @param options - Embedding options
 * @returns Array of embedding vectors
 */
export async function generateEmbeddingsInBatches(
  texts: string[],
  batchSize = 100,
  options: EmbeddingOptions = {}
): Promise<number[][]> {
  const allEmbeddings: number[][] = [];
  
  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    const result = await generateEmbeddings(batch, options);
    allEmbeddings.push(...result.embeddings);
    
    // Small delay between batches to avoid rate limits
    if (i + batchSize < texts.length) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }

  return allEmbeddings;
}

/**
 * Calculates cosine similarity between two embeddings
 */
export function cosineSimilarity(a: number[], b: number[]): number {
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
}

/**
 * Converts embedding to Float32Array for storage
 */
export function embeddingToFloat32Array(embedding: number[]): Float32Array {
  return new Float32Array(embedding);
}

/**
 * Converts Float32Array back to number array
 */
export function float32ArrayToEmbedding(arr: Float32Array): number[] {
  return Array.from(arr);
}

/**
 * Converts embedding to PostgreSQL vector format string
 */
export function embeddingToPgVector(embedding: number[]): string {
  return `[${embedding.join(',')}]`;
}

