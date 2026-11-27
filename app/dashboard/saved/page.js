'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Bookmark, Building, ExternalLink, Trash2, Loader2, ArrowLeft } from 'lucide-react';
import DashboardNav from '../../../components/dashboard/DashboardNav';
import VerificationBadge from '../../../components/common/VerificationBadge';

export default function SavedScholarshipsPage() {
  const [savedList, setSavedList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const fetchSaved = async () => {
    try {
      const res = await fetch('/api/saved');
      const data = await res.json();
      if (data.saved) setSavedList(data.saved);
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSaved();
  }, []);

  const handleRemove = async (scholarshipId) => {
    setDeletingId(scholarshipId);
    try {
      const res = await fetch(`/api/saved/${scholarshipId}`, { method: 'DELETE' });
      if (res.ok) {
        setSavedList((prev) => prev.filter((item) => item.scholarshipId !== scholarshipId));
      }
    } catch (e) {
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Saved Scholarships</h1>
        <p className="text-xs sm:text-sm text-slate-500">Track and apply to your shortlisted opportunities</p>
      </div>

      <DashboardNav />

      {loading ? (
        <div className="py-20 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto" />
        </div>
      ) : savedList.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-3">
          <Bookmark className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No Saved Scholarships</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Browse the scholarship explorer to bookmark verified grants for upcoming academic deadlines.
          </p>
          <Link
            href="/scholarships"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold text-xs"
          >
            <span>Explore Opportunities</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedList.map((item) => {
            const s = item.scholarship;
            if (!s) return null;

            return (
              <div key={item.id} className="cyber-card p-5 rounded-2xl flex flex-col justify-between space-y-4 bg-white">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <VerificationBadge status={s.verificationStatus} size="sm" />
                    <button
                      onClick={() => handleRemove(s.id)}
                      disabled={deletingId === s.id}
                      className="p-1 rounded text-slate-400 hover:text-red-600 transition"
                      title="Remove Bookmark"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    <h3 className="font-bold text-sm text-slate-900 line-clamp-2 hover:text-indigo-600">
                      <Link href={`/scholarships/${s.id}`}>{s.title}</Link>
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-1 flex items-center gap-1">
                      <Building className="w-3 h-3 text-slate-400" />
                      <span>{s.organizationName}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      ₹{s.amount.toLocaleString()}
                    </span>
                    <span className="text-slate-500 font-medium">{s.educationLevel}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-400">
                    Saved on {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                  <Link
                    href={`/scholarships/${s.id}`}
                    className="font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                  >
                    <span>View</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
