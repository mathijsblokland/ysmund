// Analysis only. Never imported by the player, reward or training code.
const valid = (r) => !['fout', 'onderbroken'].includes(r.stop);
const evaluation = (r) => valid(r) && ['baseline', 'reference', 'veteran', 'champion'].includes(r.mode);
const key = (r) => JSON.stringify([r.seed, r.start, r.round, r.fate ?? null, r.mode, r.audit?.series]);
function economy(run, s, entry, worth) {
  if (!s.cls || !Number.isFinite(s.gold)) return;
  const days = (run.audit.economy ??= []);
  const chapter =
      s.quests?.q_crown || s.chapters?.includes(3)
        ? 3
        : s.quests?.q_hollow || s.city || s.chapters?.includes(2)
          ? 2
          : 1,
    day = s.day ?? 1;
  let row = days.at(-1);
  if (!row || row.chapter !== chapter || row.day !== day) {
    row = { chapter, day, income: 0, expenses: 0 };
    days.push(row);
  }
  const gold = entry.flow?.net.gold || 0;
  row.income += Math.max(0, gold);
  row.expenses += Math.max(0, -gold);
  row.gold = s.gold;
  row.wealth = worth(s);
}
function activity(run) {
  const last = run.log.slice(-100);
  const kinds = new Set(),
    locks = new Map();
  let outside = 0;
  for (const e of last) {
    const intent = e.intent || {},
      d = e.flow;
    if (intent.blocked) {
      const id = JSON.stringify([intent.objective, intent.blocked]);
      const lock = locks.get(id) || { objective: intent.objective, text: intent.blocked, count: 0 };
      lock.count++;
      lock.step = e.step;
      lock.place = e.place;
      locks.set(id, lock);
    }
    if (!d || intent.looping) continue;
    const keys = Object.keys(d.net);
    let type;
    if (keys.some((k) => k.startsWith('goods.')) && d.net.gold) type = 'Handel';
    else if (keys.some((k) => k.startsWith('made.')) || (/craft|cook|brew/i.test(e.action) && keys.length))
      type = 'Ambacht';
    else if (keys.some((k) => k.startsWith('materials.') && d.net[k] > 0)) type = 'Verzamelen';
    else if (intent.detour && (d.progress.length || keys.some((k) => k.startsWith('items.'))))
      type = 'Uitstap';
    if (type) {
      kinds.add(type);
      if (intent.detour) outside++;
    }
  }
  const a = run.audit;
  a.locks = [...locks.values()].sort((a, b) => b.count - a.count).slice(0, 5);
  a.activities = [...kinds];
  if (!['limiet', 'herhaling'].includes(run.stop)) return;
  const repeatedLock = a.locks.some((x) => x.count >= 3);
  const voluntary = outside >= 2 && !repeatedLock;
  a.activityEvidence = { detours: outside, repeatedLock, window: last.length };
  // Preserve the original stall signal even when the last actions were productive.
  if (a.stall && voluntary && a.stall.objective) {
    a.activity = 'Vrij spel met stagnatiesignaal';
    return;
  }
  if (a.stall) {
    a.activity = 'Mogelijke stagnatie';
    return;
  }
  if (repeatedLock) a.activity = 'Herhaalde voorwaarde';
  else if (voluntary) a.activity = 'Actief vrij spel';
  else if (kinds.size && a.activity === 'Onbeslist') a.activity = 'Economisch actief · doel onbekend';
}
function candidates(rows, checks = []) {
  const seen = new Set(checks.map((c) => c.task + '/' + c.index));
  const groups = new Map();
  for (const r of rows.filter(valid)) {
    r.notes
      .filter((n) => n.type === 'farm')
      .forEach((n, index) => {
        if (!n.evidence || !Number.isInteger(n.from) || n.step <= n.from) return;
        const e = n.evidence,
          source = e.sources.find((x) => x.gold > 0 || x.xp > 0);
        const action = source?.priorChoice || source?.action || n.cause || n.text;
        const scene = n.source?.scene || n.scene;
        const signature = JSON.stringify([scene, action, e.grade, Object.keys(e.net).sort()]);
        const id = JSON.stringify([r.seed, r.fate ?? null, signature]);
        const priority =
          { Ongeverifieerd: 4, 'Kosten of tijd': 3, 'Gemengde inkomsten': 2, 'Voortgang gewijzigd': 1 }[
            e.grade
          ] || 0;
        const prior = groups.get(id),
          checked = seen.has(r.task + '/' + index);
        if (!prior || checked)
          groups.set(id, {
            task: r.task,
            index,
            scene,
            action,
            priority,
            signature,
            checked,
            seed: r.seed,
            step: n.step,
          });
      });
  }
  return [...groups.values()].sort((a, b) => b.priority - a.priority || a.step - b.step);
}
function select(rows, checks, limit = 3) {
  const signatures = new Set();
  return candidates(rows, checks)
    .filter((c) => {
      if (c.checked || signatures.has(c.signature)) return false;
      signatures.add(c.signature);
      return true;
    })
    .slice(0, limit);
}
function comparison(rows, previous, manifest, prev) {
  if (!prev) return null;
  const baseline = (rs) => rs.filter((r) => valid(r) && r.mode === 'baseline' && r.audit);
  const a = baseline(previous),
    b = baseline(rows);
  const lookup = new Map(a.map((r) => [JSON.stringify([key(r), r.persona]), r]));
  const pairs = b.map((r) => [lookup.get(JSON.stringify([key(r), r.persona])), r]).filter(([x]) => x);
  const sets = [pairs.map((p) => p[0]), pairs.map((p) => p[1])];
  const metrics = {};
  const fields = {
    'H2 gestart (%)': (r) => 100 * !!r.audit.h2Start,
    'H3 gestart (%)': (r) => 100 * !!r.audit.h3Start,
    'H3 voltooid (%)': (r) => 100 * !!r.audit.h3End,
    'Zijmissie (%)': (r) => 100 * !!r.audit.sideQuests?.length,
    'Handelswinst behaald (%)': (r) => 100 * !!r.journey?.firstProfitableSale,
    'Mogelijke stagnatie (%)': (r) => 100 * !!r.audit.stall,
    'Farmmelding (%)': (r) => 100 * r.notes.some((n) => n.type === 'farm'),
    Eindgoud: (r) => r.gold,
    Stappen: (r) => r.steps,
  };
  for (const [name, get] of Object.entries(pairs.length ? fields : {})) {
    const values = sets.map((rs) => (rs.length ? rs.reduce((sum, r) => sum + get(r), 0) / rs.length : null));
    metrics[name] = [...values, values.every(Number.isFinite) ? values[1] - values[0] : null];
  }
  return {
    before: prev.build,
    after: manifest.build,
    priorSeed: prev.seed,
    seed: manifest.seed,
    paired: pairs.length,
    counts: [a.length, b.length],
    metrics,
    decisionsComparable: !!manifest.decisions && manifest.decisions === prev.decisions,
  };
}
function coverage(rows, manifest) {
  const personas = manifest.personas || Object.keys(require('./player').profiles);
  const per = manifest.pairs * (manifest.audit ? 4 : 3);
  const expected = personas.length * (manifest.train + 8 * manifest.generations + per);
  const rounds = new Map();
  for (const r of rows) {
    if (!rounds.has(r.round))
      rounds.set(r.round, {
        round: r.round,
        expected,
        per,
        usable: 0,
        evaluations: Object.fromEntries(personas.map((p) => [p, 0])),
      });
    const row = rounds.get(r.round);
    if (valid(r)) row.usable++;
    if (evaluation(r) && Object.hasOwn(row.evaluations, r.persona)) row.evaluations[r.persona]++;
  }
  return [...rounds.values()]
    .map((r) => ({
      ...r,
      complete: r.usable === expected && Object.values(r.evaluations).every((n) => n === per),
    }))
    .sort((a, b) => a.round - b.round);
}
function summarize(rows) {
  const groups = new Map(),
    days = new Map(),
    blocks = [];
  for (const r of rows.filter(evaluation)) {
    const a = r.audit;
    if (!a) continue;
    const id = key(r);
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(r);
    for (const d of a.economy || []) {
      const key = d.chapter + '/' + d.day;
      const v = days.get(key) || {
        chapter: d.chapter,
        day: d.day,
        n: 0,
        wealthN: 0,
        income: 0,
        expenses: 0,
        gold: 0,
        wealth: 0,
      };
      for (const k of ['income', 'expenses', 'gold']) v[k] += d[k];
      if (Number.isFinite(d.wealth)) {
        v.wealthN++;
        v.wealth += d.wealth;
      }
      v.n++;
      days.set(key, v);
    }
  }
  for (const group of groups.values())
    for (const r of group) {
      const a = r.audit;
      if (!a.stall && !a.locks?.length && !a.lastLock) continue;
      const objective = a.stall?.objective || a.lastObjective;
      const lock = a.locks?.find((x) => x.objective === objective) || (!a.locks ? a.lastLock : null);
      if (!a.stall && !lock) continue;
      const chapter = a.h3Start ? 3 : a.h2Start ? 2 : 1;
      if (a['h' + chapter + 'End'] || (chapter === 1 && r.journey?.end)) continue;
      const peer = group.find(
        (x) =>
          x !== r && (chapter === 1 ? x.audit.h2Start : chapter === 2 ? x.audit.h2Continued : x.audit.h3End),
      );
      blocks.push({
        task: r.task,
        seed: r.seed,
        mode: r.mode,
        chapter,
        objective,
        activity: a.activity,
        lock: lock?.text,
        count: lock?.count,
        step: a.stall?.step || lock?.step,
        place: a.stall?.place || lock?.place,
        peer: peer?.task,
        onlyPeer: peer ? (peer.visited || []).filter((v) => !r.visited?.includes(v)).slice(0, 10) : [],
        quests: peer?.quests?.filter((q) => !r.quests?.includes(q)) || [],
      });
    }
  return {
    days: [...days.values()].sort((a, b) => a.chapter - b.chapter || a.day - b.day),
    blocks: blocks.sort((a, b) => Number(!!b.peer) - Number(!!a.peer)),
  };
}
module.exports = { coverage, activity, economy, candidates, select, comparison, summarize };
