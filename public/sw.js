// The production build injects the content hash and hashed asset paths.
const CACHE = 'ig-friends-__BUILD__';

// Precache the app shell so the app opens offline.
const SHELL = ['/', '/index.html', '/manifest.webmanifest', '/icon-192.png', /* APP_ASSETS */];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('ig-friends-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Consume the OS share locally, outside analytics and the network cache.
  if (request.method === 'POST' && request.url === self.location.origin + '/share') {
    event.respondWith((async () => {
      const origin = request.headers.get('Origin');
      if ((origin && origin !== self.location.origin && origin !== 'null') ||
          request.headers.get('Sec-Fetch-Site') === 'cross-site') {
        return new Response('Invalid origin', { status: 403 });
      }
      const fields = await request.formData().catch(() => new FormData());
      const parts = ['url', 'text', 'title'].map(key => String(fields.get(key) || '').slice(0, 4096));
      const data = JSON.stringify(JSON.stringify(parts)).replaceAll('<', '\\u003c');
      return new Response(
        '<!doctype html><meta charset="utf-8"><script>try { sessionStorage.setItem("ig-share", ' +
        data + ') } finally { location.replace("/share") }</script>',
        { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store',
          'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'; frame-ancestors 'none'" } }
      );
    })());
    return;
  }

  // Only handle same-origin GETs. Let Google/Firebase API calls pass straight through.
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) {
    return;
  }

  // App shell / navigations: network-first, fall back to cached index when offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match('/index.html').then((r) => r || caches.match('/')))
    );
    return;
  }

  if (!new URL(request.url).pathname.startsWith('/assets/')) return;

  // Static assets: serve from cache if present, otherwise fetch and cache a copy.
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
