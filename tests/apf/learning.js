const fs = require('node:fs'),
  path = require('node:path');
const { random } = require('./player');
const { build, policy } = require('./metrics');
const modes = ['baseline', 'train', 'veteran', 'evolve', 'champion', 'reference'];
const traits = ['discover', 'combat', 'heal', 'trade', 'craft', 'story', 'return', 'other'];
function mutate(weights, rng) {
  return Object.fromEntries(
    traits.map((k) => [k, Math.max(-15, Math.min(15, (weights[k] || 0) + Math.round(rng() * 12 - 6)))]),
  );
}
function memory(o, snapshot) {
  const key = [build, policy, o.persona, o.start, o.steps, o.browser ? 'browser' : 'dom'].join('-');
  const file = path.join(o.out, 'agents', key + '.json');
  const state =
    snapshot !== undefined
      ? snapshot
      : fs.existsSync(file)
        ? JSON.parse(fs.readFileSync(file))
        : { key, q: {}, trained: 0, generation: 0, pool: [], history: [] };
  const mode = o.mode;
  if (mode === 'veteran' && !state.trained)
    throw Error('Train eerst met dezelfde speler, build, start, staplimiet en weergave');
  if (mode === 'champion' && !state.best)
    throw Error('Voltooi eerst een generatie met dezelfde instellingen');
  if (mode === 'evolve' && !state.pool.length) {
    const rng = random(o.seed);
    state.pool = [{}, ...Array.from({ length: 3 }, () => mutate({}, rng))].map((weights) => ({
      weights,
      scores: [],
    }));
  }
  const index = state.pool.findIndex((x) => x.scores.length < 2);
  const candidate = mode === 'evolve' ? state.pool[index] : null;
  if (candidate) state.seeds ??= [o.seed, (o.seed + 1) >>> 0];
  const config = {
    q: ['train', 'veteran'].includes(mode) ? state.q : {},
    weights: candidate?.weights || (mode === 'champion' ? state.best.weights : {}),
    explore: mode === 'train',
  };
  return {
    config,
    seed: candidate ? state.seeds[candidate.scores.length] : o.seed,
    finish(r) {
      r.training = {
        key,
        generation: state.generation,
        trained: state.trained,
        variant: candidate ? index : undefined,
        weights: config.weights,
      };
      if (!['train', 'evolve'].includes(mode) || ['fout', 'onderbroken'].includes(r.stop)) return;
      if (candidate) {
        candidate.scores.push(r.score);
        if (state.pool.every((x) => x.scores.length === 2)) {
          const rank = state.pool
            .map((c) => ({ ...c, mean: (c.scores[0] + c.scores[1]) / 2 }))
            .sort((a, b) => b.mean - a.mean);
          state.best = rank[0];
          state.history.push({
            generation: ++state.generation,
            seeds: state.seeds,
            scores: rank.map((x) => x.mean),
            winner: rank[0].weights,
          });
          const rng = random(state.seeds[0] ^ state.generation);
          delete state.seeds;
          state.pool = [
            rank[0].weights,
            rank[1].weights,
            mutate(rank[0].weights, rng),
            mutate(rank[1].weights, rng),
          ].map((weights) => ({ weights, scores: [] }));
        }
      } else {
        let future = 0,
          chapter;
        for (const x of [...r.log].reverse()) {
          if (chapter !== x.intent?.chapter) future = 0;
          chapter = x.intent?.chapter;
          future = (x.reward || 0) + 0.87 * future;
          if (x.failureState) {
            const failed = (state.q[x.failureState] ??= { n: 0, value: 0 });
            failed.losses = (failed.losses || 0) + 1;
          }
          const v = (state.q[x.state] ??= { n: 0, value: 0 });
          v.value += (Math.max(-500, Math.min(500, future)) - v.value) / Math.min(++v.n, 30);
        }
        state.trained++;
      }
      if (snapshot !== undefined) return state;
      fs.mkdirSync(path.dirname(file), { recursive: true });
      const tmp = file + '.' + process.pid + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(state));
      fs.renameSync(tmp, file);
    },
  };
}
module.exports = { memory, modes };

// A profile is data only. Reject incompatible or unbounded model parameters.
module.exports.validProfile = function (p) {
  const finite = (v, max = 1e7) => Number.isFinite(v) && Math.abs(v) <= max;
  const count = (v) => Number.isSafeInteger(v) && v >= 0;
  const weights = (w) =>
    w && typeof w === 'object' && Object.entries(w).every(([k, v]) => traits.includes(k) && finite(v, 15));
  const scores = (a, n) => Array.isArray(a) && a.length <= n && a.every((v) => finite(v));
  return (
    /^[a-f0-9]{12}-[a-f0-9]{12}-[a-z]+-(world|new|chapter1)-[0-9]+-(dom|browser)$/.test(p.key) &&
    count(p.trained) &&
    count(p.generation) &&
    p.q &&
    typeof p.q === 'object' &&
    !Array.isArray(p.q) &&
    Object.entries(p.q).every(
      ([k, v]) =>
        k.includes('|') && count(v.n) && finite(v.value, 500) && (v.losses === undefined || count(v.losses)),
    ) &&
    Array.isArray(p.pool) &&
    [0, 4].includes(p.pool.length) &&
    p.pool.every((x) => weights(x.weights) && scores(x.scores, 2)) &&
    (!p.pool.length || p.pool.some((x) => x.scores.length < 2)) &&
    (!p.seeds ||
      (Array.isArray(p.seeds) && p.seeds.length === 2 && p.seeds.every((v) => count(v) && v < 2 ** 32))) &&
    (!p.best || weights(p.best.weights)) &&
    Array.isArray(p.history) &&
    p.history.every((x) => count(x.generation) && scores(x.scores, 4) && x.scores.length === 4)
  );
};
