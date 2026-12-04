// Bump the version when changing app-shell files in a future release.
const CACHE_PREFIX = 'yapping-roulette-app-shell-';
const CACHE_NAME = CACHE_PREFIX + 'v2';
const APP_FILES = [
  './', './index.html', './style.css', './app.js?v=topics-20261204', './state.js?v=topics-20261204', './topics.js?v=topics-20261204',
  './manifest.webmanifest', './assets/favicon.svg', './assets/favicon-32.png',
  './assets/apple-touch-icon.png', './assets/app-icon-192.png', './assets/app-icon-512.png',
  './assets/oswald-bold.ttf', './assets/golos.ttf', './assets/golos-bold.ttf',
  './assets/caveat-bold.ttf', './assets/yapper.webp'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
    .map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone());
        return response;
      } catch {
        return await cache.match(request) || await cache.match('./index.html') || Response.error();
      }
    })());
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  })());
});
