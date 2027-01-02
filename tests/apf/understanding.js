// Diagnostics only. No observation here is returned to the policy.
const { interpret } = require('./visible');
const fs = require('node:fs'),
  path = require('node:path');
const types = ['recipe', 'station', 'make', 'supplies', 'caravan', 'crate', 'trade', 'journal', 'combat'];
function preflight() {
  const { observe } = require('./driver');
  const g = require('../game').game(null, { random: () => 0.73 });
  const checks = {},
    warnings = [],
    sources = {};
  const scan = () => {
    const v = observe(g.w).visible;
    return interpret(v.screen);
  };
  const has = (type) => scan().actions.some((a) => a?.type === type);
  const probe = (name, fn) => {
    try {
      checks[name] = !!fn();
      if (!checks[name]) warnings.push(name + ' niet herkend');
    } catch (e) {
      checks[name] = false;
      warnings.push(name + ' · ' + e.message.slice(0, 120));
    }
  };
  try {
    if (!g.q('[data-new]')) throw Error('APF: geen startknop gevonden. Controleer de nieuwe interface.');
    g.start().at('chapter_end', (s) => {
      s.flags.outcome = 'The True Light';
      s.gold = 60;
    });
    g.q('#toworld').click();
    g.settle();
    g.S.pendingCity = false;
    g.S.flags.craft_open = true;
    const town = () => g.at('w_ysmund');
    probe('Dagboek', () => {
      town();
      g.q('[data-nav=quests]').click();
      const main = g.q('[data-qopen=main]');
      if (main?.getAttribute('aria-expanded') === 'false') main.click();
      return has('journal') && scan().goal;
    });
    probe('Karavaan', () => {
      town();
      g.q('[data-nav=hero]').click();
      g.q('[data-htab=caravan]').click();
      return !!scan().capacities.supplies;
    });
    probe('Marktprijzen', () => {
      town();
      g.pick('Trade at');
      return scan().actions.some((a) => a?.price > 0);
    });
    probe('Recept en ingrediënten', () => {
      town();
      g.w.H.learn(g.S, 'fish_stew');
      g.w.H.giveMat(g.S, 'cod', 2);
      g.w.H.giveMat(g.S, 'salt', 1);
      g.pick('Cook and craft');
      if (!scan().actions.some((a) => a?.ready)) return false;
      g.q('[data-rc=fish_stew]').click();
      const sheet = scan();
      if (sheet.ingredients.length !== 2 || !sheet.modal || !has('make')) return false;
      g.q('#crmake').click();
      return has('make');
    });
    if (g.errors.length) warnings.push(...g.errors.slice(0, 3));
    const root = path.resolve(__dirname, '../..');
    const files = [
      'index.html',
      ...Array.from(
        fs
          .readFileSync(path.join(root, 'index.html'), 'utf8')
          .matchAll(/<script src="((?:data|js)\/[\w./-]+\.js)"/g),
        (m) => m[1],
      ),
    ];
    for (const f of files)
      sources[f] = require('node:crypto')
        .createHash('sha256')
        .update(fs.readFileSync(path.join(root, f)))
        .digest('hex')
        .slice(0, 12);
    if (warnings.length) console.warn('APF · beperkte herkenning:', warnings.join(' / '));
    return { checks, warnings, sources };
  } finally {
    g.w.close();
  }
}
const delta = (before, after, key) =>
  Object.entries(after[key] || {})
    .filter(([id, n]) => n > (before[key]?.[id] || 0))
    .map(([id]) => id);
function watch(run) {
  const u = (run.audit.understanding = {
    seen: [],
    used: [],
    outcomes: [],
    unknown: [],
    controls: 0,
    unclassified: 0,
    blocked: 0,
    stages: {},
    marks: [],
    rewards: [],
    afterH3: { steps: 0 },
  });
  const unknown = new Map(),
    rewards = new Map(),
    routes = new Map();
  let quest = '',
    since = 0,
    progress = 0;
  const add = (arr, x) => {
    if (!arr.includes(x)) arr.push(x);
  };
  return Object.assign(
    (view, i, e, before, after) => {
      if (!view) return;
      const a = view.actions[i],
        step = e.step;
      const stage = (k) => {
        u.stages[k] ??= step;
      };
      for (const x of view.actions) {
        if (!x) continue;
        u.controls++;
        if (types.includes(x.type)) add(u.seen, x.type);
        if (x.ready) stage('ready');
        if (x.type !== 'unknown') continue;
        u.unclassified++;
        const key = x.label.slice(0, 84) || '(zonder label)';
        if (unknown.size < 64 || unknown.has(key)) {
          const item = unknown.get(key) || { label: key, step, count: 0, chosen: 0 };
          item.count++;
          if (a === x) item.chosen++;
          unknown.set(key, item);
        }
      }
      if (!a) u.blocked++;
      else if (types.includes(a.type)) add(u.used, a.type);
      if (Object.keys(view.capacities || {}).length) u.lastCapacity = view.capacities;
      if (view.ingredients.length) {
        stage('ingredients');
        if (view.ingredients.some((x) => x.need > x.have)) stage('missing');
      }
      if (
        a?.type === 'recipe' ||
        a?.type === 'make' ||
        a?.margin != null ||
        view.modal ||
        a?.type === 'unknown'
      )
        e.interpretation = {
          type: a?.type || 'achter dialoog',
          title: view.title,
          ingredients: view.ingredients,
          margin: a?.margin,
          route: a?.route,
        };
      if (a?.type === 'make') stage('attempt');
      if (a?.type === 'resolve') stage('draw');
      if (delta(before, after, 'made').length) {
        stage('crafted');
        add(u.outcomes, 'make');
      }
      if (delta(before, after, 'materials').length) add(u.outcomes, 'supplies');
      if (before.cart && after.cart !== before.cart) add(u.outcomes, 'caravan');
      if (a?.type === 'crate' && Object.keys(e.flow?.net || {}).some((k) => /^(materials|goods)\./.test(k)))
        add(u.outcomes, 'crate');
      if ((after.stats?.deals || 0) > (before.stats?.deals || 0)) {
        stage(after.gold > before.gold ? 'sale' : 'purchase');
        add(u.outcomes, 'trade');
        if ((after.stats?.tradeProfit || 0) > (before.stats?.tradeProfit || 0)) stage('profit');
      }
      if (view.goal && view.goal !== quest) {
        quest = view.goal;
        since = step;
        routes.clear();
      }
      if (e.flow?.progress.includes('quests')) progress = step;
      if (quest) u.objective = { text: quest, since, age: step - since, lastQuestChange: progress };
      const route = e.place + ' · ' + e.action.slice(0, 75);
      routes.set(route, (routes.get(route) || 0) + 1);
      if (routes.size > 256) routes.delete(routes.keys().next().value);
      const gain = e.flow?.net;
      if (gain?.gold > 0 || gain?.xp > 0) {
        const label = e.flow.priorChoice || e.action;
        const key = JSON.stringify([e.place, label, quest, progress]);
        const item = rewards.get(key) || { place: e.place, label, first: step, count: 0, xp: 0, gold: 0 };
        item.count++;
        item.last = step;
        item.xp += Math.max(0, gain.xp || 0);
        item.gold += Math.max(0, gain.gold || 0);
        rewards.set(key, item);
      }
      if ([750, 1500, 3000].includes(step))
        u.marks.push({
          step,
          gold: after.gold,
          missions: run.missions.length,
          chapter: run.audit.h3End ? 4 : run.audit.h3Start ? 3 : run.audit.h2Start ? 2 : 1,
          recipes: Object.keys(after.made || {}).length,
        });
      if (run.audit.h3End && step > run.audit.h3End) {
        const post = u.afterH3;
        post.steps++;
        if (a && types.includes(a.type)) post[a.type] = (post[a.type] || 0) + 1;
      }
    },
    { finish },
  );
  function finish() {
    u.unknown = [...unknown.values()].sort((a, b) => b.chosen - a.chosen || b.count - a.count).slice(0, 5);
    u.rewards = [...rewards.values()]
      .filter((x) => x.count > 1)
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);
    u.routes = [...routes]
      .filter((x) => x[1] >= 3)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
  }
}
module.exports = { types, preflight, watch };

function summarize(rows, manifest, previous) {
  const tests = rows.filter(
    (r) =>
      ['baseline', 'veteran', 'champion', 'reference'].includes(r.mode) &&
      !['fout', 'onderbroken'].includes(r.stop),
  );
  const measured = tests.filter((r) => r.audit?.understanding);
  const u = (r) => r.audit.understanding;
  const count = (fn) => measured.filter((r) => fn(u(r), r)).length;
  const previousFiles = previous?.compatibility?.sources,
    files = manifest.compatibility?.sources;
  const changed =
    previousFiles && files
      ? [...new Set([...Object.keys(files), ...Object.keys(previousFiles)])].filter(
          (f) => files[f] !== previousFiles[f],
        )
      : null;
  const unknown = new Map(),
    objectives = new Map(),
    stages = {},
    post = {},
    repeated = [];
  const warnings = [...(manifest.compatibility?.warnings || [])];
  const fingerprints = manifest.compatibility?.checks || {};
  if (!manifest.compatibility) warnings.push('Geen voorafgaande schermcontrole beschikbaar');
  if (!measured.length) warnings.push('Nog geen evaluaties met schermmetingen');
  else if (measured.length !== tests.length) warnings.push('Gedeeltelijke dekking van de evaluaties');
  const mechanics = types.map((type) => {
    const seen = count((v) => v.seen.includes(type)),
      used = count((v) => v.used.includes(type));
    const outcome = ['make', 'supplies', 'caravan', 'crate', 'trade'].includes(type)
      ? count((v) => v.outcomes.includes(type))
      : null;
    if (seen >= 10 && !used) warnings.push(type + ' gezien in ' + seen + ' sessies, nooit gekozen');
    return { type, seen, used, outcome };
  });
  let controls = 0,
    unclassified = 0,
    blocked = 0;
  for (const r of measured) {
    const v = u(r);
    controls += v.controls;
    unclassified += v.unclassified;
    blocked += v.blocked;
    for (const k of Object.keys(v.stages)) stages[k] = (stages[k] || 0) + 1;
    for (const [k, n] of Object.entries(v.afterH3)) post[k] = (post[k] || 0) + n;
    for (const x of v.unknown) {
      const item = unknown.get(x.label) || {
        label: x.label,
        task: r.task,
        step: x.step,
        count: 0,
        chosen: 0,
      };
      item.count += x.count;
      item.chosen += x.chosen;
      unknown.set(x.label, item);
    }
    const o = v.objective;
    if (o && r.stop === 'limiet' && !r.audit.h3End) {
      const item = objectives.get(o.text) || { goal: o.text, n: 0, age: -1 };
      item.n++;
      if (o.age > item.age)
        Object.assign(item, { age: o.age, task: r.task, progress: o.lastQuestChange, route: v.routes?.[0] });
      objectives.set(o.text, item);
    }
    for (const x of v.rewards) repeated.push({ ...x, task: r.task });
  }
  if (controls && unclassified / controls > 0.25)
    warnings.push('Meer dan 25% van de getoonde opties is niet ingedeeld');
  if (blocked) warnings.push(blocked + ' keuzes buiten het actieve scherm, inclusief referentiespelers');
  if (stages.ready >= 10 && count((v) => v.stages.ready && v.stages.crafted) < stages.ready / 10)
    warnings.push('In minder dan 10% van de sessies met een gereed recept is iets gemaakt');
  return {
    checks: fingerprints,
    measured: measured.length,
    total: tests.length,
    controls,
    unclassified,
    blocked,
    changed,
    warnings,
    mechanics,
    stages,
    post,
    afterH3: count((v) => v.afterH3.steps > 0),
    unknown: [...unknown.values()].sort((a, b) => b.chosen - a.chosen || b.count - a.count).slice(0, 20),
    objectives: [...objectives.values()].sort((a, b) => b.n - a.n).slice(0, 20),
    repeated: repeated.sort((a, b) => b.count - a.count).slice(0, 20),
    marks: [750, 1500, 3000].map((step) => {
      const at = measured.flatMap((r) => u(r).marks.filter((x) => x.step === step));
      return {
        step,
        n: at.length,
        crafted: at.filter((x) => x.recipes).length,
        h3: at.filter((x) => x.chapter === 4).length,
        gold: at.length ? at.reduce((n, x) => n + x.gold, 0) / at.length : null,
      };
    }),
  };
}
module.exports.summarize = summarize;
