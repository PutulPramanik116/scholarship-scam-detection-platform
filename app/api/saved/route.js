import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const saved = await prisma.savedScholarship.findMany({
      where: { userId: user.id },
      include: {
        scholarship: {
          include: {
            organization: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ saved });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to retrieve saved scholarships' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Please log in to save scholarships' }, { status: 401 });
    }

    const body = await req.json();
    const { scholarshipId } = body;

    if (!scholarshipId) {
      return NextResponse.json({ error: 'Scholarship ID is required' }, { status: 400 });
    }

    const existing = await prisma.savedScholarship.findUnique({
      where: {
        userId_scholarshipId: {
          userId: user.id,
          scholarshipId,
        },
      },
    });

    if (existing) {
      await prisma.savedScholarship.delete({
        where: { id: existing.id },
      });
      return NextResponse.json({ message: 'Scholarship removed from saved list', saved: false });
    }

    const created = await prisma.savedScholarship.create({
      data: {
        userId: user.id,
        scholarshipId,
      },
      include: {
        scholarship: true,
      },
    });

    return NextResponse.json({ message: 'Scholarship saved to your dashboard', saved: true, data: created });
  } catch (error) {
    console.error('Save scholarship error:', error);
    return NextResponse.json({ error: 'Failed to save scholarship' }, { status: 500 });
  }
}
