// Turns, initiative and targets in a fight; the victory on the fight page; tasks of chapter 1 that must never
// get stuck; the way to the next chapter; the Pack and Blessings.
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game.js');
// rolls: the enemies' and initiative dice, in order (1 to 10); then the last one again and again.
function fight(key, rolls, setup) {
  const g = game().start(); g.w.RULES.variantChance = 0; g.S.gear.body = null; g.S.baseHp = g.S.hp = 60; if (setup) setup(g.S);
  const r = rolls.slice(); g.w.Math.random = () => ((r.length > 1 ? r.shift() : r[0]) - 1) / 10 + 0.01;
  g.w.H.startFight(key); g.settle(); return g;
}
const move = (g, card, i = 0) => { g.S.pile = [card, card, card, card]; g.S.needShuffle = false; g.all('[data-f]')[i].click(); if (g.q('#flipcard')) { g.q('#flipcard').click(); g.q('#ckgo').click(); } };
const log = g => g.S.fight.log.map(l => l.t);
const at = (scene, act, setup) => game().start().at(scene, S => { S.act = act; S.nights = 0; if (setup) setup(S); });
const quest = (S, id) => { S.quests = Object.assign({}, S.quests, { [id]: 'active' }); };

test('a hit does not keep the turn: every living enemy acts each round, hit or miss', () => {
  const g = fight('road_wolves', [1, 1, 1, 10]); g.S.fight.enemies.forEach(e => { e.hp = e.max = 40; e.init = 0; }); g.S.fight.init = 9;
  let hp = g.S.hp; move(g, '+2'); assert.ok(log(g).some(t => /^Hit!/.test(t))); assert.equal(hp - g.S.hp, 4, 'two wolves, 2 each');
  hp = g.S.hp; move(g, 'miss'); assert.equal(hp - g.S.hp, 4); assert.equal(g.S.fight.round, 3);
  assert.equal(g.all('.foe.lunge').length, 2);
});
test('initiative: the quicker ones strike before your first move, the slower ones wait', () => {
  let g = fight('road_wolves', [1, 1, 10, 1, 1, 10]); assert.ok(g.S.fight.init > g.S.fight.enemies[0].init, 'lowest goes first'); assert.equal(g.S.hp, 56); assert.equal(g.S.fight.round, 1);
  g = fight('road_wolves', [1, 1, 1, 10, 10, 1]); assert.equal(g.S.hp, 60);
  assert.match(g.q('.turns').textContent, /You/); assert.equal(g.all('.turn').length, 3); assert.match(log(g).join(' '), /Initiative: you \d+/);
});
test('a low roll of an enemy misses, and the log says so', () => {
  const g = fight('road_wolves', [1, 1, 1, 10, 10, 1]); g.S.fight.enemies.forEach(e => { e.hp = 40; }); move(g, 'miss'); assert.equal(g.S.hp, 60); assert.match(log(g).join(' '), /misses you/);
});
test('a stunned enemy loses one turn, and cannot be held for ever', () => {
  const g = fight('hollowed_one', [1, 10, 10], S => { S.perks.push('frostbind'); S.skills.arcana = 6; }); const e = g.S.fight.enemies[0]; e.hp = e.max = 60;
  const i = g.all('[data-f]').findIndex(b => /Frostbind/i.test(b.textContent)); assert.ok(i > -1, g.all('[data-f]').map(b => b.textContent).join('|'));
  const hp = g.S.hp; move(g, '+2', i); assert.equal(g.S.hp, hp, 'it lost its turn'); move(g, '+2', i); assert.ok(g.S.hp < hp, 'on its guard: it acts again');
});
test('tap an enemy to attack that one; the mark moves on when it falls', () => {
  const g = fight('road_wolves', [1, 1, 1, 10, 10, 1]); assert.equal(g.q('.foe.aim').dataset.foe, '0');
  g.q('[data-aim="1"]').click(); assert.equal(g.q('.foe.aim').dataset.foe, '1');
  g.S.fight.enemies[1].hp = 1; move(g, '+2');
  assert.equal(g.S.fight.enemies[0].hp, g.S.fight.enemies[0].max); assert.equal(g.S.fight.enemies[1].hp <= 0, true);
  assert.equal(g.q('.foe.aim').dataset.foe, '0', 'the last one standing still shows the mark'); move(g, '+2'); assert.ok(g.S.fight.enemies[0].hp < g.S.fight.enemies[0].max);
});
test('victory comes on the page of the fight: the enemies and the whole log stay, the moves go', () => {
  const g = fight('road_wolves', [1, 1, 1, 10, 10, 1]); g.S.fight.enemies.forEach(e => { e.hp = 1; }); move(g, '+2'); move(g, '+2');
  assert.ok(g.q('#victory')); assert.equal(g.all('.foe').length, 2); assert.equal(g.all('[data-f]').length, 0);
  assert.match(g.q('.main').textContent, /The fight begins/); assert.match(g.q('#repgo').textContent, /Go on|journey/);
  const xp = g.S.xp; g.q('[data-nav=hero]').click(); g.q('[data-nav=story]').click(); assert.ok(g.q('#victory')); assert.equal(g.S.xp, xp, 'rewarded once');
  const r = game({ 0: JSON.parse(JSON.stringify(g.S)) }); r.q('[data-load="0"]').click(); assert.ok(r.q('#victory'));
  g.q('#repgo').click(); assert.equal(g.S.fight, null); assert.equal(g.S.report, null); assert.deepEqual(g.errors, []);
});

test('Wolves on the Road: slipping past is not driving off; you can go back for them, and running away keeps them', () => {
  const g = at('icewood', 1, S => { quest(S, 'q_wolves'); S.skills.stealth = 6; });
  g.nextCards('+2').pick('Circle round them'); assert.equal(g.S.scene, 'shrine_a1'); assert.ok(!g.S.flags.wolves_cleared);
  g.at('town'); assert.ok(g.has('Go after the wolves')); g.pick('Go after the wolves'); g.pick('Draw your weapon');
  g.nextCards('+2'); g.all('[data-f]').find(b => /Run/.test(b.textContent)).click(); g.settle();
  assert.ok(!g.S.flags.wolves_cleared); assert.equal(g.S.quests.q_wolves, 'active'); g.S.pendingCity = false; g.at('town'); assert.ok(g.has('Go after the wolves'));
});
for (const [act, hub, watch] of [[1, 'town', 'watch_a1'], [2, 'square', 'watch'], [3, 'aftermath', 'watch_a3']])
  test(`Wolves on the Road can be finished in part ${act}`, () => {
    const g = at(hub, act, S => quest(S, 'q_wolves')); assert.ok(g.has('Go after the wolves'));
    g.at(watch, S => { S.flags.wolves_cleared = true; }); g.pick('Report: the Icewood road is clear'); assert.equal(g.S.quests.q_wolves, 'done');
  });
test('a save where the wolves were only slipped past gets them back, once', () => {
  const g = at('aftermath', 3, S => { quest(S, 'q_wolves'); S.flags.wolves_cleared = true; delete S.wolvesV; S.mem = { 'icewood#Circle round them, downwind': 1 }; });
  const r = g.reload(); assert.ok(!r.S.flags.wolves_cleared); assert.ok(r.has('Go after the wolves'));
});
test("The Fisherman's Daughter can be finished after you have been to the Seer, in every part", () => {
  let g = at('square', 2, S => { quest(S, 'q_ilvi'); S.flags.shrine_done = true; S.flags.wolves_cleared = true; S.decks.road = []; });
  g.pick('Look for Ilvi'); assert.equal(g.S.scene, 'shrine'); assert.match(g.q('#scroll').textContent, /Ilvi/); assert.ok(g.S.flags.ilvi_found);
  g.pick('Let Ilvi stay'); assert.equal(g.S.quests.q_ilvi, 'done');
  g = at('aftermath', 3, S => { quest(S, 'q_ilvi'); S.decks.road = []; }); g.pick('Look for Ilvi'); assert.equal(g.S.scene, 'shrine_a3'); g.pick('Let Ilvi stay'); assert.equal(g.S.quests.q_ilvi, 'done');
});
test("Lies's debt can be paid in every part", () => {
  for (const [act, sc] of [[1, 'mira_a1'], [2, 'mira'], [3, 'mira_a3']]) { const g = at(sc, act, S => { quest(S, 'q_lies'); S.gold = 40; }); g.pick("Pay Lies's debt"); assert.equal(g.S.quests.q_lies, 'done', sc); }
});
test("Greta's sled: always a way on, also after a lost track and running away", () => {
  const g = at('sled', 1, S => { quest(S, 'q_cask'); S.mem = { 'sled#Follow the tracks quietly': 1 }; }); assert.ok(g.has('Follow the boot prints'));
});
test('an attempt that ends in running away is offered again, without more test experience', () => {
  const g = at('quay', 1); g.nextCards('miss'); g.pick('Charm the doorman'); assert.ok(g.S.fight);
  g.nextCards('+2'); g.S.skills.stealth = 6; g.all('[data-f]').find(b => /Run/.test(b.textContent)).click(); g.settle(); g.at('quay');
  assert.ok(g.has('Charm the doorman')); const xp = g.S.xp; g.nextCards('miss'); g.pick('Charm the doorman'); assert.equal(g.S.xp, xp);
});

test('the way to the next chapter comes first, in its own colour, and unfinished tasks are named', () => {
  let g = at('aftermath', 3, S => quest(S, 'q_wolves')); const first = () => g.all('#app .choice')[0];
  assert.match(first().textContent, /Set out for Greyhold/); assert.ok(first().classList.contains('start'));
  assert.match((g.q('[data-nav=quests]').click(), g.q('main').textContent), /Set out for Greyhold/);
  g.at('farewell'); assert.match(first().textContent, /Begin the journey/); assert.ok(first().classList.contains('start')); assert.match(g.q('#scroll').textContent, /Not finished in Ysmund: Wolves on the Road/);
});
test('after chapter 2 the way on is marked too', () => {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle(); g.S.pendingCity = false;
  g.S.quests.q_hollow = 'done'; g.S.flags.outcome2 = 'The Sealed Deep'; g.S.flags.ch2_done = true; g.S.place = 'greyhold'; g.S.time = { day: 9, phase: 0 };
  for (const [sc, t] of [['c2_after', /Brann/], ['w_gh_mine', /what comes next/], ['w_saltmere', /Salt Exchange/]]) { if (sc === 'w_saltmere') g.S.place = 'saltmere'; g.at(sc); const c = g.all('#app .choice')[0]; assert.match(c.textContent, t, sc); assert.ok(c.classList.contains('start'), sc); }
  g.at('c2_after'); assert.ok(!/still being written/.test(g.q('#scroll').textContent));
});

test('the Pack shows as many places as it holds', () => {
  const g = game().start(); g.q('[data-nav=hero]').click(); const tab = g.all('button').find(b => /^Pack/.test(b.textContent.trim())); if (tab) tab.click();
  assert.equal(g.w.RULES.packSize, 24, 'World Bible'); assert.equal(g.all('.pcell').length, 24); assert.match(g.q('main').textContent, new RegExp(`/ ${g.w.RULES.packSize}`));
});
test('sleeping gives a Blessing only when you have none; a deck holds 3; old decks go back to the limit', () => {
  const g = at('kettle', 1, S => { S.flags.free_rooms = true; S.extra = []; }); const n = () => g.w.H.blessings(g.S);
  g.pick('Rest in your free room'); assert.equal(n(), 1); g.at('kettle'); g.pick('Rest in your free room'); assert.equal(n(), 1);
  for (let i = 0; i < 9; i++) g.w.H.addCard(g.S, 'blessing'); assert.equal(n(), 3);
  g.S.extra = Array(250).fill('blessing').concat('curse'); g.S.pile = g.S.pile.concat(Array(250).fill('blessing'));
  const r = g.reload(); assert.equal(r.w.H.blessings(r.S), 3); assert.ok(r.S.extra.includes('curse')); assert.ok(r.S.pile.length < 40);
});

test('one enemy from the start: no target mark; the turn order is its own line above the title', () => {
  const g = fight('hollowed_one', [1, 10, 10]); assert.equal(g.q('.foe.aim'), null); assert.equal(g.q('[data-aim]'), null);
  const main = g.q('.main'); assert.equal(main.firstElementChild.className, 'turns');
  assert.equal(g.all('.foe .lab').length >= 1, true, 'the line for young, scarred and so on is always there');
});
