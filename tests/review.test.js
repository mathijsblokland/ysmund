const test = require('node:test'),
  assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path');
const { select, candidates, activity, comparison, summarize, economy } = require('./apf/review');
const { archive } = require('./apf/archive');
const row = (values = {}) => ({
  mode: 'baseline',
  seed: 123,
  round: 0,
  persona: 'farmer',
  task: 'farmer-0-0',
  audit: {},
  notes: [],
  gold: 3,
  steps: 15,
  ...values,
});
test('APF 121 maps suite errors to affected issues and runs shared coverage once', async () => {
  const names = [];
  const checks = await require('./apf/finish').regressions(async (name) => {
    names.push(name);
    if (name === 'worth') throw Error('failed');
  });
  assert.equal(checks.length, 7);
  assert.deepEqual(
    checks.filter((c) => !c.ok).map((c) => c.issue),
    ['114', '115'],
  );
  assert.equal(names.length, new Set(names).size);
});
test('APF 122/131 prefer cost-free signals and deduplicate equivalent runs across policies', () => {
  const note = (grade) => ({
    type: 'farm',
    scene: 'mine',
    step: 12,
    from: 10,
    evidence: { grade, net: { xp: 1 }, sources: [{ action: 'read', xp: 1 }] },
  });
  const a = row({ notes: [note('Voortgang gewijzigd'), note('Ongeverifieerd')] });
  const b = { ...a, mode: 'champion', task: 'farmer-0-1' };
  assert.equal(candidates([a, b]).length, 2);
  assert.equal(select([a, b], [])[0].index, 1);
  assert.equal(select([a, b], [{ task: b.task, index: 1 }]).length, 1);
  assert.equal(select([a, { ...b, seed: 124 }], [], 1).length, 1);
});
test('APF 123 keep days separate after the world clock resets and exclude training', () => {
  const r = row();
  const record = (city, gold, delta) =>
    economy(r, { cls: 'fighter', day: 1, city, gold }, { flow: { net: { gold: delta } } }, (s) => s.gold);
  record(null, 4, 4);
  record(null, 2, -2);
  record('port', 7, 5);
  const d = summarize([r, { ...r, mode: 'train' }]).days;
  assert.deepEqual(
    d.map((x) => [x.chapter, x.n, x.income, x.expenses, x.gold]),
    [
      [1, 1, 4, 2, 2],
      [2, 1, 5, 0, 7],
    ],
  );
});
test('APF 124 preview, reversible retention, reject active runs and traversal', (t) => {
  const root = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'archive-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const id of ['night-1', 'night-2', 'night-3']) {
    const dir = path.join(root, id);
    fs.mkdirSync(dir);
    fs.writeFileSync(path.join(dir, 'manifest.json'), '{}');
    fs.writeFileSync(path.join(dir, 'status.json'), '{"stop":"Voltooid"}');
  }
  fs.writeFileSync(path.join(root, 'night-2', 'pid'), '1');
  assert.throws(() => archive(root, ['move', 'night-2']));
  assert.throws(() => archive(root, ['move', '../night-2']));
  assert.deepEqual(archive(root, ['keep', '1']), [{ id: 'night-1', preview: true }]);
  archive(root, ['keep', '1', '--apply']);
  assert.equal(archive(root, ['list']).filter((x) => x.archived).length, 1);
  archive(root, ['restore', 'night-1']);
  assert.ok(fs.existsSync(path.join(root, 'night-1', 'manifest.json')));
});
test('APF 129 compare same-seed chapter outcomes only within the same mode', () => {
  const r = row({
    audit: {
      h3Start: 100,
      lastObjective: 'Lamp',
      stall: { objective: 'Lamp' },
      locks: [{ objective: 'Lamp', text: 'need night' }],
    },
    visited: ['port'],
  });
  const peer = row({ task: 'merchant-0-0', visited: ['port', 'tower'], audit: { h3End: 140 } });
  assert.equal(summarize([r, { ...peer, mode: 'reference' }]).blocks[0].peer, undefined);
  const b = summarize([r, peer]).blocks[0];
  assert.equal(b.lock, 'need night');
  assert.deepEqual(b.onlyPeer, ['tower']);
});
test('APF 130 evidence of trade is distinct from intent and does not erase stalls', () => {
  const e = { intent: {}, flow: { net: { 'goods.fish': 1, gold: -2 }, progress: [] } };
  const r = { stop: 'limiet', audit: { activity: 'Onbeslist' }, log: [e, e] };
  activity(r);
  assert.match(r.audit.activity, /Economisch/);
  e.intent.detour = true;
  activity(r);
  assert.equal(r.audit.activity, 'Actief vrij spel');
  r.audit.stall = {};
  activity(r);
  assert.equal(r.audit.activity, 'Mogelijke stagnatie');
});
test('APF 132 do not pair unrelated seeds, personas, or failed sessions', () => {
  const a = row(),
    b = row({ gold: 8 });
  const diff = (prior) => comparison([b], prior, { build: 'b' }, { build: 'a' });
  assert.equal(diff([a]).metrics.Eindgoud[2], 5);
  assert.equal(diff([a]).paired, 1);
  assert.equal(
    diff([
      { ...a, seed: 44 },
      { ...a, persona: 'other' },
      { ...a, stop: 'fout' },
    ]).paired,
    0,
  );
});
test('Training stays serial and evaluation assignments remain balanced across profiles', () => {
  const { schedule, nextLane } = require('./apf/nightly');
  const m = { train: 1, generations: 0, pairs: 2, audit: true, seed: 1 };
  const lanes = ['farmer', 'merchant', 'newcomer'].map((p) => ({ queue: schedule(m, 0, p) }));
  for (const lane of lanes) {
    assert.equal(nextLane(lanes), lane);
    lane.queue.shift();
    lane.training = true;
  }
  assert.equal(nextLane(lanes), undefined);
  for (const l of lanes) l.training = false;
  const ids = new Set();
  for (let i = 0; i < 24; i++) {
    ids.add(nextLane(lanes).queue.shift().id);
    const sizes = lanes.map((l) => l.queue.length);
    assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1);
  }
  assert.equal(ids.size, 24);
  assert.equal(nextLane(lanes), undefined);
});
test('Partial rounds count successful sessions and include missing profiles', () => {
  const { coverage } = require('./apf/review');
  const m = { personas: ['farmer', 'merchant'], train: 0, generations: 0, pairs: 1, audit: true };
  const rows = m.personas.flatMap((persona) =>
    ['baseline', 'reference', 'veteran', 'champion'].map((mode) => row({ persona, mode })),
  );
  assert.equal(coverage(rows, m)[0].complete, true);
  const partial = coverage(rows.slice(0, 4), m)[0];
  assert.equal(partial.complete, false);
  assert.equal(partial.evaluations.merchant, 0);
  rows[0].stop = 'fout';
  assert.equal(coverage(rows, m)[0].usable, 7);
});
test('No deltas for disjoint samples, and no unmatched gold in the average', () => {
  const other = row({ seed: 2, gold: 1000 });
  assert.deepEqual(comparison([other], [row()], {}, {}).metrics, {});
  assert.deepEqual(comparison([other, row({ gold: 6 })], [row()], {}, {}).metrics.Eindgoud, [3, 6, 3]);
});
test('Productive detours preserve a stall and repeated locks take precedence', () => {
  const e = { intent: { detour: true }, flow: { net: { 'goods.fish': 1, gold: -2 }, progress: [] } };
  const r = { stop: 'limiet', audit: { stall: { objective: 'Find a route' } }, log: [e, e, e] };
  activity(r);
  assert.equal(r.audit.activity, 'Vrij spel met stagnatiesignaal');
  assert.ok(r.audit.stall);
  e.intent.blocked = 'Need key';
  activity(r);
  assert.equal(r.audit.activity, 'Mogelijke stagnatie');
  assert.equal(r.audit.activityEvidence.repeatedLock, true);
});
