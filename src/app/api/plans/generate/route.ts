import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { generateInitialPlan } from '@/services/ai/plan-generator';
import { generateClientContent } from '@/services/ai/client-content-generator';
import { createPlan } from '@/services/plan.service';

const requestSchema = z
  .object({
    sessionId: z.string().optional(),
    transcriptId: z.string().optional(),
  })
  .refine(
    (data) => Boolean(data.sessionId || data.transcriptId),
    'sessionId or transcriptId is required'
  );

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'THERAPIST') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const json = await request.json();
    const body = requestSchema.safeParse(json);
    if (!body.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: body.error.flatten() },
        { status: 400 }
      );
    }

    const { sessionId, transcriptId } = body.data;

    const transcriptWhere = transcriptId
      ? { id: transcriptId }
      : { sessionId: sessionId! };

    const transcript = await prisma.transcript.findFirst({
      where: transcriptWhere,
      include: {
        session: {
          include: {
            therapist: {
              include: {
                aiPreferences: true,
                user: true,
              },
            },
            client: {
              include: {
                user: true,
              },
            },
          },
        },
      },
    });

    if (!transcript) {
      return NextResponse.json({ error: 'Transcript not found' }, { status: 404 });
    }

    if (transcript.status !== 'READY') {
      return NextResponse.json(
        { error: 'Transcript is still processing' },
        { status: 409 }
      );
    }

    if (!transcript.session) {
      return NextResponse.json(
        { error: 'Transcript missing session information' },
        { status: 500 }
      );
    }

    if (transcript.session.therapist.userId !== session.user.id) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const planContent = await generateInitialPlan({
      transcriptId: transcript.id,
      therapistId: session.user.id,
    });

    const clientContent = await generateClientContent({
      clinicalPlan: planContent,
      preferences: transcript.session.therapist.aiPreferences,
      therapistName: `${transcript.session.therapist.user.firstName} ${transcript.session.therapist.user.lastName}`,
    });

    const plan = await createPlan({
      clientId: transcript.session.clientId,
      content: planContent,
      clientContent,
      createdBy: session.user.id,
    });

    return NextResponse.json({
      success: true,
      plan,
    });
  } catch (error) {
    console.error('[Plan Generate] Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate treatment plan' },
      { status: 500 }
    );
  }
}

