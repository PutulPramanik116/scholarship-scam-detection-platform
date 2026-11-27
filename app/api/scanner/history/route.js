import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function GET(req) {
  try {
    const user = await getSessionUser();

    let where = {};
    if (user && user.role !== 'ADMIN') {
      where = { userId: user.id };
    }

    const scans = await prisma.scan.findMany({
      where,
      select: {
        id: true,
        submittedUrl: true,
        scholarshipTitle: true,
        organizationName: true,
        overallRiskScore: true,
        riskLevel: true,
        confidenceScore: true,
        explanation: true,
        status: true,
        createdAt: true,
        _count: {
          select: { fraudIndicators: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return NextResponse.json({ scans });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to retrieve scan history' }, { status: 500 });
  }
}
