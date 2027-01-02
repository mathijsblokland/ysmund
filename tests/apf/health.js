const fs = require('node:fs'),
  path = require('node:path');
const { folder, read } = require('./nightly');
const validTask = /^[a-z]+-\d+-\d+$/;
function location(id, task) {
  if (
    !/^night-\d+$/.test(id) ||
    typeof id !== 'string' ||
    (task !== undefined && (!validTask.test(task) || typeof task !== 'string'))
  )
    throw Error('Onbekende sessie');
  return path.join(folder, id, task || '');
}
function trace(id, task) {
  if (!task) throw Error('Taak ontbreekt');
  return path.join(location(id, task), 'trace.json.gz');
}
const roundKey = (r) => [r.persona, r.start, r.seed, r.fate ?? 'shared', r.round, r.audit?.series].join('/');
function compare(a, b) {
  const outcomes = (r) => ({
    ...r,
    ...(r.journey && !r.journey.sandbox
      ? {
          cleared: Number(!!r.journey.end && !r.journey.terminal),
          limitH1: Number(!r.journey.end && r.stop === 'limiet'),
          stalled: r.audit ? Number(!r.journey.end && !!r.audit.stall) : undefined,
          tradeWin: Number(!!r.journey.firstProfitableSale),
        }
      : {}),
  });
  a = a.map(outcomes);
  b = b.map(outcomes);
  const map = new Map(a.map((r) => [roundKey(r), r]));
  const pairs = b.map((y) => [map.get(roundKey(y)), y]).filter(([x]) => x);
  const metrics = {};
  for (const k of [
    'score',
    'gold',
    'xp',
    'missions',
    'gap',
    'issues',
    'profit',
    'scenes',
    'cleared',
    'limitH1',
    'stalled',
    'tradeWin',
  ]) {
    const values = pairs
      .filter(([x, y]) => Number.isFinite(x[k]) && Number.isFinite(y[k]))
      .map(([x, y]) => y[k] - x[k]);
    const n = values.length;
    if (!n) continue;
    const avg = values.reduce((a, b) => a + b) / n;
    const se = n > 1 ? Math.sqrt(values.reduce((s, v) => s + (v - avg) ** 2, 0) / (n * (n - 1))) : null;
    metrics[k] = {
      avg,
      n,
      se,
      up: values.filter((x) => x > 0).length,
      down: values.filter((x) => x < 0).length,
    };
  }
  return metrics;
}
function assessment(metrics) {
  const m = metrics.cleared;
  if (!m || m.n < 20) return 'Onvoldoende H1-paren';
  const direction = m.avg > 0 ? 'vaker door' : 'minder vaak door';
  if (m.up + m.down >= 10 && Math.abs(m.avg) > 2 * m.se) return 'H1-signaal · ' + direction;
  if (metrics.score?.avg > 0 && m.avg <= 0) return 'Score stijgt zonder H1-winst';
  if (metrics.stalled?.avg < 0) return 'Minder signalen van stagnatie · H1 onzeker';
  return 'Geen duidelijk H1-verschil';
}
function analyze(rows, catalog, previous = []) {
  const coverage = {};
  for (const [k, ids] of Object.entries(catalog)) {
    const seen = new Set(rows.flatMap((r) => (k === 'locations' ? Object.keys(r.locations) : r[k])));
    const missing = ids.filter((id) => !seen.has(id));
    coverage[k] = { total: ids.length, seen: ids.length - missing.length, missing };
  }
  const issues = new Map();
  for (const r of rows)
    for (const f of r.notes) {
      const key = [f.type, f.scene || '', f.text.split('\n')[0].replace(/\d+ms/g, '#ms')].join(' · ');
      if (!issues.has(key)) issues.set(key, { key, examples: [] });
      issues.get(key).examples.push({ task: r.task, step: f.step, seed: r.seed });
    }
  const usable = (r) => !['fout', 'onderbroken'].includes(r.stop);
  const comparisons = [];
  for (const persona of new Set(rows.map((r) => r.persona))) {
    const cohort = rows.filter((r) => r.persona === persona && usable(r));
    const baseline = cohort.filter((r) => r.mode === 'baseline');
    for (const mode of ['veteran', 'champion', 'regressie']) {
      const a =
        mode === 'regressie'
          ? previous.filter((r) => r.persona === persona && usable(r) && r.mode === 'baseline')
          : baseline;
      const b = mode === 'regressie' ? baseline : cohort.filter((r) => r.mode === mode);
      const metrics = compare(a, b);
      if (metrics.score) comparisons.push({ persona, mode, metrics, assessment: assessment(metrics) });
    }
  }
  return {
    benchmark: require('./benchmark').review(rows),
    coverage,
    comparisons,
    issues: [...issues.values()].sort((a, b) => b.examples.length - a.examples.length),
    failed: rows.filter((r) => !usable(r)).length,
  };
}
function rowsFor(id) {
  const dir = location(id);
  return fs
    .readdirSync(dir)
    .filter((x) => validTask.test(x))
    .map((task) => {
      const r = read(path.join(dir, task, 'summary.json'));
      return { ...r, profit: r.ledger.tradeProfit || 0 };
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}
// The scheduler uses different evaluation offsets in audit and normal mode.
function compatible(a, b) {
  return a.steps === b.steps && a.start === b.start && a.seed === b.seed && !!a.audit === !!b.audit;
}
function data(id, ref) {
  const dir = location(id),
    manifest = read(path.join(dir, 'manifest.json'));
  const rows = rowsFor(id);
  const checks = fs
    .readdirSync(dir)
    .filter((x) => /^farm-[a-z]+-\d+-\d+-\d+\.json$/.test(x))
    .map((x) => read(path.join(dir, x)));
  const candidates = fs
    .readdirSync(folder)
    .filter((x) => /^night-\d+$/.test(x) && x < id && fs.existsSync(path.join(folder, x, 'status.json')))
    .sort()
    .reverse();
  // Prefer matched experiments on a different game build. Never silently pair disjoint seeds.
  const priorRuns = candidates
    .map((x) => read(path.join(folder, x, 'manifest.json')))
    .filter(
      (x) => x.steps === manifest.steps && x.start === manifest.start && !!x.audit === !!manifest.audit,
    );
  const version = ref
    ? priorRuns.find((x) => x.id === ref)
    : priorRuns.find((x) => x.build !== manifest.build && compatible(x, manifest)) ||
      priorRuns.find((x) => compatible(x, manifest));
  if (!ref) ref = priorRuns.find((x) => compatible(x, manifest))?.id;
  const prev = ref && read(path.join(location(ref), 'manifest.json'));
  if (prev && prev.start !== manifest.start) throw Error('Kies dezelfde startmodus');
  if (prev && prev.steps !== manifest.steps) throw Error('Kies dezelfde staplimiet voor een vergelijking');
  const previous = prev ? rowsFor(ref) : [];
  const review = require('./review');
  const before = version && (version.id === ref ? previous : rowsFor(version.id));
  const signals = review.candidates(rows, checks);
  return {
    review: {
      ...review.summarize(rows),
      quality: require('./quality').quality(rows),
      understanding: require('./understanding').summarize(rows, manifest, prev),
      coverage: review.coverage(rows, manifest),
      version: version && { id: version.id, ...review.comparison(rows, before, manifest, version) },
      signals: signals.map((x) => [x.task, x.index, x.priority]),
    },
    manifest,
    status: read(path.join(dir, 'status.json')),
    rows,
    checks,
    previous: prev?.id,
    previousStatus: prev && read(path.join(location(ref), 'status.json')),
    policyChanged: prev && prev.policy !== manifest.policy,
    ...analyze(rows, manifest.catalog, previous),
  };
}
function serve(url, res, send) {
  if (url === '/inspect' || url === '/inspect.js') {
    const html = url === '/inspect';
    res.setHeader('Content-Type', html ? 'text/html; charset=utf-8' : 'application/javascript');
    res.end(fs.readFileSync(path.join(__dirname, html ? 'inspect.html' : 'inspect.js')));
    return true;
  }
  if (['/health', '/health-ui.js'].includes(url)) {
    res.setHeader('Content-Type', url === '/health' ? 'text/html; charset=utf-8' : 'application/javascript');
    res.end(fs.readFileSync(path.join(__dirname, url === '/health' ? 'health.html' : 'health-ui.js')));
    return true;
  }
  if (url === '/nights') {
    send(
      fs.existsSync(folder)
        ? fs
            .readdirSync(folder)
            .filter((id) => /^night-\d+$/.test(id) && fs.existsSync(path.join(folder, id, 'status.json')))
            .sort()
            .reverse()
        : [],
    );
    return true;
  }
  const match = url.match(/^\/night\/(night-\d+)(?:\/(night-\d+|[a-z]+-\d+-\d+|bundle))?$/);
  if (!match) return false;
  const [, id, part] = match;
  if (part === 'bundle') {
    const dir = location(id);
    if (!fs.existsSync(dir)) throw Error('Onbekende nachtrun');
    res.setHeader('Content-Type', 'application/gzip');
    res.setHeader('Content-Disposition', 'attachment; filename="' + id + '.tar.gz"');
    const child = require('node:child_process').spawn('tar', [
      '-czf',
      '-',
      '--exclude=.partial-*',
      '--exclude=pid',
      '--exclude=*.tmp',
      '-C',
      dir,
      '.',
    ]);
    child.stdout.pipe(res, { end: false });
    child.once('error', () => res.destroy());
    child.once('close', (code) => (code === 0 ? res.end() : res.destroy()));
    res.on('close', () => child.kill());
  } else if (part && validTask.test(part)) {
    const raw = fs.readFileSync(trace(id, part));
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Encoding', 'gzip');
    res.end(raw);
  } else send(data(id, part));
  return true;
}
module.exports = { compatible, serve, trace, analyze, compare, location, data };
