'use client';

import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import { BarChart3, ShieldAlert, CheckCircle2, TrendingUp, Layers, Loader2, ArrowUpRight } from 'lucide-react';
import AdminNav from '../../../components/admin/AdminNav';

const RISK_COLORS = {
  'Low Risk': '#10B981',
  'Medium Risk': '#F59E0B',
  'High Risk': '#EF4444',
};

export default function AdminAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/analytics')
      .then((res) => res.json())
      .then((json) => {
        if (!json.error) setData(json);
      })
      .catch((e) => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600 mx-auto" />
        <h2 className="text-base font-bold text-slate-800">Compiling Threat Intelligence Analytics...</h2>
      </div>
    );
  }

  const { counters, charts } = data;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-600 uppercase tracking-wider">
          <BarChart3 className="w-4 h-4" />
          <span>Real-Time Fraud Intelligence</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Fraud Trends & Threat Analytics
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Aggregated database analytics evaluating scan volume, detection category triggers, and fraud density
        </p>
      </div>

      <AdminNav />

      {/* Top Counters Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Total Scans Audited</span>
          <span className="text-2xl sm:text-3xl font-extrabold text-indigo-600">{counters.totalScansCount}</span>
          <span className="text-[11px] text-slate-400 block">Database records</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">High-Risk Fraud Traps</span>
          <span className="text-2xl sm:text-3xl font-extrabold text-red-600">{counters.highRiskScansCount}</span>
          <span className="text-[11px] text-slate-400 block">Advance-fee & impersonations</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Verified Opportunities</span>
          <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600">{counters.verifiedScholarshipsCount}</span>
          <span className="text-[11px] text-slate-400 block">Accredited programs</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Community Scam Reports</span>
          <span className="text-2xl sm:text-3xl font-extrabold text-amber-600">{counters.totalReportsCount}</span>
          <span className="text-[11px] text-slate-400 block">Student submissions</span>
        </div>
      </div>

      {/* Charts Grid 1: Risk Distribution Pie + Scan Trends Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Risk Distribution Pie Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-sm text-slate-900">Risk Category Distribution</h3>
            <p className="text-xs text-slate-500">Classification breakdown of all scans</p>
          </div>

          <div className="h-64 flex items-center justify-center">
            {charts.riskDistribution.every((d) => d.value === 0) ? (
              <p className="text-xs text-slate-400">No scan risk data yet</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.riskDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                  >
                    {charts.riskDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend textAnchor="middle" />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Scans Over Time Trend */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Scan Activity & Detection Trend</h3>
              <p className="text-xs text-slate-500">Daily scan submissions and high-risk flags</p>
            </div>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg">
              Live Feed
            </span>
          </div>

          <div className="h-64">
            {charts.scanTrends.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                Insufficient timeline data
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={charts.scanTrends}>
                  <defs>
                    <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorHigh" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="total"
                    name="Total Scans"
                    stroke="#4F46E5"
                    fillOpacity={1}
                    fill="url(#colorTotal)"
                  />
                  <Area
                    type="monotone"
                    dataKey="highRisk"
                    name="High-Risk Flagged"
                    stroke="#EF4444"
                    fillOpacity={1}
                    fill="url(#colorHigh)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Charts Grid 2: Most Frequent Fraud Indicators & Verification Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Most Frequent Fraud Indicators */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-sm text-slate-900">Triggered Fraud Indicator Categories</h3>
            <p className="text-xs text-slate-500">Atomic indicator distribution across detection engines</p>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.fraudIndicatorStats} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="category" type="category" width={130} tick={{ fontSize: 10, fill: '#334155' }} />
                <Tooltip />
                <Bar dataKey="count" name="Frequency Count" fill="#4F46E5" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Scholarship Directory Status Breakdown */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-sm text-slate-900">Scholarship Verification Standing</h3>
            <p className="text-xs text-slate-500">Institutional accreditation breakdown across catalog</p>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.verificationBreakdown}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" name="Scholarships" fill="#06B6D4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
