const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path');
const { controller, pool, best, ceiling } = require('./apf/performance');
const { parse } = require('./apf/nightly');
const { build, policy } = require('./apf/metrics');
test('worker presets and benchmark near ties', () => {
  for (const [name, max] of Object.entries({ battery: 2, normal: 6, max: 8 }))
    assert.equal(ceiling(parse(['--performance', name]), 10), max);
  assert.equal(ceiling(parse(['--workers', 'auto']), 1), 1);
  assert.equal(parse(['--workers', '8']).workers, 8);
  assert.throws(() => parse(['--performance', 'foo']));
  assert.equal(best([90, 98, 100].map((stepsPerSecond, i) => ({ stepsPerSecond, workers: i + 1 }))), 2);
});
test('probe, roll back, back off under memory pressure and recover', () => {
  const c = controller(true, 8, 0),
    ok = { availableMB: 3000 };
  c.sample(ok, 200, 4, 20000);
  assert.equal(c.state.target, 3);
  c.sample(ok, 400, 8, 40000);
  assert.equal(c.state.target, 2);
  c.sample({ pressure: true }, 420, 9, 43000);
  assert.equal(c.state.target, 1);
  c.sample(ok, 500, 11, 65000);
  assert.equal(c.state.target, 1);
  c.sample(ok, 580, 13, 75000);
  assert.equal(c.state.target, 2);
});
test('one process replays a seed identically across unrelated training', async (t) => {
  const root = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'apf-')),
    workers = pool();
  t.after(() => {
    workers.close();
    fs.rmSync(root, { recursive: true, force: true });
  });
  async function run(id, training = false) {
    const stage = path.join(root, id);
    fs.mkdirSync(stage);
    const result = await workers.run({
      root,
      stage,
      previous: null,
      manifest: { id: 'night-1', build, policy, steps: 20 },
      task: {
        id,
        round: 0,
        persona: training ? 'merchant' : 'newcomer',
        mode: training ? 'train' : 'baseline',
        start: training ? 'world' : 'new',
        seed: 123,
      },
    });
    assert.equal(fs.existsSync(path.join(stage, 'profile.gz')), training);
    assert.notEqual(result.stop, 'fout');
    return {
      ...JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(path.join(stage, 'trace.json.gz')))),
      pid: result.pid,
    };
  }
  const a = await run('a'),
    b = await run('b', true),
    c = await run('c');
  assert.equal(a.pid, b.pid);
  assert.equal(a.pid, c.pid);
  assert.equal(a.provenance.before, c.provenance.before);
  assert.ok(a.log.length);
  assert.deepEqual(a.log, c.log);
});
