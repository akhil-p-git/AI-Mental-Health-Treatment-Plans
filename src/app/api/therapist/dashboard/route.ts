import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { startOfWeek, endOfWeek, subDays } from 'date-fns';

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== 'THERAPIST') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const therapistId = session.user.id;

  // Ensure therapist profile exists (it should if role is THERAPIST)
  const therapistProfile = await prisma.therapistProfile.findUnique({
    where: { userId: therapistId },
  });

  if (!therapistProfile) {
    return NextResponse.json({ error: 'Therapist profile not found' }, { status: 404 });
  }

  const now = new Date();
  const weekStart = startOfWeek(now);
  const weekEnd = endOfWeek(now);

  try {
    const [
      clientCount,
      sessionsThisWeek,
      plansNeedingReview,
      unreviewedRiskFlags,
      upcomingSessions,
      recentRiskFlags,
      clientsNeedingAttention,
    ] = await Promise.all([
      // 1. Active Clients Count
      prisma.clientTherapistRelation.count({
        where: {
          therapistId: therapistProfile.id,
          status: 'ACTIVE',
        },
      }),

      // 2. Sessions This Week
      prisma.therapySession.count({
        where: {
          therapistId: therapistProfile.id,
          scheduledAt: {
            gte: weekStart,
            lte: weekEnd,
          },
        },
      }),

      // 3. Plans Needing Review (Draft status)
      prisma.treatmentPlan.count({
        where: {
          client: {
            therapists: {
              some: {
                therapistId: therapistProfile.id,
                status: 'ACTIVE',
              },
            },
          },
          status: 'DRAFT',
        },
      }),

      // 4. Unreviewed Risk Flags
      prisma.riskFlag.count({
        where: {
          transcript: {
            session: {
              therapistId: therapistProfile.id,
            },
          },
          isResolved: false,
        },
      }),

      // 5. Upcoming Sessions (Next 5)
      prisma.therapySession.findMany({
        where: {
          therapistId: therapistProfile.id,
          scheduledAt: {
            gte: now,
          },
          status: 'SCHEDULED',
        },
        take: 5,
        orderBy: {
          scheduledAt: 'asc',
        },
        include: {
          client: {
            include: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                  avatarUrl: true,
                },
              },
            },
          },
        },
      }),

      // 6. Recent Activity (Simulated by fetching recent risk flags for now, can be expanded)
      prisma.riskFlag.findMany({
        where: {
          transcript: {
            session: {
              therapistId: therapistProfile.id,
            },
          },
        },
        take: 5,
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          transcript: {
            include: {
              session: {
                include: {
                  client: {
                    include: {
                      user: {
                        select: {
                          firstName: true,
                          lastName: true,
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      }),

      // 7. Clients Needing Attention (Logic: Has unreviewed risk flags OR draft plan)
      prisma.clientProfile.findMany({
        where: {
          therapists: {
            some: {
              therapistId: therapistProfile.id,
              status: 'ACTIVE',
            },
          },
          OR: [
            {
              therapySessions: {
                some: {
                  transcript: {
                    riskFlags: {
                      some: {
                        isResolved: false,
                      },
                    },
                  },
                },
              },
            },
            {
              treatmentPlans: {
                some: {
                  status: 'DRAFT',
                },
              },
            },
          ],
        },
        take: 5,
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              avatarUrl: true,
            },
          },
          treatmentPlans: {
            where: { status: 'DRAFT' },
            select: { id: true },
          },
          therapySessions: {
            where: {
              transcript: {
                riskFlags: {
                  some: {
                    isResolved: false,
                  },
                },
              },
            },
            select: {
              transcript: {
                select: {
                  riskFlags: {
                    where: { isResolved: false },
                    select: { id: true, severity: true },
                  },
                },
              },
            },
          },
        },
      }),
    ]);

    // Transform Recent Activity to a generic structure
    const recentActivity = recentRiskFlags.map((flag) => ({
      id: flag.id,
      type: 'RISK_FLAG',
      title: `Risk Flag Detected: ${flag.category}`,
      description: `${flag.transcript.session.client.user.firstName} ${flag.transcript.session.client.user.lastName} - ${flag.severity} Severity`,
      timestamp: flag.createdAt,
      link: `/therapist/risk-flags/${flag.id}`,
    }));

    // Transform Clients Needing Attention
    const formattedClientsAttention = clientsNeedingAttention.map((client) => {
      const riskCount = client.therapySessions.reduce(
        (acc, session) =>
          acc + (session.transcript?.riskFlags.length || 0),
        0
      );
      const draftPlanCount = client.treatmentPlans.length;
      
      let reason = '';
      if (riskCount > 0) reason = `${riskCount} Unreviewed Risk Flags`;
      if (draftPlanCount > 0) reason = reason ? `${reason}, Draft Plan` : 'Draft Plan Pending';

      return {
        id: client.id,
        name: `${client.user.firstName} ${client.user.lastName}`,
        avatarUrl: client.user.avatarUrl,
        reason,
        priority: riskCount > 0 ? 'HIGH' : 'MEDIUM',
      };
    });

    return NextResponse.json({
      stats: {
        clientCount,
        sessionsThisWeek,
        plansNeedingReview,
        unreviewedRiskFlags,
      },
      upcomingSessions: upcomingSessions.map(session => ({
        id: session.id,
        clientName: `${session.client.user.firstName} ${session.client.user.lastName}`,
        clientAvatar: session.client.user.avatarUrl,
        time: session.scheduledAt,
        sessionNumber: session.sessionNumber,
        status: session.status,
      })),
      recentActivity,
      clientsNeedingAttention: formattedClientsAttention,
    });
  } catch (error) {
    console.error('Dashboard fetch error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

