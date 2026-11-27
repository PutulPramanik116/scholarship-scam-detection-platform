import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(req, { params }) {
  try {
    const { id } = params;

    const scan = await prisma.scan.findUnique({
      where: { id },
      include: {
        detectionResult: true,
        fraudIndicators: {
          orderBy: [{ severity: 'desc' }, { weight: 'desc' }],
        },
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!scan) {
      return NextResponse.json({ error: 'Scan record not found' }, { status: 404 });
    }

    return NextResponse.json({ scan });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to retrieve scan result' }, { status: 500 });
  }
}
