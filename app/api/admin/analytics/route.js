import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getSessionUser();
    const isAdmin = user?.role === 'ADMIN';

    const [
      studentsCount,
      scholarshipsCount,
      organizationsCount,
      totalScansCount,
      highRiskScansCount,
      mediumRiskScansCount,
      lowRiskScansCount,
      pendingReportsCount,
      totalReportsCount,
      verifiedScholarshipsCount,
      unverifiedScholarshipsCount,
      suspiciousScholarshipsCount,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'STUDENT' } }),
      prisma.scholarship.count(),
      prisma.organization.count(),
      prisma.scan.count(),
      prisma.scan.count({ where: { riskLevel: 'HIGH' } }),
      prisma.scan.count({ where: { riskLevel: 'MEDIUM' } }),
      prisma.scan.count({ where: { riskLevel: 'LOW' } }),
      prisma.scamReport.count({ where: { status: 'PENDING' } }),
      prisma.scamReport.count(),
      prisma.scholarship.count({ where: { verificationStatus: 'VERIFIED' } }),
      prisma.scholarship.count({ where: { verificationStatus: 'UNVERIFIED' } }),
      prisma.scholarship.count({ where: { verificationStatus: 'SUSPICIOUS' } }),
    ]);

    const riskDistribution = [
      { name: 'Low Risk', value: lowRiskScansCount, color: '#10B981' },
      { name: 'Medium Risk', value: mediumRiskScansCount, color: '#F59E0B' },
      { name: 'High Risk', value: highRiskScansCount, color: '#EF4444' },
    ];

    const verificationBreakdown = [
      { name: 'Verified', count: verifiedScholarshipsCount, fill: '#10B981' },
      { name: 'Unverified', count: unverifiedScholarshipsCount, fill: '#F59E0B' },
      { name: 'Suspicious', count: suspiciousScholarshipsCount, fill: '#EF4444' },
    ];

    const fraudIndicators = await prisma.fraudIndicator.findMany({
      select: { category: true, severity: true },
    });

    const categoryCounts = {
      DOMAIN: 0,
      PAYMENT: 0,
      ORGANIZATION: 0,
      SIMILARITY: 0,
      LANGUAGE: 0,
    };

    fraudIndicators.forEach((ind) => {
      if (categoryCounts[ind.category] !== undefined) {
        categoryCounts[ind.category]++;
      }
    });

    const fraudIndicatorStats = [
      { category: 'Payment Demands', count: categoryCounts.PAYMENT },
      { category: 'Domain Anomalies', count: categoryCounts.DOMAIN },
      { category: 'Org Impersonation', count: categoryCounts.ORGANIZATION },
      { category: 'Copied Content', count: categoryCounts.SIMILARITY },
      { category: 'Manipulative Language', count: categoryCounts.LANGUAGE },
    ];

    const recentScans = await prisma.scan.findMany({
      select: { createdAt: true, riskLevel: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    const dateMap = {};
    recentScans.forEach((scan) => {
      const dateStr = new Date(scan.createdAt).toISOString().split('T')[0];
      if (!dateMap[dateStr]) {
        dateMap[dateStr] = { date: dateStr, total: 0, highRisk: 0, lowRisk: 0 };
      }
      dateMap[dateStr].total++;
      if (scan.riskLevel === 'HIGH') dateMap[dateStr].highRisk++;
      else if (scan.riskLevel === 'LOW') dateMap[dateStr].lowRisk++;
    });

    const scanTrends = Object.values(dateMap).sort((a, b) => a.date.localeCompare(b.date));

    const reportsBreakdown = await prisma.scamReport.groupBy({
      by: ['status'],
      _count: { status: true },
    });

    const reportStatusData = reportsBreakdown.map((item) => ({
      status: item.status.replace('_', ' '),
      count: item._count.status,
    }));

    return NextResponse.json({
      counters: {
        studentsCount,
        scholarshipsCount,
        organizationsCount,
        totalScansCount,
        highRiskScansCount,
        pendingReportsCount,
        totalReportsCount,
        verifiedScholarshipsCount,
      },
      charts: {
        riskDistribution,
        verificationBreakdown,
        fraudIndicatorStats,
        scanTrends,
        reportStatusData,
      },
    });
  } catch (error) {
    console.error('Analytics aggregation error:', error);
    return NextResponse.json({ error: 'Failed to generate analytics' }, { status: 500 });
  }
}
