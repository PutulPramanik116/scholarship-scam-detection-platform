'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ScanLine,
  Globe,
  FileText,
  Building,
  DollarSign,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  ShieldCheck,
  ShieldAlert,
  HelpCircle,
  Sparkles,
} from 'lucide-react';

const SCAN_STEPS = [
  'Executing SSRF network isolation & DNS lookup...',
  'Analyzing domain structure, TLD safety & lookalike risks...',
  'Scanning text for upfront fee demands and UPI requests...',
  'Executing TF-IDF vectorization & cosine similarity checks...',
  'Evaluating social engineering NLP triggers & calculating risk score...',
];

function ScannerForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [description, setDescription] = useState('');
  const [feeDemanded, setFeeDemanded] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');

  const [scanning, setScanning] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    const queryUrl = searchParams.get('url');
    if (queryUrl) {
      setUrl(queryUrl);
    }
  }, [searchParams]);

  // Demo sample loader for academic viva demonstration
  const loadDemoCase = (type) => {
    setError('');
    if (type === 'scam') {
      setUrl('http://pm-scholarship-direct.xyz/pay-fee');
      setTitle('Prime Minister ₹75,000 Direct Relief Scheme');
      setOrganizationName('Prime Minister Direct Student Welfare Cell');
      setDescription(
        'CONGRATULATIONS! Under PM special directive, every student is guaranteed Rs 75,000 directly deposited to bank account. 100% selection guaranteed! Limited 500 seats remaining. Apply immediately before portal closes. A one-time refundable registration fee of Rs 499 must be paid via UPI to generate scholarship approval code. Send screenshot of transaction and ATM card copy.'
      );
      setFeeDemanded('499');
      setPaymentNotes('Demands ₹499 advance registration via UPI QR code.');
    } else if (type === 'legit') {
      setUrl('https://www.aicte-india.org/schemes/students-development-schemes/Pragati');
      setTitle('AICTE Pragati Scholarship for Female Engineering Students');
      setOrganizationName('All India Council for Technical Education (AICTE)');
      setDescription(
        'Pragati is an MHRD Scheme being implemented by AICTE aimed at providing assistance for Advancement of Girls pursuing Technical Education. A total of 5,000 girls are awarded ₹50,000 per annum for every year of study. AICTE does not demand processing charges at any stage of application.'
      );
      setFeeDemanded('0');
      setPaymentNotes('Completely free government scheme disbursed via PFMS / DBT.');
    } else if (type === 'unverified') {
      setUrl('https://globalyouth-fellowship.org/apply');
      setTitle('Global Youth Sustainability Leadership Fellowship');
      setOrganizationName('Global Youth Leadership Foundation');
      setDescription(
        'A newly announced grant for students working on green campus technologies and environmental projects. Applications submitted through online Google Form. No registration fee required.'
      );
      setFeeDemanded('0');
      setPaymentNotes('Private NGO initiative.');
    }
  };

  const handleScanSubmit = async (e) => {
    e.preventDefault();
    if (!url && !description) {
      setError('Please provide either a scholarship website URL or paste description text to analyze.');
      return;
    }

    setError('');
    setScanning(true);
    setCurrentStepIndex(0);

    const interval = setInterval(() => {
      setCurrentStepIndex((prev) => (prev < SCAN_STEPS.length - 1 ? prev + 1 : prev));
    }, 900);

    try {
      const res = await fetch('/api/scanner/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: url || null,
          title: title || null,
          organizationName: organizationName || null,
          description: description || null,
          feeDemanded: Number(feeDemanded) || 0,
          paymentNotes: paymentNotes || null,
        }),
      });

      const data = await res.json();
      clearInterval(interval);

      if (!res.ok) {
        throw new Error(data.error || 'Failed to complete analysis');
      }

      router.push(`/scanner/results/${data.scanId}`);
    } catch (err) {
      clearInterval(interval);
      setError(err.message);
      setScanning(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold">
          <ScanLine className="w-3.5 h-3.5" />
          <span>Multi-Factor Fraud Detection Engine</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Audit Any Scholarship Opportunity
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Enter a URL, paste notice text, or report fee demands. The explainable engine evaluates domain security, payment coercion, institutional impersonation, and NLP manipulation.
        </p>

        {/* Demonstration Viva Shortcuts */}
        <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
          <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            Quick Demo Presets:
          </span>
          <button
            type="button"
            onClick={() => loadDemoCase('scam')}
            className="px-2.5 py-1 text-xs rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-medium transition"
          >
            Load Advance-Fee Scam
          </button>
          <button
            type="button"
            onClick={() => loadDemoCase('legit')}
            className="px-2.5 py-1 text-xs rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-medium transition"
          >
            Load Legitimate Portal
          </button>
          <button
            type="button"
            onClick={() => loadDemoCase('unverified')}
            className="px-2.5 py-1 text-xs rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 font-medium transition"
          >
            Load Unverified NGO
          </button>
        </div>
      </div>

      {/* Main Scanner Form Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
        {/* Top Gradient Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            <span className="font-semibold text-sm">Security Audit Console</span>
          </div>
          <span className="text-[11px] font-mono text-cyan-300">SSRF-Hardened Scraper Active</span>
        </div>

        <div className="p-6 sm:p-8">
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {scanning ? (
            <div className="py-16 text-center space-y-6 animate-fade-in">
              <div className="relative w-16 h-16 mx-auto">
                <div className="absolute inset-0 rounded-full border-4 border-indigo-200 animate-ping opacity-30" />
                <div className="w-16 h-16 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin flex items-center justify-center">
                  <ScanLine className="w-6 h-6 text-indigo-600" />
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-bold text-slate-800">Analyzing Scholarship Indicators...</h3>
                <p className="text-xs font-mono text-indigo-600 h-6 transition-all duration-300">
                  {SCAN_STEPS[currentStepIndex]}
                </p>
              </div>

              <div className="max-w-xs mx-auto bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-indigo-600 to-cyan-500 h-full transition-all duration-700 ease-out"
                  style={{ width: `${((currentStepIndex + 1) / SCAN_STEPS.length) * 100}%` }}
                />
              </div>

              <p className="text-[11px] text-slate-400">
                Auditing across 5 cybersecurity and NLP dimensions with live evidence extraction.
              </p>
            </div>
          ) : (
            <form onSubmit={handleScanSubmit} className="space-y-5">
              {/* Field 1: URL */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-indigo-600" />
                    Scholarship Website URL
                  </span>
                  <span className="text-[11px] font-normal text-slate-400">Will be safely scraped if accessible</span>
                </label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://scholarships.gov.in or http://suspicious-scheme.xyz/apply"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50/50"
                />
              </div>

              {/* Field 2 & 3: Title and Organization */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Scholarship Program Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. National Merit Grant 2026"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-indigo-600" />
                    Offering Organization
                  </label>
                  <input
                    type="text"
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    placeholder="e.g. Ministry of Education / Tata Trusts"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Field 4: Description / Notice Text */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-indigo-600" />
                    Scholarship Notice / Circular / WhatsApp Text
                  </span>
                  <span className="text-[11px] font-normal text-slate-400">Enables TF-IDF & NLP Analysis</span>
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Paste the full announcement text, requirements, or suspicious message here..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Field 5 & 6: Fee Information (Critical fraud indicator) */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-red-500" />
                  <span className="text-xs font-bold text-slate-800">Fee Demands & Payment Information</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Did they ask for an application or processing fee? (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={feeDemanded}
                      onChange={(e) => setFeeDemanded(e.target.value)}
                      placeholder="0 (Enter fee if demanded, e.g. 499)"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Payment Channel Details (Optional)
                    </label>
                    <input
                      type="text"
                      value={paymentNotes}
                      onChange={(e) => setPaymentNotes(e.target.value)}
                      placeholder="e.g. Asked for UPI QR code or GPay transfer"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={scanning}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-sm shadow-lg shadow-indigo-500/25 transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <ScanLine className="w-4 h-4" />
                  <span>Execute Multi-Factor Fraud Scan</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ScannerPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto" />
        </div>
      }
    >
      <ScannerForm />
    </Suspense>
  );
}
