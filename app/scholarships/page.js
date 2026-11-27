'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Search,
  Filter,
  Bookmark,
  BookmarkCheck,
  Building,
  GraduationCap,
  Calendar,
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import VerificationBadge from '../../components/common/VerificationBadge';

const CATEGORIES = ['ALL', 'MERIT', 'MEANS', 'WOMEN', 'STEM', 'MINORITY', 'SPORTS', 'GENERAL'];
const VERIFICATIONS = ['ALL', 'VERIFIED', 'UNVERIFIED', 'SUSPICIOUS'];
const EDUCATION_LEVELS = ['ALL', 'SCHOOL', 'UNDERGRADUATE', 'POSTGRADUATE', 'PHD'];

export default function ScholarshipExplorerPage() {
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedVerification, setSelectedVerification] = useState('ALL');
  const [selectedLevel, setSelectedLevel] = useState('ALL');
  const [govtFilter, setGovtFilter] = useState(''); // '', 'true', 'false'
  const [savedIds, setSavedIds] = useState(new Set());
  const [savingId, setSavingId] = useState(null);

  const fetchScholarships = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (selectedCategory !== 'ALL') params.append('category', selectedCategory);
      if (selectedVerification !== 'ALL') params.append('verificationStatus', selectedVerification);
      if (selectedLevel !== 'ALL') params.append('educationLevel', selectedLevel);
      if (govtFilter) params.append('isGovt', govtFilter);

      const res = await fetch(`/api/scholarships?${params.toString()}`);
      const data = await res.json();
      if (data.scholarships) {
        setScholarships(data.scholarships);
      }
    } catch (err) {
      console.error('Error fetching scholarships:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSaved = async () => {
    try {
      const res = await fetch('/api/saved');
      if (res.ok) {
        const data = await res.json();
        if (data.saved) {
          const ids = new Set(data.saved.map((s) => s.scholarshipId));
          setSavedIds(ids);
        }
      }
    } catch {}
  };

  useEffect(() => {
    fetchScholarships();
    fetchSaved();
  }, [selectedCategory, selectedVerification, selectedLevel, govtFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchScholarships();
  };

  const toggleSave = async (scholarshipId) => {
    setSavingId(scholarshipId);
    try {
      const res = await fetch('/api/saved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scholarshipId }),
      });

      if (res.status === 401) {
        alert('Please sign in to save scholarships to your dashboard.');
        return;
      }

      const data = await res.json();
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (data.saved) {
          next.add(scholarshipId);
        } else {
          next.delete(scholarshipId);
        }
        return next;
      });
    } catch (err) {
      console.error('Save toggle error:', err);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Page Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 uppercase tracking-wider">
          <GraduationCap className="w-4 h-4" />
          <span>Scholarship Explorer</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Discover & Validate Opportunities
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
          Search accredited government grants, philanthropic trusts, and university aid. Check official verification badges before applying.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        {/* Search Input Row */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by scholarship title, organization, or eligibility keywords..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50/50"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold text-xs sm:text-sm shadow-sm transition flex items-center gap-1.5"
          >
            <span>Search</span>
          </button>
        </form>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 text-xs">
          {/* Category Filter */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-500">Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="py-1 px-2.5 rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Verification Status */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-500">Status:</span>
            <select
              value={selectedVerification}
              onChange={(e) => setSelectedVerification(e.target.value)}
              className="py-1 px-2.5 rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {VERIFICATIONS.map((v) => (
                <option key={v} value={v}>
                  {v === 'ALL' ? 'All Statuses' : v}
                </option>
              ))}
            </select>
          </div>

          {/* Education Level */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-500">Level:</span>
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="py-1 px-2.5 rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {/* Govt vs Private Toggle */}
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-500">Type:</span>
            <select
              value={govtFilter}
              onChange={(e) => setGovtFilter(e.target.value)}
              className="py-1 px-2.5 rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="">All Types</option>
              <option value="true">Government Only</option>
              <option value="false">Private / Foundation</option>
            </select>
          </div>

          {/* Clear Filters */}
          {(selectedCategory !== 'ALL' || selectedVerification !== 'ALL' || selectedLevel !== 'ALL' || govtFilter || search) && (
            <button
              onClick={() => {
                setSearch('');
                setSelectedCategory('ALL');
                setSelectedVerification('ALL');
                setSelectedLevel('ALL');
                setGovtFilter('');
              }}
              className="text-xs text-red-600 hover:underline font-semibold ml-auto flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Results Listing Grid */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto" />
          <p className="text-xs font-semibold text-slate-500">Querying scholarship database...</p>
        </div>
      ) : scholarships.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-slate-200 p-8 space-y-3">
          <ShieldAlert className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No Scholarships Matched</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your search query or reset filter parameters to see all opportunities.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {scholarships.map((s) => {
            const isSaved = savedIds.has(s.id);
            const isSuspicious = s.verificationStatus === 'SUSPICIOUS';

            return (
              <div
                key={s.id}
                className={`cyber-card p-5 rounded-2xl flex flex-col justify-between space-y-4 ${
                  isSuspicious ? 'border-red-300 bg-red-50/20' : 'bg-white'
                }`}
              >
                <div className="space-y-3">
                  {/* Top Bar: Verification Badge & Bookmark */}
                  <div className="flex items-center justify-between gap-2">
                    <VerificationBadge status={s.verificationStatus} size="sm" />
                    <button
                      onClick={() => toggleSave(s.id)}
                      disabled={savingId === s.id}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 transition"
                      title={isSaved ? 'Remove Bookmark' : 'Save Scholarship'}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="w-4 h-4 text-indigo-600 fill-indigo-600" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* Title & Organization */}
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 leading-snug line-clamp-2 hover:text-indigo-600 transition">
                      <Link href={`/scholarships/${s.id}`}>{s.title}</Link>
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-1 flex items-center gap-1">
                      <Building className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{s.organizationName}</span>
                    </p>
                  </div>

                  {/* Amount & Level Badges */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      ₹{s.amount.toLocaleString()} / yr
                    </span>
                    <span className="font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                      {s.educationLevel}
                    </span>
                    {s.isGovt && (
                      <span className="font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        Govt
                      </span>
                    )}
                  </div>

                  {/* Description preview */}
                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">{s.description}</p>
                </div>

                {/* Footer Details & Link */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1 text-slate-400">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{s.deadline ? new Date(s.deadline).toLocaleDateString() : 'Ongoing'}</span>
                  </div>
                  <Link
                    href={`/scholarships/${s.id}`}
                    className="font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition"
                  >
                    <span>View Assessment</span>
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
