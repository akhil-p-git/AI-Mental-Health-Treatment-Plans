/**
 * Retry utility with exponential backoff
 * Handles rate limits (429) and server errors (5xx)
 */

export interface RetryOptions {
  maxRetries?: number;
  initialDelay?: number;
  maxDelay?: number;
  shouldRetry?: (error: unknown) => boolean;
}

const DEFAULT_OPTIONS: Required<Omit<RetryOptions, 'shouldRetry'>> = {
  maxRetries: 3,
  initialDelay: 1000,
  maxDelay: 30000,
};

/**
 * Determines if an error is retryable based on HTTP status codes
 */
function isRetryableError(error: unknown): boolean {
  // Check for OpenAI-style error with status
  if (error && typeof error === 'object') {
    const err = error as { status?: number; code?: string; message?: string };
    
    // Rate limit error (429)
    if (err.status === 429) {
      return true;
    }
    
    // Server errors (5xx)
    if (err.status && err.status >= 500 && err.status < 600) {
      return true;
    }
    
    // Connection errors
    if (err.code === 'ECONNRESET' || err.code === 'ETIMEDOUT' || err.code === 'ENOTFOUND') {
      return true;
    }
  }
  
  return false;
}

/**
 * Calculates delay with exponential backoff and jitter
 */
function calculateDelay(attempt: number, initialDelay: number, maxDelay: number): number {
  // Exponential backoff: initialDelay * 2^attempt
  const exponentialDelay = initialDelay * Math.pow(2, attempt);
  
  // Add jitter (random 0-25% of delay)
  const jitter = exponentialDelay * Math.random() * 0.25;
  
  // Cap at maxDelay
  return Math.min(exponentialDelay + jitter, maxDelay);
}

/**
 * Sleeps for specified milliseconds
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Extracts retry-after header value from error if available
 */
function getRetryAfterMs(error: unknown): number | null {
  if (error && typeof error === 'object') {
    const err = error as { headers?: { 'retry-after'?: string } };
    const retryAfter = err.headers?.['retry-after'];
    
    if (retryAfter) {
      const seconds = parseInt(retryAfter, 10);
      if (!isNaN(seconds)) {
        return seconds * 1000;
      }
    }
  }
  
  return null;
}

/**
 * Retries an async function with exponential backoff
 * 
 * @param fn - The async function to retry
 * @param options - Retry configuration options
 * @returns The result of the function
 * @throws The last error if all retries fail
 * 
 * @example
 * const result = await withRetry(
 *   () => openai.chat.completions.create({ ... }),
 *   { maxRetries: 3, initialDelay: 1000 }
 * );
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const { maxRetries, initialDelay, maxDelay } = { ...DEFAULT_OPTIONS, ...options };
  const shouldRetry = options.shouldRetry ?? isRetryableError;
  
  let lastError: unknown;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      
      // Don't retry on the last attempt or if error isn't retryable
      if (attempt >= maxRetries || !shouldRetry(error)) {
        throw error;
      }
      
      // Check for retry-after header
      const retryAfterMs = getRetryAfterMs(error);
      const delay = retryAfterMs ?? calculateDelay(attempt, initialDelay, maxDelay);
      
      // Log retry attempt in development
      if (process.env.NODE_ENV === 'development') {
        console.log(
          `[Retry] Attempt ${attempt + 1}/${maxRetries} failed. ` +
          `Retrying in ${Math.round(delay)}ms...`,
          error instanceof Error ? error.message : error
        );
      }
      
      await sleep(delay);
    }
  }
  
  throw lastError;
}

/**
 * Creates a retryable version of a function
 * 
 * @example
 * const retryableFetch = createRetryable(fetch, { maxRetries: 3 });
 * const response = await retryableFetch('https://api.example.com');
 */
export function createRetryable<TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => Promise<TResult>,
  options: RetryOptions = {}
): (...args: TArgs) => Promise<TResult> {
  return (...args: TArgs) => withRetry(() => fn(...args), options);
}

