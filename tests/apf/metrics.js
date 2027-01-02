const fs = require('node:fs'),
  path = require('node:path'),
  crypto = require('node:crypto');
const root = path.resolve(__dirname, '../..');
function fingerprint(files) {
  const hash = crypto.createHash('sha256');
  for (const file of files) hash.update(file).update(fs.readFileSync(path.join(root, file)));
  return hash.digest('hex').slice(0, 12);
}
const build = fingerprint([
  'index.html',
  ...['data', 'js'].flatMap((dir) =>
    fs
      .readdirSync(path.join(root, dir), { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) =>
        path
          .relative(path.join(root, dir), path.join(entry.parentPath, entry.name))
          .split(path.sep)
          .join('/'),
      )
      .filter((x) => x.endsWith('.js'))
      .sort()
      .map((x) => dir + '/' + x),
  ),
]);
const policy = fingerprint([
  'tests/aiplay.js',
  'tests/game.js',
  'tests/apf/journey.js',
  'tests/apf/night-worker.js',
  'tests/apf/nightly.js',
  'tests/apf/performance.js',
  ...[
    'review',
    'visible',
    'notebook',
    'deliberate',
    'temperament',
    'understanding',
    'inspection',
    'farms',
    'strategy',
    'motives',
    'evidence',
    'outcomes',
    'planner',
    'research',
    'metrics',
    'driver',
    'player',
    'learning',
  ].map((x) => 'tests/apf/' + x + '.js'),
]);
const diff = (a, b) =>
  Object.fromEntries(
    [...new Set([...Object.keys(a || {}), ...Object.keys(b || {})])]
      .map((k) => [k, (b?.[k] || 0) - (a?.[k] || 0)])
      .filter(([, n]) => n),
  );
function tracker(run, first) {
  let prev = first,
    last = 0,
    firstLevel,
    firstQuest;
  const scenes = new Set(),
    farm = new Map(),
    destinations = new Set(),
    fights = [],
    events = [],
    visits = {},
    routes = {},
    ledger = {},
    quests = {},
    recipes = {};
  const m = (run.metrics = {
    map: first.map,
    build,
    policy,
    visits,
    routes,
    events,
    fights,
    ledger,
    recipes,
    quests,
    xp: 0,
    loss: 0,
    longestGap: 0,
    unchanged: 0,
    peakGold: 0,
  });
  if (first.city) {
    visits[first.city] = 1;
    destinations.add(first.city);
  }
  return function update(entry, b, same) {
    const a = prev;
    prev = b;
    const { step, action, place } = entry;
    if (!b.cls) return 0;
    m.cls = b.cls;
    m.chapter = b.act;
    m.peakGold = Math.max(m.peakGold, b.gold);
    const materials = diff(a.materials, b.materials);
    const gold = b.gold - (a.gold ?? b.gold),
      xp = b.xp - (a.xp ?? b.xp),
      hp = b.hp - (a.hp ?? b.hp);
    const stats = diff(a.stats, b.stats),
      goods = diff(a.goods, b.goods),
      made = diff(a.made, b.made),
      items = diff(a.items, b.items);
    const fresh = !scenes.has(place);
    scenes.add(place);
    let bonus = 0;
    if (b.city && b.city !== a.city) {
      visits[b.city] = (visits[b.city] || 0) + 1;
      if (a.city) {
        const route = a.city + ' → ' + b.city;
        routes[route] = (routes[route] || 0) + 1;
      }
      if (!destinations.has(b.city)) bonus += run.options.persona === 'explorer' ? 15 : 5;
      destinations.add(b.city);
    }
    if (b.level > a.level) {
      firstLevel ??= step;
      bonus += 12;
    }
    for (const [id, status] of Object.entries(b.quests))
      if (a.quests?.[id] !== status) {
        const q = (quests[id] ??= {});
        q[status] = step;
        if (status === 'done') {
          firstQuest ??= step;
          bonus += 24;
        }
      }
    if (b.fight && !a.fight) fights.push({ id: b.fight, step, result: 'open' });
    const fight = fights.at(-1);
    if (fight?.result === 'open' && (b.victory || !b.fight)) {
      fight.result = b.victory ? 'win' : a.hp <= 0 || stats.deaths ? 'defeat' : 'exit';
      fight.rounds = b.round || a.round;
      fight.end = step;
    }
    for (const [k, n] of Object.entries(stats)) ledger[k] = (ledger[k] || 0) + n;
    for (const [k, n] of Object.entries(made)) recipes[k] = (recipes[k] || 0) + n;
    if (b.gold < 0 && !(a.gold < 0)) run.notes.push({ step, type: 'controle', text: 'Negatief goudsaldo' });
    if (b.hp > 0 && b.hp <= 3) m.lowHP = (m.lowHP || 0) + 1;
    m.xp += xp;
    m.loss += Math.max(0, -hp);
    m.firstLevel = firstLevel;
    m.firstQuest = firstQuest;
    if (same) m.unchanged++;
    if (
      Object.keys(materials).length ||
      gold ||
      xp ||
      hp ||
      Object.keys(stats).length ||
      Object.keys(items).length ||
      Object.keys(goods).length ||
      bonus
    ) {
      events.push({
        step,
        place,
        city: b.city,
        day: b.day,
        action,
        gold,
        xp,
        hp,
        stats,
        goods,
        items,
        made,
        materials,
      });
    }
    const progress = fresh || xp > 0 || bonus || stats.crafted || stats.journeys || stats.deals;
    if (progress) last = step;
    m.longestGap = Math.max(m.longestGap, step - last);
    if (step - last === 80)
      run.notes.push({
        step,
        type: 'controle',
        text: '80 stappen zonder nieuwe scène, reis, handel, productie, XP of missievoortgang',
      });
    // Compare returns to the same decision point with the same resources. Sales alone are not profit.
    const key = JSON.stringify([
      place,
      action.replace(/\d+/g, '#'),
      b.fight,
      b.enemies,
      b.rep,
      b.gear,
      b.conditions,
      b.city,
      b.goods,
      b.items,
      b.materials,
      b.level,
      b.hp,
    ]);
    const prior = farm.get(key);
    if (
      prior &&
      step - prior.step <= 60 &&
      (b.gold > prior.gold || b.xp > prior.xp) &&
      b.gold >= prior.gold
    ) {
      prior.count++;
      if (prior.count === 3 && !b.fight)
        run.notes.push({
          step,
          type: 'farm',
          text: 'Herhaalde opbrengst bij ' + action,
          from: prior.start,
          gold: b.gold - prior.initial,
          xp: b.xp - prior.baseXP,
          days: b.day - prior.day,
        });
    } else farm.set(key, { start: step, initial: b.gold, baseXP: b.xp, day: b.day, count: 0 });
    Object.assign(farm.get(key), { step, gold: b.gold, xp: b.xp });
    const value = run.options.persona === 'merchant' ? 0.45 : 0.1;
    const reward =
      bonus +
      xp * 2 +
      (fresh ? 1 : 0) +
      (stats.tradeProfit ?? 0) * value +
      (stats.crafted || 0) * (run.options.persona === 'crafter' ? 12 : 3) +
      Math.min(0, hp) * 0.6 -
      (stats.deaths || 0) * 35 -
      (same ? 5 : 0) -
      (step - last > 20 ? 1 : 0);
    return Math.max(-50, Math.min(50, reward));
  };
}
const decisions = fingerprint([
  'tests/personas.js',
  ...[
    'driver',
    'visible',
    'notebook',
    'deliberate',
    'temperament',
    'strategy',
    'motives',
    'planner',
    'player',
    'learning',
  ].map((x) => 'tests/apf/' + x + '.js'),
]);
module.exports = { tracker, build, policy, decisions };
