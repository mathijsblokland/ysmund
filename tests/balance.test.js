// Demo feedback B: a stronger Pale Silence, enemies that grow with you and with the place,
// conditions that get worse every day (and show around the screen), and your edges in the results.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

function inWorld(gold = 100) {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = gold; });
  g.q('#toworld').click(); g.settle(); g.S.pendingCity = false;
  return g;
}

test('the Pale Silence is a real boss: allies weaken her, but never most of her; at half health she gathers herself', () => {
  const g = game().start();
  Object.assign(g.S.flags, { rime_ally: true, rurik_friend: true }); g.S.rep.watch = 3; g.S.rep.quay = 3;
  g.w.H.startFight('silence');
  const b = g.S.fight.enemies[0];
  assert.ok(b.max >= 30); assert.ok(b.hp >= b.max * 0.6, `allies did ${b.max - b.hp} of ${b.max}`);
  b.hp = 16; g.w.H.hitEnemy(0, 2);
  assert.equal(b.hp, 14 + 5, 'she heals 5 at half health'); assert.equal(b.dmg, 4, 'and hits harder');
  g.w.H.hitEnemy(0, 2); assert.equal(b.hp, 17, 'only once');
  assert.match(g.S.fight.log.map(l => l.t).join(' '), /draws the cold/);
});

test('enemies grow with the place and with you', () => {
  const g = inWorld(); g.w.RULES.variantChance = 0;   // no variants: compare like with like
  g.S.place = 'ysmund'; g.S.level = 1; g.w.H.startFight('night_hollow');
  const base = g.S.fight.enemies[0]; const lv1 = { hp: base.hp, dmg: base.dmg }; assert.equal(g.S.fight.lv, 1);
  g.S.fight = null; g.S.place = 'greyhold'; g.w.H.startFight('night_hollow');
  assert.equal(g.S.fight.lv, 3); assert.ok(g.S.fight.enemies[0].hp > lv1.hp); assert.equal(g.S.fight.enemies[0].dmg, lv1.dmg + Math.floor(2 / g.w.RULES.scale.dmgEvery));
  assert.match(g.S.fight.log.map(l => l.t).join(' '), /level 3/);
  g.S.fight = null; g.S.place = 'ysmund'; g.S.level = 6; g.w.H.startFight('night_hollow');
  assert.equal(g.S.fight.lv, 6, 'a strong hero meets strong enemies, even at home'); assert.ok(g.S.fight.enemies[0].dmg > lv1.dmg, 'who hit harder');
  g.S.fight = null; g.S.level = 1; g.w.RULES.items.test_blade = { kind: 'gear', slot: 'main', weaponDmg: 6 }; g.S.gear.main = 'test_blade';
  g.w.H.startFight('night_hollow');
  const extra = 6 - (g.w.RULES.items[g.w.RULES.classes[g.S.cls].gear.main] || {}).weaponDmg;
  assert.equal(g.S.fight.lv, 1 + Math.floor(extra / g.w.RULES.scale.gearEvery), 'gear beyond your start: enemies keep up a little');
});

test('frostbite gets worse every day: −1, −2, −4, −6; health never below 1; rest cures it', () => {
  const g = inWorld(); g.S.place = 'ysmund'; g.S.baseHp = 40; g.S.hp = 40;
  g.w.H.addCondition(g.S, 'frostbitten');
  const day = g.S.time.day, step = () => { g.S.time.day += 1; g.at('w_ysmund'); const t = g.q('#app').textContent; g.settle(); return t; };
  let t = step(); assert.equal(g.S.hp, 39); assert.match(t, /frostbite is spreading \(day 1\): −1/);
  step(); assert.equal(g.S.hp, 37); step(); assert.equal(g.S.hp, 33); step(); assert.equal(g.S.hp, 27);
  g.S.hp = 3; step(); assert.equal(g.S.hp, 1, 'never below 1');
  assert.ok(g.q('.screen.fx-frost .fxrim'), 'a frozen rim around the screen');
  g.w.H.rest(g.S); g.S.time.day += 1; g.at('w_ysmund'); g.settle(); assert.equal(g.q('.fx-frost'), null);
  assert.equal(day + 6, g.S.time.day);
});

test('poison pulses green; several days at once add up', () => {
  const g = inWorld(); g.S.baseHp = 40; g.S.hp = 40; g.w.H.addCondition(g.S, 'poisoned');
  g.S.time.day += 3; g.at('w_ysmund'); g.settle();
  assert.equal(g.S.hp, 40 - 1 - 2 - 4);
  assert.ok(g.q('.screen.fx-poison'));
});

test('the result of a test shows your folk, your gear and how you feel', () => {
  const g = game().start({ race: 'drakkin' });
  if (g.S.race !== 'drakkin') { g.S.race = 'drakkin'; }
  g.S.gear.main = 'axe'; g.w.H.addCondition(g.S, 'frostbitten');
  g.w.H.startFight('wolves');
  g.nextCards('+1'); g.q('#app [data-f]').click(); g.q('#flipcard').click();
  const t = g.q('#app').textContent;
  assert.match(t, /Drakkin: \+1 Arms/); assert.match(t, /Axe: \+2 damage/); assert.match(t, /Frostbitten: -1 Arms/);
  g.q('#ckgo').click();
  assert.ok(Object.keys(g.S.fight ? g.S.fight.perks : {}).includes('Drakkin') || (g.S.report && g.S.report.perks.includes('Drakkin')));
});

test('two of a kind are not twins: variants change name and strength, never twice the same', () => {
  const g = inWorld(); g.w.RULES.variantChance = 1;
  g.S.place = 'ysmund'; g.S.level = 1; g.w.H.startFight('road_wolves_w'); g.settle();
  const [a, b] = g.S.fight.enemies;
  assert.ok(a.v && b.v && a.v !== b.v, 'both have a variant, and different ones');
  assert.ok(Object.keys(g.w.RULES.variants.beast).includes(a.v));
  const cards = g.all('.foe').map(x => x.textContent.replace(/\s+/g, ' '));
  assert.notEqual(cards[0], cards[1], 'the cards differ');
  assert.ok(g.all('.foeart')[1].classList.contains('flip'), 'the second one faces the other way');
  g.S.fight = null; g.w.H.startFight('night_hollow'); assert.ok(g.S.fight.enemies[0].v, 'silence types have variants too');
  g.S.fight = null; g.S.chapter = 1;
});

test('a hit you take shows: the enemy lunges, the screen flashes red, the damage pops up, the buttons wait', () => {
  const g = inWorld(); g.w.RULES.variantChance = 0;
  g.S.place = 'ysmund'; g.S.level = 1; g.S.hp = 20; g.w.RULES.combat.defence = 99; g.w.H.startFight('road_wolves_w'); g.settle();
  assert.equal(g.q('.hitflash'), null, 'nothing yet'); g.w.RULES.combat.defence = 0;      // from now on they always hit
  g.nextCards('-2', '-2');
  g.q('[data-f="0"]').click(); g.settle();
  assert.ok(g.q('.hitflash'), 'a red flash');
  assert.match(g.q('.dmgpop.you').textContent, /−\d/);
  assert.ok(g.q('.foe.lunge'), 'the one that hit you lunges');
});

test('your talents look different from the basic moves', () => {
  const g = inWorld(); g.S.race = 'drakkin'; g.S.perks.push('ember_breath'); g.S.place = 'ysmund'; g.w.H.startFight('road_wolves_w'); g.settle();
  const t = g.all('.act.talent'); assert.ok(t.length, 'a talent button');
  assert.match(t[0].textContent, /Folk gift.*Ember Breath/);
});

test('the phone vibrates when you are hit, harder for a harder hit, and not with Reduce motion', () => {
  const g = inWorld(); g.w.RULES.variantChance = 0;
  const calls = []; g.w.navigator.vibrate = p => { if (p !== 12) calls.push(p); return true; };   // 12: the small tick of a turning card
  let reduce = false; g.w.matchMedia = () => ({ matches: reduce });
  g.S.place = 'ysmund'; g.S.hp = 20; g.w.RULES.combat.defence = 99; g.w.H.startFight('road_wolves_w'); g.settle(); g.w.RULES.combat.defence = 0;
  g.nextCards('-2', '-2'); g.q('[data-f="0"]').click(); g.settle();
  assert.equal(calls.length, 1, 'one buzz for the hit');
  reduce = true; g.nextCards('-2', '-2'); g.q('[data-f="0"]').click(); g.settle();
  assert.equal(calls.length, 1, 'no buzz with Reduce motion');
});

test('frostbite warns you when the next day would kill you, and you cannot set out on a road you would not survive', () => {
  const g = inWorld(); g.S.place = 'ysmund'; g.S.baseHp = 40;
  g.w.H.addCondition(g.S, 'frostbitten'); g.S.condFrom.frostbitten = g.S.time.day - 3;   // already 3 days: −4, then −6 a day
  g.S.condSeen = { frostbitten: g.S.time.day }; g.S.hp = 5;
  g.S.time.day += 1; g.at('w_ysmund');
  assert.match(g.q('#app').textContent, /close to death/);
  g.settle();
  assert.equal(g.S.hp, 1);
  g.q('[data-nav=map]').click(); g.q('[data-sel="place:camp"]').click();
  assert.ok(g.q('#mapgo').disabled, 'no travel');
  assert.match(g.q('.deathnote').textContent, /cost you 6 health on the way, and you have 1/);
  delete g.S.conditions.frostbitten; g.q('[data-nav=map]').click(); g.q('[data-sel="place:camp"]').click();
  assert.ok(!g.q('#mapgo').disabled, 'cured: the road is open');
});

test('every class has a basic attack it can use every turn with its own skill', () => {
  for (const [cls, label] of [['fighter', /Strike with your weapon/], ['ranger', /Strike with your weapon/], ['rogue', /Cut from the shadows/], ['mage', /Arcane bolt/], ['alchemist', /stinging vial/]]) {
    const g = game().start({ cls }); g.w.H.startFight('road_wolves'); g.settle();
    const first = g.all('#app [data-f]')[0]; assert.match(first.textContent, label, cls);
  }
});
