// Retrospective measurements only. No feedback into the policy.
function measure(entry, next) {
  const d = entry.perspective;
  if (!d) return;
  const chosen = entry.alternatives.find((a) => a.index === entry.i);
  const expect = chosen?.assessment?.expect;
  const gold = next.gold - entry.gold,
    days = next.day - entry.day;
  const result = { gain: gold > 0, spend: gold < 0, time: days > 0, change: !entry.same };
  const hit =
    expect === 'change' || (expect === 'time' ? Number.isFinite(days) : Number.isFinite(gold))
      ? result[expect]
      : undefined;
  d.actual = { gold, days, hp: next.hp - entry.hp, changed: !entry.same };
  d.hit = hit;
  d.signal = !expect
    ? 'onbekend'
    : hit === false
      ? 'afwijking'
      : hit === undefined
        ? 'onmeetbaar'
        : undefined;
}
function report(log) {
  const totals = { steps: 0, tested: 0, miss: 0, unknown: 0, parked: 0, memory: 0, examples: [] };
  for (const e of log) {
    const d = e.perspective;
    if (!d) continue;
    totals.steps++;
    if (d.hit != null) totals.tested++;
    if (d.hit === false) totals.miss++;
    if (d.signal === 'onbekend') totals.unknown++;
    if (d.plan.paused) totals.parked++;
    if (e.alternatives.find((a) => a.index === e.i)?.assessment?.evidence.length) totals.memory++;
    if (d.signal && totals.examples.length < 4) totals.examples.push([e.step, d.signal, e.action]);
  }
  return totals.steps ? totals : undefined;
}
module.exports = { measure, report };
