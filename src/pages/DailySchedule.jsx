import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarClock } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { getIcon, STATUS_META } from '../data/constants.js';
import EmptyState from '../components/common/EmptyState.jsx';
import TransitionBreak from '../components/schedule/TransitionBreak.jsx';

function nowHHMM() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function DailySchedule() {
  const { tasks } = useApp();
  const navigate = useNavigate();

  // فقط المهام التي حُدد لها وقت (حقل اختياري في نافذة الإضافة)، مرتبة زمنياً
  const scheduled = useMemo(
    () => tasks.filter((t) => t.scheduledTime).sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime)),
    [tasks]
  );

  const current = nowHHMM();

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-xl font-extrabold bg-gradient-to-l from-orange-600 to-amber-500 bg-clip-text text-transparent">
        الجدول اليومي
      </h1>
      <p className="text-sm text-gray-400 mb-6">
        رتّب مهامك حسب وقت محدد لكل واحدة، وخذ استراحة انتقالية بين مهمة وأخرى عند الحاجة.
      </p>

      {scheduled.length === 0 && (
        <EmptyState
          icon={CalendarClock}
          title="لا توجد مهام مجدولة بعد"
          description='أضف وقتاً لأي مهمة من نافذة "إضافة مهمة" (حقل اختياري في الأسفل) لتظهر هنا مرتبة زمنياً'
        />
      )}

      <div className="flex flex-col">
        {scheduled.map((task, i) => {
          const icon = getIcon(task.icon);
          const meta = STATUS_META[task.status] || STATUS_META.not_started;
          const isOverdue = task.scheduledTime < current && task.status !== 'completed';

          return (
            <React.Fragment key={task.id}>
              <button
                onClick={() => navigate(`/task/${task.id}`)}
                className={`interactive-card flex items-center gap-4 rounded-2xl border-2 ${meta.border} ${meta.bg} p-4 text-right
                ${isOverdue ? 'opacity-70' : ''}`}
              >
                <div className="flex flex-col items-center w-14 shrink-0">
                  <span className="text-sm font-bold text-gray-700 dark:text-gray-200" dir="ltr">{task.scheduledTime}</span>
                  {isOverdue && <span className="text-[10px] text-red-400 mt-0.5">متأخرة</span>}
                </div>
                <span className="text-3xl">{icon.emoji}</span>
                <div className="flex-1 text-right">
                  <h3 className="font-bold text-gray-800 dark:text-gray-100">{task.name}</h3>
                  <span className={`text-xs font-semibold ${meta.text}`}>{meta.label}</span>
                </div>
              </button>

              {/* استراحة انتقالية بين كل مهمتين متتاليتين في الجدول */}
              {i < scheduled.length - 1 && <TransitionBreak />}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
