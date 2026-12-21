// Recipes worth making (phase C): new recipes, crates of trade goods, gear with effects, and selling what you made.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

function inWorld(o, gold = 60) {
  const g = game().start(o).at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = gold; });
  g.q('#toworld').click(); g.settle();
  g.w.Math.random = () => 0.99; g.S.pendingCity = false; g.S.flags.craft_open = true; g.at('w_ysmund');
  return g;
}
const H = g => g.w.H;
const main = g => g.q('main').textContent.replace(/\s+/g, ' ');
const text = g => g.q('#app').textContent.replace(/\s+/g, ' ');

test('every recipe of a craft has its own set of ingredients, so experimenting can find each one', () => {
  const g = inWorld(); const C = g.w.CRAFT.recipes, seen = {};
  for (const r in C) { const key = C[r].craft + ':' + Object.keys(C[r].needs).sort().join(','); assert.ok(!seen[key], `${r} and ${seen[key]} need the same things`); seen[key] = r; }
  for (const r in C) assert.ok(g.w.CRAFT.hints[r], 'a hint for ' + r);
});

test('a crate of salted fish goes on your cart, and sells at a market', () => {
  const g = inWorld();
  H(g).learn(g.S, 'salted_crate'); H(g).giveMat(g.S, 'cod', 3); H(g).giveMat(g.S, 'salt', 2); H(g).giveMat(g.S, 'kelp', 1);
  g.pick('Cook and craft'); g.q('[data-rc=salted_crate]').click(); g.nextCards('+1'); g.q('#crgo').click(); g.settle();
  assert.equal(g.S.cart.goods.salted_fish, 1);
  assert.match(main(g), /You pack a crate of Salted fish/);
  assert.ok(g.S.cart.cost.salted_fish > 0, 'it is worth what it would have cost to buy');
  g.q('#crbook').click(); assert.match(main(g), /A crate of Salted fish\s*3 Cod · 2 Salt · 1 Kelp\s*One crate of Salted fish for your cart/); assert.doesNotMatch(main(g), /fxd_/);
});

test('no crate when the cart is full', () => {
  const g = inWorld();
  g.S.cart.goods = { whale_oil: 6 };
  H(g).learn(g.S, 'salted_crate'); H(g).giveMat(g.S, 'cod', 3); H(g).giveMat(g.S, 'salt', 2); H(g).giveMat(g.S, 'kelp', 1);
  g.pick('Cook and craft'); g.q('[data-rc=salted_crate]').click(); g.q('#crgo').click(); g.settle();
  assert.match(main(g), /no room on your cart/); assert.equal(g.S.mats.cod, 3);
});

test('sell what you made: wanted things pay more, and the price drops as you sell, then recovers', () => {
  const g = inWorld(); g.S.gold = 0; g.S.items = {};
  g.S.items.fish_stew = 3; g.S.items.firepot = 1;
  g.at('w_ysmund'); g.pick('Sell what you made');
  const c = g.choices();
  assert.ok(c.some(t => /Sell Hearty Fish Stew for 5 crowns \(wanted here\)/.test(t)), c.join(' | '));
  assert.ok(c.some(t => /Sell Firepot for 7 crowns/.test(t)));
  g.pick('Sell Hearty Fish Stew'); assert.equal(g.S.gold, 5);
  assert.ok(g.choices().some(t => /Sell Hearty Fish Stew for 4 crowns/.test(t)), 'cheaper now');
  g.S.time.day += 6; g.at('w_sellmade');
  assert.ok(g.choices().some(t => /Sell Hearty Fish Stew for 5 crowns/.test(t)), 'recovered');
  assert.ok(!g.choices().some(t => /Sell .*Sparkstone|Compass/.test(t)), 'keepsakes are not for sale');
});

test('the stall is closed at night and hidden when you have nothing to sell', () => {
  const g = inWorld(); g.S.items = {}; g.at('w_ysmund');
  assert.ok(!g.choices().some(t => /Sell what you made/.test(t)));
  g.S.items.fish_stew = 1; g.at('w_ysmund'); assert.ok(g.choices().some(t => /Sell what you made/.test(t)));
  g.S.time.phase = 3; g.at('w_ysmund'); assert.match(g.choices().find(t => /Sell what you made/.test(t)), /./);
  assert.ok(g.all('#app .choice[disabled]').some(b => /Sell what you made/.test(b.textContent)), 'closed by night');
});

test('the fur cloak keeps the cold out while you wear it; the tide amulet helps you talk', () => {
  const g = inWorld();
  g.S.items.fur_cloak = 1; g.S.gear.body = 'fur_cloak'; H(g).take(g.S, 'fur_cloak');
  H(g).addCondition(g.S, 'frostbitten'); assert.equal(g.S.conditions.frostbitten, undefined);
  const p = H(g).skill(g.S, 'persuasion'), l = H(g).skill(g.S, 'lore');
  g.S.gear.neck = 'tide_amulet';
  assert.equal(H(g).skill(g.S, 'persuasion'), p + 1); assert.equal(H(g).skill(g.S, 'lore'), l + 1);
  delete g.S.gear.body; g.S.items.fur_cloak = 1; delete g.S.items.fur_cloak;
  H(g).addCondition(g.S, 'frostbitten'); assert.ok(g.S.conditions.frostbitten, 'without the cloak the cold bites');
});

test('a silver blade bites the hollowed', () => {
  const g = inWorld(); g.S.gear.main = 'silver_blade'; g.S.quests.q_hollow = 'active'; g.S.place = 'greyhold';
  g.at('c2_deep'); g.pick('Fight your way through');
  const before = g.S.fight.enemies[0].hp; g.nextCards('0');
  g.q('#app [data-f]').click(); g.settle();
  assert.ok(before - g.S.fight.enemies[0].hp >= 1 + 2 + 2, 'attack + blade + silver');
});

test('where you learn the new recipes', () => {
  const g = inWorld(100);
  g.at('w_ys_harbour'); g.pick('Help salt the catch'); assert.ok(H(g).knows(g.S, 'salted_crate'));
  g.S.time.phase = 3; g.at('w_ys_harbour'); g.pick('Buy a smoke trick'); assert.ok(H(g).knows(g.S, 'smokebomb'));
  g.S.time.phase = 0; g.S.place = 'saltmere'; g.at('w_sm_market'); g.pick('warming tonic'); assert.ok(H(g).knows(g.S, 'warming_tonic'));
  g.S.place = 'greyhold'; g.at('w_gh_forge'); assert.match(g.choices().find(t => /silver blade/.test(t)), /Only for friends of the Guild/);
  g.S.rep.guild = 1; g.at('w_gh_forge'); g.pick('silver blade'); assert.ok(H(g).knows(g.S, 'silver_blade'));
  g.S.place = 'camp'; g.at('w_camp_fire'); g.pick('bundle their furs'); assert.ok(H(g).knows(g.S, 'fur_bundle'));
  assert.ok(!g.choices().some(t => /cloaks/.test(t))); g.S.rep.rimeborn = 2; g.at('w_camp_fire'); g.pick('cloaks'); assert.ok(H(g).knows(g.S, 'fur_cloak'));
  g.S.place = 'greyhold'; g.S.skills.survival = 5; g.nextCards('+2'); g.at('w_gh_inn'); g.pick("miner's pie"); assert.ok(H(g).knows(g.S, 'miners_pie'));
  g.S.place = 'saltmere'; g.S.quests.q_letter = 'done'; g.at('w_sm_abbey'); g.pick('tide amulet'); assert.ok(H(g).knows(g.S, 'tide_amulet'));
  assert.deepEqual(g.errors, []);
});

test('the cart harness and the hunter\'s snare can both be found by experimenting', () => {
  const g = inWorld(); g.S.place = 'ysmund'; g.at('w_ysmund');
  H(g).giveMat(g.S, 'hide', 3); H(g).giveMat(g.S, 'pine_resin', 1); H(g).giveMat(g.S, 'whale_fat', 1);
  g.pick('Cook and craft'); g.q('[data-st=workbench]').click();
  g.q('[data-rc=exp]').click(); g.q('[data-xm=hide]').click(); g.q('[data-xm=pine_resin]').click(); g.q('#crgo').click();
  assert.ok(H(g).knows(g.S, 'hunters_snare'));
  g.q('[data-rc=exp]').click(); g.q('[data-xm=hide]').click(); g.q('[data-xm=whale_fat]').click(); g.q('#crgo').click();
  assert.ok(H(g).knows(g.S, 'cart_harness'));
});
