import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, CalendarClock, CalendarDays, Brain, Award, Target, Archive, X } from 'lucide-react';

const LINKS = [
  { to: '/', label: 'الشاشة الرئيسية', Icon: Home },
  { to: '/schedule', label: 'الجدول اليومي', Icon: CalendarClock },
  { to: '/log', label: 'سجل وتقويم الإنجاز', Icon: CalendarDays },
  { to: '/dump', label: 'صندوق التفريغ الذهني', Icon: Brain },
  { to: '/badges', label: 'لوحة الأوسمة والإنجازات', Icon: Award },
  { to: '/focus', label: 'مؤشر جودة التركيز', Icon: Target },
  { to: '/archive', label: 'مستودع الشرارات', Icon: Archive },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {/* خلفية معتمة عند فتح القائمة على الجوال */}
      {open && (
        <div className="fixed inset-0 bg-black/30 z-40 md:hidden" onClick={onClose} />
      )}

      <aside
        className={`fixed top-0 right-0 h-full bg-white dark:bg-[#14161b] border-l border-gray-100 dark:border-gray-800 shadow-xl z-50
        transition-all duration-300 ease-in-out overflow-hidden
        ${open ? 'w-72' : 'w-0'}`}
      >
        <div className="w-72 p-5 flex flex-col gap-2 h-full">
          <div className="flex items-center justify-between mb-4">
            <span className="font-bold text-lg">القائمة</span>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
              <X className="w-5 h-5" />
            </button>
          </div>

          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition interactive-card
                ${isActive ? 'bg-orange-50 dark:bg-orange-500/15 text-orange-600 dark:text-orange-400' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'}`
              }
            >
              <l.Icon className="w-5 h-5" strokeWidth={1.8} />
              <span>{l.label}</span>
            </NavLink>
          ))}
        </div>
      </aside>
    </>
  );
}
