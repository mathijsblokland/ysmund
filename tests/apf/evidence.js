function annotate(r) {
  const a = r.audit;
  const last = r.log.at(-1)?.intent;
  a.route = last?.route;
  a.lastObjective = last?.objective || null;
  a.series = r.options?.series;
  a.focus = r.log.find((e) => e.intent?.focus)?.intent.focus;
  a.alternatives = r.log.filter(
    (e, i) => e.intent?.attempt && e.intent.attempt !== r.log[i - 1]?.intent?.attempt,
  ).length;
  const limit = r.stop === 'limiet' || r.stop === 'herhaling';
  const recent = r.log.slice(-100);
  const active = recent.filter((e) => e.intent?.objective === a.lastObjective && !e.intent?.detour);
  if (
    limit &&
    a.lastObjective &&
    active.length >= 50 &&
    r.notes.some((n) => n.type === 'controle' && n.step > r.log.length - 150)
  ) {
    a.stall = { objective: a.lastObjective, place: active.at(-1).place, step: active.at(-1).step };
  }
  a.recoveries = r.log.filter((e, i) => e.intent?.looping && !r.log[i - 1]?.intent?.looping).length;
  const blocked = r.log
    .filter(
      (e) =>
        e.intent?.blocked && e.intent.objective === last?.objective && e.intent.chapter === last?.chapter,
    )
    .at(-1);
  if (blocked) a.lastLock = { step: blocked.step, text: blocked.intent.blocked };
  for (const n of r.notes) {
    const e = r.log[n.step - 1];
    n.triage =
      n.type === 'fout'
        ? 'Spel of runtime controleren'
        : n.type === 'uitvoering'
          ? 'Runner controleren'
          : n.type === 'farm'
            ? 'Economie controleren'
            : e?.intent?.looping
              ? 'Mogelijke agentlus'
              : e?.intent?.blocked
                ? 'Voorwaarde onderzoeken'
                : 'Onbeslist';
    if (n.type !== 'farm') continue;
    const source = r.log[(n.choice || n.step) - 1];
    n.source = { scene: source?.place, id: source?.actionId, step: source?.step };
    const from = n.from ?? Math.max(0, n.step - 10);
    const balance = {};
    for (const event of r.metrics.events) {
      if (event.step <= from || event.step > n.step) continue;
      for (const field of ['items', 'goods', 'made', 'materials', 'gold', 'hp', 'xp']) {
        const val = event[field];
        for (const [key, v] of Object.entries(typeof val === 'number' ? { [field]: val } : val || {})) {
          if (!Number.isFinite(v) || !v) continue;
          const k = field === key ? field : field + '.' + key;
          const row = (balance[k] ??= { spent: 0, gained: 0 });
          row[v > 0 ? 'gained' : 'spent'] += Math.abs(v);
        }
      }
    }
    n.balance = balance;
  }
}
function result(r) {
  const a = r.audit || {};
  return {
    h1: Number(!!r.research?.milestones?.['H1 door']),
    h2: Number(a.h2Continued ?? !!a.h2End),
    h3: Number(a.h3Continued ?? !!a.h3End),
    activity:
      {
        merchant: Number(!!r.journey?.firstProfitableSale),
        crafter: Object.keys(r.metrics?.recipes || {}).length,
        explorer: a.sideQuests?.length,
        farmer: r.metrics?.ledger?.crafted,
        exploiter: new Set(r.log?.map((e) => e.place)).size,
      }[r.options?.persona] || 0,
    score: r.score,
  };
}
async function validate(state, old, seed, play) {
  const candidate = state.best;
  const samples = [];
  const same = JSON.stringify(candidate.weights) === JSON.stringify(old.weights);
  for (let i = 0; i < 2 && !same; i++) {
    const held = (seed + i) >>> 0;
    const incumbent = result(await play(held, old.weights));
    const challenger = result(await play(held, candidate.weights));
    samples.push({ seed: held, incumbent, challenger });
  }
  const delta = (k) => samples.reduce((s, x) => s + x.challenger[k] - x.incumbent[k], 0);
  const promoted =
    !same &&
    delta('activity') >= 0 &&
    delta('h1') >= 0 &&
    ((delta('activity') > 0 && delta('score') >= 0) ||
      (delta('h2') >= 0 && delta('h3') >= 0 && delta('score') > 0));
  if (!promoted) state.best = old;
  const check = { generation: state.generation, samples, promoted, same };
  state.history.at(-1).validation = check;
  return check;
}
module.exports = { annotate, validate };
