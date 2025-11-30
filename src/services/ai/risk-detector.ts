import { generateStructuredOutput } from './structured.service';
import {
  RiskDetectionResultSchema,
  type DetectedRisk,
} from '@/types/risk';
import { RISK_DETECTION_SYSTEM_PROMPT } from './prompts/risk-detection';
import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions';

const BATCH_SIZE = 5;

export interface RiskDetectorChunk {
  id: string;
  content: string;
  speaker: string | null;
}

export interface DetectedRiskWithChunk extends DetectedRisk {
  chunkId?: string;
}

interface DetectRisksParams {
  transcriptId: string;
  chunks: RiskDetectorChunk[];
}

export async function detectRisks({
  transcriptId,
  chunks,
}: DetectRisksParams): Promise<DetectedRiskWithChunk[]> {
  if (!chunks.length) {
    return [];
  }

  const results: DetectedRiskWithChunk[] = [];

  for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
    const batch = chunks.slice(i, i + BATCH_SIZE);
    const batchText = batch
      .map((chunk, idx) => {
        const speaker = chunk.speaker ? `${chunk.speaker}: ` : '';
        return `Segment ${i + idx + 1} (chunkId: ${chunk.id}):\n${speaker}${chunk.content}`;
      })
      .join('\n\n');

    const messages: ChatCompletionMessageParam[] = [
      { role: 'system', content: RISK_DETECTION_SYSTEM_PROMPT },
      {
        role: 'user',
        content: `Transcript ID: ${transcriptId}\nAnalyze the following conversation segments for any safety risks.\n\n${batchText}`,
      },
    ];

    try {
      const response = await generateStructuredOutput(
        messages,
        RiskDetectionResultSchema,
        {
          model: 'gpt-4o',
          temperature: 0,
          parseRetries: 1,
          metadata: {
            feature: 'risk-detection',
            transcriptId,
            batchStart: i,
          },
        }
      );

      const batchRisks = response.data.map((risk) => ({
        ...risk,
        chunkId: findChunkIdForFlag(batch, risk.flaggedText),
      }));

      results.push(...batchRisks);
    } catch (error) {
      console.error('[RiskDetection] Failed to process batch', { transcriptId, batchStart: i }, error);
    }
  }

  return deduplicateRisks(results);
}

function findChunkIdForFlag(
  chunks: RiskDetectorChunk[],
  flaggedText: string
): string | undefined {
  const normalized = flaggedText.trim().toLowerCase();

  for (const chunk of chunks) {
    const content = chunk.content.toLowerCase();
    if (content.includes(normalized)) {
      return chunk.id;
    }
  }

  return chunks[0]?.id;
}

function deduplicateRisks(risks: DetectedRiskWithChunk[]): DetectedRiskWithChunk[] {
  const map = new Map<string, DetectedRiskWithChunk>();

  for (const risk of risks) {
    const key = `${risk.category}:${risk.severity}:${normalizeText(risk.flaggedText)}`;

    if (!map.has(key)) {
      map.set(key, risk);
      continue;
    }

    const existing = map.get(key)!;
    if (severityRank(risk.severity) > severityRank(existing.severity)) {
      map.set(key, risk);
    }
  }

  return Array.from(map.values());
}

function normalizeText(text: string): string {
  return text.trim().replace(/\s+/g, ' ').toLowerCase();
}

function severityRank(severity: DetectedRisk['severity']): number {
  switch (severity) {
    case 'CRITICAL':
      return 4;
    case 'HIGH':
      return 3;
    case 'MEDIUM':
      return 2;
    default:
      return 1;
  }
}

