import React, { useState } from 'react';
import { PackageOpen, RotateCcw, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { getIcon } from '../data/constants.js';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import NumberField from '../components/common/NumberField.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

export default function SparksArchive() {
  const { archivedTasks, restoreTaskNow, renewTask, hardDeleteTask } = useApp();
  const [activeTask, setActiveTask] = useState(null); // المهمة المضغوط عليها لعرض خيارات الاسترجاع
  const [renewDays, setRenewDays] = useState(0);
  const [confirmPermanentDelete, setConfirmPermanentDelete] = useState(null);

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-xl font-extrabold bg-gradient-to-l from-orange-600 to-amber-500 bg-clip-text text-transparent">
        مستودع الشرارات
      </h1>
      <p className="text-sm text-gray-400 mb-6">المهام المؤرشفة أو المنتهية، يمكنك استرجاعها أو حذفها نهائياً</p>

      {archivedTasks.length === 0 && (
        <EmptyState
          icon={PackageOpen}
          title="المستودع فارغ حالياً"
          description="أي مهمة تحذفها ستظهر هنا، ويمكنك استرجاعها في أي وقت"
        />
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {archivedTasks.map((task) => {
          const icon = getIcon(task.icon);
          return (
            <button
              key={task.id}
              onClick={() => { setActiveTask(task); setRenewDays(0); }}
              className="interactive-card rounded-2xl border-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#1a1d23] p-4 text-center hover:border-orange-300"
            >
              <span className="text-3xl block mb-2 grayscale">{icon.emoji}</span>
              <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">{task.name}</p>
            </button>
          );
        })}
      </div>

      {/* رسالة تأكيد الاسترجاع مع الخيارات */}
      {activeTask && (
        <div className="fixed inset-0 z-[90] bg-black/40 flex items-center justify-center p-4" onClick={() => setActiveTask(null)}>
          <div className="bg-white dark:bg-[#1a1d23] rounded-2xl shadow-2xl p-6 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-1">هل تريد استرجاع المهمة؟</h3>
            <p className="text-sm text-gray-500 mb-5">{activeTask.name}</p>

            <button
              onClick={() => { restoreTaskNow(activeTask.id); setActiveTask(null); }}
              className="w-full mb-3 py-3 rounded-xl bg-emerald-500 text-white font-medium flex items-center justify-center gap-2"
            >
              <RotateCcw size={16} /> إعادة تشغيل فورية لليوم
            </button>

            <div className="mb-3">
              <label className="block text-xs text-gray-500 mb-1.5">أو جدد التاريخ بعدد أيام جديد</label>
              <div className="flex gap-2">
                <NumberField
                  min={1} max={365}
                  value={renewDays}
                  onChange={setRenewDays}
                  placeholder="عدد الأيام"
                  className="flex-1 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5"
                />
                <button
                  onClick={() => {
                    const days = Number(renewDays);
                    if (!Number.isInteger(days) || days <= 0 || days > 365) return;
                    renewTask(activeTask.id, days);
                    setActiveTask(null);
                  }}
                  className="px-4 rounded-xl bg-orange-500 text-white font-medium"
                >
                  تجديد
                </button>
              </div>
            </div>

            <button
              onClick={() => { setConfirmPermanentDelete(activeTask); setActiveTask(null); }}
              className="w-full py-2.5 rounded-xl bg-red-50 text-red-500 font-medium text-sm flex items-center justify-center gap-2"
            >
              <Trash2 size={15} /> حذف نهائي من قاعدة البيانات
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmPermanentDelete}
        title="حذف نهائي"
        message="سيتم حذف هذه المهمة نهائياً ولا يمكن التراجع عن هذا الإجراء."
        confirmLabel="حذف نهائياً"
        danger
        onCancel={() => setConfirmPermanentDelete(null)}
        onConfirm={() => {
          hardDeleteTask(confirmPermanentDelete.id);
          setConfirmPermanentDelete(null);
        }}
      />
    </div>
  );
}
