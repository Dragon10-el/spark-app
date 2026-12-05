import React, { useState, useMemo } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useStreak, useTodayProgress } from '../hooks/useStreak.js';
import StatsFilters from '../components/dashboard/StatsFilters.jsx';
import ProgressCircle from '../components/dashboard/ProgressCircle.jsx';
import TaskCard from '../components/dashboard/TaskCard.jsx';
import FlameSection from '../components/dashboard/FlameSection.jsx';
import TaskFormModal from '../components/modals/TaskFormModal.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

export default function Dashboard() {
  const { tasks, historyLogs, deleteTask } = useApp();
  const [filter, setFilter] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [confirmDeleteTask, setConfirmDeleteTask] = useState(null);

  const { counts, percent } = useTodayProgress(tasks);
  const streak = useStreak(historyLogs);

  const visibleTasks = useMemo(
    () => (filter ? tasks.filter((t) => t.status === filter) : tasks),
    [tasks, filter]
  );

  return (
    <div className="max-w-3xl mx-auto px-4 pb-24">
      {/* زر الإضافة */}
      <div className="flex justify-end my-4">
        <button
          onClick={() => { setEditingTask(null); setModalOpen(true); }}
          className="w-12 h-12 rounded-2xl bg-gradient-to-l from-orange-500 to-amber-400 text-white shadow-lg shadow-orange-200 dark:shadow-orange-900/30 flex items-center justify-center"
          aria-label="إضافة مهمة جديدة"
        >
          <Plus className="w-6 h-6" strokeWidth={2.5} />
        </button>
      </div>

      {/* لوحة المؤشرات */}
      <section className="bg-white dark:bg-[#1a1d23] rounded-3xl shadow-sm p-5 mb-6">
        <div className="flex items-center gap-4">
          <StatsFilters counts={counts} activeFilter={filter} onFilterChange={setFilter} />
          <ProgressCircle percent={percent} />
        </div>
      </section>

      {/* كروت المهام */}
      <section className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
        {visibleTasks.length === 0 && (
          <div className="col-span-full">
            <EmptyState
              icon={Sparkles}
              title="لا توجد مهام بعد"
              description="اضغط على زر + في الأعلى لإضافة أول مهمة لك وابدأ إشعال شرارتك اليوم"
            />
          </div>
        )}
        {visibleTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onEdit={(t) => { setEditingTask(t); setModalOpen(true); }}
            onDelete={(t) => setConfirmDeleteTask(t)}
          />
        ))}
      </section>

      {/* قسم الشعلة والتفاعل */}
      <section className="bg-white dark:bg-[#1a1d23] rounded-3xl shadow-sm">
        <FlameSection percent={percent} streakDays={streak} />
      </section>

      <TaskFormModal open={modalOpen} onClose={() => setModalOpen(false)} editingTask={editingTask} />

      <ConfirmDialog
        open={!!confirmDeleteTask}
        title="حذف المهمة"
        message="سيتم نقل هذه المهمة إلى مستودع الشرارات، يمكنك استرجاعها لاحقاً."
        confirmLabel="نقل إلى الأرشيف"
        danger
        onCancel={() => setConfirmDeleteTask(null)}
        onConfirm={() => {
          deleteTask(confirmDeleteTask.id);
          setConfirmDeleteTask(null);
        }}
      />
    </div>
  );
}
