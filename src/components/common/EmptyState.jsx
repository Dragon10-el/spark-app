import React from 'react';

// حالة فارغة موحدة: أيقونة كبيرة شبه شفافة + عنوان + وصف اختياري،
// بدل النص الرمادي البسيط، لإحساس أدفأ للمستخدم بدل الفراغ.
export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6">
      <div className="relative mb-4 animate-float-soft">
        <div className="absolute inset-0 rounded-full bg-orange-200/30 dark:bg-orange-500/10 blur-2xl" />
        <Icon className="relative w-20 h-20 text-orange-300 dark:text-orange-400/40" strokeWidth={1.3} />
      </div>
      <h3 className="font-bold text-gray-600 dark:text-gray-200 mb-1">{title}</h3>
      {description && <p className="text-sm text-gray-400 max-w-xs">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
