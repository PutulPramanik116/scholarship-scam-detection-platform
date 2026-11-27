import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { runScholarshipScan } from '@/services/scannerService';
import { z } from 'zod';

const scanRequestSchema = z.object({
  url: z.string().optional().nullable(),
  title: z.string().optional().nullable(),
  organizationName: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  feeDemanded: z.number().nonnegative().optional().default(0),
  paymentNotes: z.string().optional().nullable(),
});

export async function POST(req) {
  try {
    const user = await getSessionUser();
    const body = await req.json();

    const parsed = scanRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    const { url, title, organizationName, description, feeDemanded, paymentNotes } = parsed.data;

    if (!url && !description) {
      return NextResponse.json(
        { error: 'Please provide either a scholarship website URL or copy-paste the description text to scan.' },
        { status: 400 }
      );
    }

    const ipAddress = req.headers.get('x-forwarded-for') || '127.0.0.1';
    const userAgent = req.headers.get('user-agent') || 'Browser Client';

    // Execute Fraud Detection Engine
    const scanResult = await runScholarshipScan({
      url,
      title,
      organizationName,
      description,
      feeDemanded,
      paymentNotes,
      userId: user?.id || null,
      ipAddress,
      userAgent,
    });

    return NextResponse.json(
      {
        message: 'Scan analysis completed successfully',
        scanId: scanResult.scan.id,
        assessment: scanResult.assessment,
        scan: scanResult.scan,
        scraped: scanResult.scraped,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Scanner API error:', error);
    return NextResponse.json(
      { error: error.message || 'Fraud detection scan execution failed' },
      { status: 500 }
    );
  }
}
