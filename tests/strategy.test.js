const test = require('node:test'),
  assert = require('node:assert/strict');
const { strategy } = require('./apf/strategy');
const { validate, annotate } = require('./apf/evidence');
test('quests, locks, route diversity and repeated camp choices', () => {
  const plan = strategy('newcomer', 1);
  const s = { world: true, place: 'camp', visible: { locks: [{ main: true, text: 'Closed at night' }] } };
  const score = (p, a) => {
    let n = 0;
    p.rate(a, 0, (x) => (n += x));
    return n;
  };
  let p = plan(s, 'Find Brann');
  assert.equal(p.intent.target, 'Greyhold');
  assert.ok(score(p, { label: 'Rent a bed' }) > 0);
  const act = { label: 'Camp', kind: 'story' };
  for (let i = 0; i < 6; i++) plan(s, 'Find Brann').record(act);
  p = plan(s, 'Go to Saltmere');
  assert.equal(p.intent.chapter, 3);
  assert.ok(score(p, act) < 0);
  assert.ok(score(p, { label: 'Leave' }) > 0);
  assert.notEqual(p.intent.route, strategy('newcomer', 2)(s, '').intent.route);
});
test('promotion requires holdout gain without chapter regression', async () => {
  const old = { weights: {} },
    candidate = { weights: { trade: 1 } };
  for (const regress of [true, false]) {
    const state = { best: candidate, generation: 1, history: [{}] };
    const v = await validate(state, old, 91, async (seed, w) => ({
      score: w.trade || 0,
      audit: { h2End: regress && w.trade ? null : 30 },
    }));
    assert.equal(v.promoted, !regress);
    assert.equal(state.best, regress ? old : candidate);
    assert.deepEqual(
      v.samples.map((x) => x.seed),
      [91, 92],
    );
  }
});
test('farm evidence keeps costs separate from proceeds', () => {
  const r = {
    audit: {},
    log: [{ place: 'shop', actionId: 'shop|1|Sell', step: 1 }],
    notes: [{ type: 'farm', step: 2, choice: 1, from: 0 }],
    metrics: {
      events: [
        { step: 1, gold: -4 },
        { step: 2, gold: 6, goods: { salt: -1 } },
      ],
    },
  };
  annotate(r);
  assert.equal(r.notes[0].source.scene, 'shop');
  assert.deepEqual(r.notes[0].balance.gold, { spent: 4, gained: 6 });
  assert.equal(r.notes[0].balance['goods.salt'].spent, 1);
});
