import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const updateSchema = z.object({
  preferredModel: z.string().min(1).optional(),
  defaultModality: z.string().min(1).optional(),
  planDetailLevel: z.enum(['brief', 'standard', 'detailed']).optional(),
  includeHomework: z.boolean().optional(),
  includeRiskAssessment: z.boolean().optional(),
  clientLanguageLevel: z.enum(['simple', 'standard', 'professional']).optional(),
  autoGenerateSummaries: z.boolean().optional(),
  customInstructions: z.string().max(2000).optional(),
});

async function resolveTherapistProfileId(userId: string) {
  const profile = await prisma.therapistProfile.findUnique({
    where: { userId },
  });

  return profile?.id ?? null;
}

async function getOrCreatePreferences(therapistId: string) {
  return prisma.therapistAIPreference.upsert({
    where: { therapistId },
    update: {},
    create: {
      therapistId,
    },
  });
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'THERAPIST') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const therapistProfileId =
      session.user.therapistProfileId ?? (await resolveTherapistProfileId(session.user.id));

    if (!therapistProfileId) {
      return NextResponse.json({ error: 'Therapist profile not found' }, { status: 404 });
    }

    const preferences = await getOrCreatePreferences(therapistProfileId);

    return NextResponse.json(preferences);
  } catch (error) {
    console.error('[TherapistPreferences][GET]', error);
    return NextResponse.json({ error: 'Failed to load preferences' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'THERAPIST') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const therapistProfileId =
      session.user.therapistProfileId ?? (await resolveTherapistProfileId(session.user.id));

    if (!therapistProfileId) {
      return NextResponse.json({ error: 'Therapist profile not found' }, { status: 404 });
    }

    const body = await request.json();
    const parsed = updateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid payload', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await prisma.therapistAIPreference.upsert({
      where: { therapistId: therapistProfileId },
      create: {
        therapistId: therapistProfileId,
        ...parsed.data,
      },
      update: parsed.data,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('[TherapistPreferences][PATCH]', error);
    return NextResponse.json({ error: 'Failed to update preferences' }, { status: 500 });
  }
}

