const test = require('node:test'),
  assert = require('node:assert/strict');
const { play, options } = require('./aiplay');
const { summary, report } = require('./apf/report');
const { player, random } = require('./apf/player');
test('new hero makes choices and recorded actions reproduce the game', async () => {
  const r = await play({ steps: 32, seed: 123 });
  assert.ok(r.end.level);
  assert.ok(Array.isArray(r.missions));
  assert.deepEqual(r.notes, []);
  assert.equal(r.log.length, 32);
  assert.deepEqual(
    r.checkpoints.map((c) => c.step).filter((n) => n % 25 === 0),
    [0, 25],
  );
  assert.ok(r.log.every((x) => x.alternatives.length === x.choices && x.alternatives[0].index === x.i));
  const replay = await play(r.options, r);
  assert.deepEqual(replay.end, r.end);
  r.log[2].after = 'changed';
  await assert.rejects(play(r.options, r), /stap 3/);
});
test('merchant reaches the market and exports observations for chat', async () => {
  const r = await play({ persona: 'merchant', start: 'world', seed: 123, steps: 24 });
  assert.ok(r.end.world);
  assert.ok(r.log.some((x) => x.kind === 'quantity'));
  assert.equal(summary(r).steps, 24);
  assert.match(report(r), /Analyseer deze Ysmund/);
  assert.deepEqual(r.notes, []);
});
test('health can override preference, options are bounded', () => {
  const p = player('merchant', random(9));
  const actions = ['trade', 'heal'].map((kind) => ({ kind, label: kind }));
  assert.equal(p.choose({ actions, hp: 14 }).i, 0);
  assert.equal(p.choose({ actions, hp: 3 }).i, 1);
  for (const o of [
    { runs: 0 },
    { steps: Infinity },
    { engine: 'anthropic' },
    { browser: true, start: 'world' },
  ])
    assert.throws(() => options(o));
});

test('statistics distinguish missing quest data, zero and completions, with error context', () => {
  const { statistics } = require('./apf/report');
  const run = {
    options: { steps: 100 },
    log: [{ step: 1, place: 'town', action: 'Explore' }],
    notes: [{ type: 'fout', text: 'first\nsecond', step: 1 }],
  };
  assert.equal(statistics(run).missions, undefined);
  assert.equal(statistics({ ...run, missions: [] }).missions, 0);
  const stats = statistics({ ...run, missions: ['q_chair'] });
  assert.equal(stats.missions, 1);
  assert.equal(stats.findings.length, 2);
  assert.equal(stats.findings[1].context[0].action, 'Explore');
});

test('evolution uses two shared seeds, promotes winners and separates training from evaluation', (t) => {
  const { memory, validProfile } = require('./apf/learning');
  const fs = require('node:fs'),
    path = require('node:path');
  const out = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'ysmund-agents-'));
  t.after(() => fs.rmSync(out, { recursive: true, force: true }));
  const o = options({ out, mode: 'evolve', persona: 'merchant', start: 'world' });
  for (let i = 0; i < 8; i++) {
    const a = memory({ ...o, seed: 20 + i });
    assert.equal(a.seed, 20 + (i % 2));
    a.finish({ score: i });
  }
  const champion = memory({ ...o, mode: 'champion' });
  assert.equal(Object.keys(champion.config.weights).length, 8);
  assert.throws(() => memory({ ...o, mode: 'veteran' }));
  memory({ ...o, mode: 'train' }).finish({
    log: [
      { state: 'place|a', reward: 0 },
      { state: 'place|b', reward: 10 },
    ],
  });
  const veteran = memory({ ...o, mode: 'veteran' });
  assert.equal(veteran.config.q['place|a'].value, 8.7);
  assert.throws(() => memory({ ...o, mode: 'veteran', start: 'new' }));
  const dir = path.join(out, 'agents'),
    profile = JSON.parse(fs.readFileSync(path.join(dir, fs.readdirSync(dir)[0])));
  assert.ok(validProfile(profile));
  assert.equal(profile.generation, 1);
  assert.equal(profile.best.mean, 6.5);
  assert.equal(profile.trained, 1);
  assert.ok(!validProfile({ ...profile, key: '../invalid' }));
});
test('repeat rewards flag a possible farm, selling down stock does not', () => {
  const { tracker } = require('./apf/metrics');
  for (const selling of [false, true]) {
    const run = { options: { persona: 'merchant' }, notes: [] };
    const state = { cls: 'Mage', city: 'camp', quests: {}, hp: 10, xp: 0, level: 1, day: 1, gold: 0 };
    const track = tracker(run, state);
    for (let step = 1; step <= 5; step++)
      track(
        { step, place: 'market', action: 'Repeat' },
        { ...state, gold: step * 10, goods: { iron: selling ? 6 - step : 2 } },
        false,
      );
    assert.equal(run.notes.length, selling ? 0 : 1);
    if (!selling) assert.equal(run.notes[0].gold, 30);
  }
});

test('night schedule separates holdout seeds and keeps paired modes balanced', () => {
  const { parse, schedule } = require('./apf/nightly');
  assert.throws(() => parse(['--workers', '9']));
  assert.throws(() => parse(['--resume', '../other']));
  const o = parse([]),
    tasks = schedule(o, 0, 'farmer');
  assert.equal(tasks.length, 84);
  const training = tasks.slice(0, 24).map((x) => x.seed);
  for (let i = 24; i < tasks.length; i += 3) {
    const group = tasks.slice(i, i + 3);
    assert.deepEqual(
      group.map((t) => t.mode),
      ['baseline', 'veteran', 'champion'],
    );
    assert.ok(group.every((t) => t.seed === group[0].seed && !training.includes(t.seed)));
  }
  assert.ok(schedule(o, 1, 'farmer').every((t) => !tasks.some((x) => x.seed === t.seed)));
});
test('paired analysis excludes broken runs and counts coverage by ID', () => {
  const { analyze, location } = require('./apf/health');
  assert.throws(() => location('night-123', '../secrets'));
  const base = {
    seed: 2,
    round: 0,
    persona: 'farmer',
    start: 'world',
    mode: 'baseline',
    score: 4,
    visited: ['a', 'a'],
    notes: [],
  };
  const report = analyze(
    [
      base,
      { ...base, mode: 'veteran', score: 7 },
      { ...base, mode: 'champion', stop: 'onderbroken' },
      { ...base, mode: 'veteran', seed: 3, score: 99 },
    ],
    { visited: ['a', 'b'] },
  );
  assert.equal(report.failed, 1);
  assert.equal(report.comparisons.length, 1);
  assert.equal(report.comparisons[0].metrics.score.avg, 3);
  assert.deepEqual(report.coverage.visited.missing, ['b']);
});

test('recovery penalizes actions already tried in a loop', () => {
  const s = {
    place: 'test',
    hp: 12,
    actions: [
      { label: 'Continue', id: 'cont', kind: 'advance' },
      { label: 'Other', id: 'other', kind: 'other' },
    ],
  };
  const agent = player('farmer', random(33));
  assert.equal(agent.choose(s).i, 0);
  assert.equal(agent.choose(s, new Set(['Continue'])).i, 1);
});

test('all eight personas start at the intro unless a sandbox is explicitly requested', () => {
  const { parse, schedule } = require('./apf/nightly');
  const names = Object.keys(require('./apf/player').profiles);
  assert.equal(names.length, 8);
  for (const name of names) {
    for (const [args, expected] of [
      [[], 'new'],
      [['--start', 'chapter1'], 'chapter1'],
      [['--start', 'world'], 'world'],
    ]) {
      const tasks = schedule(parse(args), 0, name);
      assert.ok(tasks.every((t) => t.start === expected));
    }
  }
  assert.throws(() => parse(['--start', 'skip']));
});
test('chapter boundary, arrival, days and first deal remain separate', () => {
  const { journey } = require('./apf/journey');
  const r = { options: { start: 'new' }, notes: [] };
  const update = journey(r, {});
  const hero = { scene: 'chapter_end', cls: 'rogue', gold: 33, level: 3, day: 14, outcome: 'A Bitter Flame' };
  assert.equal(update(hero, 150), undefined);
  assert.equal(r.journey.end.gold, 33);
  assert.equal(r.journey.arrival, undefined);
  const world = { ...hero, scene: 'w_greyhold', city: 'greyhold', day: 3 };
  update(world, 151);
  assert.equal(r.journey.firstTrade, undefined);
  update({ ...world, day: 8, stats: { deals: 1 } }, 164);
  assert.equal(r.journey.firstTrade.elapsed, 5);
  assert.equal(r.journey.firstSale, undefined);
  update({ ...world, day: 8, gold: 40, stats: { deals: 2, tradeProfit: -3 } }, 165);
  assert.equal(r.journey.firstSale.profit, -3);
  assert.equal(r.journey.firstProfitableSale, undefined);
  update({ ...world, day: 8, gold: 45, stats: { deals: 3, tradeProfit: -1 } }, 166);
  assert.equal(r.journey.firstProfitableSale.profit, 2);
  assert.deepEqual(
    r.journey.checkpoints.map((x) => x.target),
    [1, 5],
  );
  assert.deepEqual(r.notes, []);
  const chapter = { options: { start: 'chapter1' }, notes: [] };
  assert.equal(journey(chapter, {})(hero, 150), 'hoofdstuk voltooid');
  const lost = { options: { start: 'new' }, notes: [] };
  assert.equal(
    journey(lost, {})({ ...hero, scene: 'end_silence', passed: 'The Pale Silence' }, 70),
    'verhaaleinde',
  );
  assert.equal(lost.journey.terminal, true);
  const sandbox = { options: { start: 'world' }, notes: [] };
  journey(sandbox, world);
  assert.equal(sandbox.journey.end, undefined);
  assert.equal(sandbox.journey.sandbox, true);
});

test('research separates alternate finale routes, recovery and same-day stock gains', () => {
  const { research, advise } = require('./apf/research');
  const r = { journey: {}, log: [], notes: [], metrics: { events: [] } };
  const initial = { cls: 'mage', gold: 1, hp: 3, xp: 1, level: 1, day: 1, scene: 'finale', rune: true };
  const update = research(r, initial);
  for (let step = 1; step <= 500; step++) {
    const e = { step, action: 'Claim', after: 'same', choices: 2 };
    r.log.push(e);
    update({ ...initial, hp: 7, gold: 12, items: { ore: step } }, e);
  }
  advise(r);
  assert.equal(r.research.milestones.Sparkrune, 0);
  assert.equal(r.research.milestones['Silence verslagen'], undefined);
  assert.deepEqual(
    r.research.episodes.map((x) => x.to),
    [1, 1],
  );
  assert.equal(r.notes.length, 1);
  assert.equal(r.research.advice[0].step, 4);
  assert.deepEqual(
    r.research.windows.filter((w) => !w.from).map((w) => w.span),
    [50, 100, 500],
  );
});
test('Fate shuffles do not consume the world stream', () => {
  const { game } = require('./game');
  function deck(seed) {
    let calls = 0;
    const g = game(null, {
      random: () => {
        calls++;
        return 0.4;
      },
      fate: random(seed),
    });
    try {
      g.start({ name: 'Ylva' });
      return { calls, pile: JSON.stringify(g.S.pile) };
    } finally {
      g.w.close();
    }
  }
  const a = deck(1),
    b = deck(2);
  assert.equal(a.calls, b.calls);
  assert.notEqual(a.pile, b.pile);
  assert.deepEqual(a, deck(1));
  assert.throws(() => options({ browser: true, fate: 42 }));
});
test('fork verifies the common prefix and yields a replayable alternative', async () => {
  const r = await play({ steps: 18, seed: 92002, persona: 'strategist' });
  const alt = await play(r.options, r, { fork: { step: 5, index: 1 } });
  assert.deepEqual(
    alt.log.slice(0, 4).map((x) => x.after),
    r.log.slice(0, 4).map((x) => x.after),
  );
  assert.notEqual(alt.log[4].action, r.log[4].action);
  assert.equal((await play(alt.options, alt)).log.at(-1).after, alt.log.at(-1).after);
});
