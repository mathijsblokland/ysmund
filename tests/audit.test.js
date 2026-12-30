const test = require('node:test'),
  assert = require('node:assert/strict');
const { schedule, parse } = require('./apf/nightly');
const { review, paired } = require('./apf/benchmark');
const { motives } = require('./apf/motives');
const { outcomes } = require('./apf/outcomes');
const { targeted } = require('./apf/reproduce');
test('audit holds out two disjoint series and pairs all four policies', () => {
  const m = parse([
    '--audit',
    '--seed',
    '63000',
    '--workers',
    'auto',
    '--performance',
    'max',
    '--hours',
    '0.5',
    '--steps',
    '1500',
  ]);
  const jobs = schedule(m, 0, 'merchant');
  assert.equal(jobs.length, 104);
  const seeds = new Set(jobs.slice(0, 24).map((x) => x.seed));
  for (let i = 24; i < jobs.length; i += 4) {
    const group = jobs.slice(i, i + 4);
    assert.deepEqual(
      group.map((r) => r.mode),
      ['baseline', 'veteran', 'champion', 'reference'],
    );
    assert.ok(
      group.every((r) => r.seed === group[0].seed && r.series === group[0].series && !seeds.has(r.seed)),
    );
    seeds.add(group[0].seed);
  }
  assert.equal(jobs.filter((r) => r.series === 'apart').length, 40);
});
test('remember observed harbour, wait for the dark, preserve alternate motives', () => {
  const plan = motives('merchant', 0),
    obj = 'Row out to Skerry Point on a dark night';
  const screen = (place, ...actions) => ({
    world: true,
    place,
    actions: actions.map((label) => ({ label })),
  });
  const rate = (p, label, more = {}) => {
    let score = 0;
    p.rate({ label, ...more }, (v) => (score += v));
    return score;
  };
  let p = plan(screen('w_ysmund', 'Go to the harbour'), '');
  assert.ok(rate(p, 'Trade at market') > rate(p, 'Story', { main: true }));
  p = plan(screen('w_saltmere', 'Travel'), obj);
  assert.equal(p.intent.destination, 'Skerry Point');
  assert.ok(rate(p, 'Ysmund') > rate(p, 'Saltmere'));
  p = plan(
    { ...screen('port'), visible: { locks: [{ text: 'Row out to Skerry Point Only on a dark night' }] } },
    obj,
  );
  assert.ok(p.intent.wait);
  p = plan(screen('beacon'), obj);
  assert.ok(rate(p, 'Wait here until nightfall') > rate(p, 'Sleep'));
  p.record({ label: 'Wait here until nightfall' });
  assert.ok(plan(screen('town'), obj).intent.night);
  assert.ok(rate(plan(screen('port', 'Row out to Skerry Point'), obj), 'Row out to Skerry Point') > 0);
});
test('terminal chapter is logged with choice and no continuation bonus', () => {
  function score(terminal, persona) {
    const e = { step: 1, kind: 'story', state: 'test', action: 'take', reward: 0 };
    const r = {
      options: { persona },
      log: [e],
      journey: {},
      research: { milestones: {} },
      metrics: { events: [] },
    };
    outcomes(r, {})(
      { city: 'test', chapters: [2], passed: terminal ? 'The end' : null, passedChapter: 2 },
      e,
    );
    return [r.audit, e];
  }
  const [a, e] = score(true, 'strategist');
  assert.equal(a.h2Continued, false);
  assert.equal(a.terminal.choice, 1);
  assert.equal(e.failureState, 'test');
  assert.ok(e.reward < score(false, 'strategist')[1].reward);
  assert.equal(score(true, 'explorer')[1].failureState, undefined);
});
test('incomplete pairs excluded, same seed not three distinct confirmations', () => {
  const row = {
    audit: { series: 'apart', stall: { objective: 'Wait' } },
    mode: 'baseline',
    seed: 1,
    notes: [],
    persona: 'a',
  };
  const rows = [
    row,
    { ...row, mode: 'veteran', journey: { firstTrade: {} } },
    { ...row, seed: 2 },
    { ...row, seed: 3 },
  ];
  const b = review(rows);
  assert.equal(b.pairs[0].trade.n, 1);
  assert.equal(b.pairs[0].trade.up, 1);
  assert.equal(b.stalls.length, 1);
  assert.equal(review(rows.slice(0, 2)).stalls.length, 0);
  const c = paired([0, 0, 0]);
  assert.ok(c.low < 0 && c.high > 0);
});
test('replays cover XP and gold even when profitable trades dominate', () => {
  const rows = ['gold', 'gold', 'xp'].map((k) => ({ notes: [{ type: 'farm', [k]: 5 }] }));
  assert.ok(targeted(rows, 2).includes(rows[2]));
});

test('automatic regression comparison matches the benchmark and separates limits from stalls', () => {
  const { compatible, compare } = require('./apf/health');
  const a = { start: 'new', steps: 1500, seed: 63000, audit: true };
  assert.ok(compatible(a, { ...a, build: 'updated' }));
  for (const change of [{ seed: 817321 }, { start: 'world' }, { steps: 750 }, { audit: false }])
    assert.equal(compatible(a, { ...a, ...change }), false);
  const old = { ...a, stop: 'einde', journey: { end: {} }, audit: {} };
  const limit = { ...old, stop: 'limiet', journey: {} };
  const result = compare([old], [limit]);
  assert.equal(result.limitH1.avg, 1);
  assert.equal(result.stalled.avg, 0);
  assert.equal(compare([old], [{ ...limit, audit: { stall: {} } }]).stalled.avg, 1);
  assert.equal(compare([old], [{ ...limit, audit: undefined }]).stalled, undefined);
});
