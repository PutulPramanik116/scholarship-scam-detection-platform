import React from 'react';
import Link from 'next/link';
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  DollarSign,
  Lock,
  Globe,
  Share2,
  HelpCircle,
  PhoneCall,
  ExternalLink,
  ArrowRight,
} from 'lucide-react';

export default function AwarenessPage() {
  const commonScams = [
    {
      title: 'The Advance-Fee Application Scam',
      threat: 'Demanding ₹300 - ₹1,500 "registration fee" via UPI before releasing application forms.',
      reality: 'Authentic government schemes (NSP, AICTE) NEVER charge students any application or document verification fee. Free access is guaranteed by law.',
    },
    {
      title: 'The Government Impersonation Portal',
      threat: 'Cloned websites using domains like scholarships-gov.in, nsp-portal.co, or pm-scholarship.xyz.',
      reality: 'Legitimate Indian central and state government portals strictly end in ".gov.in" or ".nic.in". Any commercial TLD (.xyz, .top, .co) claiming to be the Prime Minister Office is fraudulent.',
    },
    {
      title: 'The WhatsApp / Telegram Chain Message Bait',
      threat: 'Viral messages claiming "PM is giving free laptops and ₹50,000 to all college students - share to 10 groups to claim".',
      reality: 'Social media chain forwards are classic click-farming and phishing scams designed to harvest mobile numbers and banking credentials.',
    },
    {
      title: 'The Guaranteed Selection / Lottery Award',
      threat: 'Unsolicited emails or SMS stating you won an international scholarship without ever having submitted an application.',
      reality: 'Academic scholarships are competitive and awarded strictly based on merit or audited income criteria. You cannot win an award you never applied for.',
    },
  ];

  const warningSigns = [
    'Demands an upfront payment via Google Pay, PhonePe, Paytm, or direct bank transfer.',
    'Claims a 100% guaranteed selection or "no eligibility criteria needed".',
    'Uses a free email provider (@gmail.com, @yahoo.com) while claiming to be an official government ministry.',
    'Creates artificial high-pressure urgency ("apply within 2 hours or forfeit your seat").',
    'Requests your ATM PIN, NetBanking password, or one-time password (OTP).',
    'Hosted on an unencrypted HTTP protocol or cheap disposable domain (.xyz, .top, .buzz).',
  ];

  const safePractices = [
    'Always search and cross-verify scholarships directly on the official National Scholarship Portal (scholarships.gov.in).',
    'Consult your college financial aid department or Dean of Student Welfare before submitting private grant documents.',
    'Never share banking passwords, ATM PINs, or UPI security pins under any circumstances.',
    'Check domain address bars carefully for lookalike hyphens or unusual extensions.',
    'Use TrustScholar Scam Scanner to audit any link before entering personal details.',
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12">
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-semibold uppercase tracking-wider">
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Student Cyber Defense Guide</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          How to Recognize & Prevent Scholarship Scams
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Essential cybersecurity safety practices to protect yourself and your peers from advance-fee extortion, credential theft, and spoofed portals.
        </p>
      </div>

      {/* Emergency Cyber Crime Banner */}
      <div className="bg-gradient-to-r from-red-950 via-slate-900 to-red-950 text-white p-6 rounded-2xl border border-red-800/60 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-red-400">Victim of a Cyber Scam?</span>
          <h3 className="text-lg font-bold text-white">Call the National Cyber Crime Helpline</h3>
          <p className="text-xs text-slate-300">Dial 1930 immediately to report unauthorized UPI or bank debits within the golden hour.</p>
        </div>
        <a
          href="https://cybercrime.gov.in"
          target="_blank"
          rel="noreferrer"
          className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 font-bold text-xs uppercase tracking-wider text-white shadow-md transition flex items-center gap-1.5 shrink-0"
        >
          <span>cybercrime.gov.in</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Common Scholarship Scam Variants */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">4 Most Common Scholarship Scam Tactics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {commonScams.map((scam, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="font-bold text-sm text-red-700 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{scam.title}</span>
              </h3>
              <div className="space-y-2 text-xs">
                <p className="text-slate-700">
                  <strong className="text-slate-900">The Trap: </strong> {scam.threat}
                </p>
                <p className="text-emerald-800 bg-emerald-50/60 p-2.5 rounded-lg border border-emerald-200 leading-relaxed">
                  <strong className="text-emerald-950">Safety Fact: </strong> {scam.reality}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Two Column: Red Flags vs Safe Practices */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Red Flags */}
        <div className="bg-red-50/40 p-6 sm:p-8 rounded-2xl border border-red-200 space-y-4">
          <h3 className="font-bold text-base text-red-900 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-600" />
            <span>Immediate Red Flags</span>
          </h3>
          <ul className="space-y-2.5 text-xs text-red-950">
            {warningSigns.map((sign, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-red-600 mt-1.5 shrink-0" />
                <span>{sign}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Safe Practices */}
        <div className="bg-emerald-50/40 p-6 sm:p-8 rounded-2xl border border-emerald-200 space-y-4">
          <h3 className="font-bold text-base text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>Safe Application Practices</span>
          </h3>
          <ul className="space-y-2.5 text-xs text-emerald-950">
            {safePractices.map((practice, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                <span>{practice}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Quick Scanner Shortcut */}
      <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-2xl text-center space-y-4">
        <h3 className="text-xl font-bold">Unsure About a Scholarship Link?</h3>
        <p className="text-xs text-slate-300 max-w-lg mx-auto">
          Don’t guess. Paste the URL into our multi-factor engine to audit domain lookalikes, fee demands, and text plagiarism in seconds.
        </p>
        <Link
          href="/scanner"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition"
        >
          <span>Audit in Scanner Now</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
