import React from 'react';
import { Menu, Sun, Moon } from 'lucide-react';

const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'ماي', 'يونيو', 'يوليوز', 'غشت', 'شتنبر', 'أكتوبر', 'نونبر', 'دجنبر'];

function formatToday() {
  const d = new Date();
  return `${WEEKDAYS[d.getDay()]}، ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export default function Header({ onToggleSidebar, theme, onToggleTheme }) {
  return (
    // z-20 (أقل من الشريط الجانبي الذي هو z-50) لكي يمر الشريط الجانبي فوق التاريخ ويُبقي الشعار ظاهراً بجانبه
    <header className="flex items-center justify-between px-5 py-3 sticky top-0 z-20 bg-white/80 dark:bg-[#0f1115]/80 backdrop-blur border-b border-gray-100 dark:border-gray-800">
      {/* المجموعة الأولى في DOM RTL تظهر على اليمين: زر القائمة + التاريخ + زر المظهر */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleSidebar}
          aria-label="فتح القائمة الجانبية"
          className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition"
        >
          <Menu className="w-5 h-5 text-gray-700 dark:text-gray-200" />
        </button>
        <span className="hidden sm:block text-sm text-gray-500 font-medium">{formatToday()}</span>

        <button
          onClick={onToggleTheme}
          aria-label="تبديل المظهر"
          className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition"
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-amber-400" />
          ) : (
            <Moon className="w-5 h-5 text-gray-600" />
          )}
        </button>
      </div>

      {/* الشعار يظهر في اليسار ولا يُغطى عند فتح الشريط الجانبي */}
      <img src="/spark-flame-logo.png" alt="Spark" className="h-8 w-auto select-none" draggable={false} />
    </header>
  );
}
