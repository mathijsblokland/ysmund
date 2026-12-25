// Demo feedback F: no bad names (English, Dutch, German, French, and hate words anywhere).
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

test('bad names are refused, also with tricks; ordinary names pass', () => {
  const H = game().w.H;
  for (const n of ['kanker', 'K4NK3R', 'k.a.n.k.e.r', 'kaaanker', 'Teringlijer', 'fuckface', 'f u c k', 'Adolf Hitler', 'scheiße', 'connard', 'b1tch', 'Shit Happens']) assert.ok(H.badName(n), n);
  for (const n of ['Ylva', 'Rurik', 'Cassandra', 'Dickens', 'Analise', 'Sterling', 'Peter', 'Nazira', 'Homer', 'Mathijs', 'Fatima', 'Sven', 'Hancock', 'Assia', 'Snickers', 'Cockburn']) assert.ok(!H.badName(n), n);
});

test('character creation will not start with a bad name, and says why', () => {
  const g = game(); g.q('[data-new]').click(); g.q('#iskip').click();
  for (let i = 0; i < 3; i++) g.q('#cnext').click();
  g.type('Kankerlijer'); g.q('#go').click();
  assert.match(g.q('#app').textContent, /That name is not allowed here/);
  assert.equal(g.S, null);
  g.type('Ylva'); g.q('#go').click(); assert.ok(g.S && g.S.name === 'Ylva');
});

test('an event shows its own picture once it exists, and its place until then', () => {
  const g = game().start(); g.S.flags = g.S.flags || {};
  delete g.w.IMAGES.event_snowball;   // as if it has not been made yet
  g.at('ev_snowball');
  assert.ok(g.q('img[src*="scene_ysmund_square"]'), 'the picture of the square, for now');
  g.w.IMAGES.event_snowball = 'images/event_snowball.webp';
  g.at('ev_snowball');
  assert.ok(g.q('img[src*="event_snowball"]'), 'its own picture');
  assert.equal(g.q('img[src*="scene_ysmund_square"]'), null);
});

test('every event has a request in an artwork request file', () => {
  const fs = require('fs'), path = require('path');
  const dir = path.join(__dirname, '..', 'artwork');
  const md = fs.readdirSync(dir).filter(f => /^nieuwe-beelden-.*\.md$/.test(f)).map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
  const g = game(); const ids = [];
  for (const k in g.w.CHAPTERS) for (const id in g.w.CHAPTERS[k].scenes) if (/^(ev|wv)_/.test(id)) ids.push('event_' + id.replace(/^(ev|wv)_/, ''));
  for (const f of ids) assert.match(md, new RegExp('`' + f + '\\.png`'), f);
});
