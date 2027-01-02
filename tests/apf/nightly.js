if (require.main === module) {
  require('./snapshot').start(true);
  return;
}
const fs = require('node:fs'),
  path = require('node:path'),
  os = require('node:os');
const { pool, controller, sampler, profiles: presets, ceiling, best } = require('./performance');
const { profiles } = require('./player');
const { base } = require('../aiplay');
const { build, policy } = require('./metrics');
const folder = path.join(base, 'nights');
const personas = Object.keys(profiles);
const read = (file) => JSON.parse(fs.readFileSync(file));
function write(file, obj) {
  fs.writeFileSync(file + '.tmp', JSON.stringify(obj));
  fs.renameSync(file + '.tmp', file);
}
function catalog() {
  const g = require('../game').game();
  try {
    const c = Object.values(g.w.CHAPTERS);
    const ids = (k) => [...new Set(c.flatMap((x) => Object.keys(x[k] || {})))];
    return {
      visited: ids('scenes'),
      quests: ids('quests'),
      fights: ids('encounters'),
      recipes: Object.keys(g.w.CRAFT.recipes),
      items: Object.keys(g.w.RULES.items || {}),
      locations: Object.keys(g.w.WORLD.places),
    };
  } finally {
    g.w.close();
  }
}
function schedule(m, round, persona) {
  const tasks = [];
  const start = m.start ?? 'new';
  const add = (mode, offset) =>
    tasks.push({
      id: [persona, round, tasks.length].join('-'),
      mode,
      start,
      persona,
      round,
      seed: (m.seed + round * 10000 + offset) >>> 0,
    });
  for (let i = 0; i < m.train; i++) add('train', i);
  for (let i = 0; i < 8 * m.generations; i++) add('evolve', 2000 + i);
  for (let i = 0; i < m.pairs; i++) {
    const blind = m.audit && i % 2 === 1;
    const offset = 5000 + (m.audit ? Math.floor(i / 2) : i) + (blind ? 0x80000000 : 0);
    for (const mode of m.audit
      ? ['baseline', 'veteran', 'champion', 'reference']
      : ['baseline', 'veteran', 'champion']) {
      add(mode, offset);
      if (m.audit) tasks.at(-1).series = blind ? 'apart' : 'vast';
    }
  }
  return tasks;
}
// Training mutates a profile. Evaluations only read the last committed profile,
// so multiple workers may evaluate it concurrently once training has drained.
function nextLane(lanes) {
  const available = lanes.filter((l) => !l.blocked && l.queue.length);
  const training = available.filter((l) => ['train', 'evolve'].includes(l.queue[0].mode));
  const eligible =
    training.length || lanes.some((l) => l.training) ? training.filter((l) => !l.training) : available;
  return eligible.sort((a, b) => b.queue.length - a.queue.length)[0];
}
function freeGB() {
  const s = fs.statfsSync(folder);
  return (s.bavail * s.bsize) / 2 ** 30;
}
async function benchmark(workers) {
  const results = [],
    sample = sampler();
  for (let n = 1; n <= workers; n++) {
    const workersPool = pool();
    try {
      if (n > 1 && sample().pressure) {
        console.log('Benchmark gestopt bij geheugendruk');
        break;
      }
      const play = async (i) => {
        const row = await workersPool.run({
          benchmark: true,
          stage: folder,
          task: {
            id: 'bench-' + i,
            persona: personas[i % personas.length],
            start: 'new',
            seed: 700 + i,
            mode: 'baseline',
          },
          manifest: { build, policy, steps: 40 },
        });
        if (['fout', 'onderbroken'].includes(row.stop)) throw Error('Ongeldige benchmark');
        return row;
      };
      await Promise.all(Array.from({ length: n }, (_, i) => play(i)));
      const t = performance.now(),
        samples = [];
      let i = 0;
      await Promise.all(
        Array.from({ length: n }, async () => {
          while (i < workers * 2) samples.push(await play(i++));
        }),
      );
      const rate = (samples.reduce((s, x) => s + x.steps, 0) * 1000) / (performance.now() - t);
      const reading = sample();
      console.log({
        workers: n,
        stepsPerSecond: +rate.toFixed(2),
        peakMBPerWorker: Math.max(...samples.map((x) => x.peakMB)),
        ...reading,
      });
      if (reading.pressure) break;
      results.push({ workers: n, stepsPerSecond: rate });
    } finally {
      workersPool.close();
    }
  }
  console.log(
    results.length ? 'Advies: --workers ' + best(results) : 'Geen betrouwbare meting bij deze geheugendruk',
  );
  return results;
}
function parse(args) {
  const o = {
    workers: 2,
    steps: 500,
    start: 'new',
    hours: 8,
    seed: 42000,
    train: 8,
    generations: 2,
    pairs: 20,
    rounds: 1000,
  };
  const limits = {
    workers: [1, 8],
    steps: [1, 10000],
    hours: [0.001, 48],
    seed: [0, 4294967295],
    train: [1, 1000],
    generations: [1, 100],
    pairs: [1, 500],
    rounds: [1, 1000],
  };
  for (let i = 0; i < args.length; i++) {
    const k = args[i].slice(2);
    if (!args[i].startsWith('--')) throw Error('Onbekend argument');
    if (k === 'workers' && args[i + 1] === 'auto') {
      o.workers = args[++i];
      continue;
    }
    if (k === 'performance') {
      o.performance = args[++i];
      if (!Object.hasOwn(presets, o.performance)) throw Error('Kies battery, normal of max');
      continue;
    }
    if (k === 'audit') {
      o.audit = true;
      continue;
    }
    if (k === 'benchmark') {
      o.benchmark = true;
      continue;
    }
    if (k === 'start') {
      o.start = args[++i];
      if (!['new', 'chapter1', 'world'].includes(o.start)) throw Error('Kies new, chapter1 of world');
      continue;
    }
    if (k === 'resume') {
      o.resume = args[++i];
      if (!/^night-\d+$/.test(o.resume)) throw Error('Geef de naam van de nachtrun');
      continue;
    }
    const x = Number(args[++i]);
    if (
      !Object.hasOwn(limits, k) ||
      !Number.isFinite(x) ||
      x < limits[k][0] ||
      x > limits[k][1] ||
      (k !== 'hours' && !Number.isInteger(x))
    )
      throw Error('Ongeldige optie ' + k);
    o[k] = x;
  }
  if (o.benchmark && !args.includes('--workers')) o.workers = 8;
  if (!o.benchmark && o.performance && !args.includes('--workers')) o.workers = 'auto';
  o.performance ??= o.workers === 'auto' ? 'normal' : 'max';
  return o;
}
async function main(args, snapshot) {
  const o = parse(args);
  fs.mkdirSync(folder, { recursive: true });
  const compatibility = require('./understanding').preflight();
  if (o.benchmark) return benchmark(o.workers === 'auto' ? presets[o.performance] : ceiling(o));
  const id = o.resume || 'night-' + Date.now();
  const root = path.join(folder, id),
    file = (name) => path.join(root, name);
  if (!o.resume) fs.mkdirSync(root);
  const manifest = o.resume
    ? read(file('manifest.json'))
    : {
        ...o,
        id,
        build,
        policy,
        decisions: require('./metrics').decisions,
        node: process.version,
        platform: process.platform,
        arch: process.arch,
        created: new Date().toISOString(),
        catalog: catalog(),
        compatibility,
        personas,
        ...snapshot,
      };
  if (manifest.build !== build || manifest.policy !== policy || manifest.node !== process.version)
    throw Error('Herstel eerst de oorspronkelijke game-, speler- en Node-versie');
  const lock = file('pid');
  if (fs.existsSync(lock)) {
    const pid = Number(fs.readFileSync(lock));
    try {
      process.kill(pid, 0);
      throw Error('Deze nachtrun draait al');
    } catch (e) {
      if (e.code !== 'ESRCH') throw e;
    }
    fs.unlinkSync(lock);
  }
  fs.writeFileSync(lock, String(process.pid), { flag: 'wx' });
  let heartbeat, workersPool;
  try {
    if (!o.resume || snapshot?.snapshot !== manifest.snapshot)
      write(file('manifest.json'), { ...manifest, ...snapshot });
    if (o.resume && fs.existsSync(file('pause'))) fs.unlinkSync(file('pause'));
    const deadline = Date.now() + o.hours * 3600000;
    const auto = o.workers === 'auto',
      tuner = controller(auto, ceiling(o)),
      sample = sampler();
    const priorStatus = o.resume && fs.existsSync(file('status.json')) ? read(file('status.json')) : {};
    const status = {
      performance: o.performance,
      auto,
      active: {},
      usableSteps: 0,
      usableRuns: 0,
      sessionSteps: 0,
      id,
      deadline,
      workers: tuner.state.target,
      completed: 0,
      sessionCompleted: 0,
      running: [],
      errors: [],
      retries: priorStatus.retries ?? 0,
      recovered: priorStatus.recovered ?? 0,
      incidents: priorStatus.incidents ?? [],
      started: Date.now(),
      peakMB: 0,
      cpuMs: 0,
      steps: 0,
    };
    let stop = '';
    workersPool = pool((p) => {
      status.active[p.task] = p;
    });
    const save = () =>
      write(file('status.json'), {
        ...status,
        ...tuner.state,
        workers: tuner.state.target,
        workerMB: workersPool.rss(),
        stepsPerSecond: +((status.usableSteps * 1000) / Math.max(1, Date.now() - status.started)).toFixed(2),
        updated: Date.now(),
        freeGB: +freeGB().toFixed(2),
        load: os.loadavg()[0],
        freeMB: Math.floor(os.freemem() / 2 ** 20),
        stop: status.running.length ? '' : stop,
      });
    function tick() {
      const m = sample();
      Object.assign(status, m);
      if (!stop) tuner.sample(m, status.usableSteps, status.usableRuns);
      workersPool.trim(tuner.state.target);
      save();
    }
    const cancel = () => {
      stop = 'Onderbroken';
    };
    process.on('SIGINT', cancel);
    process.on('SIGTERM', cancel);
    console.log(id, ' · hervatten met npm run playtest:nightly -- --resume ' + id);
    const lanes = personas.map((persona) => ({ persona, previous: null, blocked: false }));
    const collect = (r) => {
      status.completed++;
      status.steps += r.steps;
      status.cpuMs += r.cpuMs;
      status.peakMB = Math.max(status.peakMB, r.peakMB);
    };

    function limit() {
      if (Date.now() >= deadline) stop = 'Tijdslimiet';
      if (freeGB() < 3) stop = 'Minder dan 3 GB vrije opslag';
      if (fs.existsSync(file('pause'))) stop = 'Gepauzeerd';
      return stop;
    }
    async function advance(lane) {
      const task = lane.queue.shift(),
        target = file(task.id);
      if (fs.existsSync(target)) {
        const r = read(path.join(target, 'summary.json'));
        collect(r);
        if (r.trained) lane.previous = task.id;
        else if (['train', 'evolve'].includes(task.mode)) {
          lane.blocked = true;
          status.errors.push(task.id + ' training mislukt');
        }
        return;
      }
      status.running.push(task.id);
      try {
        const job = {
          task,
          root,
          previous: lane.previous,
          manifest: { id: manifest.id, steps: manifest.steps, build, policy },
        };
        let result;
        for (let attempt = 1; attempt <= 3; attempt++) {
          const stage = fs.mkdtempSync(file('.partial-'));
          try {
            result = await workersPool.run(
              { ...job, stage },
              Math.max(120000, manifest.steps * 1000),
              attempt > 1,
            );
            // Commit a complete task once. The next profile always comes from a committed task.
            fs.renameSync(stage, target);
            if (attempt > 1 && !['fout', 'onderbroken'].includes(result.stop)) status.recovered++;
            break;
          } catch (e) {
            const retry = !!e.retryable && attempt < 3 && !limit();
            const incident = {
              at: new Date().toISOString(),
              task: task.id,
              seed: task.seed,
              mode: task.mode,
              attempt,
              retry,
              previous: lane.previous,
              progress: status.active[task.id],
              message: e.message,
              stack: e.stack,
              ...e.worker,
            };
            fs.appendFileSync(file('worker-errors.jsonl'), JSON.stringify(incident) + '\n');
            status.incidents.push(incident);
            if (status.incidents.length > 20) status.incidents.shift();
            fs.rmSync(stage, { recursive: true, force: true });
            if (!retry) throw e;
            delete status.active[task.id];
            status.retries++;
            console.warn(e.message, '· nieuwe worker, poging', attempt + 1);
            save();
          }
        }
        lane.failures = 0;
        if (!result.trained && ['train', 'evolve'].includes(task.mode)) {
          lane.blocked = true;
          status.errors.push(task.id + ' training mislukt');
        }
        if (result.trained) lane.previous = task.id;
        collect(result);
        status.sessionCompleted++;
        status.sessionSteps += result.steps;
        if (!['fout', 'onderbroken'].includes(result.stop)) {
          status.usableSteps += result.steps;
          status.usableRuns++;
        }
        console.log(status.completed, task.id, result.stop, result.steps, 'stappen', result.peakMB + ' MB');
      } catch (e) {
        // Never skip a profile dependency. An absent evaluation can be filled on resume.
        lane.failures = (lane.failures || 0) + 1;
        lane.blocked = ['train', 'evolve'].includes(task.mode) || !e.retryable || lane.failures >= 2;
        status.errors.push(e.message);
        console.error(e.message);
      } finally {
        status.running = status.running.filter((x) => x !== task.id);
        delete status.active[task.id];
        workersPool.trim(tuner.state.target);
      }
    }
    tick();
    heartbeat = setInterval(tick, 2000);
    for (let round = 0; round < manifest.rounds && !limit(); round++) {
      for (const lane of lanes) lane.queue = schedule(manifest, round, lane.persona);
      if (lanes.every((l) => l.blocked)) break;
      const active = new Set();
      while (true) {
        while (active.size < tuner.state.target && !limit()) {
          const lane = nextLane(lanes);
          if (!lane) break;
          lane.training = ['train', 'evolve'].includes(lane.queue[0].mode);
          const job = advance(lane).finally(() => {
            active.delete(job);
            lane.training = false;
          });
          active.add(job);
        }
        if (!active.size) break;
        await Promise.race(active);
      }
    }
    stop ||= status.errors.length ? 'Controle nodig' : 'Voltooid';
    save();
    console.log(id, stop, status.completed, 'sessies');
    if (status.errors.length) process.exitCode = 1;
    if (status.completed && ['Tijdslimiet', 'Voltooid', 'Controle nodig'].includes(stop)) {
      clearInterval(heartbeat);
      workersPool.close();
      try {
        status.verification = await require('./reproduce').reproduce(id, 3);
        if (status.verification.length) console.table(status.verification);
        if (status.verification.some((x) => !x.verified || x.farms !== x.matched))
          throw Error('Niet alle replays of farmvensters bevestigd');
      } catch (e) {
        status.errors.push('Eindcontrole · ' + e.message);
        console.error(e);
        process.exitCode = 1;
      }
      if (manifest.audit) {
        try {
          status.phase = 'Farm- en regressiecontroles';
          save();
          await require('./finish').finish(id, status, save);
        } catch (e) {
          status.errors.push('Audit · ' + e.message);
        } finally {
          delete status.phase;
        }
      }
      if (status.errors.length) {
        stop = 'Controle nodig';
        process.exitCode = 1;
      }
      save();
    }
    return stop;
  } finally {
    clearInterval(heartbeat);
    workersPool?.close();
    fs.unlinkSync(lock);
  }
}
module.exports = { schedule, parse, folder, read, main, nextLane };
