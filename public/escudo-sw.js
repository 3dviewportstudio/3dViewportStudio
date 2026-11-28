// Service worker: hace la app instalable y muestra una página propia sin conexión.
const C = 'escudo-v2';
self.addEventListener('install', (e) => e.waitUntil(caches.open(C).then((c) => c.add('/escudo-offline.html')).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) =>
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())),
);
self.addEventListener('fetch', (e) => {
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => caches.match('/escudo-offline.html')));
});
