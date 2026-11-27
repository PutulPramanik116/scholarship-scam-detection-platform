import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function GET(req, { params }) {
  try {
    const { id } = params;
    const scholarship = await prisma.scholarship.findUnique({
      where: { id },
      include: {
        organization: true,
        sourceReferences: true,
        _count: {
          select: { savedBy: true, scamReports: true, scans: true },
        },
      },
    });

    if (!scholarship) {
      return NextResponse.json({ error: 'Scholarship not found' }, { status: 404 });
    }

    return NextResponse.json({ scholarship });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to retrieve scholarship' }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { id } = params;
    const body = await req.json();

    const updated = await prisma.scholarship.update({
      where: { id },
      data: {
        title: body.title,
        organizationName: body.organizationName,
        description: body.description,
        amount: body.amount !== undefined ? Number(body.amount) : undefined,
        deadline: body.deadline ? new Date(body.deadline) : undefined,
        eligibility: body.eligibility,
        category: body.category,
        educationLevel: body.educationLevel,
        state: body.state,
        isGovt: body.isGovt,
        applicationUrl: body.applicationUrl || null,
        officialWebsiteUrl: body.officialWebsiteUrl || null,
        verificationStatus: body.verificationStatus,
        isFeatured: body.isFeatured,
      },
    });

    await prisma.adminActivity.create({
      data: {
        adminId: user.id,
        action: 'UPDATE_SCHOLARSHIP',
        targetType: 'Scholarship',
        targetId: id,
        details: `Updated details and status to ${updated.verificationStatus} for "${updated.title}"`,
      },
    });

    return NextResponse.json({ message: 'Scholarship updated successfully', scholarship: updated });
  } catch (error) {
    console.error('Update scholarship error:', error);
    return NextResponse.json({ error: 'Failed to update scholarship' }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { id } = params;

    const deleted = await prisma.scholarship.delete({
      where: { id },
    });

    await prisma.adminActivity.create({
      data: {
        adminId: user.id,
        action: 'DELETE_SCHOLARSHIP',
        targetType: 'Scholarship',
        targetId: id,
        details: `Deleted scholarship "${deleted.title}"`,
      },
    });

    return NextResponse.json({ message: 'Scholarship deleted successfully' });
  } catch (error) {
    console.error('Delete scholarship error:', error);
    return NextResponse.json({ error: 'Failed to delete scholarship' }, { status: 500 });
  }
}
