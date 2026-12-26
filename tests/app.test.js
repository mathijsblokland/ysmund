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
  assert.match(y, /manifest\.webmanifest sw\.js/); assert.match(y, /cp -r "\$src\/icons"/);
  assert.match(y, /Ysmund dev/);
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
