'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  GraduationCap,
  Building,
  FileSpreadsheet,
  Users,
  BarChart3,
  ShieldAlert,
} from 'lucide-react';

export default function AdminNav() {
  const pathname = usePathname();

  const links = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Manage Scholarships', href: '/admin/scholarships', icon: GraduationCap },
    { name: 'Manage Organizations', href: '/admin/organizations', icon: Building },
    { name: 'Community Reports', href: '/admin/reports', icon: FileSpreadsheet },
    { name: 'Manage Users', href: '/admin/users', icon: Users },
    { name: 'Fraud Analytics', href: '/admin/analytics', icon: BarChart3 },
  ];

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 p-2 shadow-lg flex flex-wrap items-center gap-1">
      {links.map((link) => {
        const isActive = pathname === link.href;
        const Icon = link.icon;
        return (
          <Link
            key={link.name}
            href={link.href}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
              isActive
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20 font-bold'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{link.name}</span>
          </Link>
        );
      })}
    </div>
  );
}
