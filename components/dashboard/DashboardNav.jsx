'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Bookmark,
  History,
  FileSpreadsheet,
  User,
  ScanLine,
} from 'lucide-react';

export default function DashboardNav() {
  const pathname = usePathname();

  const links = [
    { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Saved Scholarships', href: '/dashboard/saved', icon: Bookmark },
    { name: 'Scan History', href: '/dashboard/history', icon: History },
    { name: 'My Scam Reports', href: '/dashboard/reports', icon: FileSpreadsheet },
    { name: 'Profile Settings', href: '/dashboard/profile', icon: User },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-2 shadow-sm flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-1">
        {links.map((link) => {
          const isActive = pathname === link.href;
          const Icon = link.icon;
          return (
            <Link
              key={link.name}
              href={link.href}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{link.name}</span>
            </Link>
          );
        })}
      </div>

      <Link
        href="/scanner"
        className="px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition ml-auto"
      >
        <ScanLine className="w-3.5 h-3.5" />
        <span>New Scan</span>
      </Link>
    </div>
  );
}
