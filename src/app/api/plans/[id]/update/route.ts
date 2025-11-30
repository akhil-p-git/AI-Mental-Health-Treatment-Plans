import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { updatePlan as runPlanUpdate } from '@/services/ai/plan-generator';
import { generateClientContent } from '@/services/ai/client-content-generator';
import { createVersion } from '@/services/plan.service';

const bodySchema = z.object({
  transcriptId: z.string().min(1, 'transcriptId is required'),
});

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'THERAPIST') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: planId } = await params;

    const plan = await prisma.treatmentPlan.findUnique({
      where: { id: planId },
      include: {
        currentVersion: true,
      },
    });

    if (!plan) {
      return NextResponse.json({ error: 'Plan not found' }, { status: 404 });
    }

    const json = await request.json();
    const body = bodySchema.safeParse(json);
    if (!body.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: body.error.flatten() },
        { status: 400 }
      );
    }

    const transcript = await prisma.transcript.findUnique({
      where: { id: body.data.transcriptId },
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
              include: { user: true },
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

    if (transcript.session.clientId !== plan.clientId) {
      return NextResponse.json(
        { error: 'Transcript belongs to a different client' },
        { status: 400 }
      );
    }

    const { content, diff } = await runPlanUpdate({
      planId,
      newTranscriptId: body.data.transcriptId,
      therapistId: session.user.id,
    });

    const clientContent = await generateClientContent({
      clinicalPlan: content,
      preferences: transcript.session.therapist.aiPreferences,
      therapistName: `${transcript.session.therapist.user.firstName} ${transcript.session.therapist.user.lastName}`,
    });

    const version = await createVersion({
      planId,
      content,
      clientContent,
      diff,
      createdBy: session.user.id,
    });

    return NextResponse.json({
      success: true,
      version,
      diff,
    });
  } catch (error) {
    console.error('[Plan Update] Error:', error);
    return NextResponse.json(
      { error: 'Failed to update treatment plan' },
      { status: 500 }
    );
  }
}

