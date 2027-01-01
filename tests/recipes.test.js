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
  for (const r in C) if (!C[r].cls) assert.ok(g.w.CRAFT.hints[r], 'a hint for ' + r);
});

test('a crate of salted fish goes on your cart, and sells at a market', () => {
  const g = inWorld();
  H(g).learn(g.S, 'salted_crate'); H(g).giveMat(g.S, 'cod', 8); H(g).giveMat(g.S, 'salt', 2); H(g).giveMat(g.S, 'kelp', 1);
  g.pick('Cook and craft'); g.make('salted_crate'); g.nextCards('+1'); g.q('#crgo').click(); g.settle();
  assert.equal(g.S.cart.goods.salted_fish, 2);
  assert.match(main(g), /You pack 2 crates of Salted fish/);
  assert.ok(g.S.cart.cost.salted_fish > 0, 'it is worth what it would have cost to buy');
  g.q('#crbook').click(); g.q('[data-bk=cooking]').click(); assert.match(main(g), /A crate of Salted fish ×2\s*8 Cod · 2 Salt · 1 Kelp/);
  g.q('[data-br=salted_crate]').click(); assert.match(g.q('.csheet').textContent, /Salted fish for your cart/); assert.doesNotMatch(g.q('#app').textContent, /fxd_/);
});

test('no crate when the cart is full', () => {
  const g = inWorld();
  g.S.cart.goods = { whale_oil: 5 };   // one place left, and you would pack two
  H(g).learn(g.S, 'salted_crate'); H(g).giveMat(g.S, 'cod', 8); H(g).giveMat(g.S, 'salt', 2); H(g).giveMat(g.S, 'kelp', 1);
  g.pick('Cook and craft'); g.make('salted_crate'); g.q('#crgo').click(); g.settle();
  assert.match(main(g), /no room on your cart/); assert.equal(g.S.mats.cod, 8);
});

test('the bar is a shop of its own: buy above, sell your Pack below; wanted things pay more, the price drops and recovers', () => {
  const g = inWorld(); g.S.gold = 0; g.S.items = {};
  g.S.items.fish_stew = 3; g.S.items.firepot = 1; g.S.items.brass_compass = 1;
  g.at('w_ys_kettle'); g.pick('Buy and sell at the bar');
  assert.equal(g.q('h1').textContent, 'At the Bar');
  assert.ok(g.q('.shopbuy [data-shop="buy:healing_draught"]'), 'Greta sells draughts');
  const tag = k => g.q(`[data-shop="sell:${k}"] .ptag`);
  assert.equal(tag('fish_stew').textContent, '5');
  assert.ok(g.q('[data-shop="sell:brass_compass"]').classList.contains('nosale'), 'keepsakes are not for sale');
  g.q('[data-shop="sell:fish_stew"]').click();
  assert.match(g.q('#shopdeal').textContent, /Sell 1 for 5 crowns/); assert.match(text(g), /Wanted here/);
  g.q('#shopmore').click(); assert.match(g.q('#shopdeal').textContent, /Sell 2 for 9 crowns/, '5 + 4: the price drops with each');
  g.q('#shopless').click();
  g.q('#shopdeal').click(); assert.equal(g.S.gold, 5); assert.match(g.q('.shoptoast').textContent, /Sold 1 × Hearty Fish Stew for 5 crowns/);
  assert.equal(tag('fish_stew').textContent, '4', 'cheaper now');
  g.q('[data-shop="sell:firepot"]').click(); assert.match(g.q('#shopdeal').textContent, /Sell 1 for 7 crowns/);
  g.q('[data-shop="sell:brass_compass"]').click(); assert.equal(g.q('#shopdeal'), null); assert.match(text(g), /Nobody at this counter buys this/);
  g.pick('Leave the bar'); assert.equal(g.q('h1').textContent, 'The Frozen Kettle');
  g.S.time.day += 6; g.pick('Buy and sell at the bar'); assert.equal(tag('fish_stew').textContent, '5', 'recovered');
});

test('buying at the bar: + and − up to what you can pay, and it goes into your Pack', () => {
  const g = inWorld(); g.S.gold = 30; g.S.items = {};
  g.at('w_ys_kettle'); g.pick('Buy and sell at the bar');
  g.q('[data-shop="buy:healing_draught"]').click();
  assert.match(g.q('#shopdeal').textContent, /Buy 1 for 9 crowns/);
  g.q('#shopmore').click(); g.q('#shopmore').click();
  assert.ok(g.q('#shopmore').disabled, '3 × 9 = 27: no money for a fourth');
  g.q('#shopdeal').click();
  assert.equal(g.S.gold, 3); assert.equal(g.S.items.healing_draught, 3);
  assert.ok(g.q('[data-shop="sell:healing_draught"]'), 'now in your Pack, below');
  assert.match(text(g), /Needs 9 crowns/, 'the card stays open: no money for another');
});

test('the Pack is only the Pack: no prices, no selling, wherever you are', () => {
  const g = inWorld(); g.S.items = { fish_stew: 2 };
  g.at('w_ys_kettle'); g.pick('Buy and sell at the bar');
  g.q('[data-nav=hero]').click(); g.q('[data-htab=pack]').click();
  assert.equal(g.q('.ptag'), null); g.q('[data-sel="pack:fish_stew"]').click(); assert.ok(!/Sell/.test(g.q('main').textContent));
});

test('every inn has a bar, day and night, and chapter 1 has shops too', () => {
  const g = inWorld(); g.S.items = {};
  g.S.time.phase = 3; g.at('w_ys_kettle'); assert.ok(g.has('Buy and sell at the bar'));
  for (const [p, sc] of [['greyhold', 'w_gh_inn'], ['saltmere', 'w_sm_tavern'], ['camp', 'w_camp_fire']]) { g.S.place = p; g.S.time.phase = 0; g.at(sc); assert.ok(g.choices().some(t => /Buy and sell at the bar|Trade with the hunters/.test(t)), sc); }
  const c = game().start().at('store_a1', S => { S.gold = 40; });
  assert.ok(!c.has('Buy a firepot'), 'no more one-at-a-time buying');
  c.pick("Look at Jorik's shelves"); assert.ok(c.q('[data-shop="buy:firepot"]')); assert.equal(c.q('.shopsell'), null, 'Jorik buys nothing');
});

test('the fur cloak and the tide amulet help while you wear them; the frostward charm stays the only thing against frostbite', () => {
  const g = inWorld();
  const sv = H(g).skill(g.S, 'survival'), p = H(g).skill(g.S, 'persuasion'), l = H(g).skill(g.S, 'lore');
  g.S.gear.body = 'fur_cloak'; g.S.gear.neck = 'tide_amulet';
  assert.equal(H(g).skill(g.S, 'survival'), sv + 1);
  assert.equal(H(g).skill(g.S, 'persuasion'), p + 1); assert.equal(H(g).skill(g.S, 'lore'), l + 1);
  H(g).addCondition(g.S, 'frostbitten'); assert.ok(g.S.conditions.frostbitten, 'the cloak is not a second frostward charm');
});

test("a miner's pie feeds the whole crew", () => {
  const g = inWorld(); H(g).joinNamed(g.S, 'rurik'); g.S.crew[0].mood = 5; g.S.items.miners_pie = 1;
  g.q('[data-nav=hero]').click(); g.q('[data-htab=pack]').click(); g.q('[data-sel="pack:miners_pie"]').click(); g.q('#tipact').click(); g.settle();
  assert.equal(g.S.crew[0].mood, 8, '+1 for a meal, +2 for this one');
});

test('no new recipe is a copy of an old one', () => {
  const g = inWorld(), R = g.w.RULES.items, C = g.w.CRAFT.recipes;
  const fx = k => { const { price, ...rest } = R[k]; return JSON.stringify(rest); };   // what it does, price aside
  const same = (a, b) => fx(a) === fx(b);
  const made = Object.values(C).map(r => r.makes).filter(k => k && R[k].kind !== 'key');   // keys differ by where the story uses them
  for (const a of made) for (const b of made) if (a < b) assert.ok(!same(a, b), `${a} does the same as ${b}`);
  assert.notDeepEqual(Object.keys(C.mulled_wine.needs).sort().slice(1), Object.keys(C.frost_salve.needs).sort(), 'not mulled wine without the wine');
});

test('a silver blade bites the hollowed', () => {
  const g = inWorld(); g.S.gear.main = 'silver_blade'; g.S.quests.q_hollow = 'active'; g.S.place = 'greyhold'; g.S.skills.arms = 8;
  g.at('c2_deep'); g.pick('Fight your way through');
  const before = g.S.fight.enemies[0].hp; g.nextCards('0');
  g.q('#app [data-f]').click(); g.settle();
  assert.ok(before - g.S.fight.enemies[0].hp >= 1 + 2 + 2, 'attack + blade + silver');
});

test('where you learn the new recipes', () => {
  const g = inWorld(100);
  g.at('w_ys_harbour'); g.pick('Help salt the catch'); assert.ok(!H(g).knows(g.S, 'salted_crate'), 'one shift is not enough'); assert.equal(g.S.flags.shifts_salting, 1);
  g.S.flags.shifts_salting = 2; g.at('w_ys_harbour'); g.pick('Help salt the catch'); assert.ok(H(g).knows(g.S, 'salted_crate'));
  g.S.time.phase = 3; g.at('w_ys_harbour'); g.pick('Buy a smoke trick'); assert.ok(H(g).knows(g.S, 'smokebomb'));
  g.S.time.phase = 0; g.at('w_ys_watch'); assert.ok(!g.choices().some(t => /salve/.test(t)), 'only for friends of the Watch');
  g.S.rep.watch = 1; g.at('w_ys_watch'); g.pick('salve'); assert.ok(H(g).knows(g.S, 'frost_salve')); assert.equal(g.S.items.frost_salve, 1);
  g.S.place = 'saltmere'; g.S.flags.shifts_furs = 2; g.at('w_sm_market'); g.pick('pack crates'); assert.ok(H(g).knows(g.S, 'fur_bundle'));
  g.S.place = 'greyhold'; g.at('w_gh_forge'); assert.match(g.choices().find(t => /silver blade/.test(t)), /Only for friends of the Guild/);
  g.S.rep.guild = 1; g.S.gold = 100; g.at('w_gh_forge'); g.pick('silver blade'); assert.ok(H(g).knows(g.S, 'silver_blade'));
  g.S.place = 'camp'; g.at('w_camp_elder'); assert.ok(!g.choices().some(t => /cloaks/.test(t))); g.S.rep.rimeborn = 2; g.at('w_camp_elder'); g.pick('cloaks'); assert.ok(H(g).knows(g.S, 'fur_cloak'));
  g.S.place = 'greyhold'; g.S.skills.survival = 5; g.nextCards('+2'); g.at('w_gh_inn'); g.pick("miner's pie"); assert.ok(H(g).knows(g.S, 'miners_pie'));
  g.S.place = 'saltmere'; g.S.quests.q_letter = 'done'; g.at('w_sm_abbey'); g.pick('tide amulet'); assert.ok(H(g).knows(g.S, 'tide_amulet'));
  assert.deepEqual(g.errors, []);
});

test('the cart harness and the hunter\'s snare can both be found by experimenting', () => {
  const g = inWorld(); g.S.place = 'ysmund'; g.at('w_ysmund');
  H(g).giveMat(g.S, 'hide', 3); H(g).giveMat(g.S, 'pine_resin', 1); H(g).giveMat(g.S, 'cured_leather', 2); H(g).giveMat(g.S, 'tallow', 1);
  g.pick('Cook and craft'); g.q('[data-st=workbench]').click();
  g.tryMats('hide', 'pine_resin');
  assert.ok(H(g).knows(g.S, 'hunters_snare'));
  g.tryMats('cured_leather', 'tallow');
  assert.ok(H(g).knows(g.S, 'cart_harness'));
});

test('new: a crate of tools at the Greyhold forge, and resin bandages from the Hvitmark hunters', () => {
  const g = inWorld();
  g.S.place = 'greyhold'; g.S.visited.greyhold = 1; g.S.flags.shifts_guild = 2; g.at('w_gh_forge'); g.pick('Work a shift at the Guild anvil'); assert.ok(H(g).knows(g.S, 'tools_crate'));
  g.S.place = 'camp'; g.S.visited.camp = 1; g.S.rep.rimeborn = 1; g.at('w_camp_fire'); g.pick('Ask the hunters how they bind'); assert.ok(H(g).knows(g.S, 'resin_bandage'));
  H(g).addCondition(g.S, 'wounded'); g.S.items.resin_bandage = 1;
  g.q('[data-nav=hero]').click(); g.q('[data-htab=pack]').click(); g.q('[data-sel="pack:resin_bandage"]').click();
  const use = g.q('#tipuse') || g.q('#tipact'); use.click(); assert.ok(!g.S.conditions.wounded, 'the bandage heals Wounded');
});

test('runecraft in Saltmere too, and the Clear Lens needs no runecraft level', () => {
  const g = inWorld(); assert.ok(g.w.CRAFT.placeStations.saltmere.includes('runestone')); assert.equal(g.w.CRAFT.recipes.clear_lens.level, undefined);
});

test('the market warns when you pile up one good, and spices and iron ore have buyers now', () => {
  const g = inWorld(undefined, 200); g.pick('Trade at the harbour market');
  for (let i = 0; i < 4; i++) g.q('.mplus[data-mq="salted_fish"]').click();
  assert.match(main(g), /costs 6% more than the one before/);
  const M = g.w.TRADE.markets; assert.ok(Object.values(M).some(m => m.wants.includes('spices'))); assert.ok(Object.values(M).some(m => m.wants.includes('iron_ore')));
});

// Craften v3: a recipe can make a material (makes { mat }), such as an iron bar for other recipes. None does yet,
// so this test writes one into the game: boiling kelp into salt.
test('a recipe that makes a material puts it in your supplies, and only when there is room', () => {
  const g = inWorld(); const C = g.w.CRAFT;
  C.recipes.boil_salt = { craft: 'cooking', needs: { kelp: 2 }, dc: 1, mat: 'salt', n: 3, how: 'Boil it.' }; C.hints.boil_salt = 'Kelp and a pot.';
  H(g).learn(g.S, 'boil_salt'); H(g).giveMat(g.S, 'kelp', 2);
  g.pick('Cook and craft'); g.q('[data-st=campfire]').click();
  assert.match(main(g), /Salt ×3/, 'the recipe is called after the material');
  g.make('boil_salt'); g.nextCards('+1'); g.q('#crgo').click(); g.settle();
  assert.deepEqual({ salt: H(g).mat(g.S, 'salt'), kelp: H(g).mat(g.S, 'kelp') }, { salt: 3, kelp: 0 });
  // Supplies full of other things: no room for the salt, and the kelp stays.
  // 13 kelp is two stacks; after the pot takes 2, eleven still fill two, so all 12 places stay full.
  g.S.mats = { kelp: 13 }; for (const m of ['cod', 'hide', 'coal', 'iron_ore', 'pine_resin', 'whale_fat', 'snowberries', 'frostcap', 'bog_herb', 'wine']) H(g).giveMat(g.S, m, 10);
  g.at('w_ysmund'); g.pick('Cook and craft'); g.q('[data-st=campfire]').click(); g.make('boil_salt'); g.q('#crgo').click();
  assert.match(main(g), /No room in your supplies/); assert.equal(H(g).mat(g.S, 'kelp'), 13);
});

// Craften v3, step 3: made materials. Every crafter knows them, also in a save from before they existed.
test('made materials: everyone knows them, and an iron bar goes into iron spikes', () => {
  const g = inWorld({ cls: 'mage' });
  for (const r of ['iron_bar', 'silver_blank', 'cured_leather', 'tallow', 'glass_vial', 'rune_chalk']) assert.ok(H(g).knows(g.S, r), r);
  delete g.S.recipes.iron_bar; assert.ok(H(g).knows(g.S, 'iron_bar'), 'an old save learns them at once');
  H(g).learn(g.S, 'iron_spikes'); g.S.mats = { iron_ore: 2, coal: 1, hide: 1 }; g.S.skills.craft = 3;   // a mage with some craft
  g.pick('Cook and craft'); g.q('[data-st=forge]').click();
  g.S.skills.craft = 1; g.make('iron_bar'); g.nextCards('0'); g.q('#crgo').click(); g.settle(); g.S.skills.craft = 3;
  assert.equal(H(g).mat(g.S, 'iron_bar'), 1, 'one bar from two ore and a coal (31 December: made materials come one at a time)');
  g.q('#crlist').click(); g.make('iron_spikes'); g.nextCards('x2'); g.q('#crgo').click(); g.settle();
  assert.ok(g.S.items.iron_spikes >= 1); assert.equal(H(g).mat(g.S, 'iron_bar'), 0);
});

// Craften v3, step 5: taking things apart, version 2, and blueprints.
test('taking apart is luck, not a test: some parts if it goes well, one part if not (31 December)', () => {
  const g = inWorld({ cls: 'fighter' }); g.S.mats = {}; g.S.skills.craft = 2;
  g.S.items.sword = 1; g.S.items.chain_mail = 2;
  g.q('[data-nav=hero]').click(); g.q('[data-htab=pack]').click(); g.q('[data-sel="pack:sword"]').click();
  assert.match(g.q('#tipapart').textContent, /Take apart: up to 1 Iron bar, 1 Cured leather/); assert.doesNotMatch(g.q('#tipapart').textContent, /%/, 'no odds shown');
  g.w.Math.random = () => 0.1; g.q('#tipapart').click(); g.settle();   // it goes well, and every part is kept
  assert.equal(g.S.items.sword, undefined); assert.deepEqual({ ...g.S.mats }, { iron_bar: 1, cured_leather: 1 });
  assert.match(g.q('main').textContent, /You keep 1 Iron bar, 1 Cured leather/);
  g.S.mats = {}; g.w.Math.random = () => 0.99; g.q('[data-sel="pack:chain_mail"]').click(); g.q('#tipapart').click(); g.settle();
  assert.equal(Object.values(g.S.mats).reduce((a, b) => a + b, 0), 1, 'it went badly: one part');
  assert.match(g.q('main').textContent, /Only one piece was worth keeping/);
});

test('a blueprint gives a rumour, and reading it (Lore) teaches the recipe', () => {
  const g = inWorld({ cls: 'fighter' }); g.S.skills.lore = 1;
  H(g).give(g.S, 'bp_silver_blade');
  assert.ok(H(g).heard(g.S, 'silver_blade').blueprint, 'holding it is a rumour');
  g.q('[data-nav=hero]').click(); g.q('[data-htab=pack]').click(); g.q('[data-sel="pack:bp_silver_blade"]').click();
  assert.equal(g.q('#tipapart'), null, 'a blueprint is not taken apart');
  g.nextCards('miss'); g.q('#tipread').click(); g.settle();
  assert.equal(H(g).knows(g.S, 'silver_blade'), false); assert.equal(g.S.items.bp_silver_blade, 1, 'you keep it and try again');
  g.q('[data-sel="pack:bp_silver_blade"]').click(); g.nextCards('+2'); g.q('#tipread').click(); g.settle();
  assert.equal(H(g).knows(g.S, 'silver_blade'), true); assert.equal(g.S.items.bp_silver_blade, undefined);
  assert.match(g.q('main').textContent, /You can now make the Silver Blade/);
});

// Craften v3, step 6: quality of the gear you make.
test('gear you make has a quality: uncommon, rare or epic, by the test, your level and a rare material', () => {
  const g = inWorld({ cls: 'fighter' }), R = g.w.RULES.items, C = g.w.CRAFT;
  assert.equal(R['silver_blade~rare'].weaponDmg, R.silver_blade.weaponDmg + 1); assert.equal(R['silver_blade~epic'].weaponDmg, R.silver_blade.weaponDmg + 2);
  assert.equal(R['fur_cloak~rare'].skills.survival, R.fur_cloak.skills.survival + 1, 'rare made before traits: +1 and +1 on a skill');
  assert.equal(C.sell.value['silver_blade~epic'], C.sell.value.silver_blade * 4);
  const B = C.recipes.silver_blade, Q = (total, card, lv) => H(g).qualityOf(B, { total, card }, lv);
  assert.equal(Q(B.dc, '0', 1), 'common'); assert.equal(Q(B.dc + 2, '+2', 1), 'uncommon'); assert.equal(Q(B.dc, 'x2', 1), 'uncommon');
  assert.equal(Q(B.dc + 4, '+2', 1), 'rare'); assert.equal(Q(B.dc, 'x2', 8), 'rare'); assert.equal(Q(B.dc + 4, '+2', 15), 'epic', 'a silver blank is rare enough');
  assert.equal(H(g).qualityOf(C.recipes.fur_cloak, { total: 9, card: '+2' }, 20), 'rare', 'no rare material: no epic');
  // On the screen: a well-made blade goes in your Pack as a rare one, in its own colour.
  H(g).learn(g.S, 'silver_blade'); g.S.mats = { iron_bar: 2, silver_blank: 1 }; g.S.craftXp = { smithing: 30 }; g.S.skills.craft = 6;
  g.pick('Cook and craft'); g.q('[data-st=forge]').click(); g.make('silver_blade'); g.nextCards('+2'); g.q('#crgo').click(); g.settle();
  // It gets a trait at random, one that suits a weapon (1 January): here the last of the list, True.
  const made = Object.keys(g.S.items).find(k => k.startsWith('silver_blade~rare~')); assert.equal(made, 'silver_blade~rare~true');
  assert.match(g.q('main').textContent, /You made a Rare True Silver Blade/);
  g.q('[data-nav=hero]').click(); g.q('[data-htab=pack]').click(); g.q(`[data-sel="pack:${made}"]`).click();
  assert.match(g.q('main').textContent, /Rare Gear/); assert.match(g.q('main').textContent, /True: Your blows find their way more often/);
});

// Craften v3, step 8: somebody shares a dish (a rumour you tasted), and a story can tell you of a recipe.
test('tasting a dish makes a rumour with a hint, and a story word can tell you of a recipe', () => {
  const g = inWorld({ cls: 'ranger' });
  g.at('wv_ct_cookstall'); g.pick('Pay and taste it'); g.settle();
  const tasted = Object.keys(g.S.heard || {}).filter(r => g.S.heard[r].taste);
  assert.equal(tasted.length, 1, 'one dish tasted'); assert.equal(g.w.CRAFT.recipes[tasted[0]].craft, 'cooking');
  assert.equal(g.S.gold, 58); assert.match(g.S.lastFind, /A rumour in your Recipe Book/);
  assert.match(H(g).rumourLines(tasted[0])[0].text, /You ate it in Ysmund/);
  g.at('wv_ct_cookstall'); g.nextCards('+2'); g.pick('Ask the cook'); g.settle();
  assert.ok(H(g).heard(g.S, 'saltmere_pie').story, 'the cook told you of it'); assert.equal(H(g).knows(g.S, 'saltmere_pie'), false);
});

// Craften v3, step 8b: new effects for what you make. Gear, tools, conditions and cart work give edges like talents.
test('gear, tools, draughts and cart work give edges: two cards, a craft bonus, a stronger cart', () => {
  const g = inWorld({ cls: 'fighter' }), R = g.w.RULES, S = g.S;
  R.items.t_blade = { kind: 'gear', slot: 'main', weaponDmg: 1, passive: { riposte: 1 } };
  R.items.t_tongs = { kind: 'tool', craft: { smithing: 1 }, gather: { all: 1 }, passive: { haggle: 0.1 } };
  assert.equal(H(g).passive(S, 'riposte'), 0);
  S.gear.main = 't_blade'; assert.equal(H(g).passive(S, 'riposte'), 1, 'worn gear gives its edge');
  H(g).give(S, 't_tongs'); assert.equal(H(g).passive(S, 'haggle'), 0.1, 'a tool works from the Pack');
  assert.equal(H(g).toolBonus('smithing'), 1); assert.equal(H(g).toolBonus('cooking'), 0);
  const finds = () => { S.mats = {}; H(g).gather(S, 'ysmund', true); return Object.values(S.mats).reduce((a, b) => a + b, 0); };
  assert.equal(finds(), 4, 'three, and one more for the tool'); H(g).take(S, 't_tongs'); assert.equal(finds(), 3);
  // Fortune: two cards, the better one counts
  H(g).addTimed(S, 'fortune', 1); g.nextCards('miss', '+1');
  const r = H(g).doCheck(S, 'arms', 1); assert.equal(r.card, '+1'); assert.ok(r.ok);
  delete S.conditions.fortune; g.nextCards('miss', '+1'); assert.equal(H(g).doCheck(S, 'arms', 1).card, 'miss');
  H(g).addTimed(S, 'warded', 1); H(g).addCondition(S, 'poisoned'); assert.equal(S.conditions.poisoned, undefined, 'warded: no poison');
  // Cart work: room on the cart and nothing breaks it
  g.w.CRAFT.recipes.t_cart = { craft: 'smithing', needs: {}, dc: 1, fx: 't_cart', n: 1, cart: { passive: { cartRoom: 2 }, sturdy: 0.5 } };
  g.w.H.buyCart(S, 'handcart'); S.cart.works = { t_cart: 1 };
  assert.equal(H(g).passive(S, 'cartRoom'), 2); assert.equal(H(g).cartSturdy(S), 0.5);
  const before = (S.cart.works = {}, H(g).cartRoad(S, { days: 4, danger: 1 }, false).cost); S.cart.works = { t_cart: 1 };
  assert.equal(H(g).cartRoad(S, { days: 4, danger: 1 }, false).cost, Math.ceil(before / 2), 'it still wears, half as fast');
});

// Answers of 31 December: made things shorten a journey by one day at most, and tasting gives a dish of the place.
test('three things that shorten a journey still save one day; a dish you taste belongs to the place', () => {
  const g = inWorld({ cls: 'ranger' }), H_ = H(g), S = g.S;
  ['wayfinder_rune', 'gate_key'].forEach(k => H_.give(S, k)); assert.equal(H_.passive(S, 'fastRoad'), 2);
  assert.equal(H_.roadLess(S, 'fastRoad'), 1, 'counted once');
  g.at('wv_ct_cookstall'); g.pick('Pay and taste it'); g.settle();
  const r = Object.keys(S.heard || {}).find(x => S.heard[x].taste);
  assert.ok(g.w.CRAFT.taste.ysmund.includes(r), `${r} is a Ysmund dish`);
});

// Traits (1 January): rare and epic gear gets one at random from what suits its slot; epic is stronger.
test('a trait suits the slot, is stronger on epic, and works in a fight: Keen, Thirsting and True', () => {
  const g = inWorld({ cls: 'fighter' }), R = g.w.RULES.items, Q = g.w.CRAFT.quality, S = g.S;
  assert.deepEqual(Object.keys(R).filter(k => k.startsWith('quick_knife~rare~')).map(k => k.split('~')[2]).sort(), [...Q.traitsFor.main].sort());
  assert.equal(R['quick_knife~rare~keen'].passive.critDmg < R['quick_knife~epic~keen'].passive.critDmg, true);
  assert.equal(R['fur_cloak~rare~furlined'].immune.includes('frostbitten'), true);
  S.gear.main = 'quick_knife~epic~true'; assert.equal(g.w.H.passive(S, 'sureHit'), 2, 'a True blade');
  S.gear.main = 'quick_knife~rare~thirsting'; assert.equal(g.w.H.passive(S, 'leech'), 1);
  S.gear.main = 'quick_knife~rare~keen'; assert.equal(g.w.H.passive(S, 'critDmg'), 2);
  let seen = new Set(); for (let i = 0; i < 40; i++) { g.w.Math.random = () => i / 40; seen.add(g.w.H.withTrait('hauberk', 'rare').split('~')[2]); }
  assert.deepEqual([...seen].sort(), [...Q.traitsFor.body].sort(), 'every trait of the slot can come');
  assert.equal(g.w.H.withTrait('hauberk', 'uncommon'), 'hauberk~uncommon', 'uncommon has no trait');
});
