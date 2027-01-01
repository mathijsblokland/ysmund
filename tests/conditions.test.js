// Conditions in a fight (1 January): the same names for you and for an enemy (data/rules.js: conditions and foe).
// Weapons give them on a good hit, bombs always, enemies by chance; the Silence does not bleed and cannot be poisoned.
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

const g = game().start({ cls: 'fighter' }).at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = 100; });
g.q('#toworld').click(); g.settle(); g.S.pendingCity = false;
const { S, w } = g, part = w.__ysmund.part;
const through = () => { for (let k = 0; k < 8; k++) { const b = g.q('#flipcard:not(.done)') && !g.q('#ckgo') ? g.q('#flipcard') : g.q('#ckgo') || g.q('#cont'); if (!b) break; b.click(); } };
const fight = (key, rnd = 0.99) => { S.conditions = {}; S.fight = null; w.Math.random = () => rnd; part.startFight(key); S.fight.enemies.forEach(e => { e.hp = e.max = 40; }); S.hp = 60; part.renderFight(); return S.fight; };
// Random numbers in turn: [a, b] gives a, b, a, b… (an enemy's blow lands on a high one, what it gives you on a low one).
const turns = list => { let i = 0; w.Math.random = () => list[i++ % list.length]; };
const attack = card => { g.nextCards(card); g.q('#app [data-f="0"]').click(); through(); };

test('a good cut with a quick knife leaves a wolf Wounded; every blow on it then does more, and the mark shows', () => {
  S.items.quick_knife = 1; S.gear.main = 'quick_knife'; S.skills.arms = 4;
  const F = fight('road_wolves_w'), wolf = F.enemies[0];
  attack('0'); assert.equal((wolf.cond || {}).wounded, undefined, 'an ordinary hit: nothing');
  attack('+2'); assert.equal(wolf.cond.wounded, true, 'a good hit wounds it');
  assert.ok(g.q('[data-fcond="wounded"]'), 'the mark shows under the wolf'); g.q('[data-fcond="wounded"]').click();
  assert.match(g.q('.fnote').textContent, /Wounded: You bleed/);
  const before = wolf.hp; part.damage(wolf, 2); assert.equal(before - wolf.hp, 3, 'a wound makes a blow count more');
});

test('a bomb always works; a sunder doubles one blow, then it is gone; the Silence shrugs off poison', () => {
  S.items.acid_flask = 1; let F = fight('road_wolves_w'); const wolf = F.enemies[0]; const i = part.fightActions().findIndex(a => a.item === 'acid_flask'); g.q(`#app [data-f="${i}"]`).click(); through();
  assert.ok(F.enemies.every(e => e.cond.sundered === true), 'every enemy is Sundered: ' + F.log.map(l => l.t).join(' | '));
  wolf.cond = { sundered: true }; let hp = wolf.hp; part.damage(wolf, 2); assert.equal(hp - wolf.hp, 4); assert.equal(wolf.cond.sundered, undefined, 'once');
  F = fight('night_hollow'); const ghost = F.enemies[0]; S.items.quick_knife = 1; S.gear.main = 'quick_knife';
  attack('+2'); assert.equal((ghost.cond || {}).wounded, undefined, 'the Silence has no blood');
  ghost.cond = { poisoned: true }; hp = ghost.hp; F.enemies.forEach(e => { if (e !== ghost) e.hp = 0; }); attack('miss'); assert.ok(ghost.hp < hp, 'poison bites on its own turn'); assert.match(F.log.map(l => l.t).join(' '), /shrugs it off/);
});

test('an enemy gives you a condition by chance, never every time; a night in Saltmere lifts a mark', () => {
  S.gear.main = 'quick_knife'; S.hp = 60;
  fight('road_wolves_w', 0.99); attack('miss'); assert.equal(S.conditions.wounded, undefined, 'no bite gets through at this luck');
  fight('road_wolves_w'); turns([0.99, 0.1]); attack('miss');
  assert.equal(S.conditions.wounded, true, 'a wolf can make you bleed'); assert.match(S.fight.log.map(l => l.t).join(' '), /You are Wounded/);
  S.conditions.marked = true; S.place = 'saltmere'; w.H.rest(S); assert.equal(S.conditions.marked, undefined);
  S.conditions.marked = true; S.place = 'ysmund'; w.H.rest(S); assert.equal(S.conditions.marked, true, 'elsewhere it stays');
});

test('Disarmed comes only now and then, even on a good blow (the Shieldbreaker was too strong)', () => {
  S.items.shieldbreaker = 1; S.gear.main = 'shieldbreaker'; S.skills.arms = 6;
  let F = fight('road_wolves_w', 0.99); attack('+2'); assert.equal((F.enemies[0].cond || {}).disarmed, undefined, 'a good blow, but not this time');
  F = fight('road_wolves_w', 0.99); w.Math.random = () => 0.1; attack('+2'); assert.match(F.log.map(l => l.t).join(' | '), /Frost Wolf: Disarmed\./, 'now and then it does (and its next swing is spent on it)');
});
