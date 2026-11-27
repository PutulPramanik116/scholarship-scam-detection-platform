import React from 'react';
import Link from 'next/link';
import { ShieldCheck, ExternalLink, AlertOctagon, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-900 text-xs">
      {/* Top Banner / Academic Context */}
      <div className="bg-slate-900/60 border-b border-slate-800/80 py-3 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div className="flex items-center gap-2 text-slate-300">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="font-semibold text-white">Academic Major Project (CSE B.Tech)</span>
            <span className="hidden md:inline text-slate-500">•</span>
            <span className="hidden md:inline text-slate-400">Intelligent Scholarship Fraud Detection System</span>
          </div>
          <div className="flex items-center gap-3 text-slate-400">
            <span>National Cyber Crime Helpline: <strong className="text-white font-mono">1930</strong></span>
            <span>•</span>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noreferrer"
              className="text-cyan-400 hover:underline flex items-center gap-1"
            >
              cybercrime.gov.in <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Col 1: Platform Branding */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-base text-white tracking-tight">TrustScholar</span>
          </div>
          <p className="text-slate-400 leading-relaxed">
            Protecting college and university students from fraudulent educational schemes, upfront fee extortion, domain lookalikes, and social engineering traps.
          </p>
          <p className="text-[11px] text-slate-500">
            Engineered with multi-factor NLP heuristics, TF-IDF cosine similarity, and domain security audits.
          </p>
        </div>

        {/* Col 2: Navigation */}
        <div className="space-y-2">
          <h4 className="text-white font-semibold uppercase tracking-wider text-[11px]">Platform</h4>
          <ul className="space-y-1.5">
            <li><Link href="/" className="hover:text-cyan-400 transition">Home Landing</Link></li>
            <li><Link href="/scholarships" className="hover:text-cyan-400 transition">Scholarship Directory</Link></li>
            <li><Link href="/scanner" className="hover:text-cyan-400 transition">Deep Scam Scanner</Link></li>
            <li><Link href="/awareness" className="hover:text-cyan-400 transition">Student Cyber Awareness</Link></li>
            <li><Link href="/about" className="hover:text-cyan-400 transition">System Architecture & Viva</Link></li>
          </ul>
        </div>

        {/* Col 3: Safe Resources */}
        <div className="space-y-2">
          <h4 className="text-white font-semibold uppercase tracking-wider text-[11px]">Official Portals</h4>
          <ul className="space-y-1.5">
            <li>
              <a href="https://scholarships.gov.in" target="_blank" rel="noreferrer" className="hover:text-cyan-400 transition flex items-center gap-1">
                National Scholarship Portal (NSP) <ExternalLink className="w-3 h-3 text-slate-600" />
              </a>
            </li>
            <li>
              <a href="https://www.aicte-india.org" target="_blank" rel="noreferrer" className="hover:text-cyan-400 transition flex items-center gap-1">
                AICTE Pragati & Saksham <ExternalLink className="w-3 h-3 text-slate-600" />
              </a>
            </li>
            <li>
              <a href="https://www.ugc.gov.in" target="_blank" rel="noreferrer" className="hover:text-cyan-400 transition flex items-center gap-1">
                University Grants Commission <ExternalLink className="w-3 h-3 text-slate-600" />
              </a>
            </li>
            <li>
              <a href="https://pfms.nic.in" target="_blank" rel="noreferrer" className="hover:text-cyan-400 transition flex items-center gap-1">
                PFMS Direct Benefit Transfer <ExternalLink className="w-3 h-3 text-slate-600" />
              </a>
            </li>
          </ul>
        </div>

        {/* Col 4: Legal & Academic Disclaimer */}
        <div className="space-y-2">
          <h4 className="text-white font-semibold uppercase tracking-wider text-[11px] flex items-center gap-1 text-amber-400">
            <AlertOctagon className="w-3.5 h-3.5" />
            Academic Disclaimer
          </h4>
          <p className="text-[11px] text-slate-400 leading-normal">
            This platform is an academic engineering research project. Automated fraud scores are analytical indicators based on pattern recognition and do not constitute legal or statutory certification. Genuine scholarships never demand fees.
          </p>
          <div className="pt-2 text-[11px] text-slate-500">
            &copy; {new Date().getFullYear()} Scholarship Scam Detection System. Built for CSE Major Project.
          </div>
        </div>
      </div>
    </footer>
  );
}
