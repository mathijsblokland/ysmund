// Phase C1: the caravan. Carts with crew seats, damage and repair; crew you hire or meet, their roles,
// wages, moods and life mottos; crew doing tests for you in the story.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

function inWorld(gold = 100, o) {
  const g = game().start(o).at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = gold; });
  g.q('#toworld').click(); g.settle();
  g.w.Math.random = () => 0.99; g.S.pendingCity = false;
  return g;
}
const H = g => g.w.H;
const caravan = g => { g.q('[data-nav=caravan]').click(); g.q('[data-ctab=crew]').click(); const crew = g.q('main').textContent; g.q('[data-ctab=cart]').click(); return (crew + ' ' + g.q('main').textContent).replace(/\s+/g, ' '); }   // both tabs: crew, then cart (left open);
const toPlace = (g, id) => { g.S.pendingCity = false; g.q('[data-nav=map]').click(); g.q(`[data-sel="place:${id}"]`).click(); g.q('#mapgo').click(); g.settle(); return g; };
const hireFirst = g => { g.pick('Go to the Frozen Kettle'); g.pick('Look for people to hire'); const t = g.choices().find(c => c.includes('Talk to ')); g.pick('Talk to '); return t; };

test('the Caravan tab: your cart, its seats and your crew', () => {
  const g = inWorld();
  const t = caravan(g);
  assert.match(t, /Handcart/); assert.match(t, /Cargo · 0\/6/); assert.match(t, /Crew · 0\/1/);
  assert.match(t, /Nobody travels with you yet/);
});

test('hiring at an inn: two people with a role, a wage and a motto; a handcart has one seat', () => {
  const g = inWorld();
  g.pick('Go to the Frozen Kettle'); g.pick('Look for people to hire');
  assert.match(g.q('#app').textContent, /Two people come over to your table/);
  assert.equal(g.choices().filter(c => /Talk to /.test(c)).length, 2);
  g.pick('Talk to ');
  assert.equal(g.S.crew.length, 1);
  // You can still look the other one over, but not take them along.
  g.all('.crinn')[0].click(); assert.match(g.q('.crfoot').textContent, /No seat left on your handcart/); assert.ok(g.q('#hiretake').disabled);
  g.q('#hiretake').click(); assert.equal(g.S.crew.length, 1); g.q('#hireno').click();
  g.pick('Back'); assert.equal(g.q('h1').textContent, 'The Frozen Kettle');
  const t = caravan(g);
  assert.match(t, new RegExp(g.S.crew[0].name)); assert.match(t, /Content|Restless/);
});

test('wages are paid at the end of a journey; unpaid crew get unhappy and walk away', () => {
  const g = inWorld(100);
  H(g).joinNamed(g.S, 'rurik');
  const wage = g.S.crew[0].wage; H(g).giveMat(g.S, 'cod', 3);
  toPlace(g, 'camp');
  assert.equal(g.S.gold, 100 - wage);
  assert.equal(g.S.crew[0].mood, 8, 'paid and fed: a little happier');
  assert.equal(H(g).mat(g.S, 'cod'), 2, 'one cod for one day on the road');
  g.S.gold = 0; g.S.crew[0].mood = 6; delete g.S.mats.cod; delete g.S.mats.kelp; delete g.S.mats.snowberries; delete g.S.mats.whale_fat;
  toPlace(g, 'ysmund'); assert.equal(g.S.crew[0].mood, 4, 'unpaid and hungry: one bad journey costs at most two');
  g.S.crew[0].mood = 4; toPlace(g, 'camp');
  assert.equal(g.S.crew.length, 0, 'Rurik stayed behind');
  assert.equal(g.S.flags.parted.rurik, 'left');
});

test('a trader gets you better prices', () => {
  const g = inWorld();
  const T = H(g).trade, before = T.unitPrice('saltmere', 'furs', 'sell', 0);
  H(g).joinNamed(g.S, 'lies');
  assert.ok(T.unitPrice('saltmere', 'furs', 'sell', 0) > before);
  g.S.crew[0].away = { site: 'salt_shoals', back: 99 };
  assert.equal(T.unitPrice('saltmere', 'furs', 'sell', 0), before, 'away on a search party: no help at the market');
});

test('a gatherer who is away finds nothing extra for you', () => {
  const g = inWorld(); g.w.Math.random = () => 0.9;
  const finds = () => { g.S.mats = {}; H(g).gather(g.S, 'ysmund', true); return Object.values(g.S.mats).reduce((n, x) => n + x, 0); };
  const alone = finds(); H(g).joinNamed(g.S, 'aslak'); g.S.crew[0].role = 'gatherer';
  assert.equal(finds(), alone + 1); g.S.crew[0].away = { site: 'skerry_point', back: 99 }; assert.equal(finds(), alone);
});

test('a guard strikes first in a fight', () => {
  const g = inWorld();
  H(g).joinNamed(g.S, 'rurik');
  g.S.place = 'greyhold'; g.at('w_gh_deep'); g.pick('Fight your way through');
  assert.match(g.q('#app').textContent, /Rurik strikes first: 3 damage/);
});

test('crew do tests for you with their own skill', () => {
  const g = inWorld();
  assert.equal(g.has('hold them off'), false);
  H(g).joinNamed(g.S, 'rurik'); g.S.skills.arms = 0;
  g.S.place = 'greyhold'; g.at('w_gh_deep');
  const c = g.choices().find(t => t.includes('Let Rurik hold them off'));
  assert.match(c, /Rurik · Arms/); assert.match(c, /Arms 4 vs 4/);
  g.nextCards('0').pick('Let Rurik hold them off');
  assert.equal(g.q('h1').textContent, 'The Knocker');
});

test("Rurik's motto: find out why the Grey Tern sank, at Skerry Point; he becomes harbourmaster", () => {
  const g = inWorld();
  g.S.quests.q_compass = 'done';
  g.pick('Go to the harbour'); g.pick('Ask Rurik to come with you');
  assert.equal(H(g).inCrew(g.S, 'rurik'), true);
  assert.match(caravan(g), /Search Skerry Point with Rurik/);
  const T = H(g).trade, before = T.unitPrice('ysmund', 'wine', 'sell', 0);
  g.S.flags.spire_done = true; g.S.crew[0].lv = 3; g.S.crew[0].since -= 20;
  H(g).sendParty(g.S, 'skerry_point', ['rurik']); g.S.time.day += 2; g.at('w_ysmund'); g.settle();   // settle() clicks through the farewell
  assert.equal(H(g).inCrew(g.S, 'rurik'), false);
  assert.equal(g.S.flags.rurik_harbourmaster, true);
  g.S.place = 'ysmund'; g.S.crew = [];
  assert.ok(T.unitPrice('ysmund', 'wine', 'sell', 0) > before, 'harbourmaster prices');
  assert.equal(g.has('Ask Rurik to come with you'), false);
});

test("Lies's motto: 300 crowns of trading profit opens a sea route", () => {
  const g = inWorld();
  H(g).joinNamed(g.S, 'lies');
  g.S.stats.tradeProfit = (g.S.stats.tradeProfit || 0) + 300;
  H(g).checkGoals();
  assert.equal(H(g).inCrew(g.S, 'lies'), true, 'not before she has been with you 20 days');
  g.S.crew[0].since -= 20; H(g).checkGoals();
  assert.equal(H(g).inCrew(g.S, 'lies'), false);
  g.at('w_ysmund');
  assert.match(g.q('#app').textContent, /Farewell, Lies/);
  assert.match(g.q('#app').textContent, /New route: Ysmund to Saltmere by sea/);
  g.q('#cont').click();
  g.q('[data-nav=map]').click(); g.q('[data-sel="place:saltmere"]').click();
  assert.match(g.q('.mapsheet').textContent, /1 day/);
});

test('cart damage halves your space; Hallvard or your own hands repair it', () => {
  const g = inWorld(100);
  g.S.cart.goods.salt = 2;
  g.at('wv_rd_axle'); g.nextCards('miss').pick('Splint the axle');
  assert.equal(g.S.cart.cond, 'damaged');
  assert.match(caravan(g), /Damaged/); assert.match(caravan(g), /0\/3|1\/3/);
  g.q('[data-nav=story]').click(); g.S.scene = 'w_ysmund'; g.at('w_ysmund');
  g.pick('Visit the wainwright'); g.pick('Have Hallvard repair your cart');
  assert.equal(g.S.cart.cond, 'intact');
  H(g).damageCart(g.S); H(g).giveMat(g.S, 'iron_ore', 1); H(g).giveMat(g.S, 'pine_resin', 1); g.S.skills.craft = 3;
  caravan(g); g.nextCards('+1'); g.q('#cvrepair').click(); g.settle();
  assert.equal(g.S.cart.cond, 'intact'); assert.deepEqual({ ...g.S.mats }, {});
});

test('a covered wagon keeps the rain off your crates', () => {
  const g = inWorld(200);
  g.S.cart.goods.salt = 2; g.at('wv_rd_rain'); g.pick('Push on and hope');
  assert.equal(g.S.cart.goods.salt, 1);
  H(g).buyCart(g.S, 'covered_wagon'); g.S.mem = {}; g.at('wv_rd_rain'); g.pick('Push on and hope');
  assert.equal(g.S.cart.goods.salt, 1);
});

test('the cart from B2 becomes a mule cart and keeps its space', () => {
  const g = inWorld();
  g.S.cart.kind = 'cart'; g.S.cart.cap = 14;
  const r = g.reload(); caravan(r);
  assert.equal(r.S.cart.kind, 'mule_cart'); assert.equal(r.S.cart.cap, 14);
  assert.deepEqual(r.errors, []);
});

test('a cook cooks with their own skill', () => {
  const g = inWorld(); g.S.flags.craft_open = true; g.S.skills.survival = 0;
  H(g).joinNamed(g.S, 'rurik'); g.S.crew = [];
  g.S.crew.push({ id: 'c1', name: 'Halla', role: 'cook', lv: 3, wage: 4, mood: 6, motto: '', goal: { type: 'days', n: 99 }, goalTxt: '', prog: {} });
  H(g).learn(g.S, 'fish_stew'); H(g).giveMat(g.S, 'cod', 2); H(g).giveMat(g.S, 'salt', 1);
  g.at('w_ysmund'); g.pick('Cook and craft'); g.make('fish_stew');
  assert.match(g.q('#crgo').textContent, /Survival 4 vs 2/);
});

test('you look someone over before they come along: what they do, cost and want', () => {
  const g = inWorld(6), ask = () => g.all('#app .choice').find(b => b.textContent.includes('Ask Rurik to come with you'));
  g.at('w_ys_harbour', S => { S.flags.rurik_friend = true; }); ask().click();
  const t = g.q('.crlook').textContent.replace(/\s+/g, ' ');
  for (const x of [/Strikes first in every fight, for 3 damage/, /2 crowns ?every day/, /You have 6 crowns: enough for 3 days/, /Search Skerry Point/, /the only seat on your handcart/]) assert.match(t, x);
  assert.doesNotMatch(t, /You get|better prices at the market/, 'what they thank you with is a surprise');
  assert.equal(g.S.crew.length, 0); g.q('#hireno').click();
  assert.equal(g.S.crew.length, 0); assert.ok(ask(), 'you can come back and ask again');
  ask().click(); g.q('#hiretake').click(); assert.match(g.q('#app').textContent, /Rurik joins your crew/); g.settle();
  assert.equal(g.S.crew[0].id, 'rurik'); assert.equal(ask(), undefined); assert.deepEqual(g.errors, []);
});

test('the tile and the card of someone in your crew: mood, wage and how far their goal is', () => {
  const g = inWorld(40); H(g).buyCart(g.S, 'mule_cart'); H(g).joinNamed(g.S, 'rurik'); H(g).joinNamed(g.S, 'lies');
  g.S.stats.tradeProfit = 120; g.S.crew[1].mood = 4; caravan(g); g.q('[data-ctab=crew]').click();
  const tile = g.q('[data-sel="crew:lies"]').textContent.replace(/\s+/g, ' ');
  assert.match(tile, /Restless/); assert.match(tile, /Costs 3 crowns a day/); assert.match(tile, /120 \/ 300/);
  assert.match(g.q('.crstats').textContent, /2 \/ 2.*5 a day.*8 days of wages/);
  g.q('[data-sel="crew:lies"]').click();
  assert.match(g.q('.crsheet').textContent, /Restless · 4 \/ 10/); assert.doesNotMatch(g.q('.crsheet').textContent, /you get|a boat between/);
  g.q('#cvdismiss').click(); g.q('#shclose').click(); assert.equal(g.q('.crsheet'), null);
  g.q('[data-sel="crew:lies"]').click(); assert.equal(g.q('#cvdismiss').textContent, 'Part ways', 'closing the card takes back the first tap');
});

test('parting ways with a crew member', () => {
  const g = inWorld(); H(g).joinNamed(g.S, 'aslak');
  caravan(g); g.q('[data-ctab=crew]').click(); g.q('[data-sel="crew:aslak"]').click(); g.q('#cvdismiss').click(); g.q('#cvdismiss').click();
  assert.equal(g.S.crew.length, 0);
});

test('a new cart is the handcart from data/caravan.js', () => {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; });
  g.q('#toworld').click(); g.settle();
  delete g.S.cart; g.at('w_ysmund'); g.pick('Trade at the harbour market');
  assert.equal(g.S.cart.kind, 'handcart');
  assert.equal(g.S.cart.cap, g.w.CARAVAN.carts.handcart.cap);
  assert.equal(g.w.TRADE.cart, undefined, 'no second list of carts');
});

test('on the road the crew eat your raw food; hungry days cost mood; a cook makes them happier', () => {
  let g = inWorld(100); H(g).joinNamed(g.S, 'rurik'); delete g.S.mats.cod; delete g.S.mats.kelp; delete g.S.mats.snowberries; delete g.S.mats.whale_fat;
  toPlace(g, 'camp'); assert.equal(g.S.crew[0].mood, 6, 'one hungry day');
  g.S.crew[0].mood = 7; g.S.gold = 100; toPlace(g, 'ysmund'); g.S.crew[0].mood = 7; toPlace(g, 'saltmere'); assert.equal(g.S.crew[0].mood, 5, 'three hungry days cost two, not three');
  g = inWorld(100); H(g).joinNamed(g.S, 'rurik'); g.S.crew[0].role = 'cook'; H(g).giveMat(g.S, 'kelp', 2);
  toPlace(g, 'camp'); assert.equal(g.S.crew[0].mood, 9, 'a cook along: they ate well'); assert.equal(H(g).mat(g.S, 'kelp'), 1);
});

// Karavaan v2: one cart, two holds. Cargo is crates for the market, supplies are loose materials for crafting.
test('a crate opens into 10 loose in your supplies, and 10 loose pack into a crate', () => {
  const g = inWorld(); g.S.flags.craft_open = true;
  g.S.cart.goods = { salt: 2, furs: 1 }; g.S.cart.cost = { salt: 6 };
  let t = caravan(g);
  assert.match(t, /Cargo · 3\/6/); assert.match(t, /Supplies · 0\/12/);
  g.q('[data-sel="cargo:salt"]').click();
  assert.match(g.q('.csheet').textContent, /Open it and you have 10 salt in your supplies/);
  g.q('#kvopen').click();
  assert.deepEqual({ crates: g.S.cart.goods.salt, salt: H(g).mat(g.S, 'salt') }, { crates: 1, salt: 10 });
  assert.match(g.q('main').textContent, /10 salt go into your supplies/);
  g.q('[data-sel="cargo:furs"]').click();
  assert.equal(g.q('#kvopen'), null, 'furs are for selling, not for opening');
  assert.match(g.q('.csheet').textContent, /cannot be opened/);
  g.q('#shclose').click(); assert.equal(g.q('.csheet'), null, 'tap outside closes the card');
  g.q('[data-sel="mat:salt"]').click(); g.q('#kvpack').click();
  assert.deepEqual({ crates: g.S.cart.goods.salt, salt: H(g).mat(g.S, 'salt') }, { crates: 2, salt: 0 });
  H(g).giveMat(g.S, 'salt', 4); caravan(g); g.q('[data-sel="mat:salt"]').click();
  assert.match(g.q('.csheet').textContent, /You need 10 to fill a crate \(you have 4\)/);
});

test('the supplies grow with the cart: 12, 18 and 24 stacks', () => {
  const g = inWorld();
  assert.equal(H(g).supplyCap(g.S), 12);
  H(g).buyCart(g.S, 'mule_cart'); assert.equal(H(g).supplyCap(g.S), 18);
  assert.equal(H(g).giveMat(g.S, 'salt', 200), 180);
  H(g).buyCart(g.S, 'covered_wagon'); assert.equal(H(g).supplyCap(g.S), 24);
});

test('a workshop on your cart: crafting on the road, at the cost of crate room', () => {
  const g = inWorld(); g.S.flags.craft_open = true;
  assert.equal(H(g).fitCart(g.S, 'forge'), false, 'not on a handcart');
  H(g).buyCart(g.S, 'mule_cart'); g.S.cart.goods = { furs: 9 };
  assert.equal(H(g).fitCart(g.S, 'forge'), false, 'the load must fit');
  g.S.cart.goods = { furs: 4 };
  assert.equal(H(g).fitCart(g.S, 'forge'), true);
  let t = caravan(g);
  assert.match(t, /Cargo · 4\/8/); assert.match(t, /Your Travelling forge lets you do Smithing at your cart/);
  toPlace(g, 'camp'); caravan(g); g.q('#kvcraft').click();
  assert.deepEqual(g.all('[data-st]').map(b => b.dataset.st), ['campfire', 'forge', 'exp'], 'a fire and the forge on your cart');
  assert.match(g.q('[data-st=forge]').textContent, /Cart/);
  assert.match(g.q('main').textContent, /At your cart/);
  g.q('#crleave').click();
  assert.equal(g.q('[data-ctab=cart]').getAttribute('aria-selected'), 'true', 'back to your caravan');
});

test('the cart wears on the road: more by danger, night and load; the map warns before you go, without numbers', () => {
  const g = inWorld(100), S = g.S, road = (days, danger, night) => H(g).cartRoad(S, { days, danger }, night);
  H(g).trade.ensure(); H(g).repairCart(S); S.place = 'ysmund'; S.time.phase = 0;
  assert.equal(road(3, 0).cost, 1); assert.equal(road(2, 2).cost, 2); assert.equal(road(2, 2, true).cost, 3);
  S.cart.goods.salt = 4; assert.equal(road(2, 2).cost, 3, 'heavy'); assert.equal(road(2, 2).risk, 0, 'a sound cart never breaks');
  g.q('[data-nav=map]').click(); g.q('[data-sel="place:saltmere"]').click();
  assert.equal(g.q('.cartnote'), null, 'a sound cart: nothing to say');
  g.q('#mapgo').click(); g.settle(); assert.equal(S.cart.hp, 29); assert.equal(S.cart.goods.salt, 4);
  // A rickety cart: the map gives the risk. Grease helps a little, a repair makes it sound again.
  S.cart.hp = 10; g.q('[data-nav=map]').click(); g.q('[data-sel="place:ysmund"]').click(); assert.match(g.q('.cartnote').textContent, /may break down on your next journey/); assert.doesNotMatch(g.q('.cartnote').textContent, /\d/);
  H(g).giveMat(S, 'whale_fat', 1); assert.match(caravan(g), /Rickety/); g.q('#cvgrease').click(); assert.equal(S.cart.hp, 14); assert.equal(H(g).mat(S, 'whale_fat'), 0);
  assert.ok(g.q('#cvgrease').disabled);
});

test('a worn-out cart breaks down: be ready, be handy, or lose part of the load', () => {
  const g = inWorld(100), S = g.S;
  const crash = () => { S.inter = null; S.arrival = null; S.pendingCity = false; S.place = 'ysmund'; S.time.phase = 0; Object.assign(S.cart, { cond: 'intact', hp: 1, goods: { salt: 5 }, cost: {} }); S.mats = { iron_ore: 1, pine_resin: 1, kelp: 9 }; g.at('w_ysmund'); toPlace(g, 'saltmere'); assert.equal(S.scene, 'wv_rd_breakdown'); };
  crash(); g.pick('Mend it with what you brought');
  assert.deepEqual([S.cart.cond, S.cart.hp, S.cart.goods.salt, H(g).mat(S, 'iron_ore')], ['intact', 15, 5, 0]);
  crash(); g.nextCards('miss').pick('Jump in and prop it up');
  assert.equal(S.cart.cond, 'damaged'); assert.equal(S.cart.goods.salt, 3, 'one crate, and what no longer fits'); assert.equal(Object.values(S.mats).reduce((a, b) => a + b, 0), 6);
  assert.match(S.flags.lost_all, /Salt/);
  // Dragging a broken cart along: now and then something falls off.
  g.w.Math.random = () => 0; S.inter = null; S.arrival = null; const before = S.cart.goods.salt; g.w.__ysmund.part.travel(S.place === 'saltmere' ? 'ysmund' : 'saltmere'); assert.equal(S.cart.goods.salt, before - 1);
});

test('Hallvard and the smith of Greyhold mend a worn cart for less; an old save begins with a sound cart', () => {
  const g = inWorld(100), S = g.S; delete S.cart.hp; const r = g.reload(); caravan(r); assert.equal(r.S.cart.hp, 30);
  r.S.cart.hp = 12; r.at('w_ys_wright'); r.pick('Have Hallvard tighten your worn cart'); assert.equal(r.S.cart.hp, 30); assert.equal(r.S.gold, 96);
  assert.ok(!r.choices().some(c => /tighten|repair your cart/.test(c)));
  H(r).damageCart(r.S); r.S.place = 'greyhold'; r.at('w_gh_forge'); r.pick('Have the smith repair your broken cart'); assert.deepEqual([r.S.cart.cond, r.S.cart.hp, r.S.gold], ['intact', 30, 84]);
});

test('people for hire: a folk that fits the town, a name of that folk, a face of their own, and no name twice along the coast', () => {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle();
  const w = g.w, HI = w.CARAVAN.hire, seen = new Set();
  assert.ok(HI.mottos.length >= 12, 'enough mottos');
  for (let round = 0; round < 40; round++) {
    g.S.hires = {}; seen.clear();
    for (const place of Object.keys(HI.places)) for (const m of w.H.hires(g.S, place)) {
      assert.ok(HI.folks[place][m.folk], `${m.folk} belongs in ${place}`);
      const kind = HI.names[m.folk].m.includes(m.name) ? 'm' : 'f';
      assert.ok(HI.names[m.folk][kind].includes(m.name), `${m.name} is a ${m.folk} name`);
      assert.equal(m.face, 'portrait_hire_' + m.name.toLowerCase(), 'one face per name');
      assert.ok(!seen.has(m.name), `${m.name} only once`); seen.add(m.name);
    }
  }
  // Their folk is named in the inn, and the crew card shows their face once the picture exists.
  g.S.hires = {}; g.S.place = 'camp'; const m = w.H.hires(g.S, 'camp')[0]; g.S.hireBack = 'w_camp_fire'; g.at('w_hire');
  assert.ok(g.q('.crinn').textContent.includes(m.name) && g.q('.crinn').textContent.includes(w.LANG.en.races[m.folk].name));
  w.IMAGES[m.face] = 'images/race_' + m.folk + '.webp'; g.at('w_hire'); assert.ok(g.q('#app img[src="images/race_' + m.folk + '.webp"]'), 'face in the inn');
  g.q('.crinn').click(); assert.ok(g.q('.crbig img'), 'and when you look them over'); g.q('#hiretake').click(); g.settle(); caravan(g); g.q('[data-ctab=crew]').click(); assert.ok(g.q('.crtile img'), 'and on the Caravan tab');
  delete w.IMAGES[m.face];
});
