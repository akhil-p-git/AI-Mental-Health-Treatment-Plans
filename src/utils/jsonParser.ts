/**
 * JSON output parser utility
 * Extracts and validates JSON from AI responses
 */

import { z } from 'zod';

/**
 * Custom error for JSON parsing failures
 */
export class ParseError extends Error {
  public readonly rawContent: string;
  public readonly zodError?: z.ZodError;

  constructor(message: string, rawContent: string, zodError?: z.ZodError) {
    super(message);
    this.name = 'ParseError';
    this.rawContent = rawContent;
    this.zodError = zodError;
  }
}

/**
 * Extracts JSON from a string that may contain markdown code blocks or other text
 * 
 * Handles formats like:
 * - Plain JSON: { "key": "value" }
 * - Markdown code block: ```json\n{ "key": "value" }\n```
 * - JSON with surrounding text: Here's the result: { "key": "value" }
 * - JSON array: [{ "key": "value" }]
 */
export function extractJSON(text: string): string {
  // Trim whitespace
  let content = text.trim();

  // Try to extract from markdown code blocks first
  const codeBlockMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlockMatch) {
    content = codeBlockMatch[1].trim();
  }

  // If no code block, try to find JSON object or array
  if (!content.startsWith('{') && !content.startsWith('[')) {
    // Look for JSON object
    const objectMatch = content.match(/\{[\s\S]*\}/);
    if (objectMatch) {
      content = objectMatch[0];
    } else {
      // Look for JSON array
      const arrayMatch = content.match(/\[[\s\S]*\]/);
      if (arrayMatch) {
        content = arrayMatch[0];
      }
    }
  }

  return content;
}

/**
 * Parses a JSON string and validates against a Zod schema
 * 
 * @param content - String containing JSON
 * @param schema - Zod schema to validate against
 * @returns Validated and typed data
 * @throws ParseError if parsing or validation fails
 * 
 * @example
 * const schema = z.object({ name: z.string(), age: z.number() });
 * const data = parseJSON('{"name": "John", "age": 30}', schema);
 * // data is typed as { name: string; age: number }
 */
export function parseJSON<T>(
  content: string,
  schema: z.ZodType<T>
): T {
  // Extract JSON from the content
  const jsonString = extractJSON(content);

  if (!jsonString) {
    throw new ParseError(
      'No JSON found in content',
      content
    );
  }

  // Try to parse the JSON
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonString);
  } catch (err) {
    throw new ParseError(
      `Invalid JSON: ${err instanceof Error ? err.message : 'Unknown error'}`,
      content
    );
  }

  // Validate against schema
  const result = schema.safeParse(parsed);
  if (!result.success) {
    throw new ParseError(
      `Schema validation failed: ${result.error.message}`,
      content,
      result.error
    );
  }

  return result.data;
}

/**
 * Attempts to parse JSON, returning null on failure instead of throwing
 */
export function tryParseJSON<T>(
  content: string,
  schema: z.ZodType<T>
): T | null {
  try {
    return parseJSON(content, schema);
  } catch {
    return null;
  }
}

/**
 * Fixes common JSON issues in AI responses
 * - Trailing commas
 * - Single quotes instead of double quotes
 * - Unquoted keys
 */
export function repairJSON(content: string): string {
  let repaired = content;

  // Replace single quotes with double quotes (but not within already double-quoted strings)
  // This is a simplified approach and may not work for all cases
  repaired = repaired.replace(/'([^']*)':/g, '"$1":');
  repaired = repaired.replace(/:\s*'([^']*)'/g, ': "$1"');

  // Remove trailing commas before closing brackets/braces
  repaired = repaired.replace(/,(\s*[}\]])/g, '$1');

  // Add quotes to unquoted keys
  repaired = repaired.replace(/(\{|\,)\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*:/g, '$1"$2":');

  return repaired;
}

/**
 * Parses JSON with automatic repair attempt on failure
 */
export function parseJSONWithRepair<T>(
  content: string,
  schema: z.ZodType<T>
): T {
  try {
    return parseJSON(content, schema);
  } catch (err) {
    // Try to repair and parse again
    if (err instanceof ParseError) {
      const jsonString = extractJSON(content);
      const repaired = repairJSON(jsonString);
      
      try {
        return parseJSON(repaired, schema);
      } catch {
        // Re-throw original error if repair doesn't help
        throw err;
      }
    }
    throw err;
  }
}

