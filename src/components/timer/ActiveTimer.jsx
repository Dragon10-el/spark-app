import React from 'react';
import { Play, Pause, Coffee, DoorOpen } from 'lucide-react';

function formatTime(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
}

export default function ActiveTimer({ task, remainingSeconds, totalSeconds, isPaused, onPause, onResume, onBreak, onExit }) {
  const progress = totalSeconds > 0 ? 1 - remainingSeconds / totalSeconds : 0;
  const flameScale = 0.7 + progress * 0.4;

  const r = 108;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - progress * circumference;

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-6">
      <h2 className="text-lg font-semibold text-gray-500 dark:text-gray-400 mb-8">{task.name}</h2>

      {/* حلقة تقدم (halo) حول المؤقت والشعلة */}
      <div className="relative w-64 h-64 mb-10">
        <svg viewBox="0 0 240 240" className="absolute inset-0 w-full h-full -rotate-90">
          <circle cx="120" cy="120" r={r} fill="none" className="stroke-gray-100 dark:stroke-gray-800" strokeWidth="10" />
          <circle
            cx="120" cy="120" r={r} fill="none"
            stroke="url(#activeTimerGradient)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1s linear', filter: 'drop-shadow(0 2px 6px rgba(249,115,22,0.35))' }}
          />
          <defs>
            <linearGradient id="activeTimerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#fbbf24" />
            </linearGradient>
          </defs>
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
          <div
            className="text-5xl transition-transform duration-1000"
            style={{ transform: `scale(${flameScale})`, filter: `drop-shadow(0 0 ${12 * progress}px rgba(249,115,22,0.6))` }}
          >
            🔥
          </div>
          <div className="text-3xl font-mono font-extrabold text-gray-800 dark:text-gray-100 tracking-wider" dir="ltr">
            {formatTime(remainingSeconds)}
          </div>
        </div>
      </div>

      <p className="text-sm text-gray-400 mb-10">{isPaused ? 'متوقف مؤقتاً' : 'استمر، أنت تحرز تقدماً'}</p>

      <div className="flex flex-wrap justify-center gap-3">
        {isPaused ? (
          <button onClick={onResume} className="px-6 py-3 rounded-xl bg-emerald-500 text-white font-medium flex items-center gap-2">
            <Play size={17} /> استئناف
          </button>
        ) : (
          <button onClick={onPause} className="px-6 py-3 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 font-medium flex items-center gap-2">
            <Pause size={17} /> إيقاف مؤقت
          </button>
        )}
        <button onClick={onBreak} className="px-6 py-3 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium flex items-center gap-2">
          <Coffee size={17} /> استراحة
        </button>
        <button onClick={onExit} className="px-6 py-3 rounded-xl bg-red-50 dark:bg-red-500/10 text-red-500 font-medium flex items-center gap-2">
          <DoorOpen size={17} /> خروج اضطراري
        </button>
      </div>
    </div>
  );
}
