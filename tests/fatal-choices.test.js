// A choice that ends your hero for good says so and asks first (issue #112). Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

const cases = [
  ['The Cold Heart', 'c2_heart', 'take its light', /Yes\. Take the light/, /No\. Pull your hands back/, 'c2_end_cold', () => { const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle(); Object.assign(g.S, { pendingCity: false, place: 'greyhold' }); g.S.quests.q_hollow = 'active'; return g; }],
  ['The Frost Lord', 'beacon', 'Keep the Sparkstone for yourself', /Yes\. Close your fist/, /No\. Open your hand/, 'end_frostlord', () => { const g = game().start({ cls: 'mage' }); g.S.items.sparkstone = 1; g.S.skills.arcana = 3; return g; }]
];
const press = (g, re) => { const b = g.all('#app .choice').find(x => re.test(x.textContent)); assert.ok(b, String(re)); b.click(); g.settle(); };

for (const [name, from, choice, yes, no, end, start] of cases) test(`${name}: you are told that it is the end, you can go back, and only a second yes ends it`, () => {
  const g = start().at(from), before = g.choices().length; assert.match(g.q('#app .prose').textContent, /Some choices here end a story for good\. Choose wisely\.$/); g.pick(choice); assert.equal(g.S.passed, undefined); assert.match(g.q('#app').textContent, /ends here\. This cannot be undone/);
  press(g, no); assert.equal(g.S.scene, from); assert.equal(g.choices().length, before, 'every choice is still there'); assert.equal(g.S.passed, undefined);
  g.pick(choice); press(g, yes); assert.equal(g.S.scene, end); assert.equal(g.S.passed.title, name); assert.ok(g.q('#restart')); assert.deepEqual(g.errors, []);
});

test('no choice in the story goes straight to an ending that a page before it does not announce', () => {
  // beacon_fall says that you will not get a third chance; silence_comes is no choice: the last night came and you have nothing.
  const g = game().start(), ok = new Set(['c2_take', 'beacon_keep', 'beacon_fall', 'silence_comes']), found = [];
  for (const ch of Object.values(g.w.CHAPTERS)) for (const [id, sc] of Object.entries(ch.scenes)) for (const c of sc.choices || []) for (const o of [c, c.ok, c.fail]) if (o && typeof o.go === 'string' && (ch.scenes[o.go] || {}).passed && !ok.has(id)) found.push(id + ' → ' + o.go);
  assert.deepEqual(found, []);
});

test('the page where such a choice waits warns you, without pointing at it', () => {
  const g = game().start(), C = Object.values(g.w.CHAPTERS), ends = new Set(), asks = new Set();
  for (const ch of C) for (const [id, sc] of Object.entries(ch.scenes)) if (sc.passed) ends.add(id);
  for (const ch of C) for (const [id, sc] of Object.entries(ch.scenes)) if ((sc.choices || []).some(c => ends.has(c.go) && /^Yes/.test(c.t))) asks.add(id);
  assert.equal(asks.size, 2); for (const ch of C) for (const [id, sc] of Object.entries(ch.scenes)) assert.equal(!!sc.fatal, (sc.choices || []).some(c => asks.has(c.go)), id);
});
