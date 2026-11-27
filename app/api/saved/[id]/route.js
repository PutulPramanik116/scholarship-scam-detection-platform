import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function DELETE(req, { params }) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;

    const item = await prisma.savedScholarship.findFirst({
      where: {
        userId: user.id,
        OR: [{ id }, { scholarshipId: id }],
      },
    });

    if (!item) {
      return NextResponse.json({ error: 'Saved scholarship record not found' }, { status: 404 });
    }

    await prisma.savedScholarship.delete({
      where: { id: item.id },
    });

    return NextResponse.json({ message: 'Removed from saved scholarships' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to remove saved scholarship' }, { status: 500 });
  }
}
