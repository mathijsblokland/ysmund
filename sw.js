// The game as an app on your phone: this keeps a copy of the game, so it also opens without a connection.
// Network first (except pictures): online you always get the newest version; offline you get the last copy you played.
// Every copy of the game (main and /develop/) keeps its own cache.
const CACHE = 'ysmund-' + new URL(self.registration.scope).pathname;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // A copy of the game in a deeper folder (the test version) looks after itself.
  if (url.origin === location.origin && !url.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  // A picture with a version (?v=, tools/build.mjs) never changes: the kept copy is enough, nothing is fetched again.
  // A new version takes the place of the old one. Without a connection an older version is better than none.
  if (url.origin === location.origin && url.searchParams.has('v') && /\.(webp|png|jpe?g|svg)$/.test(url.pathname)) {
    return e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(req); if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res && res.ok) { const copy = res.clone(); e.waitUntil(c.delete(req, { ignoreSearch: true }).then(() => c.put(req, copy)).catch(() => {})); }
        return res;
      } catch (err) { return (await c.match(req, { ignoreSearch: true })) || Response.error(); }
    }));
  }
  // Pictures without one: the kept copy at once, and a fresh one fetched in the background for the next time.
  if (url.origin === location.origin && /\.(webp|png|jpe?g|svg)$/.test(url.pathname)) {
    const fresh = fetch(req).then(res => { if (res && res.ok) { const copy = res.clone(); return caches.open(CACHE).then(c => c.put(req, copy)).then(() => res); } return res; });
    e.waitUntil(fresh.catch(() => {}));
    return e.respondWith(caches.open(CACHE).then(c => c.match(req)).then(hit => hit || fresh));
  }
  e.respondWith(fetch(req).then(res => {
    if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req).then(hit => hit || (req.mode === 'navigate' ? caches.match('./') : undefined))));
});
