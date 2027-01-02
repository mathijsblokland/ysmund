// The storehouse (js/store-view.js): rent a room for fifty days, move crates and stacks between cart and store,
// sell straight from it at the market, pay for the days left when you add room, and a locked door with a fine.
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

function inGreyhold() {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle();
  const S = g.S; S.place = 'greyhold'; S.gold = 200; S.flags.craft_open = true; S.time.phase = 1;
  S.cart.goods = { iron_ore: 4, furs: 2 }; S.cart.cost = { iron_ore: 2, furs: 5 }; S.mats = { cod: 12, hide: 5 }; for (const f in S.rep) S.rep[f] = 0; S.flags.store_greyhold = true;
  return g;
}
const visit = g => { g.at('w_greyhold'); [...g.w.document.querySelectorAll('#app .choice')].find(b => /Storehouse/.test(b.textContent)).click(); };

test('storehouse: rent a room, move crates and stacks, and sell from it at the market', () => {
  const g = inGreyhold(), S = g.S;
  visit(g);
  assert.equal(g.w.__ysmund.part.VIEW, 'store');
  assert.match(g.q('main').textContent, /Rent a storeroom/);
  g.q('#strent').click(); assert.ok(g.q('.csheet'), 'a sheet to choose the room');
  g.q('#strentok').click();
  const st = S.stores.greyhold;
  assert.equal(st.until, S.time.day + 50, 'fifty days'); assert.ok(S.gold < 200);

  // Tap to store, tap to load: the cost of a crate travels with it.
  g.q('[data-mv="cart:c:iron_ore"]').click(); g.q('[data-mv="cart:c:iron_ore"]').click();
  assert.equal(st.goods.iron_ore, 2); assert.equal(S.cart.goods.iron_ore, 2); assert.equal(st.cost.iron_ore, 2);
  g.q('[data-mv="store:c:iron_ore"]').click(); assert.equal(st.goods.iron_ore, 1); assert.equal(S.cart.goods.iron_ore, 3);
  g.q('[data-sttab=supplies]').click(); g.q('[data-mv="cart:m:cod"]').click();
  assert.equal(st.mats.cod, 10); assert.equal(S.mats.cod, 2);

  // Sell at the market, straight from the storehouse: same flow as from the cart, no extra step.
  g.q('#stmarket').click();
  assert.equal(g.q('[data-sfrom=store]').getAttribute('aria-pressed'), 'true');
  const gold = S.gold;
  g.q('[data-mq="iron_ore"][data-d="1"]').click(); g.q('#mktok').click();
  assert.equal(st.goods.iron_ore, undefined, 'sold from the store'); assert.equal(S.cart.goods.iron_ore, 3, 'the cart is untouched');
  assert.ok(S.gold > gold);
  // Switch back: the cart again.
  g.q('[data-sfrom=cart]').click(); assert.equal(g.q('[data-sfrom=cart]').getAttribute('aria-pressed'), 'true');

  // Caravan → Storehouse: look only, per town.
  g.q('[data-nav=caravan]').click(); g.q('[data-ctab=store]').click();
  assert.match(g.q('main').textContent, /Greyhold/); assert.match(g.q('main').textContent, /look only/);
});

test('storehouse: more room costs only the days left, and an unpaid room stays locked until you pay a fine', () => {
  const g = inGreyhold(), S = g.S, H = g.w.H;
  assert.ok(H.storeRent(S, 'greyhold', 4, 6));
  const until = H.storeOf(S, 'greyhold').until;
  const early = H.storeQuote(S, 'greyhold', 8, 6);
  S.time.day = until - 10;
  const late = H.storeQuote(S, 'greyhold', 8, 6);
  assert.ok(late > 0 && late < early, 'prorated for the days left');
  assert.ok(H.storeRent(S, 'greyhold', 8, 6)); assert.equal(H.storeOf(S, 'greyhold').until, until, 'same end day');

  assert.ok(H.storeCrate(S, 'greyhold', 'furs', 'store'));
  S.time.day = until + 5;
  assert.ok(H.storeLocked(S, 'greyhold'));
  assert.equal(H.storeCrate(S, 'greyhold', 'furs', 'cart'), false, 'no loading from a locked room');
  const renew = H.storeQuote(S, 'greyhold', 8, 6), fresh = H.storeQuote(S, 'ysmund', 8, 6);
  assert.ok(renew > fresh, 'a fine on top');
  visit(g); assert.match(g.q('main').textContent, /Locked/);
  S.gold = 500; assert.ok(H.storeRent(S, 'greyhold', 8, 6));
  assert.ok(!H.storeLocked(S, 'greyhold')); assert.equal(H.storeOf(S, 'greyhold').goods.furs, 1, 'your things are still there');
});
