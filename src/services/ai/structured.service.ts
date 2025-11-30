/**
 * Structured output service
 * Wraps chat completions with JSON parsing and schema validation
 */

import { z } from 'zod';
import { generateCompletion, type ChatCompletionOptions } from './chat.service';
import { parseJSON, parseJSONWithRepair, ParseError } from '@/utils/jsonParser';
import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions';

export interface StructuredOutputOptions extends ChatCompletionOptions {
  /** Number of times to retry on parse failures */
  parseRetries?: number;
  /** Whether to attempt JSON repair on parse failure */
  attemptRepair?: boolean;
}

export interface StructuredOutputResult<T> {
  data: T;
  rawResponse: string;
  retryCount: number;
}

/**
 * Generates a structured output by prompting for JSON and validating against a schema
 * 
 * @param messages - Chat messages (should instruct the model to output JSON)
 * @param schema - Zod schema to validate the output
 * @param options - Completion and parsing options
 * @returns Validated data and metadata
 * 
 * @example
 * const schema = z.object({
 *   summary: z.string(),
 *   keyPoints: z.array(z.string()),
 * });
 * 
 * const result = await generateStructuredOutput(
 *   [
 *     { role: 'system', content: 'You are a helpful assistant. Always respond with valid JSON.' },
 *     { role: 'user', content: 'Summarize this text: ...' }
 *   ],
 *   schema
 * );
 * 
 * console.log(result.data.summary);
 */
export async function generateStructuredOutput<T>(
  messages: ChatCompletionMessageParam[],
  schema: z.ZodType<T>,
  options: StructuredOutputOptions = {}
): Promise<StructuredOutputResult<T>> {
  const {
    parseRetries = 2,
    attemptRepair = true,
    ...completionOptions
  } = options;

  let lastError: Error | null = null;
  let retryCount = 0;

  for (let attempt = 0; attempt <= parseRetries; attempt++) {
    try {
      // Add JSON instruction to the last message if this is a retry
      const messagesWithInstruction = 
        attempt > 0
          ? addJSONInstruction(messages, lastError instanceof ParseError ? lastError : null)
          : messages;

      const completion = await generateCompletion(messagesWithInstruction, completionOptions);
      
      // Try to parse the response
      const data = attemptRepair
        ? parseJSONWithRepair(completion.text, schema)
        : parseJSON(completion.text, schema);

      return {
        data,
        rawResponse: completion.text,
        retryCount,
      };
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      retryCount++;

      // Log parse failure in development
      if (process.env.NODE_ENV === 'development') {
        console.log(`[StructuredOutput] Parse attempt ${attempt + 1} failed:`, lastError.message);
      }

      // Only retry on parse errors
      if (!(error instanceof ParseError) || attempt >= parseRetries) {
        throw error;
      }
    }
  }

  throw lastError;
}

/**
 * Adds JSON formatting instructions to messages after a parse failure
 */
function addJSONInstruction(
  messages: ChatCompletionMessageParam[],
  parseError: ParseError | null
): ChatCompletionMessageParam[] {
  const instruction = parseError?.zodError
    ? `Your previous response was not valid JSON or didn't match the expected format. ` +
      `Please respond with ONLY valid JSON matching this structure. ` +
      `Validation errors: ${parseError.zodError.message}`
    : `Please respond with ONLY valid JSON. Do not include any text before or after the JSON.`;

  return [
    ...messages,
    {
      role: 'user',
      content: instruction,
    },
  ];
}

/**
 * Creates a JSON system prompt that instructs the model to output valid JSON
 */
export function createJSONSystemPrompt(
  baseInstructions: string,
  schemaDescription?: string
): string {
  let prompt = `${baseInstructions}\n\n`;
  prompt += 'IMPORTANT: You must respond with valid JSON only. ';
  prompt += 'Do not include any text, explanation, or markdown before or after the JSON.\n';
  
  if (schemaDescription) {
    prompt += `\nExpected JSON format:\n${schemaDescription}`;
  }

  return prompt;
}

/**
 * Generates structured output with a simpler API
 * 
 * @param prompt - User prompt
 * @param schema - Zod schema for validation
 * @param systemPrompt - Optional system instructions (will be enhanced with JSON instructions)
 * @param options - Completion options
 */
export async function generateStructured<T>(
  prompt: string,
  schema: z.ZodType<T>,
  systemPrompt?: string,
  options: StructuredOutputOptions = {}
): Promise<T> {
  const messages: ChatCompletionMessageParam[] = [];

  if (systemPrompt) {
    messages.push({
      role: 'system',
      content: createJSONSystemPrompt(systemPrompt),
    });
  } else {
    messages.push({
      role: 'system',
      content: createJSONSystemPrompt('You are a helpful assistant that outputs structured data.'),
    });
  }

  messages.push({
    role: 'user',
    content: prompt,
  });

  const result = await generateStructuredOutput(messages, schema, options);
  return result.data;
}

