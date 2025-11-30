import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { reviewFlag } from '@/services/risk.service';

const bodySchema = z.object({
  isConfirmed: z.boolean(),
  resolutionNote: z.string().optional(),
});

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'THERAPIST') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = bodySchema.safeParse(await request.json());

    if (!body.success) {
      return NextResponse.json(
        { error: 'Invalid request body', details: body.error.flatten() },
        { status: 400 }
      );
    }

    const flag = await prisma.riskFlag.findUnique({
      where: { id },
      include: {
        transcript: {
          include: {
            session: {
              select: { therapist: { select: { userId: true } } },
            },
          },
        },
      },
    });

    if (!flag) {
      return NextResponse.json({ error: 'Risk flag not found' }, { status: 404 });
    }

    if (flag.transcript.session?.therapist.userId !== session.user.id) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const updated = await reviewFlag({
      flagId: id,
      reviewedBy: session.user.id,
      isConfirmed: body.data.isConfirmed,
      resolutionNote: body.data.resolutionNote,
    });

    return NextResponse.json({ flag: updated });
  } catch (error) {
    console.error('[RiskFlagReview] Error reviewing flag', error);
    return NextResponse.json(
      { error: 'Failed to review risk flag' },
      { status: 500 }
    );
  }
}

