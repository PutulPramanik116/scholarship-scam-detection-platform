'use client';

import React, { useState, useEffect } from 'react';
import {
  FileSpreadsheet,
  ShieldAlert,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  Loader2,
  ExternalLink,
  Save,
} from 'lucide-react';
import AdminNav from '../../../components/admin/AdminNav';

export default function AdminReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [adminNotes, setAdminNotes] = useState({});
  const [filterStatus, setFilterStatus] = useState('ALL');

  const fetchReports = async () => {
    try {
      const res = await fetch('/api/reports');
      const data = await res.json();
      if (data.reports) {
        setReports(data.reports);
        const notesMap = {};
        data.reports.forEach((r) => {
          notesMap[r.id] = r.adminNotes || '';
        });
        setAdminNotes(notesMap);
      }
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleUpdateStatus = async (reportId, newStatus) => {
    setUpdatingId(reportId);
    try {
      const res = await fetch(`/api/reports/${reportId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          adminNotes: adminNotes[reportId] || '',
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update report');

      setReports((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, status: newStatus, adminNotes: adminNotes[reportId] } : r))
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredReports =
    filterStatus === 'ALL' ? reports : reports.filter((r) => r.status === filterStatus);

  const statusConfigs = {
    PENDING: { label: 'Pending Review', bg: 'bg-slate-100 text-slate-700 border-slate-200', icon: Clock },
    UNDER_REVIEW: { label: 'Under Review', bg: 'bg-amber-50 text-amber-700 border-amber-200', icon: AlertCircle },
    VERIFIED_SUSPICIOUS: { label: 'Verified Suspicious', bg: 'bg-red-50 text-red-700 border-red-200', icon: ShieldAlert },
    RESOLVED: { label: 'Resolved / Mitigated', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2 },
    REJECTED: { label: 'Rejected (Legitimate)', bg: 'bg-slate-100 text-slate-500 border-slate-200', icon: XCircle },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Community Scam Reports</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Review student-submitted scholarship alerts, verify fraudulent domains, and issue warnings
          </p>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Filter:</span>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 focus:outline-none"
          >
            <option value="ALL">All Reports ({reports.length})</option>
            <option value="PENDING">Pending Only</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="VERIFIED_SUSPICIOUS">Verified Suspicious</option>
            <option value="RESOLVED">Resolved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      <AdminNav />

      {loading ? (
        <div className="py-20 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto" />
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-3">
          <FileSpreadsheet className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No Reports Match Current Filter</h3>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredReports.map((report) => {
            const config = statusConfigs[report.status] || statusConfigs.PENDING;
            const Icon = config.icon;
            const isBusy = updatingId === report.id;

            return (
              <div
                key={report.id}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4"
              >
                {/* Header row */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${config.bg}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{config.label}</span>
                    </span>
                    <span className="text-xs font-bold text-slate-600 uppercase">
                      Fraud Type: {report.suspectedFraudType.replace('_', ' ')}
                    </span>
                  </div>

                  <span className="text-xs text-slate-400">
                    Logged: {new Date(report.createdAt).toLocaleString()}
                  </span>
                </div>

                {/* Scheme & URL */}
                <div className="space-y-1">
                  <h3 className="font-bold text-base text-slate-900">{report.scholarshipName}</h3>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-400 font-medium">Reported Portal:</span>
                    <a
                      href={report.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-red-600 hover:underline font-mono truncate max-w-lg flex items-center gap-1"
                    >
                      <span>{report.websiteUrl}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                {/* Student Description & Evidence */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="font-bold text-slate-700 block">Student Incident Narrative:</span>
                    <p className="text-slate-600 leading-relaxed">{report.description}</p>
                    {report.user && (
                      <p className="text-[11px] text-slate-400 pt-1">
                        Reported by: {report.user.name} ({report.user.email})
                      </p>
                    )}
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="font-bold text-slate-700 block">Submitted Evidence Text:</span>
                    <p className="text-slate-600 font-mono text-[11px] leading-relaxed break-words">
                      {report.evidenceText || 'No explicit payment screenshot text provided.'}
                    </p>
                  </div>
                </div>

                {/* Admin Audit & Status Workflow Actions */}
                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Administrator Audit Notes & Directives:
                    </label>
                    <textarea
                      rows={2}
                      value={adminNotes[report.id] || ''}
                      onChange={(e) =>
                        setAdminNotes({ ...adminNotes, [report.id]: e.target.value })
                      }
                      placeholder="Add investigation findings, domain WHOIS verification, or cyber cell advisory reference..."
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-slate-500">Update Status:</span>
                      <button
                        onClick={() => handleUpdateStatus(report.id, 'VERIFIED_SUSPICIOUS')}
                        disabled={isBusy}
                        className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-xs shadow-sm transition disabled:opacity-50"
                      >
                        Verify as Scam
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(report.id, 'RESOLVED')}
                        disabled={isBusy}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-sm transition disabled:opacity-50"
                      >
                        Mark Resolved
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(report.id, 'UNDER_REVIEW')}
                        disabled={isBusy}
                        className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs shadow-sm transition disabled:opacity-50"
                      >
                        Set Under Review
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(report.id, 'REJECTED')}
                        disabled={isBusy}
                        className="px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold text-xs transition disabled:opacity-50"
                      >
                        Reject (Legit)
                      </button>
                    </div>

                    <button
                      onClick={() => handleUpdateStatus(report.id, report.status)}
                      disabled={isBusy}
                      className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs flex items-center gap-1.5 transition ml-auto disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Notes</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
