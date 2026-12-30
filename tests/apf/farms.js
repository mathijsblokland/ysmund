// Observer only. Never feed save-state evidence back into the player or its reward.
function worth(s) {
  let total = s.gold;
  if (!Number.isFinite(total)) return null;
  for (const [id, qty] of Object.entries(s.goods || {})) {
    if (!qty) continue;
    if (!Number.isFinite(s.cost?.[id])) return null;
    total += qty * s.cost[id];
  }
  return Math.round(total * 10) / 10;
}
const fields = ['items', 'goods', 'made', 'materials', 'rep'];
function change(a, b) {
  const net = {};
  for (const key of ['gold', 'xp', 'hp'])
    if (Number.isFinite(a[key]) && Number.isFinite(b[key]) && a[key] !== b[key]) net[key] = b[key] - a[key];
  for (const field of fields) {
    for (const key of new Set([...Object.keys(a[field] || {}), ...Object.keys(b[field] || {})])) {
      const d = (b[field]?.[key] ?? 0) - (a[field]?.[key] ?? 0);
      if (Number.isFinite(d) && d) net[field + '.' + key] = d;
    }
  }
  const progress = ['flags', 'recipes', 'quests', 'known'].filter(
    (k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]),
  );
  const phases = (b.day - a.day) * 4 + (b.phase ?? 0) - (a.phase ?? 0);
  const x = worth(a),
    y = worth(b);
  return {
    net,
    progress,
    phases: Number.isFinite(phases) ? phases : null,
    wealth: x === null || y === null ? null : Math.round((y - x) * 10) / 10,
  };
}
function observe(initial) {
  let prev = initial,
    choice;
  return (s, e) => {
    if (!e.nav && !/^(Continue|Draw a card|Next|Story|Later)$/i.test(e.action)) choice = e;
    if (prev.cls && s.cls) {
      const d = change(prev, s);
      if (
        d.wealth === null ||
        d.phases === null ||
        d.progress.length ||
        Object.keys(d.net).length ||
        d.phases ||
        d.wealth
      )
        e.flow = {
          ...d,
          ...((d.net.gold || d.net.xp) && choice && choice !== e
            ? { priorChoice: choice.action, priorStep: choice.step }
            : {}),
        };
    }
    prev = s;
  };
}
function windowReport(log) {
  const sources = [],
    progress = new Set(),
    net = {},
    spent = {};
  let phases = 0,
    wealth = 0;
  for (const e of log) {
    const d = e.flow;
    if (!d) continue;
    phases = phases === null || d.phases === null ? null : phases + d.phases;
    wealth = wealth === null || d.wealth === null ? null : wealth + d.wealth;
    d.progress.forEach((k) => progress.add(k));
    for (const [k, v] of Object.entries(d.net)) {
      net[k] = (net[k] || 0) + v;
      if (v < 0) spent[k] = (spent[k] || 0) - v;
    }
    if (d.net.gold || d.net.xp)
      sources.push({
        step: e.step,
        action: e.action,
        priorChoice: d.priorChoice,
        priorStep: d.priorStep,
        gold: d.net.gold || 0,
        xp: d.net.xp || 0,
      });
  }
  const income = sources.filter((x) => x.gold > 0 || x.xp > 0);
  const mixed = new Set(income.map((x) => x.action)).size > 1;
  const grade = progress.size
    ? 'Voortgang gewijzigd'
    : mixed
      ? 'Gemengde inkomsten'
      : Object.keys(spent).length || phases
        ? 'Kosten of tijd'
        : 'Ongeverifieerd';
  return {
    net,
    spent,
    phases,
    wealth: wealth === null ? null : Math.round(wealth * 10) / 10,
    progress: [...progress],
    grade,
    sources,
  };
}
function annotate(run) {
  // Detect repeated escape XP independently of level changes and generic reward heuristics.
  const escapes = new Map();
  for (const e of run.log) {
    if (!(e.flow?.net.xp > 0) || !/^Run for it/i.test(e.flow.priorChoice || e.action)) continue;
    const prev = escapes.get(e.place);
    if (prev && e.day === prev.day && e.step - prev.step <= 60 && !prev.reported) {
      run.notes.push({
        type: 'farm',
        text: 'Herhaalde vlucht-XP op dezelfde dag',
        from: prev.step,
        step: e.step,
        scene: e.place,
        category: 'Economie onderzoeken',
        triage: 'Vlucht controleren',
        source: { scene: e.place, step: e.flow.priorStep || e.step, id: e.actionId },
      });
      escapes.set(e.place, { step: e.step, day: e.day, reported: true });
    } else if (!prev?.reported) escapes.set(e.place, e);
  }
  const recent = run.log.slice(-100);
  const active = recent.filter(
    (e) =>
      e.intent?.detour &&
      !e.intent.looping &&
      (e.flow?.progress.length ||
        Object.keys(e.flow?.net || {}).some((k) => /^(goods|items|materials|made)\./.test(k))),
  );
  run.audit.activity = !['limiet', 'herhaling'].includes(run.stop)
    ? 'Afgerond of gestopt'
    : run.audit.stall
      ? 'Mogelijke stagnatie'
      : active.length >= 2
        ? 'Actief vrij spel'
        : 'Onbeslist';
  require('./review').activity(run);
  for (const n of run.notes.filter((n) => n.type === 'farm')) {
    const { sources, ...report } = windowReport(run.log.slice(n.from ?? 0, n.step));
    n.evidence = { ...report, count: sources.length, sources: sources.slice(0, 5) };
  }
}
module.exports = { worth, change, observe, windowReport, annotate };
