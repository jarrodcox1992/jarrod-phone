// Offline shell for the Jarrod phone app. App files are served from the cache and
// refreshed in the background; DeepSeek requests always go to the network.
const CACHE = 'jarrod-app-v30';
const SHELL = [
  './', 'index.html', 'style.css', 'responsive.css', 'phone.css', 'polish.css', 'wake-word.js', 'phone.js', 'logo.png',
  'ui-manager.js', 'renderer.js', 'preload.js', 'manifest.webmanifest', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png',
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

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/version.json') || url.pathname === '/version.json') {
    e.respondWith(fetch(e.request, { cache: 'no-store' }));
    return;
  }
  const fresh = caches.open(CACHE).then((cache) =>
    fetch(e.request).then((res) => {
      if (res && res.ok) return cache.put(url.origin + url.pathname, res.clone()).then(() => res);
      return res;
    }).catch(() => null)
  );
  e.waitUntil(fresh);
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const hit = await cache.match(e.request, { ignoreSearch: true });
    return hit || (await fresh) || new Response('Offline', { status: 503 });
  }));
});
