import React from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '../../../lib/auth';
import { User, Mail, School, ShieldCheck, Calendar, KeyRound } from 'lucide-react';
import DashboardNav from '../../../components/dashboard/DashboardNav';

export default async function ProfilePage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Student Profile Settings</h1>
        <p className="text-xs sm:text-sm text-slate-500">Manage your student credentials and cybersecurity role</p>
      </div>

      <DashboardNav />

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            {user.name ? user.name[0].toUpperCase() : 'U'}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
            <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
              <span className="font-semibold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] uppercase">
                {user.role}
              </span>
              <span>{user.email}</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
          <div className="space-y-1">
            <span className="text-slate-400 font-medium block">Full Name</span>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-bold">
              {user.name}
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-slate-400 font-medium block">Email Address</span>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-bold">
              {user.email}
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-slate-400 font-medium block">College / University</span>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-bold">
              {user.college || 'Not Specified'}
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-slate-400 font-medium block">Account Created</span>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-bold">
              {new Date(user.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
          <p className="leading-relaxed">
            Your account is secured with bcrypt salted hashing and encrypted session tokens. You have active permissions to audit opportunities and report community threats.
          </p>
        </div>
      </div>
    </div>
  );
}
