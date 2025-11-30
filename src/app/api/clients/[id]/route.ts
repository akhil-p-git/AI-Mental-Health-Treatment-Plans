import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// Next.js 15+ (App Router) types `params` as a Promise in dynamic routes.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== 'THERAPIST') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Await params before accessing
  const resolvedParams = await params;
  const clientId = resolvedParams.id;

  try {
    const clientProfile = await prisma.clientProfile.findUnique({
      where: { id: clientId },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
            avatarUrl: true,
            phone: true,
          },
        },
        therapists: {
          where: { therapistId: session.user.therapistProfileId },
          select: {
            status: true,
            startDate: true,
            notes: true,
          },
        },
        therapySessions: {
          orderBy: { scheduledAt: 'desc' },
          take: 10,
          include: {
            sessionSummary: {
              select: {
                keyThemes: true,
              },
            },
          },
        },
        treatmentPlans: {
          where: { status: 'ACTIVE' },
          include: {
            currentVersion: true,
          },
        },
      },
    });

    if (!clientProfile) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 });
    }

    // Get risk flags count
    const riskCount = await prisma.riskFlag.count({
      where: {
        transcript: {
          session: {
            clientId: clientProfile.id,
          },
        },
        isResolved: false,
      },
    });

    const relationship = clientProfile.therapists[0];

    const data = {
      id: clientProfile.id,
      userId: clientProfile.userId,
      firstName: clientProfile.user.firstName,
      lastName: clientProfile.user.lastName,
      email: clientProfile.user.email,
      avatarUrl: clientProfile.user.avatarUrl,
      phone: clientProfile.user.phone,
      dateOfBirth: clientProfile.dateOfBirth,
      emergencyContact: clientProfile.emergencyContact,
      emergencyPhone: clientProfile.emergencyPhone,
      status: relationship?.status || 'UNKNOWN',
      startDate: relationship?.startDate,
      notes: relationship?.notes,
      activePlan: clientProfile.treatmentPlans[0] || null,
      recentSessions: clientProfile.therapySessions,
      riskCount,
    };

    return NextResponse.json(data);
  } catch (error) {
    console.error('Failed to fetch client details:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
