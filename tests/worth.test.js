// What things are worth: every recipe can be made and is worth making, and trade earns its money on the road, not in one
// place. No quests here, only the market. Numbers and reasons: GAME-ISSUES.md. Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');
function world(cls = 'fighter') {
  const g = game().start({ cls }).at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle();
  Object.assign(g.S, { pendingCity: false, cityIn: 99 }); Object.assign(g.S.flags, { craft_open: true, spire_done: true }); return g;
}
const matPrice = (C, m) => { const M = C.matSale; const v = M.rare[m] || Math.max(0, ...Object.values(C.supplies).map(s => s[m] || 0)) || M.other; return Math.max(1, Math.floor(v * M.share)); };

test('every recipe can really be made on the screen, somewhere in the Rimewild, by a hero who can do it', () => {
  const g = world(), { S, w } = g, C = w.CRAFT;
  for (const r in C.recipes) {
    const R = C.recipes[r], st = Object.keys(C.stations).find(s => C.stations[s].craft === R.craft), place = Object.keys(C.placeStations).find(p => C.placeStations[p].includes(st)); assert.ok(place, `${r} has a workplace`);
    Object.assign(S, { cls: R.cls || 'fighter', place, craftBonus: 3, mats: Object.assign({}, R.needs), pendingLevel: 0 }); S.time.phase = 0; S.recipes[r] = 1; S.craftXp = Object.fromEntries(Object.keys(C.crafts).map(c => [c, C.levels.at.at(-1)])); S.cart.goods = {};
    // Gear can come in a quality (silver_blade~rare): count every one.
    const made = () => Object.keys(S.items).filter(k => k.split('~')[0] === R.makes).reduce((n, k) => n + S.items[k], 0), had = made(); g.at(w.WORLD.places[place].hub); w.eval('__ysmund.part.openCraft()'); g.q(`[data-st="${st}"]`).click(); g.make(r); g.nextCards('+2'); g.q('#crgo').click(); g.q('#flipcard').click(); S.pendingLevel = 0;
    const got = R.makes ? made() - had : R.mat ? S.mats[R.mat] || 0 : R.crate ? S.cart.goods[R.crate] : R.cart ? ((S.cart.works || {})[r] || 0) : S.cart.harness ? 1 : 0; assert.ok(got >= R.n, `${r}: ${got}`); for (const m in R.needs) assert.equal(S.mats[m], undefined, `${r} used its ${m}`);
  }
});

test('every ingredient can be found or bought, and every recipe says where you learn it', () => {
  const C = game().w.CRAFT, get = new Set([...Object.values(C.gather).flatMap(x => [...x.common, ...x.rare]), ...Object.values(C.roads).flat(), ...Object.values(C.supplies).flatMap(x => Object.keys(x)), ...Object.values(C.recipes).map(r => r.mat).filter(Boolean), ...Object.values(C.drops || {}).flat().map(d => d[0]), ...Object.values(game().w.EXPED.sites).flatMap(x => [...x.common, ...x.rare])]);   // also what enemies leave and searches find (craften v3)   // made materials: a recipe makes them
  for (const r in C.recipes) { for (const m in C.recipes[r].needs) assert.ok(get.has(m), `${r}: ${m}`); assert.ok(C.recipes[r].how || C.recipes[r].cls, r); }
});

test('what you make is worth more than what goes in: at the best market, and never less than selling the ingredients loose', () => {
  const g = world(), { S, w } = g, C = w.CRAFT;
  // A made material (iron bar, tallow) is not sold: it goes into other recipes, so it is left out here.
  for (const r in C.recipes) { const R = C.recipes[r]; if (R.fx || R.mat) continue; const raw = Object.keys(R.needs).reduce((t, m) => t + matPrice(C, m) * R.needs[m], 0);
    const best = Math.max(...Object.keys(w.TRADE.markets).map(p => { S.place = p; return R.makes ? w.H.makePrice(S, R.makes) : w.H.trade.unitPrice(p, R.crate, 'sell', 0) + (R.n > 1 ? w.H.trade.unitPrice(p, R.crate, 'sell', 1) : 0) * (R.n - 1); }));
    const all = R.crate ? best : best * R.n; assert.ok(all >= raw * 1.3, `${r}: ${all} for ${raw}`); }
});

test('buying ingredients, cooking and selling in one town is no living', () => {
  const g = world(), { S, w } = g; let net = 0; S.place = 'ysmund'; S.rep.quay = 0;
  for (let d = 0; d < 60; d++) { S.time.day++; for (let k = 0; k < 3 && w.H.makePrice(S, 'fish_stew') * 2 > 6; k++) { net -= 6; w.H.give(S, 'fish_stew', 2); net += w.H.sellMade(S, 'fish_stew') + w.H.sellMade(S, 'fish_stew'); } }
  assert.ok(net > 0 && net < 60, `never a burnt pot, and still under 1 crown a day: ${net} in 60 days`);
});

test('after chapter 1 a trade route pays, also with a handcart, a bed at every stop and no quests; nothing appears from nowhere', () => {
  const g = world(), { S, w } = g, T = w.TRADE, X = w.H.trade; assert.equal(S.cart.cap, 6); for (const p in T.markets) assert.ok(S.known[p], p);
  const bed = { ysmund: 5, greyhold: 6, camp: 0, saltmere: 8 };
  for (const route of [['ysmund', 'saltmere'], ['ysmund', 'greyhold'], ['ysmund', 'camp'], ['camp', 'greyhold']]) {
    const days = w.WORLD.routes.find(r => route.includes(r.a) && route.includes(r.b)).days; Object.assign(S, { gold: 25, markets: {}, crew: [] }); S.cart.goods = {}; S.cart.cost = {}; for (const f in S.rep) S.rep[f] = 0; const from = S.time.day; let bought = 0, sold = 0;
    for (let leg = 0; leg < 12; leg++) { const p = route[leg % 2], next = route[(leg + 1) % 2]; S.place = p; w.Math.random = () => 0.99;   // no market news
      for (const x of Object.keys(S.cart.goods)) { const n = S.cart.goods[x]; const before = S.gold, paid = X.sell(p, x, n); assert.equal(S.gold, before + paid); assert.equal(X.sell(p, x, 1), 0, 'a crate is sold once'); sold += n; }
      for (let k = 0; k < 6; k++) { const best = Object.keys(T.markets[p].makes).filter(x => (X.market(p).stock[x] || 0) > 0).map(x => [x, X.unitPrice(next, x, 'sell', S.cart.goods[x] || 0) - X.unitPrice(p, x, 'buy', 0)]).sort((a, b) => b[1] - a[1])[0]; if (!best || best[1] <= 0 || !X.buy(p, best[0], 1)) break; bought++; }
      S.gold -= Math.min(bed[p], S.gold); S.time.day += 1 + days; }
    const left = Object.values(S.cart.goods).reduce((a, b) => a + b, 0), perDay = (S.gold - 25) / (S.time.day - from); assert.equal(bought, sold + left); assert.ok(perDay > 0 && perDay < 20, `${route}: ${perDay.toFixed(1)} a day`);
  }
});
