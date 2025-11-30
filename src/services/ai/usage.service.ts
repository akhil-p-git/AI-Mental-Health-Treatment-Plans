/**
 * Token usage tracking service
 * Tracks and logs token usage per request for monitoring and cost tracking
 */

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  model: string;
  timestamp: Date;
  requestType: 'chat' | 'embedding' | 'transcription';
  metadata?: Record<string, unknown>;
}

export interface UsageStats {
  totalRequests: number;
  totalPromptTokens: number;
  totalCompletionTokens: number;
  totalTokens: number;
  byModel: Record<string, { requests: number; tokens: number }>;
}

// In-memory store for current session (in production, this would go to a database)
const usageHistory: TokenUsage[] = [];

/**
 * Tracks token usage for a request
 */
export function trackUsage(usage: TokenUsage): void {
  usageHistory.push(usage);
  
  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.log('[Token Usage]', {
      model: usage.model,
      type: usage.requestType,
      prompt: usage.promptTokens,
      completion: usage.completionTokens,
      total: usage.totalTokens,
    });
  }
}

/**
 * Creates a usage record from an OpenAI chat completion response
 */
export function createChatUsage(
  response: {
    model: string;
    usage?: {
      prompt_tokens: number;
      completion_tokens: number;
      total_tokens: number;
    };
  },
  metadata?: Record<string, unknown>
): TokenUsage {
  return {
    promptTokens: response.usage?.prompt_tokens ?? 0,
    completionTokens: response.usage?.completion_tokens ?? 0,
    totalTokens: response.usage?.total_tokens ?? 0,
    model: response.model,
    timestamp: new Date(),
    requestType: 'chat',
    metadata,
  };
}

/**
 * Creates a usage record from an OpenAI embeddings response
 */
export function createEmbeddingUsage(
  response: {
    model: string;
    usage: {
      prompt_tokens: number;
      total_tokens: number;
    };
  },
  metadata?: Record<string, unknown>
): TokenUsage {
  return {
    promptTokens: response.usage.prompt_tokens,
    completionTokens: 0,
    totalTokens: response.usage.total_tokens,
    model: response.model,
    timestamp: new Date(),
    requestType: 'embedding',
    metadata,
  };
}

/**
 * Creates a usage record for transcription (audio duration based)
 */
export function createTranscriptionUsage(
  model: string,
  durationSeconds: number,
  metadata?: Record<string, unknown>
): TokenUsage {
  return {
    promptTokens: 0,
    completionTokens: 0,
    totalTokens: 0, // Whisper doesn't use tokens, billed by audio duration
    model,
    timestamp: new Date(),
    requestType: 'transcription',
    metadata: {
      ...metadata,
      durationSeconds,
    },
  };
}

/**
 * Gets usage statistics for the current session
 */
export function getUsageStats(): UsageStats {
  const stats: UsageStats = {
    totalRequests: usageHistory.length,
    totalPromptTokens: 0,
    totalCompletionTokens: 0,
    totalTokens: 0,
    byModel: {},
  };
  
  for (const usage of usageHistory) {
    stats.totalPromptTokens += usage.promptTokens;
    stats.totalCompletionTokens += usage.completionTokens;
    stats.totalTokens += usage.totalTokens;
    
    if (!stats.byModel[usage.model]) {
      stats.byModel[usage.model] = { requests: 0, tokens: 0 };
    }
    stats.byModel[usage.model].requests += 1;
    stats.byModel[usage.model].tokens += usage.totalTokens;
  }
  
  return stats;
}

/**
 * Gets recent usage history
 */
export function getUsageHistory(limit = 100): TokenUsage[] {
  return usageHistory.slice(-limit);
}

/**
 * Clears usage history (useful for testing)
 */
export function clearUsageHistory(): void {
  usageHistory.length = 0;
}

/**
 * Estimates cost based on token usage (approximate, check OpenAI pricing)
 */
export function estimateCost(usage: TokenUsage): number {
  // Approximate costs per 1M tokens (as of 2024)
  const pricing: Record<string, { input: number; output: number }> = {
    'gpt-4o': { input: 2.5, output: 10 },
    'gpt-4o-mini': { input: 0.15, output: 0.6 },
    'gpt-4-turbo': { input: 10, output: 30 },
    'gpt-4': { input: 30, output: 60 },
    'gpt-3.5-turbo': { input: 0.5, output: 1.5 },
    'text-embedding-3-small': { input: 0.02, output: 0 },
    'text-embedding-3-large': { input: 0.13, output: 0 },
    'whisper-1': { input: 0.006, output: 0 }, // per second for whisper
  };
  
  const modelPricing = pricing[usage.model] || { input: 0, output: 0 };
  
  if (usage.requestType === 'transcription') {
    const duration = (usage.metadata?.durationSeconds as number) || 0;
    return (duration / 60) * modelPricing.input; // Whisper is priced per minute
  }
  
  const inputCost = (usage.promptTokens / 1_000_000) * modelPricing.input;
  const outputCost = (usage.completionTokens / 1_000_000) * modelPricing.output;
  
  return inputCost + outputCost;
}

