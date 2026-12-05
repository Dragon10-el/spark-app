import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { TasksDB, HistoryDB, DumpDB, uid } from '../data/db.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [tasks, setTasks] = useState(() => TasksDB.getActive());
  const [archivedTasks, setArchivedTasks] = useState(() => TasksDB.getArchived());
  const [historyLogs, setHistoryLogs] = useState(() => HistoryDB.getAll());
  const [dumpNotes, setDumpNotes] = useState(() => DumpDB.getAll());
  const [toasts, setToasts] = useState([]);

  // ------- حالة التأثيرات الاحتفالية -------
  // celebrateTask: تساقط أوراق ملونة قصير عند إنهاء مهمة واحدة بحالة "مكتملة"
  // celebrateDay: شاشة احتفال كاملة تظهر فقط عند إكمال كل مهام اليوم فعلياً
  const [celebrateTask, setCelebrateTask] = useState(false);
  const [celebrateDay, setCelebrateDay] = useState(false);

  // ------- إعادة التحميل من قاعدة البيانات بعد أي عملية -------
  const refreshTasks = useCallback(() => {
    setTasks(TasksDB.getActive());
    setArchivedTasks(TasksDB.getArchived());
  }, []);

  const refreshHistory = useCallback(() => {
    setHistoryLogs(HistoryDB.getAll());
  }, []);

  const refreshDump = useCallback(() => {
    setDumpNotes(DumpDB.getAll());
  }, []);

  // ------- إشعارات عصرية (نجاح / فشل) -------
  const pushToast = useCallback((message, type = 'success') => {
    const id = uid();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  // ------- عمليات المهام -------
  const addTask = useCallback((data) => {
    try {
      const t = TasksDB.create(data);
      refreshTasks();
      pushToast('تمت إضافة المهمة بنجاح', 'success');
      return t;
    } catch (e) {
      pushToast('حدث مشكل أثناء الحفظ', 'error');
      return null;
    }
  }, [refreshTasks, pushToast]);

  const editTask = useCallback((id, patch) => {
    try {
      TasksDB.update(id, patch);
      refreshTasks();
      pushToast('تم تعديل المهمة بنجاح', 'success');
    } catch (e) {
      pushToast('حدث مشكل أثناء التعديل', 'error');
    }
  }, [refreshTasks, pushToast]);

  const deleteTask = useCallback((id) => {
    TasksDB.softDelete(id);
    refreshTasks();
    pushToast('تم نقل المهمة إلى مستودع الشرارات', 'success');
  }, [refreshTasks, pushToast]);

  const restoreTaskNow = useCallback((id) => {
    TasksDB.restoreNow(id);
    refreshTasks();
    pushToast('تم استرجاع المهمة', 'success');
  }, [refreshTasks, pushToast]);

  const renewTask = useCallback((id, days) => {
    TasksDB.renew(id, days);
    refreshTasks();
    pushToast('تم تجديد تاريخ المهمة', 'success');
  }, [refreshTasks, pushToast]);

  const hardDeleteTask = useCallback((id) => {
    TasksDB.hardDelete(id);
    refreshTasks();
    pushToast('تم حذف المهمة نهائياً', 'success');
  }, [refreshTasks, pushToast]);

  // ------- إنهاء جلسة مؤقت وتسجيلها -------
  const finishSession = useCallback((taskId, sessionData) => {
    HistoryDB.add({ taskId, ...sessionData });
    TasksDB.update(taskId, {
      // status قد تصل مباشرة من صفحة المراجعة (3 حالات)، وإلا نرجع للسلوك القديم كاحتياط
      status: sessionData.status || (sessionData.completed ? 'completed' : 'not_started'),
      elapsedSeconds: 0,
    });
    refreshHistory();
    refreshTasks();

    // التأثيرات الاحتفالية تُطلق فقط عند إكمال مهمة فعلياً عبر هذا المسار،
    // وليس عند أي عملية أخرى (كحذف/أرشفة مهمة) قد ترفع نسبة الإنجاز صدفة إلى 100%.
    if (sessionData.completed) {
      setCelebrateTask(true);
      setTimeout(() => setCelebrateTask(false), 2600);

      // نتحقق فوراً (قراءة مباشرة من قاعدة البيانات) إن كانت هذه آخر مهمة متبقية اليوم
      const active = TasksDB.getActive();
      const total = active.length;
      const completedCount = active.filter((t) => t.status === 'completed').length;
      if (total > 0 && completedCount === total) {
        setCelebrateDay(true);
        setTimeout(() => setCelebrateDay(false), 6000);
      }
    }
  }, [refreshHistory, refreshTasks]);

  const dismissDayCelebration = useCallback(() => setCelebrateDay(false), []);

  // ------- صندوق التفريغ الذهني -------
  const addDumpNote = useCallback((text) => {
    DumpDB.add(text);
    refreshDump();
  }, [refreshDump]);

  const removeDumpNote = useCallback((id) => {
    DumpDB.remove(id);
    refreshDump();
  }, [refreshDump]);

  const value = useMemo(() => ({
    tasks, archivedTasks, historyLogs, dumpNotes, toasts,
    celebrateTask, celebrateDay, dismissDayCelebration,
    refreshTasks, refreshHistory, refreshDump,
    addTask, editTask, deleteTask, restoreTaskNow, renewTask, hardDeleteTask,
    finishSession, addDumpNote, removeDumpNote, pushToast,
  }), [tasks, archivedTasks, historyLogs, dumpNotes, toasts,
      celebrateTask, celebrateDay, dismissDayCelebration,
      refreshTasks, refreshHistory, refreshDump,
      addTask, editTask, deleteTask, restoreTaskNow, renewTask, hardDeleteTask,
      finishSession, addDumpNote, removeDumpNote, pushToast]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp يجب أن يُستعمل داخل AppProvider');
  return ctx;
}
