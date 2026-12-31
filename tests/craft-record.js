// A recording of all crafting: every recipe, material and rule, and what making each recipe does to a hero.
// While crafting moves out of data/crafting.js into data/crafts/ (docs/crafting-plan.md), nothing of this may change.
//
//   npm run craft-record      make the recording again, after a change to crafting that you wanted
//   npm test                  plays the recording against the game (tests/craft-record.test.js)
//
// What counts: what a recipe asks, makes and is worth, what the thing it makes does and is called, where materials
// come from, the rules of the workshop, and the outcome of making every recipe (made well, made fine, failed).
// What does not count: the order of recipes across crafts (each craft keeps its own order), and the order inside the
// lists you draw materials from (how often each material comes up does count).
const fs = require('fs'), path = require('path');
const { game } = require('./game');
const FILE = path.join(__dirname, 'craft-record.json');

// Objects with their keys sorted, so that only content counts, not the order in which a file wrote it.
const tidy = v => Array.isArray(v) ? v.map(tidy) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, tidy(v[k])])) : v;
const count = list => list.reduce((o, x) => (o[x] = (o[x] || 0) + 1, o), {});
const copy = o => JSON.parse(JSON.stringify(o));

function record() {
  const g = game().start({ race: 'human', cls: 'fighter' }), w = g.w, C = w.CRAFT, R = w.RULES, L = w.LANG.en;
  const out = { recipes: {}, order: {}, mats: {}, rules: {}, prices: {}, making: {}, experiments: {} };

  // ---------- what is written down ----------
  for (const [id, r] of Object.entries(C.recipes)) {
    const k = r.makes;
    out.recipes[id] = { recipe: copy(r), hint: C.hints[id] || null, item: k ? copy(R.items[k] || null) : null, words: k ? L.items[k] || null : null,
      value: k ? C.sell.value[k] || null : null, likedIn: k ? Object.keys(C.sell.likes).filter(t => C.sell.likes[t].includes(k)).sort() : [],
      knownBy: Object.keys(C.start).filter(who => C.start[who].includes(id)).sort(), takeApart: Object.keys(C.dismantle).filter(i => C.dismantle[i] === id).sort() };
    (out.order[r.craft] = out.order[r.craft] || []).push(id);
  }
  for (const [id, m] of Object.entries(C.mats)) {
    out.mats[id] = { mat: copy(m), words: (L.mats || {})[id] || null,
      gather: Object.fromEntries(Object.entries(C.gather).filter(([, G]) => G.common.includes(id) || G.rare.includes(id)).map(([p, G]) => [p, { common: count(G.common)[id] || 0, rare: count(G.rare)[id] || 0 }])),
      road: Object.keys(C.roads).filter(k => C.roads[k].includes(id)).sort(),
      market: Object.fromEntries(Object.entries(C.supplies).filter(([, s]) => s[id] != null).map(([p, s]) => [p, s[id]])),
      rareSale: C.matSale.rare[id] || null };
  }
  const { recipes, mats, hints, start, dismantle, gather, roads, supplies, ...rest } = C;
  out.rules = copy(rest);
  out.rules.gatherSkill = Object.fromEntries(Object.entries(gather).map(([p, G]) => [p, G.skill]));
  // The order of what you find counts too: a roll picks a place in the list, so another order means another find
  // for the same roll (the story recording saw this at the Saltmere flats).
  out.rules.gatherOrder = Object.fromEntries(Object.entries(gather).map(([p, G]) => [p, { common: G.common, rare: G.rare }]));
  out.rules.roadOrder = copy(roads);
  out.rules.otherSaleValues = Object.fromEntries(Object.entries(C.sell.value).filter(([k]) => !Object.values(recipes).some(r => r.makes === k)));
  delete out.rules.sell.value; delete out.rules.sell.likes;
  // The game only asks whether a recipe is a Rogue trick, so the order of that list does not count.
  for (const h of Object.values(out.rules.home || {})) if (h.recipes) h.recipes.sort();
  out.rules.otherLikes = Object.fromEntries(Object.entries(C.sell.likes).map(([t, l]) => [t, l.filter(k => !Object.values(recipes).some(r => r.makes === k)).sort()]));

  // ---------- what it does ----------
  const S = g.S; S.world = true; S.place = 'ysmund'; S.time = { day: 5, phase: 0 }; w.__ysmund.part.ensureCraft(S); w.H.trade.ensure();
  const base = copy(S);
  for (const place of Object.keys(C.sell.likes)) out.prices[place] = Object.fromEntries(Object.values(recipes).filter(r => r.makes).map(r => [r.makes, w.__ysmund.part.makePrice(place, r.makes)]));
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; w.Object.assign(S, w.JSON.parse(JSON.stringify(base))); S.made = {}; };
  const watch = () => JSON.stringify({ items: S.items, goods: S.cart && S.cart.goods, cap: S.cart && S.cart.cap, harness: S.cart && S.cart.harness, craftXp: S.craftXp, xp: S.xp, made: S.made, crafted: S.stats.crafted, cooked: !!S.flags.craft_cooked, bonus: S.craftBonus });
  const cases = { well: [true, r => ({ card: '+0', total: r.dc }), 0.99], fine: [true, r => ({ card: 'x2', total: r.dc + 4 }), 0.99], skilled: [true, r => ({ card: '+0', total: r.dc }), 0.01], failed: [false, () => null, 0.99] };
  for (const [id, r] of Object.entries(recipes)) {
    out.making[id] = {};
    for (const [name, [ok, res, roll]] of Object.entries(cases)) {
      reset(); if (name === 'skilled') S.craftXp = { [r.craft]: C.levels.at[C.levels.extraFrom - 1] };
      w.Math.random = () => roll; const lv = w.__ysmund.part.craftLevel(r.craft);
      let after; try { w.__ysmund.part.cooked(id, lv, ok, res(r)); after = JSON.parse(watch()); } catch (e) { after = '(not possible: ' + e.message + ')'; }
      out.making[id][name] = after;
    }
  }
  // Experimenting: which recipe a set of materials would teach, and which hint comes when you are close. The engine
  // takes the first unknown recipe of that craft, in the order the craft lists them: that order is what is recorded.
  for (const [id, r] of Object.entries(recipes)) {
    if (r.cls) continue; const mine = out.order[r.craft].filter(k => !recipes[k].cls), needs = Object.keys(r.needs);
    out.experiments[id] = [needs, ...needs.map(m => [m])].map(pick => {
      const key = pick.slice().sort().join(','), hit = mine.find(k => Object.keys(recipes[k].needs).sort().join(',') === key);
      const close = mine.find(k => Object.keys(recipes[k].needs).some(m => pick.includes(m)));
      return [pick.join('+'), hit || null, hit ? null : close ? hints[close] : null]; });
  }
  return tidy(out);
}

module.exports = { FILE, record };
if (require.main === module) {
  const what = process.argv[2];
  if (what === 'record') { fs.writeFileSync(FILE, JSON.stringify(record(), null, 1) + '\n'); console.log('Recorded all crafting in tests/craft-record.json'); }
  else console.log('Use: node tests/craft-record.js record');
}
