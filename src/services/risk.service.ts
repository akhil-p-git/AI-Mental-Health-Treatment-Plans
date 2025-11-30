import { prisma } from '@/lib/prisma';
import type { RiskCategory, RiskSeverity } from '@/types/risk';
import type { DetectedRiskWithChunk } from './ai/risk-detector';
import { Prisma } from '@prisma/client';

interface CreateFlagsParams {
  transcriptId: string;
  flags: DetectedRiskWithChunk[];
  chunks: Array<{ id: string; content: string }>;
}

export async function createFlags({
  transcriptId,
  flags,
  chunks,
}: CreateFlagsParams) {
  if (!flags.length) {
    return [];
  }

  const created = await prisma.$transaction(async (tx) => {
    const inserts = await Promise.all(
      flags.map(async (flag) => {
        const chunk = findChunkForFlag(chunks, flag.flaggedText, flag.chunkId);
        const context = extractContext(chunk?.content ?? '', flag.flaggedText);

        return tx.riskFlag.create({
          data: {
            transcriptId,
            category: flag.category,
            severity: flag.severity,
            flaggedText: flag.flaggedText,
            contextBefore: context.before,
            contextAfter: context.after,
            aiReasoning: flag.reasoning,
            confidence: flag.confidence,
          },
        });
      })
    );

    const criticalFlag = inserts.some((flag) => flag.severity === 'CRITICAL');

    await tx.transcript.update({
      where: { id: transcriptId },
      data: {
        riskFlagCount: { increment: inserts.length },
        urgentReviewRequired: criticalFlag ? true : undefined,
      },
    });

    return inserts;
  });

  return created;
}

function findChunkForFlag(
  chunks: Array<{ id: string; content: string }>,
  flaggedText: string,
  preferredChunkId?: string
) {
  if (preferredChunkId) {
    const match = chunks.find((chunk) => chunk.id === preferredChunkId);
    if (match) return match;
  }

  const normalized = flaggedText.trim().toLowerCase();
  return chunks.find((chunk) => chunk.content.toLowerCase().includes(normalized));
}

function extractContext(content: string, flaggedText: string) {
  const normalizedContent = content.toLowerCase();
  const normalizedFlag = flaggedText.trim().toLowerCase();
  const index = normalizedContent.indexOf(normalizedFlag);

  if (index === -1) {
    return {
      before: content.slice(0, 200),
      after: content.slice(-200),
    };
  }

  const start = Math.max(0, index - 200);
  const end = Math.min(content.length, index + normalizedFlag.length + 200);

  return {
    before: content.slice(start, index).trim(),
    after: content.slice(index + normalizedFlag.length, end).trim(),
  };
}

interface GetFlagsParams {
  therapistId: string;
  clientId?: string;
  severity?: RiskSeverity[];
  category?: RiskCategory[];
  isResolved?: boolean;
  take?: number;
  skip?: number;
}

export type RiskFlagWithContext = Prisma.RiskFlagGetPayload<{
  include: {
    transcript: {
      include: {
        session: {
          include: {
            client: {
              include: { user: true };
            };
            therapist: { select: { userId: true } };
          };
        };
      };
    };
  };
}>;

export async function getFlags({
  therapistId,
  clientId,
  severity,
  category,
  isResolved,
  take = 20,
  skip = 0,
}: GetFlagsParams): Promise<RiskFlagWithContext[]> {
  return prisma.riskFlag.findMany({
    where: {
      ...(severity ? { severity: { in: severity } } : {}),
      ...(category ? { category: { in: category } } : {}),
      ...(typeof isResolved === 'boolean' ? { isResolved } : {}),
      transcript: {
        session: {
          therapist: {
            userId: therapistId,
          },
          ...(clientId ? { clientId } : {}),
        },
      },
    },
    include: {
      transcript: {
        include: {
          session: {
            include: {
              client: { include: { user: true } },
              therapist: { select: { userId: true } },
            },
          },
        },
      },
    },
    orderBy: [
      { severity: 'desc' },
      { isResolved: 'asc' },
      { createdAt: 'desc' },
    ],
    take,
    skip,
  });
}

interface ReviewFlagParams {
  flagId: string;
  reviewedBy: string;
  isConfirmed: boolean;
  resolutionNote?: string;
}

export async function reviewFlag({
  flagId,
  reviewedBy,
  isConfirmed,
  resolutionNote,
}: ReviewFlagParams) {
  return prisma.riskFlag.update({
    where: { id: flagId },
    data: {
      isResolved: true,
      resolvedBy: reviewedBy,
      resolutionNote: resolutionNote ?? (isConfirmed ? 'Confirmed risk' : 'Dismissed'),
    },
  });
}

