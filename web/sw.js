/* Minimal service worker: caches the shell so the app opens offline.
 *
 * Deliberately NEVER caches API responses. Coin balances, task feeds and
 * verification results must always be read live from the server — a stale
 * cached balance or task list would show users numbers that don't match the
 * database, and a cached feed could hand out a task whose slots are gone.
 */
// Bump this on every deploy that changes a shell file, or activate() will not
// evict the old entries and returning visitors keep the previous app.js offline.
const CACHE = 'instabooster-shell-v13';
const SHELL = [
  './',
  './index.html',
  './app.js?v=15',
  './i18n.js?v=3',   // MUST be cached: app.js calls the global t() on every render
  './manifest.json',
  './favicon-192.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
      // Tell every open tab that a new version is live so it can reload itself.
      // Without this the user keeps the old app until they manually hard-refresh.
      .then(() => self.clients.matchAll({ type: 'window' }))
      .then(cs => cs.forEach(c => c.postMessage({ type: 'sw-updated', cache: CACHE })))
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Same-origin GETs only. Anything crossing to the API host goes straight to the network.
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;

  // The navigation request (index.html) is network-FIRST with no cache write on
  // success, because index.html is what points at the versioned app.js. A stale
  // copy pins the browser to old code no matter how many times app.js is bumped —
  // which is exactly how a fixed OAuth bug kept reproducing for the user.
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).catch(() => caches.match('./index.html'))
    );
    return;
  }
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
