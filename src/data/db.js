// ============================================================
// طبقة قاعدة بيانات المتصفح (localStorage)
// كل الدوال هنا معزولة في مكان واحد؛ لو رغبت لاحقاً بالانتقال إلى
// IndexedDB يكفي تعديل هذا الملف فقط دون المساس ببقية التطبيق.
// ============================================================

const KEYS = {
  TASKS: 'spark_tasks',           // المهام الأساسية (النشطة + المؤرشفة عبر isDeleted)
  HISTORY: 'spark_historyLogs',   // سجل الجلسات المستقلة (لا تُمس أبداً - يُستخدم لحساب الشعلة والـ Streak)
  DUMP: 'spark_dumpBrain',        // صندوق التفريغ الذهني
  META: 'spark_meta',             // بيانات عامة: آخر يوم فُتح فيه التطبيق، آخر نسبة إنجاز...
};

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// ---------------- Tasks ----------------
export const TasksDB = {
  getAll() {
    return read(KEYS.TASKS, []);
  },
  // المهام الظاهرة في الشاشة الرئيسية فقط (غير محذوفة منطقياً)
  getActive() {
    return this.getAll().filter((t) => !t.isDeleted);
  },
  // المهام المؤرشفة في مستودع الشرارات
  getArchived() {
    return this.getAll().filter((t) => t.isDeleted);
  },
  getById(id) {
    return this.getAll().find((t) => t.id === id) || null;
  },
  create(task) {
    const tasks = this.getAll();
    const newTask = {
      id: uid(),
      createdAt: new Date().toISOString(),
      isDeleted: false,
      status: 'not_started',
      elapsedSeconds: 0,
      breaksTaken: 0,
      ...task,
    };
    tasks.push(newTask);
    write(KEYS.TASKS, tasks);
    return newTask;
  },
  update(id, patch) {
    const tasks = this.getAll().map((t) => (t.id === id ? { ...t, ...patch } : t));
    write(KEYS.TASKS, tasks);
    return tasks.find((t) => t.id === id);
  },
  // حذف منطقي: تُنقل إلى مستودع الشرارات دون فقدان البيانات
  softDelete(id) {
    return this.update(id, { isDeleted: true, archivedAt: new Date().toISOString() });
  },
  // حذف نهائي من الذاكرة (فقط من داخل الأرشيف)
  hardDelete(id) {
    const tasks = this.getAll().filter((t) => t.id !== id);
    write(KEYS.TASKS, tasks);
  },
  // استرجاع فوري لليوم
  restoreNow(id) {
    return this.update(id, { isDeleted: false, status: 'not_started', elapsedSeconds: 0, restoredAt: new Date().toISOString() });
  },
  // تجديد التاريخ بعدد أيام جديد
  renew(id, newDaysCount) {
    return this.update(id, {
      isDeleted: false,
      status: 'not_started',
      elapsedSeconds: 0,
      daysCount: newDaysCount,
      renewedAt: new Date().toISOString(),
    });
  },
};

// ---------------- History Logs (سجل مستقل لا يُمس) ----------------
export const HistoryDB = {
  getAll() {
    return read(KEYS.HISTORY, []);
  },
  add(entry) {
    const logs = this.getAll();
    const newEntry = {
      id: uid(),
      date: new Date().toISOString().slice(0, 10), // YYYY-MM-DD
      createdAt: new Date().toISOString(),
      ...entry,
    };
    logs.push(newEntry);
    write(KEYS.HISTORY, logs);
    return newEntry;
  },
  getByDate(date) {
    return this.getAll().filter((l) => l.date === date);
  },
  getToday() {
    return this.getByDate(new Date().toISOString().slice(0, 10));
  },
};

// ---------------- Dump Brain ----------------
export const DumpDB = {
  getAll() {
    return read(KEYS.DUMP, []);
  },
  add(text) {
    const notes = this.getAll();
    const note = { id: uid(), text, createdAt: new Date().toISOString(), convertedToTask: false };
    notes.unshift(note);
    write(KEYS.DUMP, notes);
    return note;
  },
  remove(id) {
    write(KEYS.DUMP, this.getAll().filter((n) => n.id !== id));
  },
  markConverted(id) {
    write(KEYS.DUMP, this.getAll().map((n) => (n.id === id ? { ...n, convertedToTask: true } : n)));
  },
};

// ---------------- Meta (رسالة الصباح، آخر زيارة) ----------------
export const MetaDB = {
  get() {
    return read(KEYS.META, { lastOpenedDate: null, lastYesterdayPercent: null });
  },
  set(patch) {
    write(KEYS.META, { ...this.get(), ...patch });
  },
};

export { uid };
