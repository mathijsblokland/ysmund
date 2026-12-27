const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { mkdtempSync, readFileSync, rmSync, readdirSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { JSDOM } = require('jsdom');

test('Published artwork follows develop, including the images used by the game', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'ysmund-artwork-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const sync = join(__dirname, '../artwork/sync.mjs');
  execFileSync(process.execPath, [sync, '--publish', dir]);
  assert.deepEqual(readdirSync(dir).filter(name => name !== 'previews'), ['index.html']);
  const dom = new JSDOM(readFileSync(join(dir, 'index.html'), 'utf8'), {
    url: 'https://example.org/ysmund/artwork/#intro_beacon',
    runScripts: 'dangerously',
  });
  const w = dom.window;
  t.after(() => w.close());
  const byId = id => w.document.getElementById(id);
  assert.equal(byId('state').hidden, true);
  assert.equal(byId('statusText').textContent, 'In de game');
  assert.match(byId('edit').href, /edit\/develop\/artwork\/beeldproductie\.md#L\d+$/);
  const registry = {};
  require('node:vm').runInNewContext(readFileSync(join(__dirname, '../data/images.js'), 'utf8'), {window: registry});
  for (const [id, file] of Object.entries(registry.IMAGES)) {
    const row = [...w.document.querySelectorAll('.entry')].find(el => el.querySelector('.tiny').textContent === id + '.png');
    if (!row) continue;
    assert.equal(row.querySelector('img').src, 'https://example.org/ysmund/develop/' + file);
  }
  assert.equal(byId('art').querySelector('img').src, byId('full').href);
  byId('backdrop').click();
  assert.ok(byId('art').classList.contains('light'));
  byId('b2').click();
  assert.equal(w.location.hash, '#scene_arrival');
  byId('refs').querySelector('img').click();
  assert.equal(w.location.hash, '#intro_beacon');
  byId('filter').value = 'images';
  byId('filter').dispatchEvent(new w.Event('change'));
  assert.ok(byId('b1'));
  for (const entry of w.document.querySelectorAll('.entry')) assert.ok(entry.querySelector('img'));
});

test('Requests link to their own status row and support filtering by source and missing artwork', t => {
  const dir = mkdtempSync(join(tmpdir(), 'ysmund-requests-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const art = join(__dirname, '../artwork');
  execFileSync(process.execPath, [join(art, 'sync.mjs'), '--publish', dir]);
  const dom = new JSDOM(readFileSync(join(dir, 'index.html'), 'utf8'), {
    url: 'https://example.org/artwork/#item_miners_pie', runScripts: 'dangerously',
  });
  const w = dom.window;
  t.after(() => w.close());
  const get = id => w.document.getElementById(id);
  const name = 'nieuwe-beelden-recepten.md';
  const lines = readFileSync(join(art, name), 'utf8').split('\n');
  const line = lines.findIndex(s => s.startsWith('| 149 |')) + 1;
  assert.ok(get('edit').href.endsWith('/artwork/' + name + '#L' + line));
  assert.ok(get('b153'));
  get('source').value = name;
  get('source').dispatchEvent(new w.Event('change'));
  assert.ok(get('b149'));
  assert.equal(get('b148'), null);
  get('filter').value = 'missing';
  get('filter').dispatchEvent(new w.Event('change'));
  for (const entry of w.document.querySelectorAll('.entry')) assert.equal(entry.querySelector('img'), null);
});

test('A replacement preview leaves the game image available for comparison', t => {
  const { cpSync, mkdirSync, writeFileSync } = require('node:fs');
  const root = mkdtempSync(join(tmpdir(), 'ysmund-review-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const art = join(root, 'artwork');
  const site = join(root, 'site');
  mkdirSync(join(art, 'previews'), { recursive: true });
  for (const file of ['sync.mjs', 'sources.mjs', 'masterprompt.md', 'promptboek.html'])
    cpSync(join(__dirname, '../artwork', file), join(art, file));
  mkdirSync(join(root, 'data'));
  mkdirSync(join(root, 'images'));
  writeFileSync(join(root, 'data/images.js'), "window.IMAGES = { example: 'images/example.webp' };");
  writeFileSync(join(root, 'images/example.webp'), 'original');
  writeFileSync(join(art, 'previews/example.webp'), 'replacement');
  for (const status of ['Te herzien', 'Ter beoordeling']) {
    writeFileSync(join(art, 'beeldproductie.md'), [
      '| 01 | P1 | `example.png` | Scène | 16:9 | ' + status + ' | — |',
      '### 01 · Test', '', 'Scène · 16:9 · 1920 × 1080 px aanbevolen', '',
      '```text', 'example.png · 16:9 · transparent PNG', '', 'Test', '```',
    ].join('\n'));
    execFileSync(process.execPath, [join(art, 'sync.mjs'), '--publish', site]);
    const dom = new JSDOM(readFileSync(join(site, 'index.html'), 'utf8'), {
      url: 'https://example.org/artwork/#example', runScripts: 'dangerously',
    });
    t.after(() => dom.window.close());
    const doc = dom.window.document;
    const filter = doc.getElementById('filter');
    filter.value = status;
    filter.dispatchEvent(new dom.window.Event('change'));
    assert.equal(filter.value, status);
    assert.ok(doc.getElementById('b1'));
    assert.equal(doc.getElementById('game').textContent, 'In de game 1');
    const urls = [...doc.querySelectorAll('#art img')].map(img => img.getAttribute('src'));
    assert.equal(urls[0], '../develop/images/example.webp');
    if (status === 'Ter beoordeling') {
      assert.equal(urls[1], 'previews/example.webp');
      assert.equal(readFileSync(join(site, urls[1]), 'utf8'), 'replacement');
    } else assert.equal(urls.length, 1);
  }
});

test('The library shows why and since when a picture has to change, and when it was replaced', t => {
  const { cpSync, mkdirSync, writeFileSync } = require('node:fs');
  const root = mkdtempSync(join(tmpdir(), 'ysmund-revisions-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const art = join(root, 'artwork'), site = join(root, 'site'), log = join(art, 'herzieningen.md');
  mkdirSync(art); mkdirSync(join(root, 'data')); mkdirSync(join(root, 'images'));
  for (const file of ['sync.mjs', 'sources.mjs', 'masterprompt.md', 'promptboek.html']) cpSync(join(__dirname, '../artwork', file), join(art, file));
  writeFileSync(join(root, 'data/images.js'), "window.IMAGES = { example: 'images/example.webp' };");
  writeFileSync(join(root, 'images/example.webp'), 'original');
  writeFileSync(join(art, 'beeldproductie.md'), [
    '| 01 | P1 | `example.png` | Scène | 16:9 | Te herzien | — |', '### 01 · Test', '', 'Scène · 16:9 · 1920 × 1080 px aanbevolen', '',
    '```text', 'example.png · 16:9 · transparent PNG', '', 'Test', '```'].join('\n'));
  writeFileSync(log, '| Gevraagd | Beeld | Wat doen | Reden | Vervangen |\n| --- | --- | --- | --- | --- |\n| 2026-12-26 | `example` | Achtergrond | Er staat een toren te veel. | — |\n');
  const show = () => {
    execFileSync(process.execPath, [join(art, 'sync.mjs'), '--publish', site]);
    const dom = new JSDOM(readFileSync(join(site, 'index.html'), 'utf8'), { url: 'https://example.org/artwork/#example', runScripts: 'dangerously' });
    t.after(() => dom.window.close());
    return dom.window.document;
  };
  let doc = show();
  assert.match(doc.getElementById('revs').textContent, /Moet nog vervangen worden.*Er staat een toren te veel\..*gevraagd op 26 december 2026/);
  assert.match(doc.getElementById('b1').textContent, /Gevraagd 26 dec/);
  // the import puts the picture in the game: the request gets the day it was replaced
  execFileSync(process.execPath, ['--input-type=module', '-e', `import { loadSources } from ${JSON.stringify(require('node:url').pathToFileURL(join(art, 'sources.mjs')).href)}; console.log(loadSources().save(new Map([['example.png', 'In de game']]), '2027-01-03'));`]);
  assert.match(readFileSync(log, 'utf8'), /toren te veel\. \| 2027-01-03 \|/);
  doc = show();
  assert.match(doc.getElementById('revs').textContent, /Vervangen op 3 januari 2027/);
  assert.doesNotMatch(doc.getElementById('b1').textContent, /Gevraagd/);
});

test('Every picture that has to be revised says why', () => {
  const art = join(__dirname, '../artwork');
  const log = readFileSync(join(art, 'herzieningen.md'), 'utf8');
  for (const name of readdirSync(art).filter(n => n === 'beeldproductie.md' || n.startsWith('nieuwe-beelden-')))
    for (const [, f] of readFileSync(join(art, name), 'utf8').matchAll(/^\| \d+ \| P\d \| `(\w+)\.png` .*\| Te herzien \|/gm))
      assert.match(log, new RegExp('^\\| [\\d-]+ \\| `' + f + '` \\|.*\\| — \\|$', 'm'), f + ' has no open row in herzieningen.md');
});
