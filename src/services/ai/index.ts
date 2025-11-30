/**
 * AI Services - OpenAI Integration
 * 
 * Export all AI-related services from a single entry point
 */

// Chat completions
export {
  generateCompletion,
  generateSimpleCompletion,
  generateWithSystemPrompt,
  streamCompletion,
  type ChatCompletionOptions,
  type ChatCompletionResult,
} from './chat.service';

// Structured output with JSON parsing
export {
  generateStructuredOutput,
  generateStructured,
  createJSONSystemPrompt,
  type StructuredOutputOptions,
  type StructuredOutputResult,
} from './structured.service';

// Embeddings
export {
  generateEmbedding,
  generateEmbeddings,
  generateEmbeddingsInBatches,
  cosineSimilarity,
  embeddingToFloat32Array,
  float32ArrayToEmbedding,
  embeddingToPgVector,
  type EmbeddingOptions,
  type EmbeddingResult,
  type BatchEmbeddingResult,
} from './embeddings.service';

// Whisper transcription
export {
  transcribeAudio,
  transcribeAudioToText,
  isSupportedAudioFormat,
  isValidAudioSize,
  MAX_AUDIO_FILE_SIZE,
  type TranscriptionOptions,
  type TranscriptionResult,
  type TranscriptionSegment,
} from './whisper.service';

// Usage tracking
export {
  trackUsage,
  createChatUsage,
  createEmbeddingUsage,
  createTranscriptionUsage,
  getUsageStats,
  getUsageHistory,
  clearUsageHistory,
  estimateCost,
  type TokenUsage,
  type UsageStats,
} from './usage.service';

