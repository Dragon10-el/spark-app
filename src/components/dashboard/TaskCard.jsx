import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { getIcon, STATUS_META } from '../../data/constants.js';

export default function TaskCard({ task, onEdit, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const icon = getIcon(task.icon);
  const meta = STATUS_META[task.status] || STATUS_META.not_started;

  return (
    <div
      className={`interactive-card relative rounded-3xl border-2 ${meta.border} ${meta.bg} p-4 shadow-sm hover:shadow-md cursor-pointer`}
      onClick={() => navigate(`/task/${task.id}`)}
    >
      {/* زر النقاط الثلاث */}
      <div className="absolute top-3 left-3" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={() => setMenuOpen((o) => !o)}
          className="w-8 h-8 rounded-full hover:bg-white/70 dark:hover:bg-black/20 flex items-center justify-center text-gray-500 dark:text-gray-300"
          aria-label="خيارات المهمة"
        >
          <MoreVertical className="w-4.5 h-4.5" size={18} />
        </button>
        {menuOpen && (
          <div className="absolute top-9 left-0 bg-white dark:bg-[#20232b] rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden w-32 z-20">
            <button
              onClick={() => { setMenuOpen(false); onEdit(task); }}
              className="w-full text-right px-4 py-2.5 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2 text-emerald-600"
            >
              <Pencil size={15} /> تعديل
            </button>
            <button
              onClick={() => { setMenuOpen(false); onDelete(task); }}
              className="w-full text-right px-4 py-2.5 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2 text-red-500"
            >
              <Trash2 size={15} /> حذف
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col items-center text-center gap-2 pt-2">
        <span className="text-4xl">{icon.emoji}</span>
        <h3 className="font-bold text-gray-800 dark:text-gray-100">{task.name}</h3>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {task.durationHours || 0} ساعات {task.durationMinutes || 0} دقائق
        </span>
        <span className={`text-xs font-semibold ${meta.text}`}>{meta.label}</span>
      </div>
    </div>
  );
}
