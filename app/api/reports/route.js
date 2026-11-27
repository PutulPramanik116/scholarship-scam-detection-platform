import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { z } from 'zod';

const reportSchema = z.object({
  scholarshipName: z.string().min(2, 'Scholarship name is required'),
  websiteUrl: z.string().url('A valid website URL is required'),
  organizationName: z.string().optional().nullable(),
  suspectedFraudType: z.enum(['UPFRONT_FEE', 'FAKE_DOMAIN', 'IMPERSONATION', 'DATA_THEFT', 'OTHER']),
  description: z.string().min(10, 'Please provide details of the suspicious activity (min 10 characters)'),
  evidenceText: z.string().optional().nullable(),
  contactEmail: z.string().email().optional().nullable().or(z.literal('')),
  scholarshipId: z.string().optional().nullable(),
});

export async function GET() {
  try {
    const user = await getSessionUser();
    let where = {};

    if (!user) {
      return NextResponse.json({ reports: [] });
    }

    if (user.role !== 'ADMIN') {
      where = { userId: user.id };
    }

    const reports = await prisma.scamReport.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true } },
        scholarship: { select: { id: true, title: true, verificationStatus: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ reports });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to retrieve reports' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const user = await getSessionUser();
    const body = await req.json();

    const parsed = reportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    const data = parsed.data;

    const report = await prisma.scamReport.create({
      data: {
        userId: user?.id || null,
        scholarshipId: data.scholarshipId || null,
        scholarshipName: data.scholarshipName,
        websiteUrl: data.websiteUrl,
        organizationName: data.organizationName || null,
        suspectedFraudType: data.suspectedFraudType,
        description: data.description,
        evidenceText: data.evidenceText || null,
        contactEmail: data.contactEmail || (user?.email || null),
        status: 'PENDING',
      },
    });

    if (user) {
      await prisma.notification.create({
        data: {
          userId: user.id,
          title: 'Report Received',
          message: `Your community report for "${data.scholarshipName}" has been submitted and queued for review.`,
          type: 'INFO',
          link: '/dashboard/reports',
        },
      });
    }

    return NextResponse.json(
      { message: 'Report submitted successfully. Thank you for protecting fellow students!', report },
      { status: 201 }
    );
  } catch (error) {
    console.error('Submit report error:', error);
    return NextResponse.json({ error: 'Failed to submit scam report' }, { status: 500 });
  }
}
