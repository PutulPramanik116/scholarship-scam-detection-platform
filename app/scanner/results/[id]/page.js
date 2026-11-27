'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Globe,
  DollarSign,
  Building,
  FileText,
  Cpu,
  Download,
  Share2,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Loader2,
  Printer,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import RiskBadge from '../../../../components/common/RiskBadge';
import ScoreMeter from '../../../../components/common/ScoreMeter';
import ReportScamModal from '../../../../components/common/ReportScamModal';

export default function ScanResultsPage() {
  const { id } = paramsWrapper();
  const router = useRouter();

  const [scan, setScan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('ALL');

  useEffect(() => {
    if (!id) return;

    fetch(`/api/scanner/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Scan record not found');
        return res.json();
      })
      .then((data) => {
        if (data.scan) setScan(data.scan);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-24 px-4 text-center space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600 mx-auto" />
        <h2 className="text-base font-bold text-slate-800">Generating Explainable Fraud Audit...</h2>
        <p className="text-xs text-slate-500">Compiling multi-factor evidence and confidence metrics.</p>
      </div>
    );
  }

  if (error || !scan) {
    return (
      <div className="max-w-lg mx-auto py-20 px-4 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">Unable to Load Scan Result</h2>
        <p className="text-xs text-slate-600">{error || 'The requested scan record does not exist.'}</p>
        <Link
          href="/scanner"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold text-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Scanner</span>
        </Link>
      </div>
    );
  }

  const { detectionResult, fraudIndicators = [] } = scan;

  // Safely parse JSON findings
  let domainFindings = { findings: [] };
  let paymentFindings = { findings: [] };
  let orgFindings = { findings: [] };
  let similarityFindings = { findings: [] };
  let languageFindings = { findings: [] };
  let recommendedActions = [];

  try {
    if (detectionResult?.domainFindings) domainFindings = JSON.parse(detectionResult.domainFindings);
    if (detectionResult?.paymentFindings) paymentFindings = JSON.parse(detectionResult.paymentFindings);
    if (detectionResult?.orgFindings) orgFindings = JSON.parse(detectionResult.orgFindings);
    if (detectionResult?.similarityFindings) similarityFindings = JSON.parse(detectionResult.similarityFindings);
    if (detectionResult?.languageFindings) languageFindings = JSON.parse(detectionResult.languageFindings);
    if (detectionResult?.recommendedActions) recommendedActions = JSON.parse(detectionResult.recommendedActions);
  } catch (e) {}

  const handlePrint = () => {
    window.print();
  };

  const isHighRisk = scan.riskLevel === 'HIGH';
  const isMediumRisk = scan.riskLevel === 'MEDIUM';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 print:p-0">
      {/* Top Navigation & Action Buttons (Hidden on Print) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <Link
          href="/scanner"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Audit Another Scholarship</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setReportModalOpen(true)}
            className="px-3.5 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>File Community Report</span>
          </button>
          <button
            onClick={handlePrint}
            className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Download / Print PDF Report</span>
          </button>
        </div>
      </div>

      {/* Main Audit Summary Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden print:border-none print:shadow-none">
        {/* Banner */}
        <div
          className={`px-6 sm:px-8 py-6 text-white ${
            isHighRisk
              ? 'bg-gradient-to-r from-red-950 via-slate-900 to-red-900'
              : isMediumRisk
              ? 'bg-gradient-to-r from-amber-950 via-slate-900 to-amber-900'
              : 'bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-900'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <RiskBadge level={scan.riskLevel} score={scan.overallRiskScore} size="lg" />
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/10 text-slate-300">
                  Confidence: {scan.confidenceScore}%
                </span>
                {scan.isInsufficientData && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/30">
                    Insufficient Data
                  </span>
                )}
              </div>
              <h1 className="text-xl sm:text-3xl font-extrabold text-white leading-tight">
                {scan.scholarshipTitle || 'Scanned Opportunity'}
              </h1>
              {scan.organizationName && (
                <p className="text-xs text-slate-300 flex items-center gap-1 font-medium">
                  <Building className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{scan.organizationName}</span>
                </p>
              )}
              {scan.submittedUrl && (
                <p className="text-xs text-cyan-300 font-mono truncate max-w-xl">
                  {scan.submittedUrl}
                </p>
              )}
            </div>

            {/* Score Ring / Block */}
            <div className="sm:text-right shrink-0 bg-white/5 p-4 rounded-xl border border-white/10">
              <span className="text-xs text-slate-400 font-medium block">Overall Risk Score</span>
              <span className="text-4xl font-extrabold text-white">
                {scan.overallRiskScore}
                <span className="text-lg text-slate-400 font-normal"> / 100</span>
              </span>
              <span className="text-[11px] text-slate-300 block mt-1">
                {scan.riskLevel} Risk Classification
              </span>
            </div>
          </div>
        </div>

        {/* Score Progress Bar */}
        <div className="w-full bg-slate-200 h-2">
          <div
            className={`h-full transition-all duration-1000 ${
              isHighRisk ? 'bg-red-500' : isMediumRisk ? 'bg-amber-500' : 'bg-emerald-500'
            }`}
            style={{ width: `${scan.overallRiskScore}%` }}
          />
        </div>

        {/* Executive Summary & Explanation */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Explainable Assessment Summary
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
              {scan.explanation}
            </p>
            <p className="text-[11px] text-slate-400 font-mono">
              Audited on: {new Date(scan.createdAt).toLocaleString()} | Scan ID: {scan.id}
            </p>
          </div>

          {/* 5-Category Breakdown Scores */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">
              Category Risk Weighting Breakdown
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1 text-center">
                <Globe className="w-4 h-4 text-indigo-600 mx-auto" />
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Domain</span>
                <span className="text-base font-extrabold text-slate-900">
                  {detectionResult?.domainScore || 0} <span className="text-xs text-slate-400">/ 25</span>
                </span>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1 text-center">
                <DollarSign className="w-4 h-4 text-red-500 mx-auto" />
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Payment</span>
                <span className="text-base font-extrabold text-slate-900">
                  {detectionResult?.paymentScore || 0} <span className="text-xs text-slate-400">/ 25</span>
                </span>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1 text-center">
                <Building className="w-4 h-4 text-cyan-600 mx-auto" />
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Organization</span>
                <span className="text-base font-extrabold text-slate-900">
                  {detectionResult?.orgScore || 0} <span className="text-xs text-slate-400">/ 20</span>
                </span>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1 text-center">
                <FileText className="w-4 h-4 text-purple-600 mx-auto" />
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Similarity</span>
                <span className="text-base font-extrabold text-slate-900">
                  {detectionResult?.similarityScore || 0} <span className="text-xs text-slate-400">/ 15</span>
                </span>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1 text-center">
                <Cpu className="w-4 h-4 text-amber-600 mx-auto" />
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Language</span>
                <span className="text-base font-extrabold text-slate-900">
                  {detectionResult?.languageScore || 0} <span className="text-xs text-slate-400">/ 15</span>
                </span>
              </div>
            </div>
          </div>

          {/* Actionable Recommendations */}
          {recommendedActions.length > 0 && (
            <div className="p-5 rounded-2xl bg-indigo-50/50 border border-indigo-200 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                <span>Recommended Safety Steps</span>
              </h3>
              <ul className="space-y-2 text-xs text-indigo-950 font-medium">
                {recommendedActions.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-1.5 shrink-0" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Triggered Fraud Indicators Table */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center justify-between">
              <span>Triggered Atomic Indicators ({fraudIndicators.length})</span>
              <span className="text-[11px] font-normal text-slate-500">Documented Evidence</span>
            </h3>

            {fraudIndicators.length === 0 ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>No high-severity fraud indicators were triggered during this scan.</span>
              </div>
            ) : (
              <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200">
                {fraudIndicators.map((ind, i) => {
                  const severityBadge = {
                    CRITICAL: 'bg-red-100 text-red-800 border-red-300',
                    HIGH: 'bg-red-50 text-red-700 border-red-200',
                    MEDIUM: 'bg-amber-50 text-amber-700 border-amber-200',
                    LOW: 'bg-slate-100 text-slate-700 border-slate-200',
                  }[ind.severity] || 'bg-slate-100 text-slate-700';

                  return (
                    <div key={ind.id || i} className="p-4 space-y-2 hover:bg-slate-50/60 transition">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${severityBadge}`}>
                            {ind.severity}
                          </span>
                          <span className="text-xs font-bold text-slate-900">{ind.indicatorName}</span>
                          <span className="text-[11px] text-slate-400">({ind.category})</span>
                        </div>
                        <span className="text-xs font-bold text-slate-700 font-mono">+{ind.weight} pts</span>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">{ind.explanation}</p>

                      {ind.matchedEvidence && (
                        <div className="p-2.5 rounded bg-slate-100 font-mono text-[11px] text-slate-800 border-l-2 border-indigo-600 break-words">
                          <strong className="text-slate-500">Evidence Snippet: </strong>
                          {ind.matchedEvidence}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Detailed Category Finding Logs */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Detailed Detection Diagnostic Logs
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* Domain Findings */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                <span className="font-bold text-indigo-700 block">Domain & URL Diagnostic:</span>
                <ul className="space-y-1 text-slate-600">
                  {domainFindings?.findings?.map((f, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-indigo-400">•</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Payment Findings */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                <span className="font-bold text-red-700 block">Payment Demand Diagnostic:</span>
                <ul className="space-y-1 text-slate-600">
                  {paymentFindings?.findings?.map((f, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-red-400">•</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Organization Findings */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                <span className="font-bold text-cyan-700 block">Organization Verification:</span>
                <ul className="space-y-1 text-slate-600">
                  {orgFindings?.findings?.map((f, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-cyan-400">•</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Language Findings */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                <span className="font-bold text-amber-700 block">NLP Social Engineering Analysis:</span>
                <ul className="space-y-1 text-slate-600">
                  {languageFindings?.findings?.map((f, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-amber-400">•</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Mandatory Academic Disclaimer */}
          <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 text-amber-900 text-[11px] leading-relaxed">
            <strong>Platform Disclaimer: </strong>
            This automated assessment identifies suspicious indicators and does not constitute an official legal or institutional verification. A low-risk result does not guarantee that a scholarship is legitimate. Students must always exercise personal vigilance and verify through accredited government portals.
          </div>
        </div>
      </div>

      {/* Community Report Modal */}
      <ReportScamModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        initialData={{
          scholarshipName: scan.scholarshipTitle,
          websiteUrl: scan.submittedUrl || '',
          organizationName: scan.organizationName,
          description: scan.explanation,
        }}
      />
    </div>
  );
}

// Helper wrapper to extract params cleanly in client component
function paramsWrapper() {
  const params = useParams();
  return { id: params?.id };
}
