import React from 'react';
import { CheckCircle2, HelpCircle, XCircle } from 'lucide-react';

export default function VerificationBadge({ status, size = 'md' }) {
  const normStatus = (status || 'UNVERIFIED').toUpperCase();

  const configs = {
    VERIFIED: {
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: CheckCircle2,
      label: 'Verified Institution',
    },
    UNVERIFIED: {
      bg: 'bg-slate-100 text-slate-700 border-slate-300',
      icon: HelpCircle,
      label: 'Unverified Entity',
    },
    SUSPICIOUS: {
      bg: 'bg-red-50 text-red-700 border-red-200',
      icon: XCircle,
      label: 'Flagged Suspicious',
    },
  };

  const current = configs[normStatus] || configs.UNVERIFIED;
  const Icon = current.icon;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs font-medium px-2.5 py-1',
    lg: 'text-sm font-medium px-3 py-1.5',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border ${current.bg} ${sizeClasses[size] || sizeClasses.md}`}
      title={
        normStatus === 'UNVERIFIED'
          ? 'Not yet linked to an official statutory registry. Unverified does not necessarily mean fraudulent.'
          : normStatus === 'SUSPICIOUS'
          ? 'Flagged for impersonation or reported fraudulent patterns.'
          : 'Accredited government or recognized philanthropic body.'
      }
    >
      <Icon className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
      <span>{current.label}</span>
    </span>
  );
}
