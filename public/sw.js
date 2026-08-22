// Service Worker بسيط لدعم العمل بدون اتصال (Offline)
// بما أن كل بيانات Spark تُحفظ في localStorage، الهدف هنا فقط تخزين "قشرة" التطبيق
// (HTML/CSS/JS) لكي يُفتح التطبيق ويعمل حتى بدون إنترنت.

const CACHE_NAME = 'spark-shell-v1';
const APP_SHELL = ['/', '/index.html', '/manifest.json'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// استراتيجية: الشبكة أولاً، وإن فشلت (بدون اتصال) نرجع للنسخة المخزنة في الكاش،
// مع تحديث الكاش تلقائياً بأي استجابة ناجحة من الشبكة (Stale-while-revalidate مبسّطة)
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return; // لا نتدخل في طلبات خارجية (مثل الخطوط)

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      })
      .catch(() =>
        caches.match(event.request).then((cached) => cached || caches.match('/index.html'))
      )
  );
});
