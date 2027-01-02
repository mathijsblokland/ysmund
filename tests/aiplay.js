if (require.main === module) {
  require('./apf/snapshot').start(false);
  return;
}
const { tracker } = require('./apf/metrics');
const { memory, modes } = require('./apf/learning');
const { open } = require('./apf/driver');
const { profiles, random, player } = require('./apf/player');
const personas = require('./personas');
const fs = require('node:fs'),
  path = require('node:path'),
  crypto = require('node:crypto');
const { setTimeout: pause } = require('node:timers/promises');
const base = process.env.APF_RESULTS || path.resolve(__dirname, '../playtests/ai');
function options(input = {}) {
  const o = {
    mode: 'baseline',
    realStart: true,
    engine: 'utility',
    persona: 'newcomer',
    steps: 120,
    runs: 1,
    start: 'new',
    seed: crypto.randomInt(2 ** 32),
    delay: 0,
    ...input,
  };
  for (const [k, min, max] of [
    ['seed', 0, 4294967295],
    ['steps', 1, 10000],
    ['runs', 1, 1000],
    ['delay', 0, 5000],
  ]) {
    o[k] = Number(o[k]);
    if (!Number.isInteger(o[k]) || o[k] < min || o[k] > max) throw Error(k + ' buiten bereik');
  }
  if (
    !modes.includes(o.mode) ||
    (o.mode !== 'baseline' && o.engine !== 'utility') ||
    !Object.hasOwn(profiles, o.persona) ||
    !['utility', 'random', 'local'].includes(o.engine) ||
    !['new', 'chapter1', 'world'].includes(o.start)
  )
    throw Error('Ongeldige speler of start');
  if (o.live) o.browser = true;
  if (o.fate != null) {
    o.fate = Number(o.fate);
    if (o.browser || !Number.isInteger(o.fate) || o.fate < 0 || o.fate > 4294967295)
      throw Error('Fate vereist DOM en een uint32');
  }

  if (o.browser && o.start === 'world') throw Error('Start Chromium met new');
  return o;
}
const hash = (s) => crypto.createHash('sha256').update(JSON.stringify(s)).digest('hex').slice(0, 24);
async function play(input = {}, replay, config = {}) {
  const o = options(input),
    rng = random(o.seed ^ 0xbadcafe),
    brain = player(o.persona, rng, { ...config, reference: o.mode === 'reference', seed: o.seed });
  if (!replay && !o.browser && o.fate == null) o.fate = (o.seed ^ 0x73ae91bc) >>> 0;
  if (replay && !replay.options.realStart) o.realStart = false;
  const run = {
    id: crypto.randomUUID(),
    date: new Date().toISOString(),
    options: o,
    log: [],
    notes: [],
    stop: 'limiet',
  };
  const { log, notes } = run;
  const driver = await open(o);
  const note = (type, text) => notes.push({ step: log.length, scene: log.at(-1)?.place, type, text });
  let still = 0,
    cycles = 0;
  try {
    let s = await driver.read();
    const checkpoints = (run.checkpoints = []);
    // Only retain exact window starts in the trace. Bound transient memory on long runs.
    const saves = new Map();
    let units = 0;
    async function checkpoint(step, screen) {
      const state = await driver.checkpoint();
      // Leave out what is about the session, not the game: times, and the hero's own id.
      const stable = JSON.stringify(state, (key, value) =>
        ['played', 'sessionStart', 'savedAt', 'saved', 'uid', 'lastAt'].includes(key) ? undefined : value,
      );
      const digest = hash(stable);
      const expected = replay?.checkpoints?.find((x) => x.step === step);
      if ((!config.fork || step < config.fork.step) && expected && expected.digest !== digest)
        throw Error('Afwijkende spelstatus op stap ' + step);
      checkpoints.push({ step, digest, state, screen: screen.body });
    }
    await checkpoint(0, s);
    run.missions = driver.missions;
    const progress = require('./apf/journey').journey(run, driver.snapshot);
    const inspect = require('./apf/research').research(run, driver.snapshot);
    const evaluate = require('./apf/outcomes').outcomes(run, driver.snapshot);
    const watch = require('./apf/understanding').watch(run);
    const flows = require('./apf/farms').observe(driver.snapshot);
    const track = tracker(run, driver.snapshot);
    run.score = 0;
    run.initial = hash(s);
    if (replay && replay.initial !== run.initial) throw Error('Afwijkend beginscherm');
    for (let n = 0; n < o.steps; n++) {
      if (driver.errors.length) {
        note('fout', driver.errors.join('\n'));
        run.stop = 'fout';
        break;
      }
      if (!s.actions.length) {
        note('controle', 'Geen actie beschikbaar, controleer of dit het einde is');
        run.stop = 'geen actie';
        break;
      }
      const recent = cycles >= 6 || still >= 4 ? new Set(log.slice(-12).map((x) => x.action)) : null;
      const decision = brain.choose(s, recent);
      let i = decision.i;
      if (config.fork?.step === n + 1) i = config.fork.index;
      else if (replay && (!config.fork || n + 1 < config.fork.step)) i = replay.log[n].i;
      else if (o.engine === 'random') i = Math.floor(rng() * s.actions.length);
      else if (o.engine === 'local') i = await require('./apf/model')(personas[o.persona], s, log);
      const a = s.actions[i];
      if (!a) throw Error('Ongeldige keuze op stap ' + (n + 1));
      if (!o.browser && !replay) {
        const save = driver.serialize();
        saves.set(n, save);
        units += save.length;
        while (units > 16 * 1024 * 1024) {
          const first = saves.keys().next().value;
          units -= saves.get(first).length;
          saves.delete(first);
        }
      }
      const entry = {
        step: n + 1,
        place: s.place,
        hp: s.hp,
        gold: s.gold,
        level: s.level,
        day: s.day,
        screen: s.body.slice(0, 200),
        i,
        action: a.label,
        actionId: [s.place, a.ref ?? i, a.label].join('|'),
        nav: a.nav,
        kind: a.kind,
        choices: s.actions.length,
      };
      if (o.engine === 'utility')
        Object.assign(entry, {
          alternatives: decision.alternatives,
          perspective: decision.perspective
            ? { ...decision.perspective, overridden: i !== decision.i }
            : undefined,
          intent: decision.intent,
          reasons: decision.alternatives.find((x) => x.index === i)?.reasons,
          state: decision.state,
          learned: decision.learned,
          goal: recent ? 'herstel' : decision.goal,
          prior: decision.visits,
          score: Math.round(decision.score),
        });
      log.push(entry);
      const before = hash(s);
      const observedBefore = driver.snapshot;
      await driver.click(i);
      const prior = s;
      const previousMissionCount = driver.missions.length;
      s = await driver.read();
      entry.after = hash(s);
      if (replay && (!config.fork || entry.step < config.fork.step) && entry.after !== replay.log[n].after)
        throw Error('Replay wijkt af bij stap ' + entry.step);
      const ending = progress(driver.snapshot, entry.step);
      entry.reward = track(entry, driver.snapshot, before === entry.after);
      entry.same = before === entry.after;
      require('./apf/inspection').measure(entry, s);
      flows(driver.snapshot, entry);
      require('./apf/review').economy(run, driver.snapshot, entry, require('./apf/farms').worth);
      inspect(driver.snapshot, entry);
      config.onStep?.(entry.step, driver.snapshot);
      evaluate(driver.snapshot, entry);
      watch(prior.visible?.meaning, i, entry, observedBefore, driver.snapshot);
      if (entry.step === 750)
        run.audit.at750 = {
          gold: s.gold,
          xp: driver.snapshot.xp,
          missions: driver.missions.length,
          h1: !!run.research.milestones['H1 door'],
          h2: !!run.audit.h2End,
          h3: !!run.audit.h3End,
          h2Continued: !!run.audit.h2Continued,
          h3Continued: !!run.audit.h3Continued,
          sideQuests: run.audit.sideQuests.length,
          objective: entry.intent?.objective,
        };
      if (
        prior.world !== s.world ||
        run.journey.end?.step === entry.step ||
        entry.step % 25 === 0 ||
        prior.level !== s.level ||
        Math.abs((s.gold ?? 0) - (prior.gold ?? 0)) >= 25 ||
        previousMissionCount !== driver.missions.length ||
        driver.errors.length ||
        replay?.checkpoints?.some((x) => x.step === entry.step)
      )
        await checkpoint(entry.step, s);
      run.score = Math.round((run.score + entry.reward) * 100) / 100;
      brain.remember(decision.key, before === entry.after, a, s, entry);
      if (ending && (!replay || replay.journey)) {
        run.stop = ending;
        break;
      }
      still = before === entry.after ? still + 1 : 0;
      cycles = [2, 3, 4, 5, 6].some(
        (k) => n >= 2 * k && log[n - k].after === entry.after && log[n - 2 * k].after === entry.after,
      )
        ? cycles + 1
        : 0;
      if (still === 4 || cycles === 6) {
        note('controle', still ? 'Ongewijzigd scherm' : 'Herhalende schermen');
        if (checkpoints.at(-1).step !== entry.step) await checkpoint(entry.step, s);
      }
      if (still >= 8 || cycles >= 14) {
        run.stop = 'herhaling';
        break;
      }
      if (
        o.engine === 'utility' &&
        entry.same &&
        (replay && !config.fork
          ? replay.stop === 'vrijwillig gestopt' && entry.step === replay.log.length
          : decision.perspective?.quit)
      ) {
        run.stop = 'vrijwillig gestopt';
        break;
      }
      if (o.delay) await pause(o.delay);
    }
    if (driver.errors.length && run.stop !== 'fout') {
      note('fout', driver.errors.join('\n'));
      run.stop = 'fout';
    }
    if (checkpoints.at(-1).step !== log.length) await checkpoint(log.length, s);
    const { body, actions, ...end } = s;
    run.end = end;
    watch.finish();
    run.audit.decisions = require('./apf/inspection').report(log);
    require('./apf/outcomes').diagnose(run);
    require('./apf/research').advise(run);
    require('./apf/evidence').annotate(run);
    require('./apf/farms').annotate(run);
    for (const n of notes) {
      if (n.type !== 'farm' || !saves.has(n.from)) continue;
      (run.farmStarts ??= {})[n.from] = JSON.parse(saves.get(n.from));
    }
    run.finalScreen = body.slice(0, 400);
  } catch (e) {
    if (replay) throw e;
    note('uitvoering', e.message);
    run.stop = 'onderbroken';
  } finally {
    if (o.browser && notes.length && o.out)
      await driver.capture(path.join(o.out, run.id + '.png')).catch((e) => note('screenshot', e.message));
    await driver.close();
  }
  return run;
}
module.exports = { play, options, base, main };
async function main(args) {
  const input = {};
  for (let i = 0; i < args.length; i++) {
    const key = args[i].slice(2);
    if (
      !args[i].startsWith('--') ||
      ![
        'seed',
        'steps',
        'runs',
        'engine',
        'mode',
        'persona',
        'delay',
        'out',
        'start',
        'live',
        'browser',
        'fake',
        'replay',
        'fork',
        'index',
        'fate',
      ].includes(key)
    )
      throw Error('Onbekende optie ' + args[i]);
    if (key === 'fake') input.engine = 'random';
    else if (['live', 'browser'].includes(key)) input[key] = true;
    else input[key] = args[++i];
  }
  if (input.replay) {
    const raw = fs.readFileSync(input.replay);
    const r = JSON.parse(input.replay.endsWith('.gz') ? require('node:zlib').gunzipSync(raw) : raw);
    if (!r.log.length || r.log.some((x) => !x.after)) throw Error('Onvolledige trace');
    if (input.fork != null) {
      const step = Number(input.fork),
        index = Number(input.index),
        old = r.log[step - 1];
      if (
        !old ||
        !Number.isInteger(index) ||
        index < 0 ||
        index >= old.choices ||
        old.i === index ||
        r.options.engine !== 'utility' ||
        r.options.mode !== 'baseline' ||
        !r.end ||
        !Number.isInteger(step)
      )
        throw Error('Gebruik een baseline utility trace en een andere geldige index (vanaf 0)');
      const alt = await play({ ...r.options, out: null, steps: r.options.steps }, r, {
        fork: { step, index },
      });
      if (!alt.log[step - 1]) throw Error('Keuze niet bereikt');
      alt.source = { id: r.id, step, index };
      const dir = input.out || base;
      fs.mkdirSync(dir, { recursive: true });
      const file = path.join(dir, alt.id + '.json');
      fs.writeFileSync(file, JSON.stringify(alt));
      const compare = (x) => ({
        action: x.log[step - 1].action,
        steps: x.log.length,
        stop: x.stop,
        outcome: x.journey.outcome,
        gold: x.end.gold,
        hp: x.end.hp,
        windows: [50, 100, 500].map((span) => {
          const a = x.log[step - 1],
            b = x.log[step - 1 + span] ?? (step - 1 + span === x.log.length ? x.end : null);
          return b
            ? {
                span,
                atStart: { gold: a.gold, hp: a.hp, level: a.level },
                atEnd: { gold: b.gold, hp: b.hp, level: b.level },
              }
            : null;
        }),
      });
      console.log(JSON.stringify({ file, original: compare(r), alternative: compare(alt) }));
      return;
    }
    const check = await play({ ...r.options, live: !!input.live, out: null, steps: r.log.length }, r);
    if (check.log.length !== r.log.length || check.stop !== r.stop) throw Error('Afwijkend einde');
    console.log('Replay bevestigd', r.id);
    return;
  }
  if (input.fork != null || input.index != null) throw Error('Gebruik --replay bij een vertakking');
  const o = options({ out: base, ...input });
  const compatibility = require('./apf/understanding').preflight();
  fs.mkdirSync(o.out, { recursive: true });
  const { summary, report } = require('./apf/report');
  for (let n = 0; n < o.runs; n++) {
    const params = { ...o, seed: (o.seed + n) >>> 0 };
    const agent = o.mode === 'baseline' ? null : memory(params);
    const r = await play({ ...params, seed: agent?.seed ?? params.seed }, null, agent?.config);
    r.compatibility = compatibility;
    agent?.finish(r);
    const file = path.join(o.out, r.id);
    fs.writeFileSync(file + '.md', report(r));
    fs.writeFileSync(file + '.json.tmp', JSON.stringify(r));
    fs.renameSync(file + '.json.tmp', file + '.json');
    console.log(JSON.stringify(summary(r)));
    if (r.stop === 'onderbroken') {
      throw Error(r.notes.at(-1).text);
    }
  }
}
