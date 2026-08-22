import React from 'react';

const BOXES = [
  { key: 'completed', label: 'مكتملة', color: 'text-emerald-500', bg: 'bg-emerald-50', ring: 'ring-emerald-300', dot: 'bg-emerald-500' },
  { key: 'in_progress', label: 'في طور الإنجاز', color: 'text-orange-500', bg: 'bg-orange-50', ring: 'ring-orange-300', dot: 'bg-orange-500' },
  { key: 'not_started', label: 'غير مكتملة', color: 'text-red-500', bg: 'bg-red-50', ring: 'ring-red-300', dot: 'bg-red-500' },
];

export default function StatsFilters({ counts, activeFilter, onFilterChange }) {
  return (
    <div className="flex flex-col gap-2.5 w-full">
      {BOXES.map((b) => {
        const isActive = activeFilter === b.key;
        return (
          <button
            key={b.key}
            onClick={() => onFilterChange(isActive ? null : b.key)}
            className={`flex items-center justify-between rounded-xl px-4 py-2.5 transition ${b.bg}
            ${isActive ? `ring-2 ${b.ring}` : ''} hover:brightness-95`}
          >
            <span className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${b.dot}`} />
              <span className="text-xs font-medium text-gray-600">{b.label}</span>
            </span>
            <span className={`text-xl font-extrabold ${b.color}`}>{counts[b.key] || 0}</span>
          </button>
        );
      })}
    </div>
  );
}
