import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { z } from 'zod';

const orgSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  legalName: z.string().optional().nullable(),
  officialWebsite: z.string().url('Valid website URL required'),
  domain: z.string().min(3, 'Domain is required'),
  contactEmail: z.string().email().optional().nullable().or(z.literal('')),
  contactPhone: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  country: z.string().default('India'),
  state: z.string().optional().nullable(),
  isVerified: z.boolean().default(false),
  verificationStatus: z.enum(['VERIFIED', 'UNVERIFIED', 'SUSPICIOUS']).default('UNVERIFIED'),
  notes: z.string().optional().nullable(),
});

export async function GET() {
  try {
    const organizations = await prisma.organization.findMany({
      include: {
        _count: {
          select: { scholarships: true },
        },
      },
      orderBy: [{ isVerified: 'desc' }, { name: 'asc' }],
    });
    return NextResponse.json({ organizations });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to retrieve organizations' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const body = await req.json();
    const parsed = orgSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    const data = parsed.data;

    const existing = await prisma.organization.findUnique({
      where: { domain: data.domain.toLowerCase() },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'An organization with this domain already exists' },
        { status: 409 }
      );
    }

    const org = await prisma.organization.create({
      data: {
        name: data.name,
        legalName: data.legalName || null,
        officialWebsite: data.officialWebsite,
        domain: data.domain.toLowerCase(),
        contactEmail: data.contactEmail || null,
        contactPhone: data.contactPhone || null,
        address: data.address || null,
        country: data.country,
        state: data.state || null,
        isVerified: data.isVerified,
        verificationStatus: data.verificationStatus,
        notes: data.notes || null,
      },
    });

    await prisma.adminActivity.create({
      data: {
        adminId: user.id,
        action: 'CREATE_ORGANIZATION',
        targetType: 'Organization',
        targetId: org.id,
        details: `Registered organization "${org.name}" (Status: ${org.verificationStatus})`,
      },
    });

    return NextResponse.json({ message: 'Organization created successfully', organization: org }, { status: 201 });
  } catch (error) {
    console.error('Create org error:', error);
    return NextResponse.json({ error: 'Failed to create organization' }, { status: 500 });
  }
}
