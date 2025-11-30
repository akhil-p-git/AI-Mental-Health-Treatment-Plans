/**
 * Whisper transcription service
 * Handles audio transcription using OpenAI's Whisper API
 */

import { openai } from '@/lib/openai';
import { withRetry } from '@/utils/retry';
import { trackUsage, createTranscriptionUsage } from './usage.service';
import { File } from 'buffer';

export interface TranscriptionOptions {
  /** Language of the audio (ISO-639-1 code) */
  language?: string;
  /** Prompt to guide the transcription style */
  prompt?: string;
  /** Output format: json, text, srt, verbose_json, vtt */
  responseFormat?: 'json' | 'text' | 'srt' | 'verbose_json' | 'vtt';
  /** Temperature for sampling (0-1) */
  temperature?: number;
}

export interface TranscriptionSegment {
  id: number;
  start: number;
  end: number;
  text: string;
}

export interface TranscriptionResult {
  text: string;
  language?: string;
  duration?: number;
  segments?: TranscriptionSegment[];
}

const WHISPER_MODEL = 'whisper-1';

/**
 * Transcribes audio using OpenAI's Whisper API
 * 
 * @param audioBuffer - Audio file as Buffer
 * @param fileName - Original filename (for MIME type detection)
 * @param options - Transcription options
 * @returns Transcription result with text and optional timestamps
 * 
 * @example
 * const buffer = await fs.readFile('audio.mp3');
 * const result = await transcribeAudio(buffer, 'audio.mp3');
 * console.log(result.text);
 */
export async function transcribeAudio(
  audioBuffer: Buffer,
  fileName: string,
  options: TranscriptionOptions = {}
): Promise<TranscriptionResult> {
  const {
    language,
    prompt,
    responseFormat = 'verbose_json',
    temperature,
  } = options;

  // Get MIME type from filename
  const mimeType = getMimeType(fileName);
  
  // Create a File object from the buffer
  const file = new File([audioBuffer], fileName, { type: mimeType });

  const response = await withRetry(
    async () => {
      if (responseFormat === 'verbose_json') {
        return openai.audio.transcriptions.create({
          file,
          model: WHISPER_MODEL,
          language,
          prompt,
          response_format: 'verbose_json',
          temperature,
          timestamp_granularities: ['segment'],
        });
      } else {
        return openai.audio.transcriptions.create({
          file,
          model: WHISPER_MODEL,
          language,
          prompt,
          response_format: responseFormat,
          temperature,
        });
      }
    },
    { maxRetries: 3, initialDelay: 1000 }
  );

  // Extract duration and track usage
  const duration = typeof response === 'object' && 'duration' in response 
    ? (response as { duration?: number }).duration 
    : undefined;
  
  const usage = createTranscriptionUsage(WHISPER_MODEL, duration ?? 0, { fileName });
  trackUsage(usage);

  // Handle different response formats
  if (typeof response === 'string') {
    return { text: response };
  }

  const verboseResponse = response as {
    text: string;
    language?: string;
    duration?: number;
    segments?: Array<{
      id: number;
      start: number;
      end: number;
      text: string;
    }>;
  };

  return {
    text: verboseResponse.text,
    language: verboseResponse.language,
    duration: verboseResponse.duration,
    segments: verboseResponse.segments?.map((seg) => ({
      id: seg.id,
      start: seg.start,
      end: seg.end,
      text: seg.text.trim(),
    })),
  };
}

/**
 * Transcribes audio and returns simple text (no timestamps)
 */
export async function transcribeAudioToText(
  audioBuffer: Buffer,
  fileName: string,
  options: Omit<TranscriptionOptions, 'responseFormat'> = {}
): Promise<string> {
  const result = await transcribeAudio(audioBuffer, fileName, {
    ...options,
    responseFormat: 'text',
  });
  return result.text;
}

/**
 * Gets MIME type from filename extension
 */
function getMimeType(fileName: string): string {
  const ext = fileName.split('.').pop()?.toLowerCase();
  
  const mimeTypes: Record<string, string> = {
    mp3: 'audio/mpeg',
    mp4: 'audio/mp4',
    mpeg: 'audio/mpeg',
    mpga: 'audio/mpeg',
    m4a: 'audio/m4a',
    wav: 'audio/wav',
    webm: 'audio/webm',
    ogg: 'audio/ogg',
    flac: 'audio/flac',
  };

  return mimeTypes[ext ?? ''] || 'audio/mpeg';
}

/**
 * Validates if a file type is supported by Whisper
 */
export function isSupportedAudioFormat(fileName: string): boolean {
  const ext = fileName.split('.').pop()?.toLowerCase();
  const supportedFormats = ['mp3', 'mp4', 'mpeg', 'mpga', 'm4a', 'wav', 'webm', 'ogg', 'flac'];
  return supportedFormats.includes(ext ?? '');
}

/**
 * Gets maximum file size for Whisper (25MB)
 */
export const MAX_AUDIO_FILE_SIZE = 25 * 1024 * 1024; // 25MB

/**
 * Validates audio file size
 */
export function isValidAudioSize(sizeBytes: number): boolean {
  return sizeBytes <= MAX_AUDIO_FILE_SIZE;
}

