import OpenAI from 'openai';

// Prevent multiple instances in development with hot reloading
const globalForOpenAI = globalThis as unknown as {
  openai: OpenAI | undefined;
};

function createOpenAIClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  
  if (!apiKey) {
    throw new Error(
      'Missing OPENAI_API_KEY environment variable. ' +
      'Please add it to your .env.local file.'
    );
  }

  return new OpenAI({
    apiKey,
  });
}

export const openai = globalForOpenAI.openai ?? createOpenAIClient();

if (process.env.NODE_ENV !== 'production') {
  globalForOpenAI.openai = openai;
}

// Export types for convenience
export type { OpenAI };

