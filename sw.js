// The game as an app on your phone: this keeps a copy of the game, so it also opens without a connection.
// Network first (except pictures): online you always get the newest version; offline you get the last copy you played.
// Every copy of the game (main and /develop/) keeps its own cache.
const CACHE = 'ysmund-' + new URL(self.registration.scope).pathname;
// On the first visit the page is already loaded before this copy starts, so it fetches the game itself: the page, and
// every script, style and font that it names. If that fails, the copy fills up while you play.
async function keepGame() {
  const c = await caches.open(CACHE), page = await fetch('./'); if (!page.ok) return;
  const html = await page.clone().text(); await c.put('./', page);
  const files = [...html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^":]+)"/g)].map(m => m[1]);
  await Promise.all(files.map(async f => { const res = await fetch(f); if (!res.ok) return; const css = /\.css$/.test(f) ? await res.clone().text() : ''; await c.put(f, res);
    await Promise.all([...css.matchAll(/url\(([\w.-]+-latin-\d+-\w+\.woff2)\)/g)].map(m => { const u = f.replace(/[^/]*$/, '') + m[1]; return fetch(u).then(r => r.ok && c.put(u, r)); })); }));
}
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(keepGame().catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;   // the account and your heroes online: never kept here, always asked again
  // A copy of the game in a deeper folder (the test version) looks after itself.
  if (url.origin === location.origin && !url.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  // A picture or the game itself with a version (?v=, tools/build.mjs) never changes: the kept copy is enough, nothing is fetched again.
  // A new version takes the place of the old one. Without a connection an older version is better than none.
  if (url.origin === location.origin && url.searchParams.has('v') && /\.(webp|png|jpe?g|svg|js)$/.test(url.pathname)) {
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
