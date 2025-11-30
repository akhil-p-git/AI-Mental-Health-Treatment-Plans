import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { z } from 'zod';
import { getFlags } from '@/services/risk.service';

const querySchema = z.object({
  clientId: z.string().optional(),
  severity: z
    .string()
    .optional()
    .transform((value) => (value ? value.split(',').filter(Boolean) : undefined)),
  category: z
    .string()
    .optional()
    .transform((value) => (value ? value.split(',').filter(Boolean) : undefined)),
  isResolved: z
    .string()
    .optional()
    .transform((value) => (value === undefined ? undefined : value === 'true')),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'THERAPIST') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const parsed = querySchema.safeParse(Object.fromEntries(searchParams.entries()));

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid query parameters', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { clientId, severity, category, isResolved, page, limit } = parsed.data;

    const flags = await getFlags({
      therapistId: session.user.id,
      clientId,
      severity: severity as any,
      category: category as any,
      isResolved,
      skip: (page - 1) * limit,
      take: limit,
    });

    return NextResponse.json({
      data: flags.map((flag) => ({
        id: flag.id,
        category: flag.category,
        severity: flag.severity,
        flaggedText: flag.flaggedText,
        contextBefore: flag.contextBefore,
        contextAfter: flag.contextAfter,
        aiReasoning: flag.aiReasoning,
        confidence: flag.confidence,
        isResolved: flag.isResolved,
        resolvedBy: flag.resolvedBy,
        resolutionNote: flag.resolutionNote,
        createdAt: flag.createdAt,
        transcript: {
          id: flag.transcriptId,
          sessionId: flag.transcript.sessionId,
          sessionDate: flag.transcript.session?.createdAt ?? null,
          client: flag.transcript.session?.client
            ? {
                id: flag.transcript.session.client.id,
                name: `${flag.transcript.session.client.user.firstName} ${flag.transcript.session.client.user.lastName}`,
              }
            : null,
        },
      })),
      meta: {
        page,
        limit,
        count: flags.length,
      },
    });
  } catch (error) {
    console.error('[RiskFlags] Failed to fetch flags', error);
    return NextResponse.json(
      { error: 'Failed to fetch risk flags' },
      { status: 500 }
    );
  }
}

