// The image pipeline: a PNG in artwork/inbox becomes a linked WebP in images/ with its status updated.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');

function sandbox() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ysmund-art-'));
  for (const d of ['artwork', 'data', 'js', 'images'].filter((x) => fs.existsSync(path.join(ROOT, x)))) fs.cpSync(path.join(ROOT, d), path.join(dir, d), { recursive: true, filter: (s) => !s.includes(path.join('artwork', 'inbox', '')) });
  // sharp and its parts, without jsdom (the script then skips running the test suite inside the sandbox)
  const nm = path.join(dir, 'node_modules');
  fs.mkdirSync(nm);
  for (const e of fs.readdirSync(path.join(ROOT, 'node_modules'))) if (e !== 'jsdom' && !e.startsWith('.')) fs.symlinkSync(path.join(ROOT, 'node_modules', e), path.join(nm, e));
  fs.mkdirSync(path.join(dir, 'artwork', 'inbox'), { recursive: true });
  return dir;
}
const png = async (file, w, h) => {
  const sharp = require('sharp');
  await sharp({ create: { width: w, height: h, channels: 4, background: { r: 40, g: 60, b: 90, alpha: 0.8 } } }).png().toFile(file);
};
const run = (dir, ...a) => execFileSync(process.execPath, [path.join(dir, 'artwork', 'beelden-naar-pr.mjs'), ...a], { cwd: dir, encoding: 'utf8' });

test('a PNG in the inbox becomes a linked image with status "In de game"', async () => {
  const dir = sandbox();
  await png(path.join(dir, 'artwork', 'inbox', 'scene_greyhold.png'), 2400, 1350);
  const out = run(dir, '--zonder-git');
  assert.match(out, /scene_greyhold\.(webp|png)/);
  const img = fs.readdirSync(path.join(dir, 'images')).find((f) => f.startsWith('scene_greyhold.'));
  assert.ok(img, 'image written');
  const meta = await require('sharp')(path.join(dir, 'images', img)).metadata();
  assert.equal(meta.width, 1920, 'downscaled to the recommended size');
  const js = fs.readFileSync(path.join(dir, 'data', 'images.js'), 'utf8');
  assert.match(js, new RegExp(`scene_greyhold: 'images/${img}'`));
  const list = fs.readFileSync(path.join(dir, 'artwork', 'beeldproductie.md'), 'utf8');
  assert.match(list, /`scene_greyhold\.png` \| Scène \| 16:9 \| In de game \|/);
  assert.ok(fs.existsSync(path.join(dir, 'artwork', 'inbox', 'verwerkt', 'scene_greyhold.png')), 'original moved out of the inbox');
  execFileSync(process.execPath, [path.join(dir, 'artwork', 'sync.mjs'), '--check']);
});

test('unknown names and wrong ratios are skipped, proef changes nothing', async () => {
  const dir = sandbox();
  await png(path.join(dir, 'artwork', 'inbox', 'not_in_list.png'), 100, 100);
  await png(path.join(dir, 'artwork', 'inbox', 'race_human.png'), 1000, 1000);
  await png(path.join(dir, 'artwork', 'inbox', 'item_firepot.png'), 512, 512);
  const before = fs.readFileSync(path.join(dir, 'data', 'images.js'), 'utf8');
  const out = run(dir, '--proef');
  assert.match(out, /not_in_list\.png overgeslagen/);
  assert.match(out, /race_human\.png overgeslagen: .*3:4/);
  assert.ok(fs.readdirSync(path.join(dir, 'artwork', 'inbox', 'proef')).some((f) => f.startsWith('item_firepot.')));
  assert.equal(fs.readFileSync(path.join(dir, 'data', 'images.js'), 'utf8'), before);
  assert.ok(fs.existsSync(path.join(dir, 'artwork', 'inbox', 'item_firepot.png')), 'proef keeps the original');
});

test('an event picture fills its card: opaque goes in, transparent edges do not', async () => {
  const dir = sandbox(), sharp = require('sharp'), inbox = path.join(dir, 'artwork', 'inbox');
  await sharp({ create: { width: 1920, height: 1080, channels: 3, background: '#28405a' } }).png().toFile(path.join(inbox, 'event_gh_cart.png'));
  await png(path.join(inbox, 'event_gh_toll.png'), 1920, 1080);
  const out = run(dir, '--proef');
  assert.match(out, /✓ event_gh_cart\./); assert.doesNotMatch(out, /event_gh_cart.*geen transparantie/);
  assert.match(out, /event_gh_toll\.png overgeslagen: .*hele vlak/);
});

test('the prompt book: event prompts ask for a full-bleed picture, and every prompt with people checks the hands', () => {
  const { JSDOM } = require('jsdom'), errors = [];
  const vc = new (require('jsdom').VirtualConsole)(); vc.on('jsdomError', e => { if (!/Not implemented/.test(e.message)) errors.push(e.message); });
  const open = hash => new JSDOM(fs.readFileSync(path.join(ROOT, 'artwork', 'promptboek.html'), 'utf8'), { runScripts: 'dangerously', virtualConsole: vc, url: 'https://example.test/artwork/#' + hash, beforeParse: w => { w.matchMedia = () => ({ matches: false, addEventListener() {} }); w.Element.prototype.scrollIntoView = () => {}; } }).window.document;
  const read = (hash, kort) => { const d = open(hash); if (kort) d.getElementById('short').click(); return d.getElementById('prompt').textContent; };
  for (const kort of [false, true]) { const t = read('event_gh_cart', kort); assert.match(t, /event_gh_cart\.png · 16:9 · opaque full-bleed PNG, no border/); assert.match(t.slice(-420), /count the fingers/); }
  assert.match(read('event_gh_cart'), /## Hands and bodies/);
  assert.doesNotMatch(read('item_firepot', true), /count the fingers/);
  assert.match(read('scene_arrival', true), /transparent PNG/);
  assert.deepEqual(errors, []);
});
