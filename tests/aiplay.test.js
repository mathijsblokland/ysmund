const test = require('node:test'),
  assert = require('node:assert/strict');
const { play, options } = require('./aiplay');
const { summary, report } = require('./apf/report');
const { player, random } = require('./apf/player');
test('new hero makes choices and recorded actions reproduce the game', async () => {
  const r = await play({ steps: 32, seed: 123 });
  assert.ok(r.end.level);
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
