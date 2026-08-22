// تنبيه المتصفح (Notification API) عند انتهاء وقت الاستراحة إن كان المستخدم غيّر التبويب

export function requestNotificationPermission() {
  if (!('Notification' in window)) return;
  if (Notification.permission === 'default') {
    Notification.requestPermission().catch(() => {});
  }
}

// يُطلق تنبيهاً فقط إن كانت الصفحة غير ظاهرة حالياً (التبويب مصغّر أو في الخلفية)،
// لأن الصوت الخفيف + الواجهة كافيان حين تكون الصفحة مفتوحة أمام المستخدم أصلاً
export function notifyIfHidden(title, body) {
  if (!('Notification' in window)) return;
  if (document.visibilityState !== 'hidden') return;
  if (Notification.permission !== 'granted') return;

  try {
    new Notification(title, { body, icon: '/icon-192.png', badge: '/icon-64.png' });
  } catch {
    // بعض المتصفحات (خصوصاً على الجوال) تتطلب Service Worker لعرض الإشعار
    navigator.serviceWorker?.getRegistration().then((reg) => {
      reg?.showNotification(title, { body, icon: '/icon-192.png', badge: '/icon-64.png' });
    });
  }
}
