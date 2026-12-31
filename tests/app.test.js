// The game as an app on your phone (phase C3): a web app manifest, icons and an offline copy (sw.js).
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

test('the manifest names the game, opens full screen and has its icons', () => {
  const m = JSON.parse(read('manifest.webmanifest'));
  assert.equal(m.short_name, 'Ysmund'); assert.equal(m.display, 'standalone'); assert.equal(m.start_url, './');
  for (const i of m.icons) assert.ok(fs.existsSync(path.join(root, i.src.split('?')[0])), i.src);
  assert.deepEqual(m.icons.map(i => i.sizes).sort(), ['192x192', '512x512']);
});

test('index.html links the manifest and the iPhone icon, and registers the offline copy', () => {
  const h = read('index.html');
  assert.match(h, /<link rel="manifest" href="manifest.webmanifest">/);
  assert.match(h, /<link rel="apple-touch-icon" href="icons\/apple-touch-icon\.png(\?v=[0-9a-f]+)?">/);
  assert.ok(fs.existsSync(path.join(root, 'icons/apple-touch-icon.png')));
  assert.match(h, /serviceWorker\.register\("sw.js"\)/);
  assert.match(read('sw.js'), /addEventListener\('fetch'/);
});

test('GitHub Pages publishes the app files for main and develop', () => {
  const y = read('.github/workflows/pages.yml');
  assert.match(y, /node tools\/build\.mjs "\.\.\/built-\$src" \$flag/); assert.match(y, /flag=--develop/);
});

test('it behaves like an app: no zoom, no selecting text, except in the name field; the map and the tree keep their own gestures', () => {
  const h = read('index.html');
  assert.match(h, /user-scalable=no/); assert.match(h, /\*\{touch-action:pan-x pan-y\}/); assert.match(h, /body\{user-select:none/); assert.match(h, /input,textarea\{user-select:text/);
  for (const c of ['treepan', 'mapwrap']) assert.match(h, new RegExp(`\\.${c}\\{[^}]*touch-action:none`));
  assert.match(h, /<script src="js\/gestures\.js">/); assert.equal(JSON.parse(read('manifest.webmanifest')).orientation, 'portrait');
  const { game } = require('./game'), g = game().start(), d = g.w.document, fire = (t, el) => { const e = new g.w.Event(t, { bubbles: true, cancelable: true }); el.dispatchEvent(e); return e.defaultPrevented; };
  assert.ok(fire('gesturestart', d.body)); assert.ok(fire('selectstart', g.q('#app'))); assert.ok(fire('dragstart', g.q('#app')));
  const i = d.createElement('input'); d.body.appendChild(i); assert.ok(!fire('selectstart', i), 'you can still select your own name');
});

test('the fonts come with the game: no other site is asked for anything', () => {
  const h = read('index.html'), css = read('fonts/fonts.css');
  assert.match(h, /href="fonts\/fonts\.css"/); assert.doesNotMatch(h + css, /googleapis|gstatic/);
  for (const [, f] of css.matchAll(/url\(([^)]+)\)/g)) assert.ok(fs.existsSync(path.join(root, 'fonts', f)), f);
  for (const f of ['IM Fell English', 'Alegreya', 'Alegreya Sans SC']) assert.ok(css.includes(`font-family:'${f}'`), f);
});

test('the build for players: small pictures with a version, and the originals stay as they are', async () => {
  const os = require('os'), { execFileSync } = require('child_process'), sharp = require('sharp');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ysmund-build-')), out = path.join(dir, 'out');
  for (const d of ['js', 'data', 'fonts', 'icons', 'images']) fs.mkdirSync(path.join(dir, d));
  for (const f of ['index.html', 'manifest.webmanifest', 'sw.js', 'js', 'data']) fs.cpSync(path.join(root, f), path.join(dir, f), { recursive: true });
  const noise = (w, h) => sharp({ create: { width: w, height: h, channels: 3, background: '#345', noise: { type: 'gaussian', mean: 120, sigma: 40 } } }).webp({ quality: 95 }).toBuffer();
  fs.writeFileSync(path.join(dir, 'images/scene_a.webp'), await noise(1920, 1080)); fs.writeFileSync(path.join(dir, 'images/item_b.webp'), await noise(300, 300));
  fs.writeFileSync(path.join(dir, 'data/images.js'), "window.IMAGES = { scene_a: 'images/scene_a.webp', item_b: 'images/item_b.webp' };");
  const was = fs.readFileSync(path.join(dir, 'images/scene_a.webp'));
  const build = (...a) => execFileSync(process.execPath, [path.join(root, 'tools/build.mjs'), out, ...a], { env: { ...process.env, YSMUND_ROOT: dir }, encoding: 'utf8' });
  assert.match(build('--develop'), /2 made, 0 from the cache/);
  const js = f => fs.readFileSync(path.join(out, f), 'utf8'), v = js('data/images.js').match(/scene_a\.webp\?v=([0-9a-f]{8})'/)[1];
  assert.equal((await sharp(path.join(out, 'images/scene_a.webp')).metadata()).width, 1280); assert.equal((await sharp(path.join(out, 'images/item_b.webp')).metadata()).width, 300, 'never larger');
  assert.ok(fs.readFileSync(path.join(dir, 'images/scene_a.webp')).equals(was));
  assert.match(js('js/engine.js'), /'ysmund_dev_slot_'/); assert.match(js('index.html'), /<title>\[develop\] /); assert.match(js('manifest.webmanifest'), /Ysmund dev/);
  // The page fetches the whole game as one file, in the order of index.html, with a version that changes when the game does.
  const srcs = t => [...t.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]), one = srcs(js('index.html')), all = srcs(read('index.html')); assert.equal(one.length, 1); assert.match(one[0], /^game\.js\?v=[0-9a-f]{10}$/);
  const order = [...js('game.js').matchAll(/^\/\/ ((?:js|data)\/[\w./-]+\.js)$/gm)].map(m => m[1]).filter(f => all.includes(f)); assert.deepEqual([...new Set(order)], all); assert.match(js('game.js'), /ysmund_dev_slot_/); assert.ok(js('game.js').includes('scene_a.webp?v=' + v));
  // Only a changed picture gets a new version; the app build needs none.
  fs.writeFileSync(path.join(dir, 'images/item_b.webp'), await noise(310, 310)); assert.match(build(), /1 made, 1 from the cache/);
  assert.ok(js('data/images.js').includes('scene_a.webp?v=' + v)); assert.match(js('js/engine.js'), /'ysmund_slot_'/);
  build('--app'); assert.doesNotMatch(js('data/images.js'), /\?v=/); assert.ok(!fs.existsSync(path.join(out, 'sw.js')));
  fs.rmSync(dir, { recursive: true, force: true });
});

test('the offline copy: a picture with a version is fetched once, a new version replaces it, and an old one helps out offline', async () => {
  const kept = new Map(), strip = u => u.split('?')[0], on = {}; let asked = [], online = true;
  const res = body => ({ ok: true, body, clone() { return this; } });
  const cache = { match: async (r, o) => o && o.ignoreSearch ? [...kept].filter(([u]) => strip(u) === strip(r.url)).map(x => x[1])[0] : kept.get(r.url), put: async (r, x) => { kept.set(r.url, x); }, delete: async r => { for (const u of [...kept.keys()]) if (strip(u) === strip(r.url)) kept.delete(u); } };
  const ctx = { URL, Response: { error: () => 'error' }, location: { origin: 'https://x.test' }, caches: { open: async () => cache, match: async () => undefined }, fetch: async r => { asked.push(r.url); if (!online) throw new Error('offline'); return res(r.url); },
    self: { registration: { scope: 'https://x.test/ysmund/' }, addEventListener: (t, f) => { on[t] = f; }, skipWaiting() {}, clients: { claim() {} } } };
  require('vm').runInNewContext(read('sw.js'), ctx);
  const get = async f => { let r; const wait = []; on.fetch({ request: { method: 'GET', url: 'https://x.test/ysmund/' + f }, respondWith: p => { r = p; }, waitUntil: p => wait.push(p) }); const x = await r; await Promise.all(wait); return x.body || x; };
  await get('images/a.webp?v=1'); await get('images/a.webp?v=1'); assert.equal(asked.length, 1, 'once');
  await get('images/a.webp?v=2'); assert.equal(asked.length, 2); assert.deepEqual([...kept.keys()], ['https://x.test/ysmund/images/a.webp?v=2']);
  online = false; assert.match(await get('images/a.webp?v=3'), /v=2/); assert.equal(await get('images/b.webp?v=1'), 'error');
});

test('offline works after one visit: the copy fetches every script, style and font of the game by itself', async () => {
  const kept = new Map(), on = {}, dir = f => path.join(root, f === './' ? 'index.html' : f);
  const ctx = { URL, location: { origin: 'https://x.test' }, caches: { open: async () => ({ put: async (u, r) => { kept.set(u, r); } }) }, self: { registration: { scope: 'https://x.test/' }, addEventListener: (t, f) => { on[t] = f; }, skipWaiting() {}, clients: { claim() {} } },
    fetch: async f => { const ok = fs.existsSync(dir(f)), r = { ok, text: async () => fs.readFileSync(dir(f), 'utf8') }; r.clone = () => r; return r; } };
  require('vm').runInNewContext(read('sw.js'), ctx); let done; on.install({ waitUntil: p => { done = p; } }); await done;
  const want = ['./', 'fonts/fonts.css', ...[...read('index.html').matchAll(/<script src="([^"]+)"/g)].map(m => m[1])]; assert.ok(want.length > 15);
  for (const f of want) assert.ok(kept.has(f), f);
  assert.ok([...kept.keys()].filter(f => /^fonts\/.*-latin-.*woff2$/.test(f)).length >= 7, 'the fonts');
});

test('Cloudflare: each branch its own address, off until it is switched on, and no secrets in the repository', () => {
  const y = read('.github/workflows/cloudflare.yml'), cfg = s => JSON.parse(read(`hosting/${s}.json`));
  assert.match(y, /if: vars\.CLOUDFLARE == 'on'/); assert.match(y, /secrets\.CLOUDFLARE_API_TOKEN/);
  for (const s of ['play', 'test']) { assert.deepEqual(cfg(s).routes, [{ pattern: s + '.ysmund.app', custom_domain: true }]); assert.equal(cfg(s).assets.directory, '../built-' + s); assert.equal(cfg(s).account_id, undefined); }
});

test('all pictures on this phone: a switch in the menu fetches what is missing, goes on later, and off makes room again', async () => {
  const { game } = require('./game'), g = game().start(), w = g.w, kept = new Map(), asked = []; let down = false; const abs = u => new URL(u.url || u, 'https://ysmund.test/').href;
  g.q('#hMenu').click(); assert.equal(g.q('#prefpics'), null, 'no switch where the browser cannot keep them');
  w.caches = { open: async n => { assert.equal(n, 'ysmund-/'); return { match: async u => kept.get(abs(u)), put: async (u, r) => { kept.set(abs(u), r); }, keys: async () => [...kept.keys()].map(url => ({ url })), delete: async r => kept.delete(r.url) }; } };
  Object.defineProperty(w.navigator, 'serviceWorker', { value: { controller: {} } }); w.fetch = async u => { asked.push(u); if (down && asked.length > 9) throw new Error('offline'); return { ok: true }; };
  const open = () => { g.q('#menudone').click(); g.q('#hMenu').click(); return g.q('#prefpics'); }, rest = () => new Promise(r => setTimeout(r, 60)), all = new Set(Object.values(w.IMAGES)).size;
  kept.set('https://ysmund.test/js/engine.js', {}); down = true; open().click(); await rest(); assert.match(g.q('#prefpics').textContent, /Not finished/); assert.ok(kept.size < all);
  const before = kept.size - 1; asked.length = 0; down = false; w.dispatchEvent(new w.Event('online')); await rest();
  assert.equal(kept.size - 1, all); assert.equal(asked.length, all - before, 'only what was missing'); assert.match(g.q('#prefpics').textContent, /Everything is here/); assert.equal(g.q('#prefpics').getAttribute('aria-checked'), 'true');
  g.q('#prefpics').click(); await rest(); assert.deepEqual([...kept.keys()], ['https://ysmund.test/js/engine.js']); assert.match(g.q('#prefpics').textContent, /playing without a connection\.$/); w.PICTURES_MB = 39; assert.match(open().textContent, /connection\. 39 MB, best on Wi-Fi/); assert.deepEqual(g.errors, []);
});

test("What's new says which version brought it, and the newest entry is never ahead of the game", () => {
  const { game } = require('./game'), g = game({ 0: { ...JSON.parse(read('tests/saves/0.1.0/rogue-world.json')), slot: 0, v: 3 } }), N = g.w.NEWS, num = v => v.split('.').reduce((n, x) => n * 1000 + +x, 0);
  const V = N.filter(n => n.version); assert.ok(V.length >= 5); V.forEach((n, i) => { assert.match(n.version, /^\d+\.\d+\.\d+$/); if (i) assert.ok(num(n.version) <= num(V[i - 1].version), n.v); });
  assert.equal(N[0].version !== undefined, true, 'a new entry names its version'); assert.ok(num(N[0].version) <= num(g.w.VERSION));
  g.q('[data-load="0"]').click(); g.settle(); g.q('#hMenu').click(); g.q('#menunews').click(); assert.ok(g.q('#app').textContent.includes('Version ' + N[0].version + ' · ' + N[0].date));
  g.w.localStorage.setItem('ysmund_news', N[1].v); g.w.eval('title')(); assert.match(g.q('#app').textContent, /Since you last played/); assert.ok(g.q('#app').textContent.includes('Version ' + N[0].version)); assert.ok(!g.q('#app').textContent.includes(N[1].title));
});
