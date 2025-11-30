/**
 * Chat completion service for OpenAI
 * Handles chat completions with retry logic and usage tracking
 */

import { openai } from '@/lib/openai';
import { withRetry } from '@/utils/retry';
import { trackUsage, createChatUsage, type TokenUsage } from './usage.service';
import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions';

export interface ChatCompletionOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  frequencyPenalty?: number;
  presencePenalty?: number;
  stop?: string | string[];
  metadata?: Record<string, unknown>;
}

export interface ChatCompletionResult {
  text: string;
  usage: TokenUsage;
  finishReason: string | null;
  model: string;
}

const DEFAULT_MODEL = 'gpt-4o';

/**
 * Generates a chat completion using OpenAI
 * 
 * @param messages - Array of chat messages
 * @param options - Completion options
 * @returns Completion result with text and usage stats
 * 
 * @example
 * const result = await generateCompletion([
 *   { role: 'system', content: 'You are a helpful assistant.' },
 *   { role: 'user', content: 'Hello!' }
 * ], { temperature: 0.7 });
 * 
 * console.log(result.text);
 */
export async function generateCompletion(
  messages: ChatCompletionMessageParam[],
  options: ChatCompletionOptions = {}
): Promise<ChatCompletionResult> {
  const {
    model = DEFAULT_MODEL,
    temperature = 0.7,
    maxTokens,
    topP,
    frequencyPenalty,
    presencePenalty,
    stop,
    metadata,
  } = options;

  const response = await withRetry(
    () =>
      openai.chat.completions.create({
        model,
        messages,
        temperature,
        max_tokens: maxTokens,
        top_p: topP,
        frequency_penalty: frequencyPenalty,
        presence_penalty: presencePenalty,
        stop,
      }),
    { maxRetries: 3, initialDelay: 1000 }
  );

  const choice = response.choices[0];
  const usage = createChatUsage(response, metadata);
  
  // Track usage
  trackUsage(usage);

  return {
    text: choice?.message?.content ?? '',
    usage,
    finishReason: choice?.finish_reason ?? null,
    model: response.model,
  };
}

/**
 * Generates a completion with a simple prompt (no system message)
 * 
 * @param prompt - User prompt
 * @param options - Completion options
 * @returns Completion result
 */
export async function generateSimpleCompletion(
  prompt: string,
  options: ChatCompletionOptions = {}
): Promise<ChatCompletionResult> {
  return generateCompletion(
    [{ role: 'user', content: prompt }],
    options
  );
}

/**
 * Generates a completion with a system prompt
 * 
 * @param systemPrompt - System instructions
 * @param userPrompt - User message
 * @param options - Completion options
 * @returns Completion result
 */
export async function generateWithSystemPrompt(
  systemPrompt: string,
  userPrompt: string,
  options: ChatCompletionOptions = {}
): Promise<ChatCompletionResult> {
  return generateCompletion(
    [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    options
  );
}

/**
 * Streams a chat completion
 * 
 * @param messages - Array of chat messages
 * @param onChunk - Callback for each chunk
 * @param options - Completion options
 * @returns Final accumulated text
 */
export async function streamCompletion(
  messages: ChatCompletionMessageParam[],
  onChunk: (chunk: string) => void,
  options: Omit<ChatCompletionOptions, 'metadata'> = {}
): Promise<string> {
  const {
    model = DEFAULT_MODEL,
    temperature = 0.7,
    maxTokens,
    topP,
    frequencyPenalty,
    presencePenalty,
    stop,
  } = options;

  const stream = await withRetry(
    () =>
      openai.chat.completions.create({
        model,
        messages,
        temperature,
        max_tokens: maxTokens,
        top_p: topP,
        frequency_penalty: frequencyPenalty,
        presence_penalty: presencePenalty,
        stop,
        stream: true,
      }),
    { maxRetries: 3, initialDelay: 1000 }
  );

  let fullText = '';

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content ?? '';
    if (content) {
      fullText += content;
      onChunk(content);
    }
  }

  return fullText;
}

