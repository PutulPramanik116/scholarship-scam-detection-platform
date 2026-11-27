import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { SAMPLE_SCHOLARSHIPS } from '@/lib/sampleData';
import { z } from 'zod';

const createScholarshipSchema = z.object({
  title: z.string().min(3, 'Title is required'),
  organizationName: z.string().min(2, 'Organization name is required'),
  organizationId: z.string().optional().nullable(),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  amount: z.number().nonnegative().default(0),
  currency: z.string().default('INR'),
  deadline: z.string().optional().nullable(),
  eligibility: z.string().min(3, 'Eligibility criteria is required'),
  category: z.string().default('GENERAL'),
  educationLevel: z.string().default('UNDERGRADUATE'),
  state: z.string().default('All India'),
  isGovt: z.boolean().default(false),
  applicationUrl: z.string().url().optional().nullable().or(z.literal('')),
  officialWebsiteUrl: z.string().url().optional().nullable().or(z.literal('')),
  verificationStatus: z.enum(['VERIFIED', 'UNVERIFIED', 'SUSPICIOUS']).default('UNVERIFIED'),
  isFeatured: z.boolean().default(false),
});

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const verificationStatus = searchParams.get('verificationStatus') || '';
    const isGovt = searchParams.get('isGovt');
    const educationLevel = searchParams.get('educationLevel') || '';
    const state = searchParams.get('state') || '';
    const limit = parseInt(searchParams.get('limit') || '50', 10);

    const where = {};

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { organizationName: { contains: search } },
      ];
    }

    if (category && category !== 'ALL') {
      where.category = category;
    }

    if (verificationStatus && verificationStatus !== 'ALL') {
      where.verificationStatus = verificationStatus;
    }

    if (isGovt !== null && isGovt !== undefined && isGovt !== '') {
      where.isGovt = isGovt === 'true';
    }

    if (educationLevel && educationLevel !== 'ALL') {
      where.educationLevel = educationLevel;
    }

    if (state && state !== 'ALL') {
      where.state = state;
    }

    let scholarships = [];

    if (prisma) {
      try {
        scholarships = await prisma.scholarship.findMany({
          where,
          include: {
            organization: {
              select: {
                id: true,
                name: true,
                officialWebsite: true,
                isVerified: true,
                verificationStatus: true,
              },
            },
            _count: {
              select: { savedBy: true, scamReports: true },
            },
          },
          orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
          take: limit,
        });
      } catch (dbErr) {
        console.warn('Prisma query in /api/scholarships failed, falling back to sample dataset:', dbErr?.message);
      }
    }

    if (!scholarships || scholarships.length === 0) {
      scholarships = SAMPLE_SCHOLARSHIPS.filter((s) => {
        if (search) {
          const q = search.toLowerCase();
          const matchTitle = (s.title || '').toLowerCase().includes(q);
          const matchDesc = (s.description || '').toLowerCase().includes(q);
          const matchOrg = (s.organizationName || '').toLowerCase().includes(q);
          if (!matchTitle && !matchDesc && !matchOrg) return false;
        }
        if (category && category !== 'ALL' && s.category !== category) return false;
        if (verificationStatus && verificationStatus !== 'ALL' && s.verificationStatus !== verificationStatus) return false;
        if (isGovt !== null && isGovt !== undefined && isGovt !== '') {
          if (s.isGovt !== (isGovt === 'true')) return false;
        }
        if (educationLevel && educationLevel !== 'ALL' && s.educationLevel !== educationLevel) return false;
        return true;
      });
    }

    return NextResponse.json({ scholarships, count: scholarships.length });
  } catch (error) {
    console.error('Fetch scholarships error:', error);
    return NextResponse.json({ scholarships: SAMPLE_SCHOLARSHIPS, count: SAMPLE_SCHOLARSHIPS.length });
  }
}

export async function POST(req) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const body = await req.json();
    const parsed = createScholarshipSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    const data = parsed.data;

    const scholarship = await prisma.scholarship.create({
      data: {
        title: data.title,
        organizationName: data.organizationName,
        organizationId: data.organizationId || null,
        description: data.description,
        amount: data.amount,
        currency: data.currency,
        deadline: data.deadline ? new Date(data.deadline) : null,
        eligibility: data.eligibility,
        category: data.category,
        educationLevel: data.educationLevel,
        state: data.state,
        isGovt: data.isGovt,
        applicationUrl: data.applicationUrl || null,
        officialWebsiteUrl: data.officialWebsiteUrl || null,
        verificationStatus: data.verificationStatus,
        isFeatured: data.isFeatured,
        isDemo: false,
      },
    });

    await prisma.adminActivity.create({
      data: {
        adminId: user.id,
        action: 'CREATE_SCHOLARSHIP',
        targetType: 'Scholarship',
        targetId: scholarship.id,
        details: `Created scholarship: ${scholarship.title} (Status: ${scholarship.verificationStatus})`,
      },
    });

    return NextResponse.json({ message: 'Scholarship created successfully', scholarship }, { status: 201 });
  } catch (error) {
    console.error('Create scholarship error:', error);
    return NextResponse.json({ error: 'Failed to create scholarship' }, { status: 500 });
  }
}
