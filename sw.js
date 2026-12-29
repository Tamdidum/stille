// Keeps a copy of the game on the device so it opens without internet.
// Uses the newest files when online, and the saved copy when offline or slow.
const CACHE = 'stille';
const FILES = ["./", "art.js", "art2.js", "art3.js", "art4.js", "engine.js", "font-500.woff2", "font-700.woff2", "font-900.woff2", "game.js", "index.html", "manifest.webmanifest", "meta.js", "photo.js", "icon-180.png", "icon-512.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), saved = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    e.waitUntil(net.catch(() => {}));
    if (!saved) return net.catch(() => new Response('', { status: 504 }));
    return Promise.race([net.then(r => r.ok ? r : r.status === 404 ? r : saved).catch(() => saved), new Promise(ok => setTimeout(ok, 2500, saved))]);
  })());
});
