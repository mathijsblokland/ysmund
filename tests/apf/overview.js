// The dashboard worker owns the index. Only immutable completed sessions enter it.
const { parentPort, workerData } = require('node:worker_threads');
const { monitor } = require('./monitor');
const keys = ['experiment', 'persona', 'generation', 'mode'];
const distinct = (rows, k) =>
  [...new Set(rows.map((r) => String(r[k])))].sort((a, b) => b.localeCompare(a, 'nl', { numeric: true }));
function overview(base) {
  const source = monitor(base, (x) => x);
  const fs = require('node:fs'),
    path = require('node:path');
  const root = path.join(base, 'nights');
  const stamp = (file) => fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs;
  let version,
    index,
    expires = 0;
  function query(search) {
    const p = new URLSearchParams(search);
    if (!index || Date.now() >= expires) {
      const next = JSON.stringify([
        stamp(base),
        stamp(root),
        ...(fs.existsSync(root)
          ? fs
              .readdirSync(root)
              .filter((id) => /^night-\d+$/.test(id))
              .map((id) => [id, stamp(path.join(root, id))])
          : []),
      ]);
      if (!index || next !== version || index.unreadable.length) {
        index = source.catalog();
        version = next;
      }
      expires = Date.now() + 5000;
    }
    const { rows, unreadable } = index;
    const experiments = distinct(
      rows.map((x) => x.brief),
      'experiment',
    );
    const scope =
      p.get('experiment') === 'latest'
        ? experiments.find((x) => x !== 'Los') || ''
        : p.get('experiment') || '';
    const filtered = rows.filter(({ brief: r }) =>
      keys.every((k) => {
        const value = k === 'experiment' ? scope : p.get(k);
        return !value || String(r[k]) === value;
      }),
    );
    const offset = Math.min(
      Math.max(0, Number.parseInt(p.get('page'), 10) || 0),
      Math.max(0, Math.ceil(filtered.length / 25) - 1),
    );
    const common = {
      scope,
      experiments,
      unreadable: unreadable.length,
      total: filtered.length,
      page: offset,
    };
    if (p.get('view') === 'agents') {
      const counts = new Map(),
        sample = [];
      const experiment = scope || experiments.find((x) => x !== 'Los');
      for (const { brief: r } of rows) {
        if (r.task && r.experiment !== experiment) continue;
        const key = JSON.stringify([r.trainingKey, r.persona, r.mode, !!r.task]);
        const bucket = counts.get(key) || [];
        if (!counts.has(key)) counts.set(key, bucket);
        if (bucket.length < (r.task ? 5 : 10)) {
          const item = {
            id: r.id,
            task: r.task,
            trainingKey: r.trainingKey,
            experiment: r.experiment,
            persona: r.persona,
            mode: r.mode,
            score: r.score,
            stop: r.stop,
            trained: r.trained,
            count: 0,
          };
          bucket.push(item);
          sample.push(item);
        }
        if (r.trained) bucket[0].count++;
      }
      return { ...common, rows: sample, standalone: rows.length - rows.filter((x) => x.task).length };
    }
    if (p.get('view') === 'log') {
      const anchor = p.get('id');
      const found = anchor ? rows.find((x) => x.id === anchor) : null;
      return {
        ...common,
        linked: found?.brief,
        options: Object.fromEntries(
          keys.map((k) => [
            k,
            distinct(
              rows.map((x) => x.brief),
              k,
            ),
          ]),
        ),
        rows: filtered.slice(offset * 25, offset * 25 + 25).map((x) => x.brief),
      };
    }
    const totals = {
      steps: 0,
      failed: 0,
      farms: 0,
      limits: 0,
      terminal: 0,
      side: 0,
      sideMeasured: 0,
      craft: 0,
      h1: 0,
      h2: 0,
      h3: 0,
      story: 0,
      tracked: 0,
      trade: 0,
    };
    const averages = {},
      issues = new Map(),
      players = new Map();
    for (const { brief: r, signals: s } of filtered) {
      totals.steps += r.steps || 0;
      for (const n of s.notes) {
        const key = n.type + ' · ' + n.text;
        if (!issues.has(key)) issues.set(key, { type: n.type, text: n.text, id: r.id, count: 0 });
        issues.get(key).count++;
      }
      if (s.notes.some((n) => n.type === 'farm')) totals.farms++;
      if (['fout', 'onderbroken'].includes(r.stop)) {
        totals.failed++;
        continue;
      }
      if (s.terminal) totals.terminal++;
      if (s.side != null) {
        totals.sideMeasured++;
        if (s.side) totals.side++;
      }
      if (s.craft) totals.craft++;
      if (r.stop === 'limiet') totals.limits++;
      for (const k of ['gold', 'missions', 'steps', 'level']) {
        if (!Number.isFinite(r[k])) continue;
        const a = (averages[k] ??= { n: 0, sum: 0 });
        a.n++;
        a.sum += r[k];
      }
      if (!players.has(r.persona))
        players.set(r.persona, { name: r.persona, n: 0, story: 0, h1: 0, h2: 0, tracked: 0 });
      const player = players.get(r.persona);
      player.n++;
      if (s.story) {
        totals.story++;
        player.story++;
        if (s.h1) {
          totals.h1++;
          player.h1++;
        }
        if (s.trade) totals.trade++;
        if (s.tracked) {
          totals.tracked++;
          player.tracked++;
          if (s.h2) {
            totals.h2++;
            player.h2++;
          }
          if (s.h3) totals.h3++;
        }
      }
    }
    const priority = (x) => (['fout', 'uitvoering'].includes(x.type) ? 2 : x.type === 'farm' ? 1 : 0);
    const top = [...issues.values()].sort((a, b) => priority(b) - priority(a) || b.count - a.count);
    return {
      ...common,
      totals,
      averages,
      players: [...players.values()].sort((a, b) => b.n - a.n).slice(0, 12),
      issues: top.slice(0, 5),
      groups: top.length,
    };
  }
  return query;
}
module.exports = { overview };
if (parentPort && workerData?.dashboard) {
  const query = overview(workerData.base);
  parentPort.on('message', ({ id, search }) => {
    try {
      parentPort.postMessage({ id, result: query(search) });
    } catch (e) {
      parentPort.postMessage({ id, error: e.message });
    }
  });
}
