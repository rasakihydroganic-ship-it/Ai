const CACHE = 'nada-shell-v1';
const SHELL = ['./index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

// Only cache-serve our own app-shell files; let everything else (YouTube, API calls) go straight to network.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.origin === self.location.origin && SHELL.some((f) => url.pathname.endsWith(f.replace('./', '')))) {
    e.respondWith(caches.match(e.request).then((cached) => cached || fetch(e.request)));
  }
});
