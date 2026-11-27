import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import prisma from '../../lib/prisma';
import { getSessionUser } from '../../lib/auth';
import { SAMPLE_SCHOLARSHIPS } from '../../lib/sampleData';
import {
  ScanLine,
  Bookmark,
  ShieldAlert,
  GraduationCap,
  Bell,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  Building,
  Calendar,
} from 'lucide-react';
import DashboardNav from '../../components/dashboard/DashboardNav';
import RiskBadge from '../../components/common/RiskBadge';
import VerificationBadge from '../../components/common/VerificationBadge';

export const revalidate = 0;

export default async function StudentDashboardPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  // Resilient student metrics with fallback
  let totalExploredCount = 18;
  let userScansCount = 0;
  let highRiskDetectedCount = 0;
  let savedScholarshipsCount = 0;
  let recentScans = [];
  let recentNotifications = [];
  let recommendedScholarships = SAMPLE_SCHOLARSHIPS.filter((s) => s.verificationStatus === 'VERIFIED').slice(0, 2);

  if (prisma) {
    try {
      const results = await Promise.all([
        prisma.scholarship.count().catch(() => null),
        prisma.scan.count({ where: { userId: user.id } }).catch(() => null),
        prisma.scan.count({ where: { userId: user.id, riskLevel: 'HIGH' } }).catch(() => null),
        prisma.savedScholarship.count({ where: { userId: user.id } }).catch(() => null),
        prisma.scan.findMany({
          where: { userId: user.id },
          orderBy: { createdAt: 'desc' },
          take: 4,
        }).catch(() => []),
        prisma.notification.findMany({
          where: { userId: user.id },
          orderBy: { createdAt: 'desc' },
          take: 3,
        }).catch(() => []),
        prisma.scholarship.findMany({
          where: { verificationStatus: 'VERIFIED' },
          include: { organization: true },
          take: 2,
        }).catch(() => []),
      ]);

      if (results[0] !== null) totalExploredCount = results[0];
      if (results[1] !== null) userScansCount = results[1];
      if (results[2] !== null) highRiskDetectedCount = results[2];
      if (results[3] !== null) savedScholarshipsCount = results[3];
      if (results[4] && results[4].length > 0) recentScans = results[4];
      if (results[5] && results[5].length > 0) recentNotifications = results[5];
      if (results[6] && results[6].length > 0) recommendedScholarships = results[6];
    } catch (err) {
      console.warn('Dashboard metrics query bypassed, using fallback dataset:', err?.message);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Top Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 uppercase tracking-wider">
            <GraduationCap className="w-4 h-4" />
            <span>Student Cyber Safety Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Welcome back, {user.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {user.college || 'Higher Education Student'} • Active Security Monitor
          </p>
        </div>

        <Link
          href="/scanner"
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition flex items-center gap-2 self-start sm:self-auto"
        >
          <ScanLine className="w-4 h-4 text-cyan-300" />
          <span>Audit Suspicious URL</span>
        </Link>
      </div>

      {/* Dashboard Subnav */}
      <DashboardNav />

      {/* 4 Database Counters */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Scholarships Explored
          </span>
          <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">{totalExploredCount}</span>
          <span className="text-[11px] text-slate-400 block">Across national registries</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            My Scans Performed
          </span>
          <span className="text-2xl sm:text-3xl font-extrabold text-indigo-600">{userScansCount}</span>
          <span className="text-[11px] text-slate-400 block">Audited for fraud patterns</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            High-Risk Detected
          </span>
          <span className="text-2xl sm:text-3xl font-extrabold text-red-600">{highRiskDetectedCount}</span>
          <span className="text-[11px] text-slate-400 block">Scams flagged & avoided</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Saved Bookmarks
          </span>
          <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600">{savedScholarshipsCount}</span>
          <span className="text-[11px] text-slate-400 block">Eligible opportunities</span>
        </div>
      </div>

      {/* Main Content Grid: Recent Scans + Alerts & Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Recent Scans */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Recent Scholarship Scans</h3>
            <Link
              href="/dashboard/history"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              <span>View Full History</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {recentScans.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-3">
              <ScanLine className="w-10 h-10 text-slate-400 mx-auto" />
              <h4 className="text-sm font-bold text-slate-700">No Scans Performed Yet</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Encountered a scholarship online or on social media? Audit it with our explainable scanner.
              </p>
              <Link
                href="/scanner"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold text-xs"
              >
                <span>Start First Scan</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentScans.map((scan) => (
                <div
                  key={scan.id}
                  className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-slate-300 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <RiskBadge level={scan.riskLevel} score={scan.overallRiskScore} size="sm" />
                      <span className="text-[11px] text-slate-400">
                        {new Date(scan.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h4 className="font-bold text-sm text-slate-900 line-clamp-1">{scan.scholarshipTitle}</h4>
                    {scan.submittedUrl && (
                      <p className="text-xs text-slate-400 font-mono truncate max-w-md">{scan.submittedUrl}</p>
                    )}
                  </div>

                  <Link
                    href={`/scanner/results/${scan.id}`}
                    className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold self-start sm:self-auto flex items-center gap-1"
                  >
                    <span>View Audit</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Notifications & Recommendations */}
        <div className="space-y-6">
          {/* Recent Security Notifications */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <Bell className="w-4 h-4 text-cyan-600" />
              <span>Cyber Security Alerts</span>
            </h3>

            {recentNotifications.length === 0 ? (
              <p className="text-xs text-slate-400 py-3 text-center">No new notifications</p>
            ) : (
              <div className="space-y-2.5">
                {recentNotifications.map((n) => (
                  <div key={n.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                    <p className="font-semibold text-slate-800">{n.title}</p>
                    <p className="text-slate-500 leading-relaxed text-[11px]">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recommended Verified Grants */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Verified Recommended Grants</span>
            </h3>

            <div className="space-y-3">
              {recommendedScholarships.map((s) => (
                <div key={s.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <VerificationBadge status={s.verificationStatus} size="sm" />
                    <span className="font-bold text-emerald-700">₹{s.amount.toLocaleString()}</span>
                  </div>
                  <h4 className="font-bold text-slate-900 line-clamp-1">{s.title}</h4>
                  <Link
                    href={`/scholarships/${s.id}`}
                    className="text-indigo-600 hover:underline font-semibold text-[11px] flex items-center gap-1"
                  >
                    <span>View Guidelines</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
