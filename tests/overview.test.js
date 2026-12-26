const test = require('node:test'),
  assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path'),
  os = require('node:os');
const { overview } = require('./apf/overview');
test('overview reads only summaries and pages across all matching sessions', (t) => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'apf-view-'));
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  for (let i = 0; i < 60; i++) {
    const dir = path.join(base, 'nights', i < 30 ? 'night-1' : 'night-2', 'merchant-0-' + i);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, 'summary.json'),
      JSON.stringify({
        date: new Date(i * 1000).toISOString(),
        persona: 'merchant',
        mode: 'train',
        trained: true,
        stop: 'limiet',
        start: 'new',
        steps: 20000,
        gold: i,
        missions: 2,
        notes: [{ type: 'farm', text: 'repeat' }],
        audit: i >= 30 ? { h2End: 78 } : undefined,
        research: { milestones: { 'H1 door': 20 } },
      }),
    );
  }
  const query = overview(base);
  const all = query('');
  assert.equal(all.totals.steps, 1200000);
  assert.equal(all.totals.tracked, 30);
  assert.equal(all.issues[0].count, 60);
  assert.equal(all.totals.h1, 60);
  assert.equal(all.rows, undefined);
  assert.equal(query('experiment=latest').scope, 'night-2');
  assert.equal(query('view=log').rows.length, 25);
  const page = query('view=log&experiment=night-2&page=1&id=night-1-merchant-0-0');
  assert.equal(page.rows.length, 5);
  assert.equal(page.linked.id, 'night-1-merchant-0-0');
  assert.equal(query('view=log&persona=farmer').total, 0);
  const agents = query('view=agents');
  assert.equal(agents.rows.length, 5);
  assert.equal(agents.rows[0].count, 30);
});
