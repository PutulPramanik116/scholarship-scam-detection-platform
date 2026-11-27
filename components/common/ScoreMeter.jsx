import React from 'react';

export default function ScoreMeter({ score = 0, label = 'Risk Score', max = 100 }) {
  const percentage = Math.min(100, Math.max(0, (score / max) * 100));

  let colorClass = 'bg-emerald-500';
  let textClass = 'text-emerald-700';
  let bgTrack = 'bg-emerald-100';

  if (score >= 60) {
    colorClass = 'bg-red-500';
    textClass = 'text-red-700';
    bgTrack = 'bg-red-100';
  } else if (score >= 30) {
    colorClass = 'bg-amber-500';
    textClass = 'text-amber-700';
    bgTrack = 'bg-amber-100';
  }

  return (
    <div className="w-full">
      <div className="flex justify-between items-baseline mb-1">
        <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">{label}</span>
        <span className={`text-sm font-bold ${textClass}`}>
          {score} <span className="text-xs text-slate-400 font-normal">/ {max}</span>
        </span>
      </div>
      <div className={`w-full h-2.5 rounded-full overflow-hidden ${bgTrack}`}>
        <div
          className={`h-full transition-all duration-700 ease-out rounded-full ${colorClass}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
