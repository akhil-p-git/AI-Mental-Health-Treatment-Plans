/**
 * Transcript chunking utility
 * Splits transcripts into semantic chunks for embedding
 */

import { type SpeakerSegment, assignSpeakers } from './speakerDetection';

export interface TranscriptChunk {
  content: string;
  speaker: string | null;
  startTime?: number;
  endTime?: number;
  index: number;
  tokenEstimate: number;
}

export interface ChunkingOptions {
  /** Target tokens per chunk (default: 500) */
  targetTokens?: number;
  /** Minimum tokens per chunk (default: 100) */
  minTokens?: number;
  /** Maximum tokens per chunk (default: 1000) */
  maxTokens?: number;
  /** Overlap between chunks in tokens (default: 50) */
  overlap?: number;
  /** Preserve speaker context in chunks */
  preserveSpeakerContext?: boolean;
}

const DEFAULT_OPTIONS: Required<ChunkingOptions> = {
  targetTokens: 500,
  minTokens: 100,
  maxTokens: 1000,
  overlap: 50,
  preserveSpeakerContext: true,
};

/**
 * Estimates token count from text
 * Rough estimate: ~4 characters per token for English
 */
export function estimateTokens(text: string): number {
  // More accurate estimation based on word count and character count
  const words = text.split(/\s+/).filter((w) => w.length > 0).length;
  const chars = text.length;
  
  // Average of word-based and character-based estimates
  const wordBasedEstimate = Math.ceil(words * 1.3);
  const charBasedEstimate = Math.ceil(chars / 4);
  
  return Math.ceil((wordBasedEstimate + charBasedEstimate) / 2);
}

/**
 * Splits text into sentences
 */
function splitIntoSentences(text: string): string[] {
  // Split on sentence boundaries (period, exclamation, question mark followed by space or newline)
  const sentences = text.split(/(?<=[.!?])\s+/);
  return sentences.filter((s) => s.trim().length > 0);
}

/**
 * Combines sentences into chunks respecting token limits
 */
function combineIntoChunks(
  sentences: string[],
  options: Required<ChunkingOptions>
): string[] {
  const chunks: string[] = [];
  let currentChunk = '';
  let currentTokens = 0;

  for (const sentence of sentences) {
    const sentenceTokens = estimateTokens(sentence);
    
    // If single sentence exceeds max tokens, split it
    if (sentenceTokens > options.maxTokens) {
      // Save current chunk if exists
      if (currentChunk) {
        chunks.push(currentChunk.trim());
        currentChunk = '';
        currentTokens = 0;
      }
      
      // Split long sentence by words
      const words = sentence.split(/\s+/);
      let tempChunk = '';
      let tempTokens = 0;
      
      for (const word of words) {
        const wordTokens = estimateTokens(word + ' ');
        if (tempTokens + wordTokens > options.maxTokens) {
          chunks.push(tempChunk.trim());
          tempChunk = word + ' ';
          tempTokens = wordTokens;
        } else {
          tempChunk += word + ' ';
          tempTokens += wordTokens;
        }
      }
      
      if (tempChunk.trim()) {
        currentChunk = tempChunk;
        currentTokens = tempTokens;
      }
      continue;
    }
    
    // Check if adding this sentence would exceed target
    if (currentTokens + sentenceTokens > options.targetTokens) {
      // Check if current chunk meets minimum
      if (currentTokens >= options.minTokens) {
        chunks.push(currentChunk.trim());
        currentChunk = sentence + ' ';
        currentTokens = sentenceTokens;
      } else {
        // Keep adding until minimum is met
        currentChunk += sentence + ' ';
        currentTokens += sentenceTokens;
      }
    } else {
      currentChunk += sentence + ' ';
      currentTokens += sentenceTokens;
    }
  }
  
  // Add final chunk if it meets minimum or there are no other chunks
  if (currentChunk.trim() && (currentTokens >= options.minTokens || chunks.length === 0)) {
    chunks.push(currentChunk.trim());
  } else if (currentChunk.trim() && chunks.length > 0) {
    // Append to last chunk if below minimum
    chunks[chunks.length - 1] += ' ' + currentChunk.trim();
  }
  
  return chunks;
}

/**
 * Creates overlapping chunks from base chunks
 */
function addOverlap(chunks: string[], overlapTokens: number): string[] {
  if (chunks.length <= 1 || overlapTokens === 0) {
    return chunks;
  }
  
  const result: string[] = [];
  
  for (let i = 0; i < chunks.length; i++) {
    let chunk = chunks[i];
    
    // Add overlap from previous chunk at the beginning
    if (i > 0) {
      const prevChunk = chunks[i - 1];
      const sentences = splitIntoSentences(prevChunk);
      let overlapText = '';
      let overlapSize = 0;
      
      // Take sentences from the end of previous chunk
      for (let j = sentences.length - 1; j >= 0 && overlapSize < overlapTokens; j--) {
        const sentenceTokens = estimateTokens(sentences[j]);
        if (overlapSize + sentenceTokens <= overlapTokens * 1.5) {
          overlapText = sentences[j] + ' ' + overlapText;
          overlapSize += sentenceTokens;
        } else {
          break;
        }
      }
      
      if (overlapText.trim()) {
        chunk = overlapText.trim() + ' ' + chunk;
      }
    }
    
    result.push(chunk);
  }
  
  return result;
}

/**
 * Chunks a transcript with speaker awareness
 */
export function chunkTranscriptWithSpeakers(
  transcript: string,
  options: ChunkingOptions = {}
): TranscriptChunk[] {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const segments = assignSpeakers(transcript);
  
  if (segments.length === 0) {
    return [];
  }
  
  const chunks: TranscriptChunk[] = [];
  let currentChunk = '';
  let currentTokens = 0;
  let currentSpeaker: string | null = null;
  let chunkStartIndex = 0;
  
  for (const segment of segments) {
    const segmentTokens = estimateTokens(segment.text);
    
    // If preserving speaker context and speaker changes with substantial content
    if (opts.preserveSpeakerContext && 
        currentSpeaker !== null && 
        currentSpeaker !== segment.speaker &&
        currentTokens >= opts.minTokens) {
      // Save current chunk
      chunks.push({
        content: currentChunk.trim(),
        speaker: currentSpeaker,
        index: chunks.length,
        tokenEstimate: currentTokens,
      });
      
      currentChunk = `${segment.speaker}: ${segment.text}`;
      currentTokens = segmentTokens;
      currentSpeaker = segment.speaker;
      chunkStartIndex = segment.lineStart;
      continue;
    }
    
    // Check if adding this segment would exceed target
    if (currentTokens + segmentTokens > opts.targetTokens && currentTokens >= opts.minTokens) {
      // Save current chunk
      chunks.push({
        content: currentChunk.trim(),
        speaker: currentSpeaker,
        index: chunks.length,
        tokenEstimate: currentTokens,
      });
      
      currentChunk = `${segment.speaker}: ${segment.text}`;
      currentTokens = segmentTokens;
      currentSpeaker = segment.speaker;
      chunkStartIndex = segment.lineStart;
    } else {
      // Add to current chunk
      const prefix = currentChunk ? '\n\n' : '';
      currentChunk += `${prefix}${segment.speaker}: ${segment.text}`;
      currentTokens += segmentTokens;
      if (!currentSpeaker) {
        currentSpeaker = segment.speaker;
        chunkStartIndex = segment.lineStart;
      }
    }
  }
  
  // Add final chunk
  if (currentChunk.trim()) {
    chunks.push({
      content: currentChunk.trim(),
      speaker: currentSpeaker,
      index: chunks.length,
      tokenEstimate: currentTokens,
    });
  }
  
  return chunks;
}

/**
 * Simple chunking without speaker detection
 */
export function chunkText(
  text: string,
  options: ChunkingOptions = {}
): TranscriptChunk[] {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  
  const sentences = splitIntoSentences(text);
  const baseChunks = combineIntoChunks(sentences, opts);
  const overlappedChunks = opts.overlap > 0 
    ? addOverlap(baseChunks, opts.overlap) 
    : baseChunks;
  
  return overlappedChunks.map((content, index) => ({
    content,
    speaker: null,
    index,
    tokenEstimate: estimateTokens(content),
  }));
}

/**
 * Main chunking function that auto-detects best strategy
 */
export function chunkTranscript(
  transcript: string,
  options: ChunkingOptions = {}
): TranscriptChunk[] {
  // Try speaker-aware chunking first
  const speakerChunks = chunkTranscriptWithSpeakers(transcript, options);
  
  // If speaker detection found meaningful segments, use those
  if (speakerChunks.length > 0) {
    const hasRealSpeakers = speakerChunks.some(
      (c) => c.speaker !== 'Unknown' && c.speaker !== null
    );
    if (hasRealSpeakers) {
      return speakerChunks;
    }
  }
  
  // Fall back to simple chunking
  return chunkText(transcript, options);
}

/**
 * Merges small adjacent chunks
 */
export function mergeSmallChunks(
  chunks: TranscriptChunk[],
  minTokens: number = 100
): TranscriptChunk[] {
  const result: TranscriptChunk[] = [];
  
  for (const chunk of chunks) {
    const lastChunk = result[result.length - 1];
    
    if (lastChunk && 
        lastChunk.tokenEstimate < minTokens && 
        lastChunk.speaker === chunk.speaker) {
      // Merge with previous chunk
      lastChunk.content += '\n\n' + chunk.content;
      lastChunk.tokenEstimate += chunk.tokenEstimate;
      if (chunk.endTime) lastChunk.endTime = chunk.endTime;
    } else {
      result.push({ ...chunk, index: result.length });
    }
  }
  
  return result;
}

