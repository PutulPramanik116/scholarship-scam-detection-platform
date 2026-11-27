'use client';

import React, { useState, useEffect } from 'react';
import { FileSpreadsheet, ShieldAlert, CheckCircle2, Clock, XCircle, AlertCircle, Loader2 } from 'lucide-react';
import DashboardNav from '../../../components/dashboard/DashboardNav';
import ReportScamModal from '../../../components/common/ReportScamModal';

export default function MyReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchReports = async () => {
    try {
      const res = await fetch('/api/reports');
      const data = await res.json();
      if (data.reports) setReports(data.reports);
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const statusConfigs = {
    PENDING: { label: 'Pending Review', bg: 'bg-slate-100 text-slate-700 border-slate-200', icon: Clock },
    UNDER_REVIEW: { label: 'Under Review', bg: 'bg-amber-50 text-amber-700 border-amber-200', icon: AlertCircle },
    VERIFIED_SUSPICIOUS: { label: 'Verified Suspicious', bg: 'bg-red-50 text-red-700 border-red-200', icon: ShieldAlert },
    RESOLVED: { label: 'Resolved', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2 },
    REJECTED: { label: 'Rejected / Legit', bg: 'bg-slate-100 text-slate-500 border-slate-200', icon: XCircle },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">My Community Reports</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Track investigations on suspicious scholarship schemes you submitted to help fellow students
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition flex items-center gap-2 self-start sm:self-auto"
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Report New Scam</span>
        </button>
      </div>

      <DashboardNav />

      {loading ? (
        <div className="py-20 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto" />
        </div>
      ) : reports.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-3">
          <FileSpreadsheet className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No Reports Filed</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            If you encounter fee demands or lookalike government sites, file a report so our audit team can issue advisories.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => {
            const config = statusConfigs[report.status] || statusConfigs.PENDING;
            const Icon = config.icon;

            return (
              <div
                key={report.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${config.bg}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{config.label}</span>
                    </span>
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Fraud Type: {report.suspectedFraudType.replace('_', ' ')}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    Reported on {new Date(report.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-base text-slate-900">{report.scholarshipName}</h3>
                  <p className="text-xs text-indigo-600 font-mono truncate">{report.websiteUrl}</p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-700 leading-relaxed">
                  <strong className="text-slate-900">Your Report: </strong>
                  {report.description}
                </div>

                {report.adminNotes && (
                  <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 text-xs text-indigo-950 space-y-1">
                    <p className="font-bold flex items-center gap-1.5 text-indigo-900">
                      <span>Administrator Review Note</span>
                      {report.reviewedBy && <span className="font-normal text-[11px]">({report.reviewedBy})</span>}
                    </p>
                    <p className="leading-relaxed">{report.adminNotes}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <ReportScamModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          fetchReports();
        }}
      />
    </div>
  );
}
