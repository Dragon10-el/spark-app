// تسجيل الـ Service Worker لتفعيل العمل بدون اتصال (Offline) ودعم PWA كامل
export function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // فشل التسجيل لا يجب أن يوقف التطبيق - يستمر العمل عادياً عبر الشبكة فقط
    });
  });
}
