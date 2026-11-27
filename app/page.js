import React from 'react';
import Link from 'next/link';
import prisma from '../lib/prisma';
import { SAMPLE_METRICS, SAMPLE_SCHOLARSHIPS } from '../lib/sampleData';
import {
  ShieldCheck,
  ShieldAlert,
  ScanLine,
  Search,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  Lock,
  DollarSign,
  FileText,
  Building,
  Cpu,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import RiskBadge from '../components/common/RiskBadge';
import VerificationBadge from '../components/common/VerificationBadge';

export const revalidate = 0; // Ensure live data on every load

export default async function HomePage() {
  // Default metrics with high-availability fallback
  let totalScholarships = SAMPLE_METRICS.totalScholarships;
  let totalScans = SAMPLE_METRICS.totalScans;
  let highRiskScans = SAMPLE_METRICS.highRiskScans;
  let verifiedOrgs = SAMPLE_METRICS.verifiedOrgs;
  let featuredScholarships = SAMPLE_SCHOLARSHIPS.filter((s) => s.isFeatured).slice(0, 3);

  // Attempt to fetch real-time metrics from database if available
  if (prisma) {
    try {
      const results = await Promise.all([
        prisma.scholarship.count().catch(() => null),
        prisma.scan.count().catch(() => null),
        prisma.scan.count({ where: { riskLevel: 'HIGH' } }).catch(() => null),
        prisma.organization.count({ where: { isVerified: true } }).catch(() => null),
        prisma.scholarship.findMany({
          where: { isFeatured: true },
          include: { organization: true },
          take: 3,
        }).catch(() => null),
      ]);

      if (results[0] !== null && results[0] !== undefined) totalScholarships = results[0];
      if (results[1] !== null && results[1] !== undefined) totalScans = results[1];
      if (results[2] !== null && results[2] !== undefined) highRiskScans = results[2];
      if (results[3] !== null && results[3] !== undefined) verifiedOrgs = results[3];
      if (results[4] && results[4].length > 0) featuredScholarships = results[4];
    } catch (err) {
      console.warn('Database query bypassed on HomePage, using fallback dataset:', err?.message);
    }
  }

  const fraudPillars = [
    {
      icon: Lock,
      title: 'Domain & URL Auditing',
      weight: '25 Points',
      color: 'text-indigo-600 bg-indigo-50 border-indigo-200',
      description: 'Checks HTTPS encryption, IP-based hosting, excessive subdomain nesting, and lookalike domains mimicking official portals (.gov.in).',
    },
    {
      icon: DollarSign,
      title: 'Upfront Fee Detection',
      weight: '25 Points',
      color: 'text-red-600 bg-red-50 border-red-200',
      description: 'Flags advance registration fees, courier deposits, UPI demands, and conditional payouts. Authentic scholarships never charge applicants.',
    },
    {
      icon: Building,
      title: 'Organization Verification',
      weight: '20 Points',
      color: 'text-cyan-600 bg-cyan-50 border-cyan-200',
      description: 'Matches claimed entities against accredited registries, checks official institutional domains, and spots government impersonation.',
    },
    {
      icon: FileText,
      title: 'TF-IDF Similarity Engine',
      weight: '15 Points',
      color: 'text-purple-600 bg-purple-50 border-purple-200',
      description: 'Uses vector tokenization and cosine similarity to spot scraped descriptions copied onto external phishing portals and scam templates.',
    },
    {
      icon: Cpu,
      title: 'Social Engineering NLP',
      weight: '15 Points',
      color: 'text-amber-600 bg-amber-50 border-amber-200',
      description: 'Detects psychological urgency traps, 100% selection guarantees, banking PIN/OTP requests, and unrealistic lottery claims.',
    },
  ];

  const sampleTestimonials = [
    {
      name: 'Rohan Deshmukh',
      college: 'Computer Science, B.Tech 3rd Year',
      feedback:
        'A WhatsApp forward claimed I was awarded a ₹75,000 scholarship with a ₹499 processing fee. The Scanner instantly flagged the .xyz domain and upfront fee scam. Saved my stipend!',
      verified: true,
    },
    {
      name: 'Sneha Roy',
      college: 'Information Technology, 2nd Year',
      feedback:
        'I appreciate that it gives explainable results instead of just saying "Safe" or "Unsafe". It clearly explained why the NGO was unverified without falsely claiming it was criminal.',
      verified: true,
    },
    {
      name: 'Dr. K. Ramanathan',
      college: 'Academic Dean & Scholarship Mentor',
      feedback:
        'A comprehensive cyber safety initiative for students. The multi-factor scoring model aligns with genuine cybersecurity threat modeling principles.',
      verified: true,
    },
  ];

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 text-white py-16 sm:py-24 border-b border-slate-800">
        {/* Subtle Background Glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-500/20 via-transparent to-transparent pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-400/30 text-indigo-300 text-xs font-semibold uppercase tracking-wider">
              <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" />
              <span>Intelligent Fraud & Scam Defense</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Don’t Pay to Receive Aid. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-200 to-indigo-400">
                Detect Scholarship Scams
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto">
              Millions of students are targeted every year by fake scholarship schemes demanding registration fees, phishing banking details, or spoofing government portals. Our multi-factor explainable engine audits opportunities in seconds.
            </p>

            {/* Main Action CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                href="/scanner"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-sm shadow-lg shadow-indigo-500/25 transition flex items-center justify-center gap-2 group"
              >
                <ScanLine className="w-4 h-4 group-hover:scale-110 transition" />
                <span>Scan a Suspicious Scholarship</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/scholarships"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200 font-semibold text-sm transition flex items-center justify-center gap-2"
              >
                <Search className="w-4 h-4 text-cyan-400" />
                <span>Explore Verified Grants</span>
              </Link>
            </div>

            {/* Quick URL Scanner Strip */}
            <div className="pt-6">
              <form action="/scanner" method="GET" className="max-w-xl mx-auto flex items-center bg-slate-800/90 border border-slate-700 rounded-xl p-1.5 shadow-2xl">
                <input
                  type="text"
                  name="url"
                  placeholder="Paste scholarship URL to scan (e.g. https://...)"
                  className="flex-1 bg-transparent px-4 py-2 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wide transition flex items-center gap-1.5"
                >
                  <ScanLine className="w-3.5 h-3.5" />
                  <span>Scan</span>
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Live Database Metrics Ribbon */}
        <div className="max-w-6xl mx-auto px-4 mt-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 bg-slate-800/60 backdrop-blur-md rounded-2xl border border-slate-700/60 text-center">
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-cyan-400">{totalScholarships}</p>
              <p className="text-xs text-slate-300 font-medium mt-1">Scholarships Indexed</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-indigo-400">{totalScans}</p>
              <p className="text-xs text-slate-300 font-medium mt-1">Total Scans Audited</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-red-400">{highRiskScans}</p>
              <p className="text-xs text-slate-300 font-medium mt-1">Scams & Traps Flagged</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-400">{verifiedOrgs}</p>
              <p className="text-xs text-slate-300 font-medium mt-1">Verified Organizations</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HOW IT WORKS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600">Verification Pipeline</h2>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">How the Detection Engine Operates</h3>
          <p className="text-xs sm:text-sm text-slate-600">
            A student-first architecture combining safe web content retrieval with a 5-pillar explainable risk scoring model.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="cyber-card p-6 rounded-2xl space-y-3 relative overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center font-bold text-sm">
              01
            </div>
            <h4 className="font-bold text-base text-slate-900">Submit URL or Notice</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Enter any scholarship link or paste suspicious text received over WhatsApp, email, or social media. Our safe scraper extracts page content under strict SSRF isolation without running remote scripts.
            </p>
          </div>

          <div className="cyber-card p-6 rounded-2xl space-y-3 relative overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-700 flex items-center justify-center font-bold text-sm">
              02
            </div>
            <h4 className="font-bold text-base text-slate-900">Multi-Factor Analysis</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              The engine runs domain checks, payment demand searches, organization identity mapping, TF-IDF cosine similarity against known scam templates, and manipulative NLP linguistic analysis.
            </p>
          </div>

          <div className="cyber-card p-6 rounded-2xl space-y-3 relative overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center font-bold text-sm">
              03
            </div>
            <h4 className="font-bold text-base text-slate-900">Explainable Assessment</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Receive a comprehensive risk report (0-100 score, Low/Medium/High risk) highlighting exact trigger sentences, evidence context, verification status, and actionable protective recommendations.
            </p>
          </div>
        </div>
      </section>

      {/* 3. 5 FRAUD DETECTION PILLARS */}
      <section className="bg-slate-100 py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600">Cybersecurity Architecture</h2>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">The 5 Explainable Scoring Dimensions</h3>
            <p className="text-xs sm:text-sm text-slate-600">
              Each factor is evaluated independently with mathematical weights to prevent false positives and distinguish unverified programs from active scams.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {fraudPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <div className={`p-2.5 rounded-xl border ${pillar.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {pillar.weight}
                    </span>
                  </div>
                  <h4 className="font-bold text-base text-slate-900">{pillar.title}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{pillar.description}</p>
                </div>
              );
            })}

            {/* Summary Card */}
            <div className="bg-gradient-to-tr from-slate-900 to-indigo-950 p-6 rounded-2xl text-white space-y-3 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-400">Total Score: 100 Max</span>
                <h4 className="font-bold text-base text-white mt-1">Zero Blind Flags</h4>
                <p className="text-xs text-slate-300 leading-relaxed mt-2">
                  Unverified scholarships are marked as <strong>Unverified (Medium Risk)</strong> rather than fraudulent, safeguarding legitimate new grassroot NGOs while flagging malicious schemes.
                </p>
              </div>
              <Link
                href="/about"
                className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 pt-2"
              >
                Learn our scoring methodology <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FEATURED SCHOLARSHIPS DIRECTORY PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600">Verified Opportunities</h2>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Featured Active Scholarships</h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Legitimate government and trust-backed opportunities verified by institutional authorities.
            </p>
          </div>
          <Link
            href="/scholarships"
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition"
          >
            <span>View Full Directory</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredScholarships.map((s) => (
            <div key={s.id} className="cyber-card p-5 rounded-2xl flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <VerificationBadge status={s.verificationStatus} size="sm" />
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    ₹{s.amount.toLocaleString()} / yr
                  </span>
                </div>
                <h4 className="font-bold text-sm text-slate-900 line-clamp-2 hover:text-indigo-600 transition">
                  <Link href={`/scholarships/${s.id}`}>{s.title}</Link>
                </h4>
                <p className="text-xs text-slate-500 font-medium">{s.organizationName}</p>
                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">{s.description}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400">Deadline: {s.deadline ? new Date(s.deadline).toLocaleDateString() : 'Ongoing'}</span>
                <Link
                  href={`/scholarships/${s.id}`}
                  className="font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                >
                  Details <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. SAMPLE TESTIMONIALS (Clearly Labeled as Sample Content) */}
      <section className="bg-slate-50 border-t border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-10">
            <div className="inline-block px-2.5 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-bold uppercase tracking-wider">
              Demonstration & Academic Viva Content
            </div>
            <h3 className="text-2xl font-extrabold text-slate-900">Student & Faculty Feedback</h3>
            <p className="text-xs text-slate-600">Sample evaluation testimonials demonstrating platform impact.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sampleTestimonials.map((t, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <p className="text-xs text-slate-600 leading-relaxed italic">"{t.feedback}"</p>
                <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">{t.name}</p>
                    <p className="text-[10px] text-slate-500">{t.college}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. BOTTOM CALL TO ACTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-indigo-900 to-slate-900 rounded-3xl p-8 sm:p-12 text-white text-center space-y-6 shadow-xl border border-indigo-800/50">
          <ShieldAlert className="w-12 h-12 text-cyan-400 mx-auto" />
          <div className="max-w-2xl mx-auto space-y-2">
            <h3 className="text-2xl sm:text-3xl font-extrabold">Have You Encountered a Suspicious Scholarship?</h3>
            <p className="text-xs sm:text-sm text-slate-300">
              Run a complete multi-factor scan right now or submit a report to protect thousands of college peers across India.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/scanner"
              className="px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition"
            >
              Start Free Scam Scan
            </Link>
            <Link
              href="/awareness"
              className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs transition"
            >
              Read Student Safety Checklist
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
