import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import prisma from '../../lib/prisma';
import { getSessionUser } from '../../lib/auth';
import { SAMPLE_METRICS } from '../../lib/sampleData';
import {
  Users,
  GraduationCap,
  Building,
  ScanLine,
  ShieldAlert,
  Clock,
  FileSpreadsheet,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import AdminNav from '../../components/admin/AdminNav';
import RiskBadge from '../../components/common/RiskBadge';
import VerificationBadge from '../../components/common/VerificationBadge';

export const revalidate = 0;

export default async function AdminDashboardPage() {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    redirect('/login');
  }

  // Resilient admin metrics with fallback
  let studentsCount = 45;
  let scholarshipsCount = SAMPLE_METRICS.totalScholarships;
  let organizationsCount = SAMPLE_METRICS.verifiedOrgs;
  let totalScansCount = SAMPLE_METRICS.totalScans;
  let highRiskScansCount = SAMPLE_METRICS.highRiskScans;
  let pendingReportsCount = SAMPLE_METRICS.pendingReports;
  let totalReportsCount = SAMPLE_METRICS.totalReports;
  let recentReports = [];
  let recentHighRiskScans = [];

  if (prisma) {
    try {
      const results = await Promise.all([
        prisma.user.count({ where: { role: 'STUDENT' } }).catch(() => null),
        prisma.scholarship.count().catch(() => null),
        prisma.organization.count().catch(() => null),
        prisma.scan.count().catch(() => null),
        prisma.scan.count({ where: { riskLevel: 'HIGH' } }).catch(() => null),
        prisma.scamReport.count({ where: { status: 'PENDING' } }).catch(() => null),
        prisma.scamReport.count().catch(() => null),
        prisma.scamReport.findMany({
          orderBy: { createdAt: 'desc' },
          take: 4,
        }).catch(() => []),
        prisma.scan.findMany({
          where: { riskLevel: 'HIGH' },
          orderBy: { createdAt: 'desc' },
          take: 4,
        }).catch(() => []),
      ]);

      if (results[0] !== null) studentsCount = results[0];
      if (results[1] !== null) scholarshipsCount = results[1];
      if (results[2] !== null) organizationsCount = results[2];
      if (results[3] !== null) totalScansCount = results[3];
      if (results[4] !== null) highRiskScansCount = results[4];
      if (results[5] !== null) pendingReportsCount = results[5];
      if (results[6] !== null) totalReportsCount = results[6];
      if (results[7] && results[7].length > 0) recentReports = results[7];
      if (results[8] && results[8].length > 0) recentHighRiskScans = results[8];
    } catch (err) {
      console.warn('Admin metrics query bypassed, using fallback dataset:', err?.message);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-600 uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>Cyber Intelligence Administration</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Security & Scholarship Operations Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Monitor incoming scans, verify providers, and review student community fraud reports
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Link
            href="/admin/scholarships"
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition"
          >
            + Add Scholarship
          </Link>
          <Link
            href="/admin/analytics"
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs uppercase tracking-wider transition"
          >
            View Analytics
          </Link>
        </div>
      </div>

      {/* Admin Subnav */}
      <AdminNav />

      {/* 7 Core Database Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Students</span>
          <span className="text-xl sm:text-2xl font-extrabold text-slate-900">{studentsCount}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Scholarships</span>
          <span className="text-xl sm:text-2xl font-extrabold text-slate-900">{scholarshipsCount}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Organizations</span>
          <span className="text-xl sm:text-2xl font-extrabold text-slate-900">{organizationsCount}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Scans</span>
          <span className="text-xl sm:text-2xl font-extrabold text-indigo-600">{totalScansCount}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">High Risk Scans</span>
          <span className="text-xl sm:text-2xl font-extrabold text-red-600">{highRiskScansCount}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pending Reports</span>
          <span className="text-xl sm:text-2xl font-extrabold text-amber-600">{pendingReportsCount}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Reports</span>
          <span className="text-xl sm:text-2xl font-extrabold text-slate-800">{totalReportsCount}</span>
        </div>
      </div>

      {/* Two Column Grid: Pending Reports Review + Recent High Risk Detections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Community Scam Reports */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Incoming Community Scam Reports</h3>
              <p className="text-xs text-slate-500">Student-submitted fraud leads awaiting review</p>
            </div>
            <Link
              href="/admin/reports"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              <span>Manage All</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {recentReports.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No community reports logged</p>
          ) : (
            <div className="space-y-3">
              {recentReports.map((report) => (
                <div key={report.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{report.scholarshipName}</span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                      {report.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-indigo-600 font-mono text-[11px] truncate">{report.websiteUrl}</p>
                  <p className="text-slate-600 line-clamp-2 leading-relaxed">{report.description}</p>
                  <div className="pt-1 flex justify-end">
                    <Link
                      href="/admin/reports"
                      className="text-xs font-bold text-indigo-600 hover:underline"
                    >
                      Audit & Resolve &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: High Risk Scans Feed */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Recent High Risk Detections</h3>
              <p className="text-xs text-slate-500">Real-time flagged schemes from the detection engine</p>
            </div>
            <Link
              href="/admin/analytics"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              <span>Analytics</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {recentHighRiskScans.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No high risk schemes currently flagged</p>
          ) : (
            <div className="space-y-3">
              {recentHighRiskScans.map((scan) => (
                <div key={scan.id} className="p-3.5 rounded-xl bg-red-50/40 border border-red-200 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{scan.scholarshipTitle}</span>
                    <RiskBadge level={scan.riskLevel} score={scan.overallRiskScore} size="sm" />
                  </div>
                  {scan.submittedUrl && (
                    <p className="text-red-700 font-mono text-[11px] truncate">{scan.submittedUrl}</p>
                  )}
                  <p className="text-slate-600 line-clamp-2 leading-relaxed">{scan.explanation}</p>
                  <div className="pt-1 flex justify-end">
                    <Link
                      href={`/scanner/results/${scan.id}`}
                      className="text-xs font-bold text-red-700 hover:underline flex items-center gap-1"
                    >
                      <span>Inspect Evidence Breakdown</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
