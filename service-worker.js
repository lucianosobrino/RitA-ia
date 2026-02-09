// service-worker.js - PWA offline support for Chef Spesa
const CACHE_NAME = 'chefspesa-v1';
const URLS_TO_CACHE = [
  '/',
  '/index.html',
  '/site.webmanifest',
  '/ChefSpesa.png?v=4',
  '/help.html',
  '/apikey.html',
  // Add other static assets if needed
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(URLS_TO_CACHE);
    })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      return response || fetch(event.request);
    })
  );
});
