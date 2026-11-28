// Service worker mínimo: hace la app instalable y abre la pantalla sin conexión.
const C = 'escudo-v1';
self.addEventListener('install', (e) => e.waitUntil(caches.open(C).then((c) => c.add('/escudo')).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => caches.match('/escudo')));
});
