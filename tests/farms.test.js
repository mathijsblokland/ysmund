const test = require('node:test');
const assert = require('node:assert/strict');
const { worth, change, windowReport, annotate } = require('./apf/farms');
const { repeat, verdict } = require('./apf/repeat');
const { play } = require('./aiplay');
const state = { gold: 5, xp: 2, hp: 3, day: 1, phase: 3 };
const event = (a, b, action, step) => ({ step, action, flow: change(a, b) });
test('APF 113–115 selling stock is not a quest payout', () => {
  const a = { ...state, goods: { salt: 1 }, cost: { salt: 4 } };
  const b = { ...state, gold: 10 };
  const c = { ...b, gold: 90, day: 2, phase: 0 };
  const report = windowReport([event(a, b, 'sell', 1), event(b, c, 'guild', 2)]);
  assert.equal(report.wealth, 81);
  assert.equal(report.phases, 1);
  assert.equal(report.spent['goods.salt'], 1);
  assert.deepEqual(
    report.sources.map((x) => x.gold),
    [5, 80],
  );
  assert.equal(report.grade, 'Gemengde inkomsten');
  assert.equal(worth({ ...a, cost: {} }), null);
});
test('APF 116–118 distinguish discovery, cost, recurring XP and empty returns', () => {
  const result = (b) =>
    verdict(Array(5).fill(windowReport([event(state, { ...state, xp: 4, ...b }, 'Run for it', 1)])));
  assert.equal(result({ flags: { wenna: 1 }, recipes: { oilskin: 1 } }), 'Voortgang gewijzigd');
  assert.equal(result({ hp: 2 }), 'Herhaalbaar met kosten of onzekerheid');
  assert.equal(result({ xp: 2 }), 'Geen consistente winst');
  assert.equal(result({}), 'Herhaalbaar zonder gemeten kosten');
});
test('APF 119 voluntary activity needs evidence and cannot mask a stall', () => {
  const e = {
    intent: { detour: true },
    flow: change(state, { ...state, goods: { salt: 1 }, cost: { salt: 2 } }),
  };
  const r = { stop: 'limiet', notes: [], audit: {}, log: [e, e] };
  annotate(r);
  assert.equal(r.audit.activity, 'Actief vrij spel');
  r.audit.stall = {};
  annotate(r);
  assert.equal(r.audit.activity, 'Mogelijke stagnatie');
  r.audit = {};
  r.log = [];
  annotate(r);
  assert.equal(r.audit.activity, 'Onbeslist');
});
test('APF 120 freeze pre-instrumentation decisions and repeat a genuine UI loop', async () => {
  assert.equal(require('./apf/metrics').decisions, 'fa4a9f2fa7a2');
  const o = { start: 'world', steps: 12, seed: 123 };
  const r = await play(o);
  assert.deepEqual(
    r.log.map((x) => x.i),
    [12, 7, 3, 3, 5, 3, 3, 4, 3, 4, 3, 4],
  );
  const check = await repeat(r, { from: 0, step: 2 });
  assert.equal(check.rounds.length, 5);
  assert.equal(check.grade, 'Geen consistente winst');
  assert.equal((await repeat(r, { from: 0, step: 1 })).grade, 'Route wijkt af');
  await assert.rejects(repeat(r, { from: 0, step: 2 }, 4));
  const ref = await play({ ...o, mode: 'reference' });
  assert.deepEqual(
    ref.log.map((x) => x.i),
    [3, 3, 8, 7, 5, 3, 4, 3, 4, 3, 4, 3],
  );
});
test('flight XP survives a level change while remaining an unverified signal', () => {
  const r = {
    audit: {},
    notes: [],
    log: [1, 2].map((step) => ({
      step,
      place: 'mine',
      day: 13,
      level: step,
      action: 'Draw a card',
      flow: { ...change(state, { ...state, xp: 4 }), priorChoice: 'Run for it' },
    })),
  };
  annotate(r);
  assert.equal(r.notes.length, 1);
  assert.equal(r.notes[0].evidence.net.xp, 2);
  assert.equal(r.notes[0].evidence.grade, 'Ongeverifieerd');
});
