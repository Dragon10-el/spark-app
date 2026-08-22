import React from 'react';
import { getIcon } from '../../data/constants.js';

export default function PreStartScreen({ task, onStart }) {
  const icon = getIcon(task.icon);
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-6">
      <span className="text-7xl mb-4">{icon.emoji}</span>
      <h2 className="text-2xl font-extrabold text-gray-800 dark:text-gray-100 mb-2">{task.name}</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-8">
        المدة المخصصة: {task.durationHours || 0} ساعة {task.durationMinutes || 0} دقيقة
      </p>
      <button
        onClick={onStart}
        className="px-10 py-4 rounded-2xl bg-gradient-to-l from-orange-500 to-amber-400 text-white font-bold text-lg shadow-lg shadow-orange-200 hover:scale-105 transition"
      >
        🚀 ابدأ الانطلاقة
      </button>
    </div>
  );
}
