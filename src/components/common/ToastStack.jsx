import React from 'react';
import { useApp } from '../../context/AppContext.jsx';

export default function ToastStack() {
  const { toasts } = useApp();
  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 items-center">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`px-5 py-3 rounded-xl shadow-lg text-white font-medium text-sm flex items-center gap-2 animate-toast-in
          ${t.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`}
        >
          <span>{t.type === 'success' ? '✅' : '⚠️'}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
