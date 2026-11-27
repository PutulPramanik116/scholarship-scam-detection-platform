import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { z } from 'zod';

const updateReportSchema = z.object({
  status: z.enum(['PENDING', 'UNDER_REVIEW', 'VERIFIED_SUSPICIOUS', 'RESOLVED', 'REJECTED']),
  adminNotes: z.string().optional().nullable(),
});

export async function PATCH(req, { params }) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { id } = params;
    const body = await req.json();

    const parsed = updateReportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    const { status, adminNotes } = parsed.data;

    const existingReport = await prisma.scamReport.findUnique({
      where: { id },
    });

    if (!existingReport) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }

    const updatedReport = await prisma.scamReport.update({
      where: { id },
      data: {
        status,
        adminNotes,
        reviewedBy: user.name,
        reviewedAt: new Date(),
      },
    });

    if (status === 'VERIFIED_SUSPICIOUS' && existingReport.scholarshipId) {
      await prisma.scholarship.update({
        where: { id: existingReport.scholarshipId },
        data: { verificationStatus: 'SUSPICIOUS' },
      });
    }

    if (existingReport.userId) {
      await prisma.notification.create({
        data: {
          userId: existingReport.userId,
          title: `Report Status Updated: ${status.replace('_', ' ')}`,
          message: `Admin review for "${existingReport.scholarshipName}" has updated status to ${status}. Notes: ${adminNotes || 'Reviewed and validated.'}`,
          type: status === 'VERIFIED_SUSPICIOUS' ? 'ALERT' : 'SUCCESS',
          link: '/dashboard/reports',
        },
      });
    }

    await prisma.adminActivity.create({
      data: {
        adminId: user.id,
        action: 'UPDATE_REPORT_STATUS',
        targetType: 'ScamReport',
        targetId: id,
        details: `Updated report status to ${status} for "${existingReport.scholarshipName}"`,
      },
    });

    return NextResponse.json({ message: 'Report updated successfully', report: updatedReport });
  } catch (error) {
    console.error('Update report error:', error);
    return NextResponse.json({ error: 'Failed to update report' }, { status: 500 });
  }
}
