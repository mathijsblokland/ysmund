// Gear you can buy: a shop in each town, two hands, armour that never takes off more than half,
// skill damage, a crowd of enemies, and loose materials you can sell back.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');
function inWorld(o, gold = 200) {
  const g = game().start(o).at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = gold; });
  g.q('#toworld').click(); g.settle();
  g.w.Math.random = () => 0.99; g.S.pendingCity = false; g.S.flags.craft_open = true; g.at('w_ysmund');
  return g;
}
const text = g => g.q('#app').textContent.replace(/\s+/g, ' ');

test('every town has a gear shop, and what you buy goes into your Pack to wear', () => {
  const g = inWorld({ cls: 'fighter' });
  for (const [place, scene, open] of [['greyhold', 'w_gh_forge', "Look at the smith's rack"], ['saltmere', 'w_sm_market', "Visit the outfitter's stall"], ['ysmund', 'w_ys_harbour', "Look in at the ship's chandler"], ['camp', 'w_camp_fire', 'Trade with the hunters']]) {
    g.S.place = place; g.S.visited[place] = 1; g.at(scene); g.pick(open); assert.ok(g.all('.shopbuy [data-shop]').some(b => g.w.RULES.items[b.dataset.shop.slice(4)].kind === 'gear'), place);
  }
  g.S.place = 'greyhold'; g.at('w_gh_forge'); g.pick("Look at the smith's rack");
  g.q('[data-shop="buy:steel_sword"]').click(); g.q('#shopdeal').click();
  assert.equal(g.S.items.steel_sword, 1); assert.equal(g.S.gold, 200 - g.w.SHOPS.smith.stock.steel_sword);
});

test('a shield needs a free hand: not with a bow, a staff or a great axe', () => {
  const g = inWorld({ cls: 'ranger' }); g.S.items.round_shield = 1;
  g.q('[data-nav=hero]').click(); g.q('[data-htab=pack]').click(); g.q('[data-sel="pack:round_shield"]').click();
  const wear = g.all('#app button').find(b => /Wear|Equip/i.test(b.textContent)); wear.click();
  assert.equal(g.S.gear.off, undefined); assert.match(text(g), /needs both hands/);
  g.S.gear.main = 'sword'; g.S.gear.off = 'round_shield'; delete g.S.items.round_shield; g.S.items.war_axe = 1;
  g.q('[data-nav=story]').click(); g.q('[data-nav=hero]').click(); g.q('[data-htab=pack]').click();
  g.q('[data-sel="pack:war_axe"]').click(); g.all('#app button').find(b => /Wear|Equip/i.test(b.textContent)).click();
  assert.equal(g.S.gear.main, 'war_axe'); assert.equal(g.S.gear.off, undefined); assert.equal(g.S.items.round_shield, 1, 'the shield goes back in your Pack');
});

test('armour never takes off more than half a blow', () => {
  const g = inWorld({ cls: 'fighter' }); g.w.RULES.variantChance = 0;
  Object.assign(g.S.gear, { body: 'scale_mail', off: 'round_shield', head: 'iron_helm' });   // armour 4
  g.w.H.startFight('c3_wardens'); g.settle(); const F = g.S.fight;
  F.enemies.forEach(e => { e.dmg = 6; e.hp = 99; }); g.S.baseHp = g.S.hp = 40; g.w.RULES.combat.defence = 0; g.w.Math.random = () => 0.85;
  g.all('#app [data-f]')[0].click(); g.settle();
  assert.equal(40 - g.S.hp, 6, 'two blows of 6: each 3, not 2');
});

test('a runed staff adds to Arcana attacks; a crowd of three ordinary enemies is a little weaker each', () => {
  const g = inWorld({ cls: 'mage' }); g.w.RULES.variantChance = 0;
  g.w.H.startFight('c3_wardens'); g.settle(); const two = g.S.fight.enemies[0]; g.S.fight = null;
  g.w.CHAPTERS.world.encounters.c3_three = { enemies: ['lampwarden', 'lampwarden', 'lampwarden'], win: 'w_ysmund' };
  g.w.H.startFight('c3_three'); g.settle(); const three = g.S.fight.enemies[0];
  assert.ok(three.max < two.max); assert.equal(three.dmg, Math.max(1, two.dmg - 1));
  assert.equal(g.w.RULES.items.runed_staff.skillDmg.arcana, 1);
});

test('loose materials can be sold back at a market, for half what they are worth', () => {
  const g = inWorld({ cls: 'fighter' }, 0); g.w.H.giveMat(g.S, 'cod', 3); g.w.H.giveMat(g.S, 'pearl', 1);
  g.pick('Trade at the harbour market'); g.q('[data-mtab=sell]').click();
  assert.match(text(g), /half of what they are worth/);
  g.q('.mplus[data-mq="m:cod"]').click(); g.q('.mplus[data-mq="m:cod"]').click(); g.q('.mplus[data-mq="m:pearl"]').click();
  g.q('#mktok').click();
  assert.equal(g.w.H.mat(g.S, 'cod'), 1); assert.equal(g.w.H.mat(g.S, 'pearl'), 0); assert.equal(g.S.gold, 1 + 1 + 6);
});

test('a road event comes first; the travel log follows once you are in town', () => {
  const g = inWorld({ cls: 'fighter' }); g.w.Math.random = () => 0.01;
  g.q('[data-nav=map]').click(); g.q('[data-sel="place:camp"]').click(); g.q('#mapgo').click();
  // A road event of the open world (wv_) or one of Chapter 1 that can happen on the road too (ev_): which one depends
  // on the dice of the hero's start, so the test only asks that it is a road event.
  assert.match(g.S.scene, /^(wv|ev)_/, 'straight into the road event'); assert.ok(g.S.arrival, 'the travel log waits');
  g.S.scene = 'w_camp'; g.q('[data-nav=hero]').click(); g.q('[data-nav=story]').click();
  assert.match(g.q('#app').textContent, /Ysmund|Hvitmark/); assert.equal(g.S.arrival, null);
});

test('the Gear page shows your combat numbers and your attacks, with where they come from and how to grow them', () => {
  const g = inWorld({ cls: 'rogue' }); g.S.gear.main = 'stiletto';
  g.q('[data-nav=hero]').click(); const gearTab = g.q('[data-htab=gear]'); if (gearTab) gearTab.click();
  const t = text(g); assert.match(t, /Combat/); assert.match(t, /Armour/); assert.match(t, /Attacks/); assert.match(t, /Cut from the shadows/);
  g.q('[data-sel="stat:weapon"]').click(); assert.match(text(g), /Stiletto: \+1/);
  g.q('[data-sel="atk:attack_rogue"]').click();
  assert.match(text(g), /put ability points into Stealth/); assert.doesNotMatch(text(g), /Gear that helps/, 'no long lists of shop items');
});

test('an attack from a talent shows the talent\'s name, not its id', () => {
  const g = inWorld({ cls: 'fighter', race: 'drakkin' }); if (!g.S.perks.includes('ember_breath')) g.S.perks.push('ember_breath');
  g.q('[data-nav=hero]').click(); const t = text(g); assert.match(t, /Ember Breath/); assert.doesNotMatch(t, /ember_breath/);
});

test('bought gear can be sold back where the keeper buys, for part of its price', () => {
  const g = inWorld({ cls: 'fighter' }, 0); g.S.items.steel_sword = 1;
  g.S.place = 'greyhold'; g.S.visited.greyhold = 1; g.at('w_gh_forge'); g.pick("Look at the smith's rack");
  const cell = g.q('[data-shop="sell:steel_sword"]'); assert.ok(cell && !cell.classList.contains('nosale'));
  cell.click(); g.q('#shopdeal').click(); assert.ok(g.S.gold > 0 && g.S.gold < 45); assert.equal(g.S.items.steel_sword, undefined);
});

test('the initiative tooltip explains the sum; no stat you cannot change', () => {
  const g = inWorld({ cls: 'ranger' });
  g.q('[data-nav=hero]').click(); assert.doesNotMatch(text(g), /Enemies hit/);
  g.q('[data-sel="stat:init"]').click();
  const b = Math.max(g.w.H.skill(g.S, 'stealth'), g.w.H.skill(g.S, 'survival'));
  assert.match(text(g), new RegExp(`roll a die of 10 and take off your best of Stealth \\d+, Survival \\d+: ${b} \\(Survival\\)`));
  assert.match(text(g), new RegExp(`initiative is then 1 to ${10 - b}`));
});

test('dens and camps on the map fight above the place; a trader in the crew gives 10% better prices', () => {
  const g = inWorld({ cls: 'fighter' }); g.S.place = 'camp'; g.w.RULES.variantChance = 0;
  g.w.H.startFight('th_wolf_den'); g.settle(); assert.equal(g.S.fight.lv, g.w.RULES.scale.places.camp + g.w.THREATS.wolf_den.edge);
  assert.equal(g.w.CARAVAN.traderBonus, 0.1);
});

test('in a fight every attack shows its damage, the weapon included', () => {
  const g = inWorld({ cls: 'fighter' }); g.w.RULES.variantChance = 0; g.S.gear.main = 'sword';
  g.w.H.startFight('c3_wardens'); g.settle();
  const strike = g.all('button.act').find(b => /Strike with your weapon/.test(b.textContent));
  const want = g.w.RULES.actions.attack.dmg + g.w.RULES.items.sword.weaponDmg;
  assert.match(strike.textContent, new RegExp(want + ' damage'));
  const run = g.all('button.act').find(b => /Run for it/.test(b.textContent));
  assert.doesNotMatch(run.textContent, /damage/);
});

test('the Gear page: conditions first, then combat, abilities, attacks', () => {
  const g = inWorld({ cls: 'fighter' }); g.S.conditions.wounded = true;
  g.q('[data-nav=story]').click(); g.q('[data-nav=hero]').click();
  const t = g.q('#app').textContent, at = w => t.search(new RegExp(w, 'i'));
  assert.ok(at('Conditions') < at('Combat') && at('Combat') < at('Abilities') && at('Abilities') < at('Attacks'));
});
