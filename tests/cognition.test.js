const test = require('node:test'),
  assert = require('node:assert/strict');
const { notebook } = require('./apf/notebook');
test('Private knowledge expires, revises prices, links conversations and distinguishes city/day', () => {
  const see = notebook(),
    page = {
      goal: 'Find amber',
      facts: {
        city: 'Bay',
        side: 'Buy',
        clock: 'Day 2',
        prose: 'Mara says find amber.',
        locks: ['Need key'],
      },
      actions: [{ label: 'Tea', price: 3 }],
      ingredients: [{ name: 'Tin', have: 0, need: 1 }],
    };
  assert.equal(see(page).notes[0].npc, 'Mara');
  page.actions[0].price = 7;
  assert.equal(see(page).notes.at(-1).replaces, 'Tea 3');
  assert.equal(notebook()({}).notes.length, 0);
  assert.equal(
    see({ facts: { clock: 'Day 3' } }).notes.some((n) => n.kind === 'price'),
    false,
  );
  assert.equal(see({ facts: { clock: '2 nights left' } }).remaining, 2);
  assert.equal(see({}, 1).notes.length, 0);
});
const { deliberate } = require('./apf/deliberate');
test('Deadlines interrupt optional work and repeated failed actions temporarily park a plan', () => {
  const think = deliberate('merchant'),
    a = { label: 'Travel 3 days', type: 'choice' },
    s = { actions: [a], facts: { clock: '2 nights left' } };
  let t = think(s);
  assert.equal(t.plan.aim, 'quest');
  assert.ok(t.rate(a).bonus < 0);
  t.select(a);
  think(s).select(a);
  assert.ok(think(s).plan.paused);
  for (let i = 0; i < 7; i++) t = think(s);
  assert.ok(!t.plan.paused);
});
test('Only remembered sale quotes in a different town support arbitrage', () => {
  const think = deliberate('merchant'),
    offer = { label: 'Tea', price: 8, type: 'trade' };
  think({ facts: { city: 'Bay', side: 'Sell' }, actions: [offer] });
  const buy = { ...offer, price: 4 };
  const t = think({ facts: { city: 'Port', side: 'Buy', purse: '2' }, actions: [buy] });
  assert.equal(t.rate(buy).factors.arbitrage, 5);
  assert.ok(t.rate(buy).bonus < 0);
});
test('Attention varies reproducibly and repeated screens trigger boredom', () => {
  const make = require('./apf/temperament').temperament;
  const sample = (p) => Array.from({ length: 20 }, () => p({ actions: [] }));
  const a = sample(make('hasty', 8));
  assert.deepEqual(a, sample(make('hasty', 8)));
  assert.ok(a.at(-1).bored && a.some((t) => !t.read) && a.some((t) => t.read));
  assert.ok(a[0].span < make('strategist', 8)({ actions: [] }).span);
});
test('Inspector measures the executed choice, never the highest score by default', () => {
  const { measure, report } = require('./apf/inspection');
  const e = {
    step: 1,
    i: 1,
    gold: 9,
    perspective: { plan: {} },
    alternatives: ['gain', 'spend'].map((expect, index) => ({ index, assessment: { expect, evidence: [] } })),
  };
  measure(e, { gold: 10 });
  assert.equal(report([e]).miss, 1);
  assert.equal(report([{}]), undefined);
});
