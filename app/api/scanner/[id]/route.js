import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getScanById } from '@/lib/sampleData';

export async function GET(req, { params }) {
  try {
    const { id } = params;

    let scan = null;

    if (prisma) {
      try {
        scan = await prisma.scan.findUnique({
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
      } catch (dbErr) {
        console.warn('Prisma lookup failed in /api/scanner/[id], checking memory store:', dbErr?.message);
      }
    }

    if (!scan) {
      scan = getScanById(id);
    }

    if (!scan) {
      return NextResponse.json({ error: 'Scan record not found' }, { status: 404 });
    }

    return NextResponse.json({ scan });
  } catch (error) {
    const fallbackScan = getScanById(params?.id);
    if (fallbackScan) {
      return NextResponse.json({ scan: fallbackScan });
    }
    return NextResponse.json({ error: 'Failed to retrieve scan result' }, { status: 500 });
  }
}
