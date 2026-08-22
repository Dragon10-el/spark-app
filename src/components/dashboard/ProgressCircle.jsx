import React from 'react';
import { getProgressMessage } from '../../data/constants.js';

export default function ProgressCircle({ percent }) {
  const r = 50;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="relative flex flex-col items-center justify-center shrink-0 w-40 rounded-2xl bg-gradient-to-b from-orange-50/70 to-white dark:from-orange-500/10 dark:to-transparent py-4">
      <div className="relative w-32 h-32">
        {/* توهج خلفي ديناميكي يتناسب مع النسبة */}
        <div
          className="absolute inset-2 rounded-full blur-xl transition-opacity duration-500"
          style={{
            background: 'radial-gradient(circle, rgba(249,115,22,0.55) 0%, rgba(251,191,36,0) 70%)',
            opacity: 0.25 + (percent / 100) * 0.55,
          }}
        />
        <svg viewBox="0 0 120 120" className="relative w-full h-full -rotate-90">
          <circle cx="60" cy="60" r={r} fill="none" className="stroke-[#f1ede7] dark:stroke-[#2a2e37]" strokeWidth="9" />
          <circle
            cx="60" cy="60" r={r} fill="none"
            stroke="url(#sparkGradient)"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.6s ease', filter: 'drop-shadow(0 2px 3px rgba(249,115,22,0.35))' }}
          />
          <defs>
            <linearGradient id="sparkGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f97316" />
              <stop offset="55%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#fbbf24" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold bg-gradient-to-l from-orange-500 to-amber-400 bg-clip-text text-transparent">
            {percent}%
          </span>
          <span className="text-[10px] text-gray-400 font-medium mt-0.5">إنجاز اليوم</span>
        </div>
      </div>
      <p className="mt-3 text-xs font-bold text-orange-600 text-center px-3 leading-relaxed">
        {getProgressMessage(percent)}
      </p>
    </div>
  );
}
