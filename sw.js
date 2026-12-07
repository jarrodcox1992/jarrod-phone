// Offline shell for the Jarrod phone app. App files are served from the cache and
// refreshed in the background; DeepSeek requests always go to the network.
const CACHE = 'jarrod-app-v1';
const SHELL = [
  './', 'index.html', 'style.css', 'responsive.css', 'phone.css', 'phone.js', 'logo.png',
  'ui-manager.js', 'renderer.js', 'preload.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'web/app-bridge.js', 'web/tt-policy.js', 'web/vendor/purify.min.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const hit = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then((res) => {
      if (res && res.ok) cache.put(e.request, res.clone());
      return res;
    }).catch(() => null);
    return hit || (await fresh) || new Response('Offline', { status: 503 });
  }));
});
