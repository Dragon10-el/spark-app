import React, { useState, useMemo } from 'react';
import { Clock, Coffee, Star, FileText, AlertTriangle, CalendarX } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

function toDateStr(d) {
  return d.toISOString().slice(0, 10);
}

function buildMonthGrid(year, month) {
  const first = new Date(year, month, 1);
  const startOffset = first.getDay(); // 0 = الأحد
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  return cells;
}

// نسبة إنجاز يوم معين اعتماداً على الجلسات المسجلة فيه (مكتملة مقابل غير مكتملة)
function dayCompletionPercent(logsForDay) {
  if (logsForDay.length === 0) return null;
  const completed = logsForDay.filter((l) => l.completed).length;
  return Math.round((completed / logsForDay.length) * 100);
}

function flameStyleFor(percent) {
  if (percent === null) return { emoji: '⚪', className: 'text-gray-300' };
  if (percent >= 75) return { emoji: '🔥', className: 'text-emerald-500' };
  if (percent >= 40) return { emoji: '🔥', className: 'text-orange-500' };
  return { emoji: '🔥', className: 'text-red-400' };
}

const WEEKDAY_LABELS = ['أحد', 'اثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'];

export default function LogSpark() {
  const { historyLogs, tasks, archivedTasks } = useApp();
  const today = new Date();
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [selectedDate, setSelectedDate] = useState(toDateStr(today));

  const logsByDate = useMemo(() => {
    const map = {};
    historyLogs.forEach((l) => {
      if (!map[l.date]) map[l.date] = [];
      map[l.date].push(l);
    });
    return map;
  }, [historyLogs]);

  const cells = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  const selectedLogs = logsByDate[selectedDate] || [];

  const changeMonth = (delta) => {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m < 0) { m = 11; y -= 1; }
    if (m > 11) { m = 0; y += 1; }
    setViewMonth(m);
    setViewYear(y);
  };

  // تُرجع اسم المهمة دائماً + وسم توضيحي حسب حالتها الحالية:
  // نشطة (بدون وسم) / مؤرشفة (مؤرشفة) / محذوفة نهائياً (محذوفة)
  const taskInfo = (log) => {
    const active = tasks.find((t) => t.id === log.taskId);
    if (active) return { name: active.name, tag: null };

    const archived = archivedTasks.find((t) => t.id === log.taskId);
    if (archived) return { name: archived.name, tag: 'مؤرشفة' };

    // لم تعد موجودة في أي مكان (حُذفت نهائياً) - نعتمد على اللقطة المحفوظة وقت الجلسة
    if (log.taskName) return { name: log.taskName, tag: 'محذوفة' };

    return { name: 'مهمة غير معروفة', tag: null }; // لسجلات قديمة جداً بدون لقطة محفوظة
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-xl font-extrabold bg-gradient-to-l from-orange-600 to-amber-500 bg-clip-text text-transparent">
        سجل وتقويم الإنجاز
      </h1>
      <p className="text-sm text-gray-400 mb-6">
        راجع تفاصيل جلساتك اليومية، وتصفّح أداء أي يوم سابق عبر التقويم أسفله.
      </p>

      {/* تفاصيل اليوم المختار (بالأعلى) */}
      <div className="bg-white dark:bg-[#1a1d23] rounded-2xl shadow-sm p-5 mb-6">
        <h2 className="font-semibold mb-4">تفاصيل يوم {selectedDate}</h2>

        {selectedLogs.length === 0 && (
          <EmptyState
            icon={CalendarX}
            title="لا توجد جلسات مسجلة في هذا اليوم"
            description="اختر يوماً آخر من التقويم أسفله، أو ابدأ مهمة اليوم من الشاشة الرئيسية"
          />
        )}

        <div className="flex flex-col gap-3">
          {selectedLogs.map((log) => {
            const info = taskInfo(log);
            return (
              <div key={log.id} className="border border-gray-100 dark:border-gray-700 rounded-xl p-4">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-medium">
                    {info.name}
                    {info.tag && <span className="text-xs text-gray-400 font-normal"> ({info.tag})</span>}
                  </span>
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${log.completed ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
                    {log.completed ? 'مكتملة' : 'غير مكتملة'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs text-gray-500 dark:text-gray-400 mb-2">
                  <span className="flex items-center gap-1"><Clock size={13} /> {log.minutes} دقيقة</span>
                  <span className="flex items-center gap-1"><Coffee size={13} /> {log.breaksTaken || 0} استراحات</span>
                  <span className="flex items-center gap-1"><Star size={13} /> {log.stars || 0}/5</span>
                </div>
                {log.summary && (
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-1 flex items-start gap-1.5">
                    <FileText size={14} className="mt-0.5 shrink-0 text-gray-400" /> {log.summary}
                  </p>
                )}
                {log.difficultNotes && (
                  <p className="text-sm text-red-500 flex items-start gap-1.5">
                    <AlertTriangle size={14} className="mt-0.5 shrink-0" /> {log.difficultNotes}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* التقويم (بالأسفل) */}
      <div className="bg-white dark:bg-[#1a1d23] rounded-2xl shadow-sm p-4">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => changeMonth(-1)} className="px-3 py-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">‹</button>
          <span className="font-semibold">{viewYear} / {viewMonth + 1}</span>
          <button onClick={() => changeMonth(1)} className="px-3 py-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">›</button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs text-gray-400 mb-2">
          {WEEKDAY_LABELS.map((w) => <span key={w}>{w}</span>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((d, i) => {
            if (!d) return <div key={i} />;
            const ds = toDateStr(d);
            const dayLogs = logsByDate[ds] || [];
            const percent = dayCompletionPercent(dayLogs);
            const flame = flameStyleFor(percent);
            const isSelected = ds === selectedDate;
            return (
              <button
                key={i}
                onClick={() => setSelectedDate(ds)}
                className={`aspect-square rounded-lg text-xs flex flex-col items-center justify-center gap-0.5 relative
                ${isSelected ? 'bg-orange-500 text-white font-bold' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
              >
                <span className={isSelected ? 'font-bold' : 'font-medium'}>{d.getDate()}</span>
                {percent !== null && (
                  <span className={`flex items-center gap-0.5 text-[10px] leading-none ${isSelected ? 'text-white' : flame.className}`}>
                    <span>{flame.emoji}</span>
                    <span>{percent}%</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* دليل الألوان لمساعدة المستخدم على القراءة السريعة */}
        <div className="flex items-center justify-center gap-4 mt-4 text-[11px] text-gray-400">
          <span className="flex items-center gap-1"><span className="text-emerald-500">🔥</span> إنجاز عالٍ</span>
          <span className="flex items-center gap-1"><span className="text-orange-500">🔥</span> إنجاز متوسط</span>
          <span className="flex items-center gap-1"><span className="text-red-400">🔥</span> إنجاز ضعيف</span>
          <span className="flex items-center gap-1"><span className="text-gray-300">⚪</span> لا نشاط</span>
        </div>
      </div>
    </div>
  );
}
