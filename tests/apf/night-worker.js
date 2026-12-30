const fs = require('node:fs'),
  path = require('node:path'),
  z = require('node:zlib'),
  crypto = require('node:crypto');
const { play } = require('../aiplay');
const { memory } = require('./learning');
const { build, policy } = require('./metrics');
const { summary } = require('./report');
const digest = (x) => crypto.createHash('sha256').update(x).digest('hex');
const rss = () => Math.ceil(process.memoryUsage.rss() / 2 ** 20);
async function execute({ root, stage, previous, task, manifest, benchmark }) {
  const cpuStart = process.cpuUsage();

  if (build !== manifest.build || policy !== manifest.policy)
    throw Error('Versie gewijzigd tijdens experiment');
  const start = performance.now();
  const o = { ...task, out: undefined, steps: manifest.steps, engine: 'utility' };
  const key = [build, policy, o.persona, o.start, o.steps, 'dom'].join('-');
  const before = previous
    ? z.gunzipSync(fs.readFileSync(path.join(root, previous, 'profile.gz')))
    : Buffer.from(JSON.stringify({ key, q: {}, trained: 0, generation: 0, pool: [], history: [] }));
  const state = JSON.parse(before);
  if (state.key !== key) throw Error('Profiel past niet bij experiment');
  const agent = memory({ ...o, out: stage }, state);
  let next = 0;

  const onStep = (step, s) => {
    const updated = Date.now();
    if (updated < next) return;
    next = updated + 1000;
    const data = {
      task: task.id,
      mode: o.mode,
      generation: state.generation,
      seed: agent.seed,
      step,
      updated,
      hp: s.hp,
      gold: s.gold,
      level: s.level,
      place: s.city || s.scene || 'Intro',
    };
    if (!benchmark) process.send({ task: task.id, rss: rss(), progress: data });
  };
  const r = await play({ ...o, seed: agent.seed }, null, { ...agent.config, onStep });
  if (benchmark)
    return { steps: r.log.length, stop: r.stop, peakMB: Math.ceil(process.resourceUsage().maxRSS / 1024) };
  const changed = agent.finish(r);
  const after = changed ? Buffer.from(JSON.stringify(changed)) : before;
  if (changed) fs.writeFileSync(path.join(stage, 'profile.gz'), z.gzipSync(after));
  r.provenance = {
    night: manifest.id,
    task: task.id,
    previous,
    before: digest(before),
    after: digest(after),
  };
  fs.writeFileSync(path.join(stage, 'trace.json.gz'), z.gzipSync(JSON.stringify(r)));
  const m = r.metrics;
  const usage = process.cpuUsage(cpuStart);
  const result = {
    ...summary(r),
    task: task.id,
    round: task.round,
    previous,
    trained: !!changed,
    profile: r.provenance.after,
    training: r.training,
    notes: r.notes,
    quests: r.missions,
    visited: [...new Set(r.log.map((x) => x.place))],
    fights: [...new Set(m.fights.map((x) => x.id))],
    recipes: Object.keys(m.recipes),
    items: [...new Set(m.events.flatMap((x) => Object.keys(x.items)))],
    ledger: m.ledger,
    xp: m.xp,
    gap: m.longestGap,
    unchanged: m.unchanged,
    locations: m.visits,
    firstLevel: m.firstLevel,
    learned: r.log.filter((x) => x.learned).length,
    ms: Math.round(performance.now() - start),
    peakMB: Math.ceil(process.resourceUsage().maxRSS / 1024),
    cpuMs: Math.round((usage.user + usage.system) / 1000),
  };
  fs.writeFileSync(path.join(stage, 'summary.json'), JSON.stringify(result));

  return {
    steps: result.steps,
    stop: result.stop,
    peakMB: result.peakMB,
    cpuMs: result.cpuMs,
    trained: result.trained,
  };
}
process.on('message', async (job) => {
  try {
    const result = await execute(job);
    process.send({ task: job.task.id, result, rss: rss() });
  } catch (e) {
    process.send({ task: job.task.id, error: e.message, rss: rss() });
  }
});
process.on('disconnect', () => process.exit(0));
