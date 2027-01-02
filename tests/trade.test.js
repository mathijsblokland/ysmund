// Phase B2: trade. Markets, moving prices, the cart, remembered prices, market news, reputation and delivery jobs.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

function inWorld(gold = 60, o) {
  const g = game().start(o).at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = gold; });
  g.q('#toworld').click(); g.settle();
  g.w.Math.random = () => 0.99;                 // no road events, city events or market news unless a test asks
  g.S.pendingCity = false;
  return g;
}
const toPlace = (g, id) => { g.S.pendingCity = false; g.q('[data-nav=map]').click(); g.q(`[data-sel="place:${id}"]`).click(); g.q('#mapgo').click(); g.settle(); return g; };
const openMarket = g => { g.pick('Trade at'); return g; };
const tab = (g, id) => { g.q(`[data-mtab="${id}"]`).click(); return g; };
const plus = (g, good, n = 1) => { for (let i = 0; i < n; i++) g.q(`[data-mq="${good}"][data-d="1"]`).click(); return g; };
const confirm = g => { g.q('#mktok').click(); return g; };
const price = (g, good) => g.all('.mrow').find(r => r.querySelector(`[data-mq="${good}"]`)).querySelector('.mprice').textContent.trim();
const T = g => g.w.H.trade;

test('you start the Rimewild with a handcart of 6 crates, and each place has a market by day', () => {
  const g = inWorld();
  assert.deepEqual({ kind: g.S.cart.kind, cap: g.S.cart.cap }, { kind: 'handcart', cap: 6 });
  assert.ok(g.has('Trade at the harbour market'));
  openMarket(g);
  assert.ok(g.q('#mktleave'), 'market screen');
  assert.match(g.q('main').textContent, /The Harbour Market/);
  assert.match(g.q('main').textContent, /Handcart · 0 \/ 6 crates/);
  assert.deepEqual(g.all('[data-mq][data-d="1"]').map(b => b.dataset.mq), ['whale_oil', 'salted_fish']);
  g.q('#mktleave').click();
  assert.equal(g.q('h1').textContent, 'Ysmund');
});

test('the market is closed at night', () => {
  const g = inWorld();
  g.S.time.phase = 3; g.at('w_ysmund');
  const c = g.choices().find(t => t.includes('Trade at the harbour market'));
  assert.match(c, /Closed at night/);
});

test('buying: each crate costs a bit more, the cart fills up, and you cannot overload it', () => {
  const g = inWorld(200); openMarket(g);
  const first = T(g).unitPrice('ysmund', 'whale_oil', 'buy', 0), fourth = T(g).unitPrice('ysmund', 'whale_oil', 'buy', 3);
  assert.ok(fourth > first, `price rises: ${first} → ${fourth}`);
  plus(g, 'whale_oil', 4);
  assert.match(g.q('#mktok').textContent, new RegExp(`Buy for ${T(g).dealTotal('ysmund', 'whale_oil', 'buy', 4)} crowns`));
  plus(g, 'salted_fish', 5);                    // only 2 more fit
  assert.equal(g.q('[data-mq="salted_fish"][data-d="1"]').disabled, true);
  const gold = g.S.gold; confirm(g);
  assert.deepEqual({ ...g.S.cart.goods }, { whale_oil: 4, salted_fish: 2 });
  assert.ok(g.S.gold < gold);
  assert.match(g.q('.mdeal').textContent, /Bought 4 Whale oil, 2 Salted fish/);
  assert.match(g.q('main').textContent, /Handcart · 6 \/ 6 crates/);
  assert.equal(g.S.markets.ysmund.stock.whale_oil, 6);
});

test('you cannot buy more than you can pay for', () => {
  const g = inWorld(10); openMarket(g);
  plus(g, 'whale_oil', 6);
  assert.ok(g.S.cart.cap >= 6);
  const q = Number(g.q('.mrow .mqty').textContent);
  assert.ok(T(g).dealTotal('ysmund', 'whale_oil', 'buy', q) <= 10 && T(g).dealTotal('ysmund', 'whale_oil', 'buy', q + 1) > 10, `stops at ${q}`);
});

test('a trade run makes a profit: whale oil from Ysmund to Saltmere', () => {
  const g = inWorld(60); openMarket(g);
  plus(g, 'whale_oil', 6); confirm(g);
  const spent = 60 - g.S.gold;
  g.q('#mktleave').click(); toPlace(g, 'saltmere');
  openMarket(g); tab(g, 'sell');
  assert.match(g.q('main').textContent, /Wanted here/);
  assert.match(g.q('main').textContent, /You paid \d+ · \+\d+ each/);
  plus(g, 'whale_oil', 6); confirm(g);
  assert.ok(g.S.gold - (60 - spent) > spent, `sold for more than ${spent}`);
  assert.ok(g.S.stats.tradeProfit > 0);
  assert.equal(g.S.cart.goods.whale_oil, undefined);
});

test('selling pushes the price down, and it recovers over the days', () => {
  const g = inWorld(); g.S.cart.goods.furs = 6; g.S.cart.cost.furs = 9;
  toPlace(g, 'saltmere');
  g.S.rep.merchants = 0; const before = T(g).unitPrice('saltmere', 'furs', 'sell', 0);
  T(g).sell('saltmere', 'furs', 6);
  const after = T(g).unitPrice('saltmere', 'furs', 'sell', 0);
  assert.ok(after < before, `${before} → ${after}`);
  g.S.time.day += 6; T(g).market('saltmere');
  g.S.rep.merchants = 0;                        // the sale itself made friends; compare like with like
  assert.equal(T(g).unitPrice('saltmere', 'furs', 'sell', 0), before);
});

test('prices you saw are remembered on the map and in the market', () => {
  const g = inWorld(); openMarket(g); g.q('#mktleave').click();
  toPlace(g, 'saltmere'); openMarket(g);
  // In Saltmere, wine shows what Ysmund pays for it.
  const row = g.all('.mrow').find(r => r.querySelector('[data-mq="wine"]'));
  assert.match(row.textContent, /Fetches \d+ in Ysmund/);
  g.q('[data-nav=map]').click(); g.q('[data-sel="place:ysmund"]').click();
  assert.match(g.q('.mapsheet').textContent, /Crowns per crate · seen on day 1/);
  assert.match(g.q('.mapsheet').textContent, /Buy here.*Whale oil/);
  g.q('[data-sel="place:greyhold"]').click();
  assert.match(g.q('.mapsheet').textContent, /Known for\s*Iron ore · Tools/);
});

test('market news changes one price and shows at the market', () => {
  const g = inWorld();
  const normal = T(g).unitPrice('ysmund', 'salted_fish', 'buy', 0);
  g.S.markets.ysmund.ev = { id: 'harbour_ice', until: 99 };
  openMarket(g);
  assert.match(g.q('.mnews').textContent, /Ice has closed the harbour mouth/);
  assert.ok(T(g).unitPrice('ysmund', 'salted_fish', 'buy', 0) > normal);
  assert.match(g.all('.mrow')[1].textContent, /In the news/);
});

test('reputation: friends get better prices, enemies are turned away, and frost crystals are for friends only', () => {
  const g = inWorld();
  toPlace(g, 'camp');
  g.S.rep.rimeborn = 0; const neutral = T(g).unitPrice('camp', 'furs', 'buy', 0);
  g.S.rep.rimeborn = 2; assert.ok(T(g).unitPrice('camp', 'furs', 'buy', 0) < neutral);
  g.S.rep.rimeborn = 0; g.at('w_camp'); openMarket(g);
  assert.match(g.all('.mrow').find(r => r.querySelector('[data-mq="frost_crystals"]')).textContent, /only sell these to friends/);
  assert.equal(g.q('[data-mq="frost_crystals"][data-d="1"]').disabled, true);
  g.q('#mktleave').click();
  g.S.rep.rimeborn = -3; g.at('w_camp');
  assert.match(g.choices().find(t => t.includes('Trade at the clan fires')), /no longer trust you/);
});

test('steady selling makes friends with the market faction', () => {
  const g = inWorld(); g.S.rep.merchants = 0;
  toPlace(g, 'saltmere');
  g.S.cart.goods.frost_crystals = 3; T(g).sell('saltmere', 'frost_crystals', 3);
  assert.equal(g.S.rep.merchants, 1);
});

test('delivery jobs: take the crates, carry them, get paid and trusted; late pays half', () => {
  const g = inWorld(); openMarket(g); tab(g, 'orders');
  const o = g.S.offers.ysmund;
  assert.ok(o, 'an offer'); assert.match(g.q('main').textContent, new RegExp(`Carry ${o.qty} .* to `));
  g.q('#takejob').click();
  assert.equal(g.S.cart.orders.length, 1);
  assert.equal(g.q('#takejob'), null, 'one job per market per day');
  assert.match(g.q('main').textContent, /Nobody here needs a carrier today/);
  assert.match(g.q('main').textContent, new RegExp(`Handcart · ${o.qty} / 6`));
  g.q('#mktleave').click(); toPlace(g, o.to);
  assert.equal(g.S.time.day <= o.due, true);
  openMarket(g); tab(g, 'orders');
  const gold = g.S.gold, rep = g.S.rep.quay;
  g.q('[data-deliver="0"]').click();
  assert.equal(g.S.gold, gold + o.pay);
  assert.equal(g.S.rep.quay, rep + 1);
  assert.equal(g.S.cart.orders.length, 0);
  // late
  g.S.cart.orders.push({ from: 'ysmund', to: g.S.place, good: 'salted_fish', qty: 2, pay: 30, due: 0 });
  const g2 = g.S.gold; T(g).deliver(0);
  assert.equal(g.S.gold, g2 + 15); assert.equal(g.S.rep.quay, rep);
});

test('the wainwright in Ysmund sells carts and workshops on one screen', () => {
  const g = inWorld(300);
  g.pick('Visit the wainwright'); g.pick('Look at his carts and workshops');
  assert.equal(g.q('[data-cart=covered_wagon]'), null, 'the covered wagon after his errand in chapter 2');
  assert.equal(g.q('[data-fit=forge]'), null, 'workshops after his errand in chapter 3');
  g.S.flags.wagon_ok = true; g.S.flags.workshops_ok = true; g.q('#stleave').click(); g.pick('Look at his carts and workshops');
  assert.equal(g.S.cart.kind, 'handcart');
  assert.equal(g.q('[data-cart=mule_cart]').getAttribute('aria-pressed'), 'true', 'the next cart up is picked');
  assert.equal(g.q('[data-fit=forge]').disabled, false);
  g.q('[data-cart=handcart]').click(); assert.equal(g.q('[data-fit=forge]').disabled, true, 'no workshop on a handcart');
  g.q('[data-cart=mule_cart]').click(); g.q('#stbuy').click();
  assert.deepEqual({ kind: g.S.cart.kind, cap: g.S.cart.cap, gold: g.S.gold }, { kind: 'mule_cart', cap: 10, gold: 260 });
  assert.equal(g.q('[data-cart=handcart]').disabled, true, 'no going back down');
  g.q('[data-cart=mule_cart]').click(); g.q('[data-fit=forge]').click();
  assert.match(g.q('main').textContent.replace(/\s+/g, ' '), /8 crates/, 'the forge takes 2 crates of room');
  g.q('#stbuy').click();
  assert.deepEqual({ fit: g.S.cart.fit, gold: g.S.gold }, { fit: 'forge', gold: 200 });
  g.q('[data-cart=covered_wagon]').click(); g.q('#stbuy').click();
  assert.deepEqual({ kind: g.S.cart.kind, cap: g.S.cart.cap, fit: g.S.cart.fit, gold: g.S.gold }, { kind: 'covered_wagon', cap: 14, fit: 'forge', gold: 80 }, 'the forge moves over');
  g.q('#stleave').click(); assert.ok(g.has('Look at his carts and workshops'));
});

test('a cracked axle can cost you a crate, but only when you carry goods', () => {
  const g = inWorld();
  assert.equal(g.w.CHAPTERS.world.scenes.wv_rd_axle.req(g.S), false);
  g.S.cart.goods.salt = 2;
  assert.equal(g.w.CHAPTERS.world.scenes.wv_rd_axle.req(g.S), true);
  g.at('wv_rd_axle'); g.pick('Lighten the load');
  assert.equal(g.S.cart.goods.salt, 1);
  assert.equal(g.S.flags.lost_cargo, 'Salt');
});

test('trade survives a reload', () => {
  const g = inWorld(100); openMarket(g); plus(g, 'whale_oil', 2); confirm(g);
  const r = g.reload();
  assert.equal(r.S.cart.goods.whale_oil, 2);
  assert.ok(r.S.seen.ysmund);
  assert.deepEqual(r.errors, []);
});

test('rivals: making friends at one market costs trust with its rival, but trade alone never makes them Hostile', () => {
  const g = inWorld(); g.S.rep.merchants = 0; g.S.rep.quay = 0;
  toPlace(g, 'saltmere');
  g.S.cart.goods.frost_crystals = 3; T(g).sell('saltmere', 'frost_crystals', 3);
  assert.deepEqual([g.S.rep.merchants, g.S.rep.quay], [1, -1]);
  g.S.rep.merchants = 0; g.S.rep.quay = -2;
  g.S.cart.goods.frost_crystals = 3; T(g).sell('saltmere', 'frost_crystals', 3);
  assert.equal(g.S.rep.quay, -2, 'not below Wary through trade');
  openMarket(g);
  assert.match(g.q('main').textContent, /Their rivals, The Sunken Quay, notice who you trade with/);
  g.S.cart.goods.furs = 6; g.S.markets.saltmere.vol = 79; g.S.rep.merchants = 0; g.S.rep.quay = 0;
  tab(g, 'sell'); plus(g, 'furs'); confirm(g);
  assert.match(g.q('.mdeal').textContent, /\+1 Saltmere Merchants, −1 Sunken Quay/);
});

test('map: prices carry a crown sign, and the pin brings you back without errors', () => {
  const g = inWorld(); openMarket(g); g.q('#mktleave').click();
  g.q('[data-nav=map]').click();
  assert.ok(g.q('.mapsheet svg path'), 'coin icons');
  assert.match(g.q('.mapsheet').textContent, /Buy here\s*Whale oil\s*\d+/);
  g.q('#mzhome').click();
  assert.ok(g.q('#mlayer'), 'map layer still there');
  assert.deepEqual(g.errors, []);
});
