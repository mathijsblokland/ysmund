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
