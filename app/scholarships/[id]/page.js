import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import prisma from '../../../lib/prisma';
import { SAMPLE_SCHOLARSHIPS } from '../../../lib/sampleData';
import {
  Building,
  Calendar,
  Award,
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ScanLine,
  Bookmark,
  FileText,
} from 'lucide-react';
import VerificationBadge from '../../../components/common/VerificationBadge';
import ReportScamButton from './ReportScamButton';

export default async function ScholarshipDetailPage({ params }) {
  const { id } = params;

  let scholarship = null;

  if (prisma) {
    try {
      scholarship = await prisma.scholarship.findUnique({
        where: { id },
        include: {
          organization: true,
          sourceReferences: true,
        },
      });
    } catch (err) {
      console.warn('Prisma query failed in ScholarshipDetailPage, using fallback:', err?.message);
    }
  }

  // Fallback to sample scholarships dataset if database has no record
  if (!scholarship) {
    scholarship = SAMPLE_SCHOLARSHIPS.find((s) => s.id === id);
  }

  if (!scholarship) {
    notFound();
  }

  const isSuspicious = scholarship.verificationStatus === 'SUSPICIOUS';
  const isVerified = scholarship.verificationStatus === 'VERIFIED';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Back button */}
      <div>
        <Link
          href="/scholarships"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Scholarship Explorer</span>
        </Link>
      </div>

      {/* Safety Warning Banner if Suspicious */}
      {isSuspicious && (
        <div className="p-4 sm:p-5 rounded-2xl bg-red-50 border border-red-200 text-red-800 space-y-2">
          <div className="flex items-center gap-2 font-bold text-sm">
            <ShieldAlert className="w-5 h-5 text-red-600" />
            <span>High Risk Warning: This opportunity has been flagged as suspicious!</span>
          </div>
          <p className="text-xs text-red-700 leading-relaxed">
            Community reports or automated audits indicate potential upfront fee demands, impersonation, or unverified hosting. Real government scholarships never charge application or processing fees.
          </p>
        </div>
      )}

      {/* Main Detail Header Card */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <VerificationBadge status={scholarship.verificationStatus} size="md" />
              <span className="text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                {scholarship.category} Category
              </span>
              {scholarship.isGovt && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                  Government of India Scheme
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              {scholarship.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 flex items-center gap-1.5 font-medium">
              <Building className="w-4 h-4 text-slate-400" />
              <span>{scholarship.organizationName}</span>
            </p>
          </div>

          <div className="sm:text-right shrink-0">
            <span className="text-xs text-slate-400 font-medium block">Award Amount</span>
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600">
              ₹{scholarship.amount.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500 block">per academic year</span>
          </div>
        </div>

        {/* Quick Highlights Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs">
          <div>
            <span className="text-slate-400 block font-medium">Deadline</span>
            <span className="font-bold text-slate-800">
              {scholarship.deadline ? new Date(scholarship.deadline).toLocaleDateString() : 'Rolling / Ongoing'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Education Level</span>
            <span className="font-bold text-slate-800">{scholarship.educationLevel}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">State Scope</span>
            <span className="font-bold text-slate-800">{scholarship.state}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Application Fee</span>
            <span className="font-bold text-emerald-700">₹0 (Completely Free)</span>
          </div>
        </div>

        {/* Actions Strip */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
          {scholarship.applicationUrl && (
            <a
              href={scholarship.applicationUrl}
              target="_blank"
              rel="noreferrer"
              className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 shadow-sm transition ${
                isSuspicious
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white'
              }`}
            >
              <span>{isSuspicious ? 'Visit Flagged Site (Caution)' : 'Official Application Link'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}

          {/* Deep Scan Shortcut Button */}
          {scholarship.applicationUrl && (
            <Link
              href={`/scanner?url=${encodeURIComponent(scholarship.applicationUrl)}`}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs flex items-center gap-2 transition"
            >
              <ScanLine className="w-3.5 h-3.5 text-cyan-400" />
              <span>Audit in Scanner</span>
            </Link>
          )}

          {/* Report Button */}
          <ReportScamButton scholarship={scholarship} />
        </div>
      </div>

      {/* Two Column Section: Description & Eligibility */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Description & Criteria */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              <span>Program Description</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {scholarship.description}
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
              <Award className="w-4 h-4 text-indigo-600" />
              <span>Eligibility & Requirements</span>
            </h3>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-700 leading-relaxed whitespace-pre-line">
              {scholarship.eligibility}
            </div>
          </div>
        </div>

        {/* Right Column: Organization Verification Card */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider">
              Organization Audit
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-400 block font-medium">Provider Name</span>
                <span className="font-bold text-slate-800">{scholarship.organizationName}</span>
              </div>

              {scholarship.organization?.officialWebsite && (
                <div>
                  <span className="text-slate-400 block font-medium">Official Website</span>
                  <a
                    href={scholarship.organization.officialWebsite}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-600 hover:underline font-mono truncate block"
                  >
                    {scholarship.organization.officialWebsite}
                  </a>
                </div>
              )}

              <div>
                <span className="text-slate-400 block font-medium">Accreditation Status</span>
                <div className="mt-1">
                  <VerificationBadge status={scholarship.verificationStatus} size="sm" />
                </div>
              </div>

              {scholarship.organization?.notes && (
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 text-slate-600 leading-relaxed">
                  {scholarship.organization.notes}
                </div>
              )}
            </div>
          </div>

          {/* Source References */}
          {scholarship.sourceReferences && scholarship.sourceReferences.length > 0 && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Official Gazette Sources
              </h4>
              <ul className="space-y-2 text-xs">
                {scholarship.sourceReferences.map((ref) => (
                  <li key={ref.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 space-y-1">
                    <p className="font-semibold text-slate-800">{ref.sourceName}</p>
                    <a
                      href={ref.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-cyan-600 hover:underline text-[11px] block truncate"
                    >
                      {ref.sourceUrl}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
