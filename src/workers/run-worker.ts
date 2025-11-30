/**
 * Worker Runner Script
 * 
 * Starts the transcript processing worker
 * Run with: npx tsx src/workers/run-worker.ts
 */

import { startTranscriptWorker } from './transcript-processor';

console.log('[Worker] Starting transcript processing worker...');

// Start the worker
const worker = startTranscriptWorker();

// Keep the process running
process.on('SIGTERM', async () => {
  console.log('[Worker] SIGTERM received, shutting down gracefully...');
  await worker.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('[Worker] SIGINT received, shutting down gracefully...');
  await worker.close();
  process.exit(0);
});

console.log('[Worker] Worker is running. Press Ctrl+C to stop.');

