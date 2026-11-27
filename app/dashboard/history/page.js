'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { History, ScanLine, ArrowRight, Loader2, Globe, Calendar, ExternalLink } from 'lucide-react';
import DashboardNav from '../../../components/dashboard/DashboardNav';
import RiskBadge from '../../../components/common/RiskBadge';

export default function ScanHistoryPage() {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/scanner/history')
      .then((res) => res.json())
      .then((data) => {
        if (data.scans) setScans(data.scans);
      })
      .catch((e) => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Scan Audit History</h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Previous fraud analyses, risk scores, and evidence reports generated on your account
        </p>
      </div>

      <DashboardNav />

      {loading ? (
        <div className="py-20 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto" />
        </div>
      ) : scans.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-3">
          <History className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No Prior Scans Recorded</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Audit any suspicious scholarship URL or text to view multi-factor security assessments.
          </p>
          <Link
            href="/scanner"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold text-xs"
          >
            <span>Scan First Opportunity</span>
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold">
                <tr>
                  <th className="px-5 py-3.5">Opportunity / Link</th>
                  <th className="px-5 py-3.5">Risk Score</th>
                  <th className="px-5 py-3.5">Classification</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5 text-right">Audit Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {scans.map((scan) => (
                  <tr key={scan.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-4 space-y-1 max-w-md">
                      <p className="font-bold text-slate-900 line-clamp-1">{scan.scholarshipTitle}</p>
                      {scan.submittedUrl && (
                        <p className="text-[11px] text-slate-400 font-mono truncate">{scan.submittedUrl}</p>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-extrabold text-sm text-slate-900">{scan.overallRiskScore}</span>
                      <span className="text-slate-400 text-[11px]"> / 100</span>
                    </td>
                    <td className="px-5 py-4">
                      <RiskBadge level={scan.riskLevel} size="sm" />
                    </td>
                    <td className="px-5 py-4 text-slate-500 text-[11px]">
                      {new Date(scan.createdAt).toLocaleString()}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/scanner/results/${scan.id}`}
                        className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:text-indigo-800 transition"
                      >
                        <span>View Results</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
