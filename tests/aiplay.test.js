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
