// A hero as a file: out, back in, and nothing dangerous along the way.
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');
const plain = o => JSON.parse(JSON.stringify(o));
const world = () => { const g = game().start({ race: 'felari', cls: 'rogue', name: 'Mirre' }).at('chapter_end', s => { s.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle(); return g; };
const store = (g, i) => JSON.parse(g.w.localStorage.getItem('ysmund_slot_' + i));
// Choose a file on the title screen.
async function choose(g, text) { const inp = g.q('#heroin'), f = { size: text.length, text: () => Promise.resolve(text) }; Object.defineProperty(inp, 'files', { value: [f], configurable: true }); inp.dispatchEvent(new g.w.Event('change')); await new Promise(r => setImmediate(r)); }

test('a hero goes into a file and comes back the same, on a phone that has never seen the game', async () => {
  for (const g of [game().start({ name: 'Åse' }), world()]) {
    g.q('#hMenu').click(); let file; g.w.SAVEFILE.hand = async (name, text) => { file = { name, text }; return 'saved'; };
    g.q('#menucopy').click(); await new Promise(r => setImmediate(r));
    assert.match(file.name, /^Ysmund (Åse|Mirre) level \d+\.json$/); assert.match(g.q('#overlay').textContent, /Your hero is in a file/);
    const old = plain(g.S), h = game(); await choose(h, file.text);
    assert.match(h.q('#overlay').textContent, /is back/); h.q('#nok').click(); assert.ok(!h.q('#overlay').classList.contains('on'));
    h.q('[data-load="0"]').click(); h.settle();
    for (const k of ['name', 'race', 'cls', 'level', 'xp', 'gold', 'hp', 'items', 'skills', 'perks', 'quests', 'time', 'place', 'gear', 'flags', 'mem']) assert.deepEqual(plain(h.S[k] ?? null), old[k] ?? null, k);
    assert.deepEqual(h.errors, []);
  }
});

test('it never replaces a hero: the first empty journal, or a clear no', async () => {
  const text = game().w.SAVEFILE.pack(plain(world().S)), a = plain(game().start({ name: 'Een' }).S);
  const g = game({ 0: a }); await choose(g, text); assert.equal(store(g, 0).name, 'Een'); assert.equal(store(g, 1).name, 'Mirre'); assert.equal(store(g, 1).slot, 1);
  const full = game({ 0: a, 1: { ...a, slot: 1 }, 2: { ...a, slot: 2 } }); await choose(full, text); assert.match(full.q('#overlay').textContent, /No empty journal/); for (const i of [0, 1, 2]) assert.equal(store(full, i).name, 'Een');
});

test('files that are not a hero, damaged or too new are refused with a reason', () => {
  const F = game().w.SAVEFILE, good = plain(world().S), pack = h => JSON.stringify({ game: 'ysmund', format: 1, hero: h });
  assert.ok(F.read(pack(good)).hero);
  for (const t of ['', 'hello', '[]', '{}', '{"game":"other","hero":{}}', 'null']) assert.equal(F.read(t).error, 'notours', t);
  assert.equal(F.read(JSON.stringify({ game: 'ysmund', format: 2, hero: good })).error, 'newer'); assert.equal(F.read(pack({ ...good, v: 5 })).error, 'newer');
  for (const bad of [{ race: 'orc' }, { race: 'toString' }, { cls: null }, { level: 'x' }, { level: 99 }, { gold: null }, { scene: 'nowhere' }, { perks: ['nope'] }, { items: 3 }, { name: '' }, { pile: null }]) assert.equal(F.read(pack({ ...good, ...bad })).error, 'broken', JSON.stringify(bad));
});

test('a file cannot bring code into the game', async () => {
  const good = plain(world().S), evil = '<img src=x onerror="window.HACKED=1">';
  Object.assign(good, { name: 'Bad<b>' , arrival: `<p>Hello</p>${evil}<script>window.HACKED=1</script><b onclick="x">b</b>`, notes: [evil] });
  good.flags = JSON.parse(`{"outcome":"The True Light","${'x<svg onload=1>'}":true,"__proto__":{"hacked":1}}`);
  const g = game(), r = g.w.SAVEFILE.read(JSON.stringify({ game: 'ysmund', format: 1, hero: good })).hero;
  assert.equal(r.arrival, '<p>Hello</p>&lt;img src=x onerror="window.HACKED=1">&lt;script>window.HACKED=1&lt;/script>&lt;b onclick="x">b</b>');
  assert.ok(!Object.keys(r.flags).some(k => /<svg/.test(k))); assert.equal({}.hacked, undefined); assert.equal(r.flags.hacked, undefined);
  await choose(g, JSON.stringify({ game: 'ysmund', format: 1, hero: good })); g.q('#nok').click(); g.q('[data-load="0"]').click(); g.settle();
  assert.equal(g.q('#app img[src="x"]'), null); assert.equal(g.w.HACKED, undefined);
});

test('a journal of a newer version is never thrown away by an older game, and its place is not given to a new hero', () => {
  const a = plain(game().start({ name: 'Nieuw' }).S), g = game({ 0: { ...a, v: 5 }, 1: { ...a, v: 2 } });
  assert.equal(store(g, 0).name, 'Nieuw', 'kept'); assert.equal(g.w.localStorage.getItem('ysmund_slot_1'), null, 'too old to read: removed, as before');
  assert.equal(g.q('[data-new]').dataset.new, '1'); assert.match(g.q('#app').textContent, /made by a newer version/);
});

test('when the phone is full the game says so once', () => {
  const g = game().start(), P = Object.getPrototypeOf(g.w.localStorage), set = P.setItem; P.setItem = () => { throw new Error('QuotaExceededError'); };
  g.q('#hMenu').click(); g.q('#menuquit').click(); assert.match(g.q('#overlay').textContent, /not being saved/);
  P.setItem = set;
});

test('every hero has a number of its own, that stays with the hero', async () => {
  const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/, F = game().w.SAVEFILE;
  assert.equal(new Set(Array.from({ length: 500 }, F.newId)).size, 500); for (let i = 0; i < 50; i++) assert.match(F.newId(), ID);
  const a = plain(game().start({ name: 'Een' }).S), b = plain(game().start({ name: 'Een' }).S); assert.match(a.uid, ID); assert.notEqual(a.uid, b.uid);
  // An old hero gets one on opening, and keeps it.
  const old = plain(a); delete old.uid; const g = game({ 0: old }); g.q('[data-load="0"]').click(); g.settle(); const id = g.S.uid; assert.match(id, ID);
  g.q('#hMenu').click(); g.q('#menuquit').click(); assert.equal(store(g, 0).uid, id); g.q('[data-load="0"]').click(); g.settle(); assert.equal(g.S.uid, id);
  // The same hero on another phone; a second hero on the phone where the first still lives.
  const other = game(); await choose(other, F.pack(a)); assert.equal(store(other, 0).uid, a.uid);
  await choose(other, F.pack(a)); assert.match(store(other, 1).uid, ID); assert.notEqual(store(other, 1).uid, a.uid); assert.equal(store(other, 0).uid, a.uid);
  // A number that is not one is not taken over.
  await choose(other, F.pack({ ...a, uid: 'x' })); assert.match(store(other, 2).uid, ID);
});
