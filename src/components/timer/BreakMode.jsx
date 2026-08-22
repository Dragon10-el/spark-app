import React from 'react';
import { ArrowRight } from 'lucide-react';

function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function BreakMode({ remainingSeconds, breakNumber, onReturn }) {
  return (
    <div className="fixed inset-0 z-40 bg-gradient-to-b from-sky-100 to-emerald-50 dark:from-[#0f1115] dark:to-[#132018] flex flex-col items-center justify-center px-6">
      <span className="text-6xl mb-4 animate-pulse">🌿</span>
      <p className="text-gray-500 dark:text-gray-400 mb-1">وقت الاستراحة</p>
      <div className="text-5xl font-mono font-extrabold text-sky-700 dark:text-sky-400 mb-3" dir="ltr">
        {formatTime(remainingSeconds)}
      </div>
      <span className="text-sm text-sky-600 dark:text-sky-400 mb-10"> استرحت حتى الان {breakNumber} مرات</span>
      <button
        onClick={onReturn}
        className="px-8 py-3 rounded-xl bg-white dark:bg-[#1a1d23] shadow-md font-medium text-gray-700 dark:text-gray-200 hover:shadow-lg flex items-center gap-2"
      >
        العودة إلى جلسة التركيز <ArrowRight size={17} />
      </button>
    </div>
  );
}
