const STATIC_CACHE = 'bentostila-static-v3';
const DATA_CACHE = 'bentostila-data-v3';
const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './bento.png',
  './icon-192.png',
  './icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  const validCaches = new Set([STATIC_CACHE, DATA_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => (validCaches.has(key) ? Promise.resolve() : caches.delete(key)))
        )
      )
      .then(() => self.clients.claim())
  );
});

async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request, { cache: 'no-cache' });
    if (response && response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch (err) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw err;
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  const networkPromise = fetch(request)
    .then((response) => {
      if (response && response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => null);

  return cached || (await networkPromise) || Response.error();
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Never intercept cross-origin calls (Firebase Auth, Firestore, Google avatars, etc.)
  if (url.origin !== self.location.origin) return;

  // NetworkFirst for study data JSONs so newly published questions and essays appear immediately
  if (
    url.pathname.endsWith('/data/questoes.json') ||
    url.pathname.endsWith('questoes.json') ||
    url.pathname.endsWith('/data/redacoes.json') ||
    url.pathname.endsWith('redacoes.json')
  ) {
    event.respondWith(networkFirst(request, DATA_CACHE));
    return;
  }

  // NetworkFirst for HTML navigations so auto-updated bundles take effect quickly
  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, STATIC_CACHE));
    return;
  }

  // StaleWhileRevalidate for hashed JS/CSS, fonts, icons, and manifest
  event.respondWith(staleWhileRevalidate(request, STATIC_CACHE));
});
