// Phase B3: gathering, cooking and crafting. Materials bag, recipes, stations, experiments,
// taking things apart, and crafted items that open choices in the story.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

function inWorld(o, gold = 60) {
  const g = game().start(o).at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = gold; });
  g.q('#toworld').click(); g.settle();
  g.w.Math.random = () => 0.99; g.S.pendingCity = false;
  if (!(o && o.closed)) { g.S.flags.craft_open = true; g.at('w_ysmund'); }     // the tests below start after the craft quest opened it
  return g;
}
const H = g => g.w.H;
const openCraft = g => { g.pick('Cook and craft'); return g; };
const main = g => g.q('main').textContent.replace(/\s+/g, ' ');
const app = g => g.q('#app').textContent.replace(/\s+/g, ' ');   // with the recipe card that slides up

test('in the open world your materials are the supplies on your cart, empty at first', () => {
  const g = inWorld({ cls: 'fighter' });
  g.q('[data-nav=hero]').click();
  assert.equal(g.q('[data-htab=mats]'), null, 'no separate Materials tab: it is part of Caravan');
  (g.q('[data-nav=caravan]').click(), g.q('[data-ctab=cart]').click());
  assert.match(main(g), /Supplies · 0\/12/);
  assert.match(main(g), /Gather in towns/);
  H(g).giveMat(g.S, 'cod', 12);
  (g.q('[data-nav=caravan]').click(), g.q('[data-ctab=cart]').click());
  assert.match(main(g), /Supplies · 2\/12/, 'stacks of 10');
  assert.equal(g.all('.pgrid .pcell:not(.empty)').length, 2);
});

test('the bag holds 12 stacks and no more', () => {
  const g = inWorld({ cls: 'fighter' });
  assert.equal(H(g).giveMat(g.S, 'salt', 130), 120);
  assert.equal(H(g).giveMat(g.S, 'cod', 1), 0);
});

test('gathering in a place takes time and fills the bag', () => {
  const g = inWorld({ cls: 'fighter' }); g.pick('Go to the harbour');
  g.nextCards('+2').pick('Fish off the harbour wall');
  assert.equal(g.S.time.phase, 2);
  const n = Object.values(g.S.mats).reduce((a, b) => a + b, 0);
  assert.equal(n, 3);
  assert.ok(Object.keys(g.S.mats).every(m => ['cod', 'kelp', 'salt'].includes(m)));
});

test('travelling finds materials along the road', () => {
  const g = inWorld({ cls: 'ranger' });                  // always 1 or 2 a leg, and Survival 3: one extra
  g.w.Math.random = () => 0.01;
  g.q('[data-nav=map]').click(); g.q('[data-sel="place:camp"]').click(); g.q('#mapgo').click();
  assert.match(g.S.inter || g.S.arrival, /On the way you gathered 2 /);
  g.settle();
  assert.equal(Object.values(g.S.mats).reduce((a, b) => a + b, 0), 2);
});

test('the market sells loose supplies under Buy, and they go in your supplies', () => {
  const g = inWorld({ cls: 'fighter' });
  g.pick('Trade at the harbour market');
  assert.equal(g.q('[data-mtab=supplies]'), null, 'no separate Supplies tab');
  assert.match(main(g), /By the crate ?goes on your cargo/); assert.match(main(g), /Loose ?goes in your supplies/);
  g.q('[data-mq="m:cod"][data-d="1"]').click(); g.q('[data-mq="m:cod"][data-d="1"]').click(); g.q('[data-mq="m:salt"][data-d="1"]').click();
  assert.match(main(g), /Supplies · 0 \+ 2 \/ 12 stacks/);
  const gold = g.S.gold; g.q('#mktok').click();
  assert.deepEqual({ ...g.S.mats }, { cod: 2, salt: 1 });
  assert.equal(g.S.gold, gold - 9, 'cod and salt cost 3 each in Ysmund');
  assert.equal(g.S.cart.goods.cod, undefined, 'not on the cart');
});

test('cook & craft: stations of the place, a recipe card with what you have and what you miss', () => {
  const g = inWorld({ cls: 'fighter' });
  openCraft(g);
  assert.deepEqual(g.all('[data-st]').map(b => b.dataset.st), ['campfire', 'forge', 'workbench', 'alchemy', 'exp'], 'the stations here, and Experiment');
  H(g).learn(g.S, 'fish_stew'); H(g).giveMat(g.S, 'cod', 1);
  g.q('[data-st=campfire]').click();
  assert.match(main(g), /Hearty Fish Stew ×2\s*2 Cod · 1 Salt\s*Need 1 Cod, 1 Salt/, 'the list says what is missing');
  g.q('[data-rc=fish_stew]').click();
  assert.match(g.q('.csheet').textContent, /Cooking · Campfire\s*Hearty Fish Stew/);
  assert.match(app(g), /Cod\s*1 \/ 2/); assert.match(app(g), /Salt\s*0 \/ 1/);
  assert.match(app(g), /You need 1 Cod, 1 Salt more\. Gather it at Ysmund/);
  assert.equal(g.q('#crmake'), null, 'no cook button while something is missing');
  g.q('#shclose').click(); assert.equal(g.q('.csheet'), null);
});

test('cooking makes food; eating it makes you Well-fed for three days', () => {
  const g = inWorld({ cls: 'fighter' });
  H(g).learn(g.S, 'fish_stew'); H(g).giveMat(g.S, 'cod', 2); H(g).giveMat(g.S, 'salt', 1);
  openCraft(g).make('fish_stew'); g.nextCards('+1'); g.q('#crgo').click(); g.settle();
  assert.equal(g.S.items.fish_stew, 2); assert.deepEqual({ ...g.S.mats }, {});
  assert.match(main(g), /You made Hearty Fish Stew ×2/);
  const max = H(g).maxhp(g.S);
  g.q('[data-nav=hero]').click(); g.q('[data-htab=pack]').click(); g.q('[data-sel="pack:fish_stew"]').click();
  assert.match(g.q('#tipact').textContent, /Eat/); g.q('#tipact').click();
  assert.ok(g.S.conditions.well_fed); assert.equal(H(g).maxhp(g.S), max + 3);
  g.S.time.day += 4; g.q('[data-nav=story]').click();
  assert.equal(g.S.conditions.well_fed, undefined, 'gone after three days');
});

test('a failed craft loses the materials but gives +1 next time; a great draw makes a Fine extra', () => {
  const g = inWorld({ cls: 'fighter' });
  H(g).learn(g.S, 'fish_stew'); H(g).giveMat(g.S, 'cod', 4); H(g).giveMat(g.S, 'salt', 2);
  openCraft(g).make('fish_stew'); g.nextCards('miss'); g.q('#crgo').click(); g.settle();
  assert.equal(g.S.items.fish_stew, undefined); assert.equal(g.S.mats.cod, 2); assert.equal(g.S.craftBonus, 1);
  assert.match(main(g), /\+1 on your next try/);
  g.nextCards('x2'); g.q('#crgo').click(); g.settle();
  assert.equal(g.S.items.fish_stew, 3); assert.match(main(g), /Fine work/);
});

test('experimenting discovers a recipe, or gives a hint', () => {
  const g = inWorld({ cls: 'fighter' });
  H(g).giveMat(g.S, 'whale_fat', 1); H(g).giveMat(g.S, 'pine_resin', 1); H(g).giveMat(g.S, 'kelp', 1);
  openCraft(g); g.q('[data-st=exp]').click();
  g.q('[data-xm=whale_fat]').click(); g.q('[data-xm=kelp]').click(); g.q('#crgo').click();
  assert.match(main(g), /simmers for a part of the day/); g.q('#crtaste').click();
  assert.match(main(g), /Not quite\. Fat alone is not enough/);
  assert.match(main(g), /Tried at this fire\s*Whale fat \+ Kelp\s*Close/);
  g.tryMats('whale_fat', 'pine_resin');
  assert.equal(H(g).knows(g.S, 'smoked_whale'), true);
  assert.match(main(g), /You discovered a recipe: Smoked Whale/);
  assert.equal(g.S.mats.whale_fat, 1, 'experiments cost time, not materials');
});

test('recipe book: known recipes with ingredients, unknown ones only as rumours', () => {
  const g = inWorld({ cls: 'alchemist' });
  openCraft(g); g.q('#crbook').click();
  assert.equal(g.all('.bsec.on').length, 0, 'every craft starts closed'); assert.equal(g.all('.bsechead').length, 5);
  assert.doesNotMatch(main(g), /Unknown recipe|Healing Draught/);
  g.q('[data-bk=cooking]').click(); assert.match(main(g), /Hearty Fish Stew\s*Someone in Ysmund knows how to make this\.\s*Rumour/, 'a rumour, not how to learn it'); assert.doesNotMatch(main(g), /Greta|Frozen Kettle/); assert.match(main(g), /more you have not heard of yet/);
  g.q('[data-bk=alchemy]').click();
  assert.match(main(g), /Alchemy\s*none ready\s*Level 1\s*6 of 49 known/, 'alchemists start with two, their own class work, and glass vials and spirit like every crafter');
  assert.match(main(g), /Healing Draught\s*1 Bog herb · 1 Snowberries/);
  g.q('[data-br=healing_draught]').click(); assert.match(g.q('.csheet').textContent, /Not enough materials/);
  H(g).giveMat(g.S, 'bog_herb', 1); H(g).giveMat(g.S, 'snowberries', 1); g.q('[data-br=healing_draught]').click();
  g.q('#crmake').click(); assert.match(g.q('#crgo').textContent, /Brew · Craft \d+ vs 2/, 'from the book straight to making it'); g.q('#crbook').click();
  g.q('#bkback').click(); assert.match(g.q('#crgo').textContent, /Brew/, 'back to what you were making');
  g.q('#crlist').click(); assert.ok(g.q('#crleave'));
});

test('alchemists can brew anywhere; others need the alchemy table in Ysmund or Saltmere', () => {
  const a = inWorld({ cls: 'alchemist' }); a.S.place = 'camp'; openCraft(a);
  assert.ok(a.all('[data-st]').some(b => b.dataset.st === 'alchemy'));
  const f = inWorld({ cls: 'fighter' }); f.S.place = 'camp'; openCraft(f);
  assert.equal(f.all('[data-st]').some(b => b.dataset.st === 'alchemy'), false);
});

test('taking a firepot apart may teach you to make one, by luck that Craft helps, and the odds stay hidden (31 December)', () => {
  const g = inWorld({ cls: 'fighter' }); g.S.items.firepot = 3; g.S.skills.craft = 2; const H_ = g.w.H;
  assert.equal(H_.apartChance(g.S, 'works'), 0.75); assert.equal(H_.apartChance(g.S, 'learn'), 0.45);
  g.S.skills.craft = 9; assert.equal(H_.apartChance(g.S, 'works'), 0.9); assert.equal(H_.apartChance(g.S, 'learn'), 0.6); g.S.skills.craft = 2;
  const apart = () => { g.q('[data-nav=hero]').click(); g.q('[data-htab=pack]').click(); g.q('[data-sel="pack:firepot"]').click(); g.q('#tipapart').click(); g.settle(); };
  g.w.Math.random = () => 0.99; apart(); assert.equal(H(g).knows(g.S, 'firepot'), false, 'it came apart badly');
  assert.ok(H(g).heard(g.S, 'firepot').apart, 'it stays a rumour');
  g.w.Math.random = () => 0.5; apart(); assert.equal(H(g).knows(g.S, 'firepot'), false, 'it came apart, but you did not see how');
  assert.match(main(g), /still escapes you: Firepot/);
  g.w.Math.random = () => 0.3; apart(); assert.equal(H(g).knows(g.S, 'firepot'), true); assert.match(main(g), /learned how it is made: Firepot/);
});

test('learning in the story: tasting Greta\'s stew; blueprints at the bar', () => {
  const g = inWorld({ cls: 'fighter' });
  g.pick('Go to the Frozen Kettle'); g.nextCards('+2').pick("Eat a bowl of Greta's fish stew");
  assert.equal(H(g).knows(g.S, 'fish_stew'), true);
  assert.equal(g.has("Eat a bowl of Greta's fish stew"), false);
  // Blueprints are sold at the bar of an inn; reading them is a Lore test (tests/recipes.test.js).
  assert.equal(g.w.SHOPS.lamp_pick.stock.bp_lockpicks, 30); assert.equal(g.w.SHOPS.greta.stock.bp_cart_harness, 35);
});

test('crafted items open story choices: spikes on the causeway, lockpicks on the Spire chest, the charm for Siv', () => {
  const g = inWorld({ cls: 'fighter' });
  g.S.known.ruin = 1; g.S.items.iron_spikes = 1; g.S.items.lockpicks = 1; g.S.place = 'ruin';
  g.at('w_ruin'); g.pick('Cross with iron spikes on your boots');
  assert.equal(g.q('h1').textContent, 'Inside the Spire');
  g.nextCards('+2').pick('Pick the lock of the rusted chest');
  assert.equal(H(g).knows(g.S, 'frostward_charm'), true);
  assert.equal(g.S.mats.silver, 1);
  g.S.items.frostward_charm = 1; const rep = g.S.rep.rimeborn;
  g.S.place = 'camp'; g.at('w_camp_elder'); g.pick('Show Siv your frostward charm');
  assert.equal(g.S.rep.rimeborn, rep + 1);
  H(g).addCondition(g.S, 'frostbitten');
  assert.equal(g.S.conditions.frostbitten, undefined, 'the charm keeps the cold out');
});

test('a cart harness gives two more crates', () => {
  const g = inWorld({ cls: 'fighter' });
  g.S.skills.craft = 2; H(g).learn(g.S, 'cart_harness'); H(g).giveMat(g.S, 'cured_leather', 2); H(g).giveMat(g.S, 'tallow', 1);
  openCraft(g); g.q('[data-st=workbench]').click(); g.make('cart_harness'); g.nextCards('+2'); g.q('#crgo').click(); g.settle();
  assert.equal(g.S.cart.cap, 8);
  assert.match(main(g), /already has a harness/);
});

test('crafting survives a reload', () => {
  const g = inWorld({ cls: 'fighter' });
  H(g).learn(g.S, 'fish_stew'); H(g).giveMat(g.S, 'cod', 3);
  const r = g.reload();
  assert.equal(r.S.mats.cod, 3); assert.equal(H(r).knows(r.S, 'fish_stew'), true);
  assert.deepEqual(r.errors, []);
});

test('crafting opens with a short quest from the first "Cook and craft"', () => {
  const g = inWorld({ cls: 'fighter', closed: true });
  g.pick('Go to the harbour'); assert.equal(g.has('Fish off the harbour wall'), false, 'no gathering yet'); g.pick('Back to the square');
  g.pick('Trade at the harbour market');
  assert.equal(g.q('[data-mq^="m:"]'), null, 'no loose supplies yet'); g.q('#mktleave').click();
  const c = g.all('#app .choice').find(b => b.textContent.includes('Cook and craft'));
  assert.ok(c.querySelector('.actbadge'), 'it has the craft badge');
  g.pick('Cook and craft');
  assert.equal(g.q('h1').textContent, 'Living off the Land');
  assert.match(g.q('#app').textContent, /Cooking and crafting are open/);
  assert.equal(g.S.quests.q_craft, 'active');
  assert.equal(H(g).knows(g.S, 'fish_stew'), true);
  assert.deepEqual({ ...g.S.mats }, { salt: 1, cod: 2 });
  g.pick('Later');
  g.pick('Go to the harbour'); assert.ok(g.has('Fish off the harbour wall'));
  // the quest: gather, cook, eat, learn
  g.nextCards('+2').pick('Fish off the harbour wall'); g.pick('Back to the square');
  g.S.mats.cod = 2; g.S.mats.salt = 1;
  g.pick('Cook and craft'); assert.ok(g.q('#crleave'), 'straight to Cook & Craft now');
  g.S.skills.survival = 2; g.make('fish_stew'); g.nextCards('+1'); g.q('#crgo').click(); g.settle();
  g.q('[data-nav=hero]').click(); g.q('[data-htab=pack]').click(); g.q('[data-sel="pack:fish_stew"]').click(); g.q('#tipact').click();
  assert.equal(g.S.quests.q_craft, 'active');
  const gold = g.S.gold;
  H(g).learn(g.S, 'mulled_wine');
  assert.equal(g.S.quests.q_craft, 'done');
  assert.equal(g.S.gold, gold + 10); assert.equal(g.S.items.hunters_snare, 1);
});

test('the bonus after a failed craft really counts, grows with every miss (up to +3) and is shown', () => {
  const g = inWorld({ cls: 'fighter' });
  g.S.skills.survival = 0;
  H(g).learn(g.S, 'fish_stew'); H(g).giveMat(g.S, 'cod', 8); H(g).giveMat(g.S, 'salt', 4);
  openCraft(g).make('fish_stew');
  assert.match(g.q('#crgo').textContent, /Survival 0 vs 2/);
  g.nextCards('0'); g.q('#crgo').click(); g.settle();
  assert.equal(g.S.craftBonus, 1);
  assert.match(g.q('#crgo').textContent, /Survival 1 vs 2/);
  assert.match(main(g), /\+1 from what went wrong before/);
  g.nextCards('-1'); g.q('#crgo').click();
  assert.match(g.q('main').textContent, /incl\. \+1 bonus/, 'the test screen shows the bonus');
  assert.match(g.q('.shield .shn').textContent, /^1$/, 'your skill shield counts it');
  g.settle();
  assert.equal(g.S.craftBonus, 2); assert.match(main(g), /\+2 on your next try/);
  g.nextCards('0'); g.q('#crgo').click(); g.settle();
  assert.equal(g.S.items.fish_stew, 2, '0 + 2 bonus + 0 card = 2 makes it');
  assert.equal(g.S.craftBonus, 0, 'gone after a success');
});

test('the stew you learn first can be made with what the story gives you: two cod', () => {
  const g = inWorld({ closed: true }); g.S.mats = {};
  g.pick('Cook and craft'); g.settle();
  assert.equal(g.S.mats.cod, 2); assert.equal(g.w.CRAFT.recipes.fish_stew.needs.cod, 2);
  g.S.place = 'ysmund'; g.at('w_ys_harbour'); g.S.skills.arms = 5; g.nextCards('+2'); g.pick('Help haul the morning catch');
  assert.equal(g.S.mats.cod, 4, 'Rurik pays in fish: two cod');
});

test('a failed craft costs the ingredients at once, also when you leave the test screen', () => {
  const g = inWorld({ cls: 'fighter' }); H(g).learn(g.S, 'fish_stew'); g.S.mats = { cod: 2, salt: 1 };
  openCraft(g).make('fish_stew'); g.nextCards('miss'); g.q('#crgo').click();
  assert.deepEqual({ ...g.S.mats }, {}, 'gone into the pot before the card is even turned');
  g.q('[data-nav=story]').click(); assert.deepEqual({ ...g.S.mats }, {});
});

test('craft levels: experience from making things, +1 from level 3, an extra piece from level 4, recipes that need a level', () => {
  const g = inWorld({ cls: 'fighter' }); const H = g.w.H; H.learn(g.S, 'fish_stew');
  assert.equal(H.craftLevel(g.S, 'cooking'), 1);
  g.S.mats = { cod: 2, salt: 1 }; openCraft(g).make('fish_stew'); g.nextCards('+2'); g.q('#crgo').click(); g.settle();
  assert.equal(H.craftXp(g.S, 'cooking'), 2, 'the first time counts double');
  assert.match(g.q('main').textContent, /Cooking level 1/);
  g.S.craftXp = { cooking: 7 }; assert.equal(H.craftLevel(g.S, 'cooking'), 3);
  H.learn(g.S, 'miners_pie'); g.S.craftXp = { cooking: 0 };
  g.q('[data-nav=hero]').click(); g.q('[data-nav=story]').click(); openCraft(g); g.q('[data-rc=miners_pie]').click();
  assert.match(app(g), /Needs Cooking level 2/);
  g.S.craftXp = { cooking: 12 }; g.S.mats = { cod: 2, salt: 1 }; g.w.Math.random = () => 0.1;
  g.make('fish_stew'); assert.match(g.q('#crgo').textContent, new RegExp(`Survival ${H.skill(g.S, 'survival') + 1}`), '+1 on the test at level 3');
  g.nextCards('0'); g.q('#crgo').click(); g.settle();
  assert.equal(g.S.items.fish_stew, 2 + 2 + 1, 'and one extra from level 4');
});

test('the recipe book from your bag: Go to the campfire where you can cook, and no button where you cannot', () => {
  const g = inWorld({ cls: 'fighter' }); H(g).learn(g.S, 'fish_stew'); H(g).learn(g.S, 'rune_of_light'); g.S.mats = { cod: 2, salt: 1 };
  g.q('[data-nav=caravan]').click(); g.q('[data-ctab=cart]').click(); g.q('#openbook').click();
  g.q('[data-bk=cooking]').click(); g.q('[data-br=fish_stew]').click();
  assert.equal(g.q('#crmake'), null, 'not at the fire: no Cook it');
  g.q('#crgoto').click();
  assert.ok(g.q('#crleave'), 'Go to the campfire opens Cook & Craft'); assert.equal(g.q('[data-st=campfire]').getAttribute('aria-pressed'), 'true');
  g.q('#crleave').click(); g.q('[data-nav=caravan]').click(); g.q('[data-ctab=cart]').click(); g.q('#openbook').click();
  g.q('[data-bk=runecraft]').click(); g.q('[data-br=rune_of_light]').click();
  assert.equal(g.q('#crgoto'), null); assert.match(g.q('.csheet').textContent, /Make it at: The Drowned Spire, Saltmere/);
});

test('loose materials follow the news of the market: ice in the harbour, no cod; and the stock runs out', () => {
  const g = inWorld({ cls: 'fighter' }); g.S.gold = 200;
  g.pick('Trade at the harbour market');
  assert.match(main(g), /Cod\s*0 in your supplies · 20 for sale/);
  for (let i = 0; i < 3; i++) g.q('[data-mq="m:cod"][data-d="1"]').click();
  g.q('#mktok').click();
  assert.match(main(g), /Cod\s*3 in your supplies · 17 for sale/, 'what you buy is gone until it refills');
  g.S.markets.ysmund.ev = { id: 'harbour_ice', until: g.S.markets.ysmund.day + 4 };
  g.q('[data-mtab=buy]').click();
  assert.match(main(g), /Cod\s*None for sale today/);
  assert.equal(g.q('.mplus[data-mq="m:cod"]').disabled, true);
});

test('a crate opened into loose pieces never sells back for more than the crate', () => {
  const g = inWorld({ cls: 'fighter' }, 0);
  const T = g.w.TRADE;
  H(g).giveMat(g.S, 'wine', 10);
  g.pick('Trade at the harbour market'); g.q('[data-mtab=sell]').click();
  for (let i = 0; i < 10; i++) g.q('.mplus[data-mq="m:wine"]').click();
  const gold = g.S.gold; g.q('#mktok').click();
  assert.ok(g.S.gold - gold <= T.goods.wine.base * T.made, `ten loose wine sold for ${g.S.gold - gold}`);
});

// Rumours (craften v3): the Recipe Book shows what you heard, not where to learn what you never heard of.
test('rumours: a thing you can take apart, an experiment that came close, and a town you know', () => {
  const g = inWorld({ cls: 'fighter' });
  assert.equal(H(g).heard(g.S, 'iron_spikes'), null);
  H(g).give(g.S, 'iron_spikes');
  assert.deepEqual(Object.keys(H(g).heard(g.S, 'iron_spikes')), ['apart']);
  assert.match(H(g).rumourLines('iron_spikes').map(l => l.text).join(' '), /You have come across Iron Spikes\. Taking one apart/);
  // Greyhold teaches the miner's pie: far away it is "a mountain town", once you have been there it is Greyhold.
  g.S.visited = { ysmund: 1 }; H(g).hear(g.S, 'miners_pie', 'story', 'greyhold');
  assert.match(H(g).rumourLines('miners_pie')[0].text, /someone in a mountain town/);
  g.S.visited.greyhold = 1; g.S.craftXp = { cooking: 7 };
  assert.match(H(g).rumourLines('miners_pie')[0].text, /Someone in Greyhold/);
  g.S.craftXp = {};
  assert.match(H(g).rumourLines('miners_pie')[0].text, /a mountain town/, 'too hard yet: the hint stays vague');
  openCraft(g); g.q('#crbook').click(); g.q('[data-bk=cooking]').click();
  assert.match(main(g), /Miner's Pie[\s\S]*Too hard for you yet · craft level 2/);
  g.q('[data-rm=miners_pie]').click();
  assert.match(g.q('.csheet').textContent, /Rumour · Cooking[\s\S]*You need craft level 2/);
  assert.match(g.q('.csheet').textContent, /There may be other ways/);
});

test('a craft level up: pick one of two recipes, the other becomes a rumour', () => {
  const g = inWorld({ cls: 'fighter' });
  const C = g.w.CRAFT.recipes; C.fish_stew.unlock = ['level']; C.spiced_chowder.unlock = ['level']; C.miners_pie.unlock = ['story'];   // two to choose from
  H(g).learn(g.S, 'smoked_whale'); g.S.mats = { whale_fat: 1, pine_resin: 1 }; g.S.craftXp = { cooking: 2 };
  openCraft(g); g.q('[data-st=campfire]').click(); g.make('smoked_whale'); g.nextCards('x2'); g.q('#crgo').click(); g.settle();
  assert.ok(g.S.craftChoice, 'level 2 in cooking brings a choice');
  assert.deepEqual([...g.S.craftChoice.opts].sort(), ['fish_stew', 'spiced_chowder']);
  g.q('#crlist').click();
  assert.match(main(g), /Your hands learn something new/);
  g.q('[data-pick=fish_stew]').click();
  assert.equal(H(g).knows(g.S, 'fish_stew'), true); assert.equal(g.S.craftChoice, undefined);
  assert.deepEqual({ ...H(g).heard(g.S, 'spiced_chowder') }, { level: 2 });
  assert.match(main(g), /The Spiced Chowder is in your Recipe Book as a rumour/);
  g.q('#chback').click(); assert.ok(g.q('[data-rc=fish_stew]'), 'back at the fire, with the new recipe');
});

test('craft levels go to 25, and the Recipe Book shows your path in each craft', () => {
  const g = inWorld({ cls: 'fighter' }), C = g.w.CRAFT;
  assert.equal(C.levels.at.length, 25);
  g.S.craftXp = { cooking: 348 }; openCraft(g); g.q('#crbook').click(); g.q('[data-bk=cooking]').click();
  assert.match(main(g), /Level 25/); assert.match(main(g), /Level 25: the highest there is for now/); assert.match(main(g), /\+4 on every test/);
  g.S.craftXp = { cooking: 5 }; g.q('[data-bk=cooking]').click(); g.q('[data-bk=cooking]').click();
  assert.match(main(g), /2 more good makes to level 3/); assert.match(main(g), /Up to level 2: \d+ known · \d+ rumours · \d+ still to find/); assert.match(main(g), /\+1 from level 3/);
});
