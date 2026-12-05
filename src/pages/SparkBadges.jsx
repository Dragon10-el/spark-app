import React from 'react';
import { Lock } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useStreak, useTotalFocusHours } from '../hooks/useStreak.js';
import { BADGES } from '../data/constants.js';

export default function SparkBadges() {
  const { historyLogs, archivedTasks, tasks } = useApp();
  const streak = useStreak(historyLogs);
  const totalHours = useTotalFocusHours(historyLogs);
  const completedTasksCount =
    tasks.filter((t) => t.status === 'completed').length +
    archivedTasks.filter((t) => t.status === 'completed').length;

  const isUnlocked = (badge) => {
    if (badge.type === 'streak') return streak >= badge.threshold;
    if (badge.type === 'hours') return totalHours >= badge.threshold;
    if (badge.type === 'tasks') return completedTasksCount >= badge.threshold;
    return false;
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-xl font-extrabold bg-gradient-to-l from-orange-600 to-amber-500 bg-clip-text text-transparent">
        لوحة الأوسمة والإنجازات
      </h1>
      <p className="text-sm text-gray-400 mb-6">استمر في الإنجاز لتفتح المزيد من الأوسمة</p>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {BADGES.map((b) => {
          const unlocked = isUnlocked(b);
          return (
            <div
              key={b.id}
              className={`interactive-card rounded-2xl p-5 text-center border-2
              ${unlocked ? 'bg-gradient-to-b from-orange-50 to-amber-50 dark:from-orange-500/10 dark:to-amber-500/10 border-orange-300' : 'bg-gray-50 dark:bg-[#1a1d23] border-gray-100 dark:border-gray-700 opacity-60 grayscale'}`}
            >
              <span className="text-4xl block mb-2">{b.emoji}</span>
              <p className="text-sm font-bold text-gray-700 dark:text-gray-200">{b.label}</p>
              <p className="text-xs text-gray-400 mt-1">
                {b.type === 'streak' && `${b.threshold} أيام متتالية`}
                {b.type === 'hours' && `${b.threshold} ساعة تركيز`}
                {b.type === 'tasks' && `${b.threshold} مهمة مكتملة`}
              </p>
              {!unlocked && (
                <p className="text-[11px] text-gray-400 mt-2 flex items-center justify-center gap-1">
                  <Lock size={11} /> لم يُفتح بعد
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
