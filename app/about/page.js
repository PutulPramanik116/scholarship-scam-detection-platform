import React from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Cpu,
  Lock,
  FileCheck,
  Layers,
  GraduationCap,
  Code,
  Database,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';

export default function AboutPage() {
  const architectures = [
    {
      title: 'SSRF Isolation & Safe Web Scraper',
      icon: Lock,
      desc: 'Prevents Server-Side Request Forgery attacks by blocking requests to RFC 1918 private IPs, AWS/GCP cloud metadata endpoints (169.254.169.254), and loopback hosts before scraping remote HTML with Cheerio (no JavaScript execution).',
    },
    {
      title: 'Weighted Multi-Factor Scoring',
      icon: Layers,
      desc: 'Combines 5 independent detection modules: Domain Analysis (25%), Upfront Payment Demands (25%), Organization Verification (20%), TF-IDF Cosine Similarity (15%), and NLP Social Engineering Urgency (15%).',
    },
    {
      title: 'Explainable AI & Grounded Evidence',
      icon: Cpu,
      desc: 'Never issues black-box declarations. Every risk classification (0-100) displays exact matched sentences, evidence tokens, confidence ratings, and distinguishes unverified entities from fraudulent ones.',
    },
    {
      title: 'Production-Grade Full-Stack Stack',
      icon: Code,
      desc: 'Built with Next.js 14 App Router, PostgreSQL with Prisma ORM, JWT authentication with bcrypt, Tailwind CSS, Lucide icons, and Recharts analytics.',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12">
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold uppercase tracking-wider">
          <GraduationCap className="w-3.5 h-3.5" />
          <span>B.Tech Computer Science & Engineering Major Project</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
          About the Scholarship Scam Detection Platform
        </h1>
        <p className="text-xs sm:text-base text-slate-600 leading-relaxed">
          An engineering solution engineered to combat cyber fraud, advance-fee extortion, and malicious social engineering targeting vulnerable students in higher education.
        </p>
      </div>

      {/* Mission & Problem Statement */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-indigo-600" />
          <span>The Problem We Solve</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
          Higher education costs place immense financial pressure on students and families. Cybercriminals exploit this vulnerability by distributing fraudulent scholarship announcements through WhatsApp groups, spoofed email blasts, and clone websites.
        </p>
        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
          These deceptive schemes promise guaranteed payouts in exchange for "refundable processing fees", "portal registration charges", or sensitive financial credentials (ATM PINs, OTPs). Victims not only lose money but often suffer identity theft.
        </p>
        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-semibold text-indigo-950">
          TrustScholar provides an automated, transparent, and explainable safety net that students can use anytime before applying to unknown schemes.
        </p>
      </div>

      {/* System Architecture Grid */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 text-center sm:text-left">
          Core Technical Engineering Modules
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {architectures.map((arch, i) => {
            const Icon = arch.icon;
            return (
              <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-slate-900">{arch.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{arch.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Academic Defense & Viva Information */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-6 sm:p-8 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-cyan-400">Academic Project Specifications</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block">Degree / Course</span>
            <span className="font-semibold text-white">B.Tech Computer Science (3rd Year)</span>
          </div>
          <div>
            <span className="text-slate-400 block">Domain Disciplines</span>
            <span className="font-semibold text-white">Cybersecurity, Full-Stack, NLP & ML</span>
          </div>
          <div>
            <span className="text-slate-400 block">Database Architecture</span>
            <span className="font-semibold text-white">PostgreSQL with Prisma ORM</span>
          </div>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed pt-2 border-t border-slate-800">
          This system was designed following strict software engineering principles: separation of concerns between client presentations and fraud detection engines, database foreign key constraints, rate limiting, and zero hardcoded metrics.
        </p>
      </div>
    </div>
  );
}
