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
const { quality } = require('./apf/quality');
test('Holdout compares only paired seeds, detecting train leakage, duplicates and divergent effects', () => {
  const rows = [];
  for (let seed = 0; seed < 12; seed++)
    for (const mode of ['baseline', 'reference'])
      rows.push({
        mode,
        seed,
        audit: { series: seed < 6 ? 'vast' : 'apart', h2Start: mode === 'baseline' && seed < 6 },
      });
  rows.push({ mode: 'train', seed: 0 }, rows.at(-1), { ...rows[2], fate: 12 });
  const q = quality(rows);
  assert.equal(q.excluded.overlap, 2);
  assert.equal(q.excluded.duplicate, 1);
  assert.equal(q.excluded.unpaired, 2);
  assert.equal(q.comparisons[0].pairs, 5);
  assert.match(q.warnings[0], /overfit/);
});
test('Name-blind public deliberation ignores hidden fields and preserves equivalent renamed clues', () => {
  function trial(name) {
    const a = { type: 'choice', label: 'Visit ' + name };
    const guard = {
      get state() {
        throw Error('private');
      },
      get telemetry() {
        throw Error('private');
      },
      get id() {
        throw Error('private');
      },
    };
    const think = deliberate('newcomer');
    think(
      Object.assign(Object.create(guard), {
        goal: 'Find amber',
        actions: [],
        facts: { prose: name + ' says find amber.' },
      }),
    );
    return think({ actions: [a], goal: 'Find amber' }).rate(a).bonus;
  }
  assert.equal(trial('Riva'), trial('Zuko'));
  assert.ok(trial('Riva') > 0);
});
test('Reference stays on its frozen action sequence with no new deliberation', async () => {
  const r = await require('./aiplay').play({ mode: 'reference', start: 'world', steps: 12, seed: 123 });
  assert.deepEqual(
    r.log.map((x) => x.i),
    [3, 3, 8, 7, 9, 28, 9, 28, 9, 28, 4, 3],
  );
  assert.equal(r.audit.decisions, undefined);
});
test('Inspector compares two traces, supports old sessions and displays untrusted labels as text', async () => {
  const fs = require('node:fs'),
    { JSDOM } = require('jsdom');
  const dom = new JSDOM(fs.readFileSync(require.resolve('./apf/inspect.html'), 'utf8'), {
    runScripts: 'outside-only',
  });
  const w = dom.window;
  try {
    const rows = ['a', 'b'].map((task) => ({ task, mode: 'baseline', persona: 'example' }));
    w.fetch = async (path) => ({
      ok: true,
      json: async () =>
        path === '/nights'
          ? ['night-1']
          : path === '/night/night-1'
            ? { rows, review: { quality: quality(rows) } }
            : { log: [{ step: 1, action: '<img src=x>', screen: path }] },
    });
    w.eval(fs.readFileSync(require.resolve('./apf/inspect.js'), 'utf8'));
    await new Promise((r) => setImmediate(r));
    assert.equal(w.document.querySelectorAll('h2').length, 2);
    assert.equal(w.document.querySelector('img'), null);
    assert.match(w.document.body.textContent, /night-1\/b/);
  } finally {
    w.close();
  }
});
test('A confirmed purchase advances the plan, an unpaid basket does not', () => {
  const a = { type: 'trade', label: 'Buy for 4' };
  for (const paid of [true, false]) {
    const think = deliberate('merchant');
    const page = { actions: [a], facts: { city: 'Bay', side: 'Buy', purse: '8' } };
    think(page).select(a);
    page.facts.purse = paid ? '4' : '8';
    const next = think(page);
    assert.equal(next.plan.steps[0], paid ? 'travel' : 'quote');
    assert.equal(!!next.rate({ label: 'Leave market' }).factors.next, paid);
  }
});
