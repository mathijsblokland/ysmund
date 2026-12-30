const os = require('node:os');
const { spawnSync, fork } = require('node:child_process');
const path = require('node:path');
const profiles = { battery: 2, normal: 6, max: 8 };
function ceiling(o, cores = os.availableParallelism()) {
  const max = profiles[o.performance];
  return o.workers === 'auto'
    ? Math.max(1, Math.min(max, cores - (o.performance === 'max' ? 0 : 1)))
    : Math.min(o.workers, max);
}
function best(rows) {
  const peak = Math.max(0, ...rows.map((r) => r.stepsPerSecond));
  return rows.find((r) => r.stepsPerSecond >= peak * 0.97)?.workers || 1;
}
function cpu() {
  let idle = 0,
    total = 0;
  for (const { times } of os.cpus()) {
    idle += times.idle;
    total += Object.values(times).reduce((a, b) => a + b, 0);
  }
  return { idle, total };
}
function memory() {
  let available = os.freemem(),
    swap;
  if (process.platform === 'darwin') {
    const out = spawnSync('/usr/bin/vm_stat', [], { encoding: 'utf8', timeout: 800 }).stdout || '';
    const page = Number(out.match(/page size of (\d+)/)?.[1]);
    const pages = (k) => Number(out.match(new RegExp(k + ':\\s+(\\d+)'))?.[1]);
    if (page) {
      const reclaim = (pages('Pages inactive') || 0) + (pages('Pages speculative') || 0);
      available = Math.max(available, ((pages('Pages free') || 0) + reclaim) * page);
      swap = pages('Swapouts') * page;
    }
  } else if (process.platform === 'linux') {
    try {
      available =
        Number(
          require('fs')
            .readFileSync('/proc/meminfo', 'utf8')
            .match(/MemAvailable:\s+(\d+)/)[1],
        ) * 1024;
    } catch {}
  }
  const headroom = process.availableMemory?.();
  if (process.platform === 'linux' && headroom > 0) available = Math.min(available, headroom);
  return { availableMB: Math.floor(available / 2 ** 20), swap };
}
function sampler() {
  let prev = cpu(),
    lastSwap;
  return () => {
    const now = cpu(),
      m = memory();
    const cpuPercent =
      now.total > prev.total
        ? Math.round(100 * (1 - (now.idle - prev.idle) / (now.total - prev.total)))
        : null;
    const swapping = m.swap - lastSwap > 8 * 2 ** 20;
    prev = now;
    lastSwap = m.swap;
    return {
      cpuPercent,
      availableMB: m.availableMB,
      pressure: swapping || m.availableMB < Math.min(1024, (os.totalmem() / 2 ** 20) * 0.08),
    };
  };
}
// Compare sustained windows of completed, usable steps. Probe again after a cooldown.
function controller(auto, cap, now = Date.now()) {
  let start = now,
    base = 0,
    count = 0,
    previousRate = 0,
    until = 0;
  const state = { target: auto ? Math.min(2, cap) : cap, cap, reason: auto ? 'Inmeten' : 'Vast', changes: 0 };
  function change(target, reason, t, steps, runs) {
    if (target !== state.target) state.changes++;
    Object.assign(state, { target, reason });
    start = t;
    base = steps;
    count = runs;
  }
  function sample({ pressure, availableMB }, steps, runs, t = Date.now()) {
    if (pressure) {
      if (state.reason !== 'Geheugendruk' || t - start >= 10000)
        change(Math.max(1, Math.floor(state.target / 2)), 'Geheugendruk', t, steps, runs);
      previousRate = 0;
      until = t + 30000;
      return;
    }
    if (t < until || t - start < 20000 || runs - count < state.target) return;
    const rate = ((steps - base) * 1000) / (t - start);
    state.lastRate = Math.round(rate);
    if (auto && previousRate && rate < previousRate * 1.03) {
      change(Math.max(1, state.target - 1), 'Geen snelheidswinst', t, steps, runs);
      previousRate = 0;
      until = t + 90000;
    } else if (state.target < cap && availableMB > 1250) {
      previousRate = auto ? rate : 0;
      change(state.target + 1, auto ? 'Extra worker testen' : 'Geheugen hersteld', t, steps, runs);
    } else {
      previousRate = 0;
      change(
        state.target,
        state.target === cap ? 'Maximum bereikt' : 'Beperkte geheugenruimte',
        t,
        steps,
        runs,
      );
    }
  }
  return { state, sample };
}
function pool(onProgress = () => {}) {
  const members = new Set();
  function retire(slot) {
    members.delete(slot);
    if (slot.child.connected) slot.child.disconnect();
  }
  function create() {
    const child = fork(path.join(__dirname, 'night-worker.js'), [], {
      execArgv: ['--max-old-space-size=768'],
    });
    const slot = { child, jobs: 0, rss: 0 };
    members.add(slot);
    function fail(e) {
      members.delete(slot);
      if (slot.task) {
        clearTimeout(slot.timer);
        slot.reject(Error('Worker ' + slot.task + ' · ' + e.message));
        slot.task = null;
      }
      if (child.connected) child.kill('SIGKILL');
    }
    child.on('error', fail);
    child.on('exit', (code, signal) => fail(Error(String(signal || code))));
    child.on('message', (msg) => {
      if (!slot.task || slot.task !== msg.task) return;
      slot.rss = msg.rss;
      if (msg.progress) {
        onProgress(msg.progress);
        return;
      }
      if (msg.error) return fail(Error(msg.error));
      clearTimeout(slot.timer);
      slot.task = null;
      if (++slot.jobs >= 16 || slot.rss > 512) retire(slot);
      slot.resolve({ ...msg.result, pid: child.pid });
    });
    return slot;
  }
  function run(job, timeout = 120000) {
    const slot = [...members].find((s) => !s.task && s.child.connected) || create();
    return new Promise((resolve, reject) => {
      Object.assign(slot, { resolve, reject, task: job.task.id });
      slot.timer = setTimeout(() => slot.child.kill('SIGKILL'), timeout);
      slot.child.send(job);
    });
  }
  function trim(n) {
    for (const slot of members) if (!slot.task && members.size > n) retire(slot);
  }
  return {
    run,
    trim,
    rss: () => [...members].reduce((s, w) => s + w.rss, 0),
    close() {
      for (const slot of members)
        if (slot.task) slot.child.kill('SIGKILL');
        else retire(slot);
    },
  };
}
module.exports = { pool, controller, sampler, profiles, ceiling, best };
