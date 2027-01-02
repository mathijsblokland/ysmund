// Descriptive evaluation only. Never imported by the player or evolution.
function paired(values) {
  const n = values.length;
  if (!n) return null;
  const up = values.filter((x) => x === 1).length,
    down = values.filter((x) => x === -1).length;
  // Two simultaneous 97.5% Wilson intervals for the discordant proportions.
  function bounds(k) {
    const z = 2.2414,
      p = k / n,
      d = 1 + (z * z) / n;
    const center = (p + (z * z) / (2 * n)) / d,
      half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
    return [center - half, center + half];
  }
  const a = bounds(up),
    b = bounds(down);
  return { n, up, down, avg: (up - down) / n, low: a[0] - b[1], high: a[1] - b[0] };
}
function review(rows) {
  const groups = new Map(),
    blocks = new Map(),
    profiles = new Map(),
    events = new Map();
  for (const r of rows) {
    const a = r.audit;
    if (!a?.series) continue;
    const key = [r.persona, r.start, r.seed, r.fate, r.round, a.series].join('/');
    if (!groups.has(key)) groups.set(key, {});
    groups.get(key)[r.mode] = r;
    const id = a.series + ' · ' + r.mode;
    if (!profiles.has(id))
      profiles.set(id, {
        id,
        n: 0,
        failed: 0,
        trade: 0,
        sale: 0,
        side: 0,
        craft: 0,
        scenes: new Set(),
        farms: 0,
        h2: 0,
        ended: 0,
        h3: 0,
        finish: 0,
      });
    const p = profiles.get(id);
    p.n++;
    if (['onderbroken', 'fout'].includes(r.stop)) {
      p.failed++;
      continue;
    }
    if (r.journey?.firstTrade) p.trade++;
    if (r.journey?.firstProfitableSale) p.sale++;
    if (a.sideQuests?.length) p.side++;
    if (r.recipes?.length) p.craft++;
    for (const scene of r.visited || []) p.scenes.add(scene);
    if (r.notes.some((n) => n.type === 'farm')) p.farms++;
    if (a.h2Continued) p.h2++;
    if (a.terminal?.chapter === 2) p.ended++;
    if (a.h3Start) p.h3++;
    if (a.h3Continued) p.finish++;
    if (a.terminal) {
      const name = [r.mode, a.terminal.chapter, a.terminal.title, a.terminal.action].join(' · ');
      const item = events.get(name) || { name, n: 0, task: r.task, step: a.terminal.choice };
      item.n++;
      events.set(name, item);
    }
    if (a.stall) {
      const name = [r.mode, a.stall.objective].join(' · ');
      const item = blocks.get(name) || { name, seeds: new Set(), n: 0, task: r.task, step: a.stall.step };
      item.seeds.add(r.seed);
      item.n++;
      blocks.set(name, item);
    }
  }
  const pairs = new Map();
  for (const g of groups.values()) {
    for (const [left, right] of [
      ['reference', 'baseline'],
      ['baseline', 'veteran'],
      ['baseline', 'champion'],
    ]) {
      const x = g[left],
        y = g[right];
      if (!x || !y || [x, y].some((r) => ['fout', 'onderbroken'].includes(r.stop))) continue;
      const name = [x.persona, x.audit.series, right + ' − ' + left].join(' · ');
      const bins = pairs.get(name) || { h1: [], h2: [], h3: [], trade: [], side: [], craft: [] };
      for (const [k, f] of Object.entries({
        h1: (r) => r.research?.milestones?.['H1 door'],
        h2: (r) => r.audit.h2Continued,
        h3: (r) => r.audit.h3Start,
        trade: (r) => r.journey?.firstTrade,
        side: (r) => r.audit.sideQuests?.length,
        craft: (r) => r.recipes?.length,
      }))
        bins[k].push(Number(!!f(y)) - Number(!!f(x)));
      pairs.set(name, bins);
    }
  }
  return {
    profiles: [...profiles.values()].map((p) => ({ ...p, scenes: p.scenes.size })),
    terminals: [...events.values()].sort((a, b) => b.n - a.n),
    stalls: [...blocks.values()]
      .filter((x) => x.seeds.size >= 3)
      .map((x) => ({ ...x, seeds: x.seeds.size }))
      .sort((a, b) => b.n - a.n),
    pairs: [...pairs].map(([name, bins]) => ({
      name,
      ...Object.fromEntries(Object.entries(bins).map(([k, v]) => [k, paired(v)])),
    })),
  };
}
module.exports = { paired, review };
