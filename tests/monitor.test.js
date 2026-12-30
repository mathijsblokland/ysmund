const test = require('node:test'),
  assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path'),
  os = require('node:os');
const { monitor } = require('./apf/monitor');
function setup(t) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'ysmund-monitor-'));
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  const folder = path.join(base, 'nights', 'night-123');
  fs.mkdirSync(folder, { recursive: true });
  return { base, folder, m: monitor(base, (x) => x) };
}
test('merges both sources, ignores unfinished tasks and only sends new traces', async (t) => {
  const { base, folder, m } = setup(t);
  const id = require('node:crypto').randomUUID();
  const run = {
    id,
    date: new Date().toISOString(),
    options: { persona: 'merchant', mode: 'train' },
    training: { generation: 0 },
    log: [{ action: 'Trade', place: 'market' }],
    notes: [{ type: 'farm', step: 1, text: 'test' }],
  };
  fs.writeFileSync(path.join(base, id + '.json'), JSON.stringify(run));
  const temp = path.join(folder, '.partial-demo');
  fs.mkdirSync(temp);
  fs.writeFileSync(path.join(temp, 'summary.json'), JSON.stringify({ ...run, trained: true }));
  fs.writeFileSync(path.join(temp, 'trace.json.gz'), require('node:zlib').gzipSync(JSON.stringify(run)));
  assert.equal(m.catalog().rows.length, 1);
  fs.renameSync(temp, path.join(folder, 'merchant-0-0'));
  const delta = await m.analytics(new Set([id]));
  assert.equal(delta.ids.length, 2);
  assert.equal(delta.rows.length, 1);
  assert.equal(delta.rows[0].generation, 0);
  assert.equal(delta.rows[0].findings[0].context[0].action, 'Trade');
  assert.equal(delta.rows[0].id, 'night-123-merchant-0-0');
  fs.unlinkSync(path.join(base, id + '.json'));
  assert.equal(m.catalog().rows.length, 1);
});
test('old workers show tasks without invented values, stale snapshots stay hidden', (t) => {
  const { folder, m } = setup(t);
  const write = (f, x) => fs.writeFileSync(path.join(folder, f), JSON.stringify(x));
  const now = Date.now(),
    task = 'merchant-0-1';
  write('manifest.json', { steps: 500 });
  write('pid', process.pid);
  write('status.json', {
    started: now - 60000,
    deadline: now + 60000,
    running: [task],
    completed: 3,
    sessionCompleted: 1,
  });
  const first = m.live()[0];
  assert.deepEqual(first.active, {});
  assert.equal(Math.round(first.rate), 60);
  fs.mkdirSync(path.join(folder, '.partial-x'));
  write('.partial-x/progress.json', { task, updated: now - 90000, step: 5 });
  assert.deepEqual(m.live()[0].active, {});
  write('.partial-x/progress.json', { task, updated: now, step: 7, hp: 0 });
  assert.equal(m.live()[0].active[task].hp, 0);
});
