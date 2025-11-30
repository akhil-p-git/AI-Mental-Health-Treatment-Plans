import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { UserRole, RelationStatus } from '@prisma/client';

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== 'THERAPIST') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const therapistId = session.user.id;
  const { searchParams } = new URL(req.url);
  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') as RelationStatus | 'ALL' || 'ALL';
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '10');
  const skip = (page - 1) * limit;

  try {
    const where = {
      therapist: { userId: therapistId },
      ...(status !== 'ALL' ? { status: status as RelationStatus } : {}),
      client: {
        user: {
          OR: [
            { firstName: { contains: search, mode: 'insensitive' as const } },
            { lastName: { contains: search, mode: 'insensitive' as const } },
            { email: { contains: search, mode: 'insensitive' as const } },
          ],
        },
      },
    };

    const [clients, total] = await Promise.all([
      prisma.clientTherapistRelation.findMany({
        where,
        include: {
          client: {
            include: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                  email: true,
                  avatarUrl: true,
                },
              },
              treatmentPlans: {
                where: { status: 'ACTIVE' },
                select: { status: true },
                take: 1,
              },
              therapySessions: {
                orderBy: { scheduledAt: 'desc' },
                take: 1,
                select: { scheduledAt: true, status: true },
              },
            },
          },
        },
        skip,
        take: limit,
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.clientTherapistRelation.count({ where }),
    ]);

    const formattedClients = clients.map((relation) => ({
      id: relation.client.id, // Using ClientProfile ID for app logic
      userId: relation.client.userId,
      relationId: relation.id,
      firstName: relation.client.user.firstName,
      lastName: relation.client.user.lastName,
      email: relation.client.user.email,
      avatarUrl: relation.client.user.avatarUrl,
      status: relation.status,
      lastSession: relation.client.therapySessions[0]?.scheduledAt || null,
      planStatus: relation.client.treatmentPlans[0]?.status || 'NONE',
    }));

    return NextResponse.json({
      data: formattedClients,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Failed to fetch clients:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== 'THERAPIST') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const therapistId = session.user.id;
  const body = await req.json();
  const { email, firstName, lastName } = body;

  try {
    const therapistProfile = await prisma.therapistProfile.findUnique({
      where: { userId: therapistId },
    });

    if (!therapistProfile) {
      return NextResponse.json({ error: 'Therapist profile not found' }, { status: 404 });
    }

    // 1. Check if user exists
    let user = await prisma.user.findUnique({
      where: { email },
      include: { clientProfile: true },
    });

    // 2. If user doesn't exist, create them
    if (!user) {
      const passwordHash = await bcrypt.hash('TempPass123!', 10); // Should send invite email in real app
      user = await prisma.user.create({
        data: {
          email,
          firstName,
          lastName,
          passwordHash,
          role: UserRole.CLIENT,
          clientProfile: {
            create: {},
          },
        },
        include: { clientProfile: true },
      });
    }

    // 3. If user exists but has no client profile, create one
    if (!user.clientProfile) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          clientProfile: {
            create: {},
          },
        },
        include: { clientProfile: true },
      });
    }

    // 4. Check if relationship already exists
    const existingRelation = await prisma.clientTherapistRelation.findUnique({
      where: {
        clientId_therapistId: {
          clientId: user.clientProfile!.id,
          therapistId: therapistProfile.id,
        },
      },
    });

    if (existingRelation) {
      return NextResponse.json({ error: 'Client already assigned to you' }, { status: 400 });
    }

    // 5. Create relationship
    const relation = await prisma.clientTherapistRelation.create({
      data: {
        clientId: user.clientProfile!.id,
        therapistId: therapistProfile.id,
        status: RelationStatus.ACTIVE,
      },
    });

    return NextResponse.json({
      message: 'Client added successfully',
      client: {
        id: user.clientProfile!.id,
        relationId: relation.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        status: relation.status,
      },
    }, { status: 201 });

  } catch (error) {
    console.error('Failed to create client:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

