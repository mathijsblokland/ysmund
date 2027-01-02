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
  assert.equal(require('./apf/metrics').decisions, 'ba485b1705e1');
  const o = { start: 'world', steps: 12, seed: 123 };
  const r = await play(o);
  assert.deepEqual(
    r.log.map((x) => x.i),
    [12, 7, 3, 3, 9, 28, 9, 28, 9, 28, 4, 3],
  );
  const check = await repeat(r, { from: 0, step: 2 });
  assert.equal(check.rounds.length, 5);
  assert.equal(check.grade, 'Geen consistente winst');
  const drift = await repeat(r, { from: 0, step: 1 });
  assert.equal(drift.grade, 'Route wijkt af');
  assert.equal(drift.deviation.reason, 'Ander keuzemenu');
  assert.equal(drift.deviation.round, 1);
  assert.equal(drift.deviation.expected, r.log[0].actionId);
  assert.equal(check.checkpoint.recorded, true);
  const mismatch = await repeat({ ...r, farmStarts: { 0: { state: { gold: 999 } } } }, { from: 0, step: 2 });
  assert.equal(mismatch.deviation.reason, 'Spelstatus');
  assert.equal(mismatch.rounds.length, 0);
  await assert.rejects(repeat(r, { from: 0, step: 2 }, 4));
  const ref = await play({ ...o, mode: 'reference' });
  assert.deepEqual(
    ref.log.map((x) => x.i),
    [3, 3, 8, 7, 9, 28, 9, 28, 9, 28, 4, 3],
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
test('A saved journal restores a real menu loop without replaying its prefix', async () => {
  const { open } = require('./apf/driver');
  const hash = (x) =>
    require('node:crypto').createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 24);
  const options = { start: 'world', seed: 123, fate: 456, realStart: true };
  const initial = await open(options);
  const save = JSON.parse(initial.serialize());
  await initial.close();
  const driver = await open(options, save);
  try {
    let screen = await driver.read();
    const log = [{ after: hash(screen) }];
    const start = JSON.parse(driver.serialize());
    for (const id of ['quests', 'story']) {
      const i = screen.actions.findIndex((a) => a.ref === id);
      const a = screen.actions[i];
      const e = {
        step: log.length + 1,
        place: screen.place,
        i,
        choices: screen.actions.length,
        action: a.label,
        actionId: [screen.place, a.ref, a.label].join('|'),
      };
      await driver.click(i);
      screen = await driver.read();
      log.push({ ...e, after: hash(screen) });
    }
    const result = await repeat(
      { options, metrics: require('./apf/metrics'), farmStarts: { 1: start }, log },
      { from: 1, step: 3 },
    );
    assert.equal(result.checkpoint?.restored, true);
    assert.equal(result.rounds.length, 5);
  } finally {
    await driver.close();
  }
});
