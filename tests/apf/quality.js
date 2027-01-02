// Evaluation only. Keep the denominator explicit, exclude reused training worlds.
function quality(rows) {
  const training = new Set(rows.filter((r) => ['train', 'evolve'].includes(r.mode)).map((r) => r.seed));
  const groups = new Map(),
    buckets = new Map(),
    excluded = { training: 0, overlap: 0, errors: 0, unpaired: 0, duplicate: 0 };
  const examples = [];
  for (const r of rows) {
    if (['train', 'evolve'].includes(r.mode)) {
      excluded.training++;
      continue;
    }
    if (training.has(r.seed)) {
      excluded.overlap++;
      continue;
    }
    if (['onderbroken', 'fout'].includes(r.stop)) {
      excluded.errors++;
      if (examples.length < 8)
        examples.push({ task: r.task, cause: 'spel of runner', confidence: 'controleer foutlog' });
      continue;
    }
    if (!['vast', 'apart'].includes(r.audit?.series)) continue;
    const key = JSON.stringify([
      r.build,
      r.policy,
      r.start,
      r.seed,
      r.fate,
      r.persona,
      r.round,
      r.audit.series,
    ]);
    const g = groups.get(key) || new Map();
    if (g.has(r.mode)) {
      excluded.duplicate++;
      g.set(r.mode, null);
    } else g.set(r.mode, r);
    groups.set(key, g);
  }
  for (const g of groups.values()) {
    const ref = g.get('reference');
    for (const mode of ['baseline', 'veteran', 'champion']) {
      const r = g.get(mode);
      if (!r) continue;
      if (!ref) {
        excluded.unpaired++;
        continue;
      }
      const key = mode + ' ' + r.audit.series;
      const b = buckets.get(key) || {
        mode,
        series: r.audit.series,
        pairs: 0,
        seeds: new Set(),
        h2: 0,
        side: 0,
        profit: 0,
        craft: 0,
        stall: 0,
        miss: 0,
        tested: 0,
        unknown: 0,
        quit: 0,
      };
      b.pairs++;
      b.seeds.add(r.seed);
      const diff = (fn) => Number(!!fn(r)) - Number(!!fn(ref));
      b.h2 += diff((x) => x.audit.h2Start);
      b.side += diff((x) => x.audit.sideQuests?.length);
      b.profit += diff((x) => x.journey?.firstProfitableSale);
      b.craft += diff((x) => x.recipes?.length);
      b.stall += diff((x) => x.audit.stall);
      if (r.stop === 'vrijwillig gestopt') b.quit++;
      const d = r.audit.decisions;
      if (d) {
        b.miss += d.miss;
        b.tested += d.tested;
        b.unknown += d.unknown;
      }
      if (examples.length < 8 && (r.audit.stall || d?.unknown)) {
        const shared = r.audit.stall?.objective && r.audit.stall.objective === ref.audit.stall?.objective;
        examples.push({
          task: r.task,
          reference: ref.task,
          cause: shared
            ? 'gedeelde blokkade, controleer spel'
            : d?.unknown
              ? 'onbekende interpretatie, controleer agent'
              : 'onzeker',
          confidence: 'hypothese',
          example: d?.examples?.find((x) => x[1] === 'onbekend') || r.audit.stall?.step,
        });
      }
      buckets.set(key, b);
    }
  }
  const comparisons = [...buckets.values()].map((b) => ({ ...b, seeds: b.seeds.size }));
  const warnings = [];
  for (const a of comparisons.filter((x) => x.series === 'vast')) {
    const b = comparisons.find((x) => x.mode === a.mode && x.series === 'apart');
    if (!b || Math.min(a.seeds, b.seeds) < 5) {
      warnings.push(a.mode + ' · te weinig afzonderlijke seeds');
      continue;
    }
    for (const metric of ['h2', 'side', 'profit', 'craft', 'stall']) {
      const gap = (a[metric] / a.pairs - b[metric] / b.pairs) * (metric === 'stall' ? -1 : 1);
      if (gap >= 0.15)
        warnings.push(
          a.mode + ' · ' + metric + ' · mogelijk overfit (' + Math.round(gap * 100) + ' procentpunt)',
        );
    }
  }
  return { comparisons, excluded, warnings, examples };
}
module.exports = { quality };
