import React from 'react';
import { Gauge } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useWeeklyFocusRating } from '../hooks/useStreak.js';
import EmptyState from '../components/common/EmptyState.jsx';

export default function FocusRating() {
  const { historyLogs, tasks, archivedTasks } = useApp();
  const weeklyAvg = useWeeklyFocusRating(historyLogs);

  const now = new Date();
  const weekAgo = new Date();
  weekAgo.setDate(now.getDate() - 7);
  const weekLogs = historyLogs.filter((l) => new Date(l.date) >= weekAgo && l.stars);

  // تُرجع اسم المهمة دائماً + وسم توضيحي حسب حالتها الحالية:
  // نشطة (بدون وسم) / مؤرشفة (مؤرشفة) / محذوفة نهائياً (محذوفة) - نفس منطق صفحة السجل
  const taskInfo = (log) => {
    const active = tasks.find((t) => t.id === log.taskId);
    if (active) return { name: active.name, tag: null };

    const archived = archivedTasks.find((t) => t.id === log.taskId);
    if (archived) return { name: archived.name, tag: 'مؤرشفة' };

    if (log.taskName) return { name: log.taskName, tag: 'محذوفة' };

    return { name: 'مهمة غير معروفة', tag: null };
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-6">
      <h1 className="text-xl font-extrabold bg-gradient-to-l from-orange-600 to-amber-500 bg-clip-text text-transparent">
        مؤشر جودة التركيز
      </h1>
      <p className="text-sm text-gray-400 mb-6">متوسط تقييماتك الذاتية لجودة التركيز خلال آخر 7 أيام</p>

      <div className="bg-white dark:bg-[#1a1d23] rounded-3xl shadow-sm p-8 text-center mb-6">
        {weeklyAvg === null ? (
          <EmptyState
            icon={Gauge}
            title="لا توجد تقييمات كافية بعد"
            description="أنهِ بضع جلسات تركيز وقيمها على شكل نجوم لترى متوسطك الأسبوعي هنا"
          />
        ) : (
          <>
            <span className="text-5xl font-extrabold text-amber-500">{weeklyAvg}</span>
            <span className="text-2xl text-gray-400"> / 5</span>
            <p className="text-sm text-gray-500 mt-2">متوسط تركيزك هذا الأسبوع</p>
          </>
        )}
      </div>

      <h2 className="font-semibold mb-3 text-sm text-gray-600 dark:text-gray-300">آخر التقييمات</h2>
      <div className="flex flex-col gap-2">
        {weekLogs.length === 0 && (
          <EmptyState
            icon={Gauge}
            title="لا توجد جلسات مقيمة بعد"
            description="بعد إنهاء أي جلسة ستظهر تقييماتك هنا"
          />
        )}
        {weekLogs.slice().reverse().map((l) => {
          const info = taskInfo(l);
          return (
            <div key={l.id} className="interactive-card bg-white dark:bg-[#1a1d23] rounded-xl px-4 py-3 flex justify-between items-center shadow-sm">
              <div className="flex flex-col">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  {info.name}
                  {info.tag && <span className="text-xs text-gray-400 font-normal"> ({info.tag})</span>}
                </span>
                <span className="text-xs text-gray-400">{l.date}</span>
              </div>
              <span className="text-amber-400">{'★'.repeat(l.stars)}{'☆'.repeat(5 - l.stars)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
