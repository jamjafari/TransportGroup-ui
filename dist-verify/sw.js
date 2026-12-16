// ✅ سرویس‌ورکر اپ راننده و اپ دیسپچ: پوسته‌ی برنامه کش می‌شود، داده‌های /api هرگز کش نمی‌شوند؛ اعلان Web Push
const CACHE = 'batoro-driver-v3';
const SHELL = ['/', '/offline.html', '/manifest.webmanifest', '/dispatch.webmanifest', '/partner.webmanifest', '/favicon.svg', '/icons/icon-192.png', '/icons/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // داده‌های مالی/موقعیت هرگز از کش خوانده نمی‌شوند
  if (url.origin === self.location.origin && url.pathname.startsWith('/api')) return;

  // ناوبری: شبکه اول، در نبود شبکه آخرین پوسته یا صفحه‌ی آفلاین
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put('/', copy));
          return response;
        })
        .catch(async () => (await caches.match('/')) || caches.match('/offline.html')),
    );
    return;
  }

  // فایل‌های ایستا: کش اول، سپس شبکه و ذخیره‌ی نسخه‌ی تازه
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then((hit) => hit || fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })),
    );
  }
});

// ✅ اعلان پیام تازه (Web Push). محتوای اعلان را سرور رمزنگاری‌شده می‌فرستد.
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : '' };
  }
  event.waitUntil(
    self.registration.showNotification(data.title || 'Batoro', {
      body: data.body || '',
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: data.tag || 'message',
      renotify: true,
      dir: 'auto',
      data: { url: data.url || '/' },
    }),
  );
});

// لمس اعلان: پنجره‌ی باز همان اپ را به صفحه‌ی پیام می‌برد، وگرنه پنجره‌ی تازه باز می‌کند
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || '/', self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
      const sameApp = windows.find((client) => client.url.startsWith(self.location.origin));
      if (sameApp) return sameApp.focus().then(() => sameApp.navigate(target));
      return self.clients.openWindow(target);
    }),
  );
});
