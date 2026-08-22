import { useMemo } from 'react';

function toDateStr(d) {
  return d.toISOString().slice(0, 10);
}

// يحسب سلسلة الأيام المتتالية (Streak) اعتماداً على سجل الجلسات المستقل
export function useStreak(historyLogs) {
  return useMemo(() => {
    const daysWithSessions = new Set(historyLogs.map((l) => l.date));
    let streak = 0;
    const cursor = new Date();

    // إن لم يُنجز شيء اليوم، نبدأ العد من الأمس (لكن لا نكسر السلسلة قبل منتصف الليل)
    if (!daysWithSessions.has(toDateStr(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
    }

    while (daysWithSessions.has(toDateStr(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    return streak;
  }, [historyLogs]);
}

// يحسب نسبة إنجاز اليوم الحالي بناءً على حالة المهام النشطة
export function useTodayProgress(tasks) {
  return useMemo(() => {
    const relevant = tasks.filter((t) => !t.isDeleted);
    const counts = {
      completed: relevant.filter((t) => t.status === 'completed').length,
      in_progress: relevant.filter((t) => t.status === 'in_progress').length,
      not_started: relevant.filter((t) => t.status === 'not_started').length,
    };
    const total = relevant.length;
    const percent = total === 0 ? 0 : Math.round((counts.completed / total) * 100);
    return { counts, total, percent };
  }, [tasks]);
}

// إجمالي ساعات التركيز المنجزة (لأوسمة الساعات)
export function useTotalFocusHours(historyLogs) {
  return useMemo(() => {
    const totalMinutes = historyLogs.reduce((sum, l) => sum + (l.minutes || 0), 0);
    return totalMinutes / 60;
  }, [historyLogs]);
}

// متوسط تقييم النجوم لهذا الأسبوع (مؤشر جودة التركيز)
export function useWeeklyFocusRating(historyLogs) {
  return useMemo(() => {
    const now = new Date();
    const weekAgo = new Date();
    weekAgo.setDate(now.getDate() - 7);
    const weekLogs = historyLogs.filter((l) => new Date(l.date) >= weekAgo && l.stars);
    if (weekLogs.length === 0) return null;
    const avg = weekLogs.reduce((sum, l) => sum + l.stars, 0) / weekLogs.length;
    return Math.round(avg * 10) / 10;
  }, [historyLogs]);
}
