// A test in a fight teaches the same lesson only once (GAME-FARM-01, GAME-FARM-02 in GAME-ISSUES.md; issues #109 and #110).
// Running, guarding and coming back stay as good as they were; only the endless experience is gone. Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

// Under Greyhold, chapter 2, with an empty event deck, so nothing else happens on the way.
function hero(o = { cls: 'fighter' }, setup) {
  const g = game().start(o).at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle(); g.w.RULES.variantChance = 0;
  const S = g.S; S.pendingCity = false; S.place = 'greyhold'; S.quests.q_hollow = 'active'; S.baseHp = S.hp = 500; if (setup) setup(S); return g;
}
const start = (g, scene, key) => { g.S.scene = scene; g.w.H.startFight(key); g.settle(); };
const move = (g, id, ...cards) => { if (cards.length) g.nextCards(...cards); const i = g.w.__ysmund.part.fightActions().findIndex(a => a.id === id); assert.ok(i > -1, id); g.q(`[data-f="${i}"]`).click(); for (const b of ['#flipcard', '#ckgo']) if (g.q(b)) g.q(b).click(); };
const gained = (g, f) => { const x = g.S.xp; f(); return g.S.xp - x; };
const run = g => { for (let i = 0; i < 9 && g.S.fight; i++) move(g, 'flee', '+2'); g.settle(); };

test('running from the same enemies again and again teaches you once; running itself still works every time', () => {
  const g = hero(), day = JSON.stringify(g.S.time); let total = 0;
  for (let n = 0; n < 10; n++) { start(g, 'c2_deep', 'c2_shades'); total += gained(g, () => run(g)); assert.equal(g.S.fight, null, 'away, try ' + (n + 1)); }
  assert.equal(total, 2); assert.equal(JSON.stringify(g.S.time), day);
  start(g, 'c2_descent', 'c2_crawlers'); assert.equal(gained(g, () => run(g)), 2, 'other enemies are a new lesson');
});

test('chapter 1, on foot: the doorman of the Sunken Quay is no school', () => {
  const g = game().start({ cls: 'rogue' }); g.S.baseHp = g.S.hp = 500; const x = g.S.xp;
  for (let n = 0; n < 10; n++) { g.at('quay'); g.pick('Fight your way in'); run(g); assert.equal(g.S.fight, null); }
  assert.equal(g.S.xp - x, 2); assert.ok(g.at('quay').has('Fight your way in'), 'and you may still fight him');
});

test('a way out that fails teaches you one thing too, and every try still makes the next one easier', () => {
  const g = hero(); start(g, 'c2_deep', 'c2_shades');
  assert.equal(gained(g, () => { move(g, 'flee', 'miss'); move(g, 'flee', 'miss'); }), 1); assert.equal(g.S.fight.fleeTries, 2);
  assert.equal(gained(g, () => run(g)), 0); assert.equal(g.S.fight, null);
});

test('guarding, rallying and scaring count once in a fight; guarding keeps protecting you', () => {
  const g = hero({ cls: 'fighter' }, S => { S.perks.push('brace', 'rally'); S.skills.arms = 5; }); start(g, 'c2_deep', 'c3_wardens');
  g.S.fight.enemies.forEach(e => { e.hp = e.max = 900; });
  assert.equal(gained(g, () => { for (let i = 0; i < 40; i++) move(g, 'brace', '+1'); }), 2);
  assert.ok(g.S.fight.log.filter(l => l.t === g.w.LANG.en.ui.guard).length >= 30, 'the guard went up every time');
  assert.equal(gained(g, () => { for (let i = 0; i < 5; i++) move(g, 'rally', '+1'); }), 2);
  assert.equal(gained(g, () => { for (let i = 0; i < 5; i++) move(g, 'intimidate', 'miss'); }), 1);
});

test('every attack still counts, a hit for 2 and a miss for 1, and winning gives 3', () => {
  const g = hero({ cls: 'fighter' }, S => { S.skills.arms = 5; }); start(g, 'c2_deep', 'ice_bear'); const e = g.S.fight.enemies[0]; e.hp = e.max = 60;
  assert.equal(gained(g, () => { for (const c of ['+1', 'miss', '+1', 'miss', '+1']) move(g, 'attack', c); }), 8);
  g.S.fight.enemies[0].hp = 1; assert.equal(gained(g, () => move(g, 'attack', '+1')), 5);
});

test('coming back after running or falling pays only for what is new; winning closes the meeting', () => {
  const g = hero({ cls: 'fighter' }, S => { S.skills.arms = 5; }); const big = () => g.S.fight.enemies.forEach(e => { e.hp = e.max = 90; });
  start(g, 'c2_deep', 'c2_shades'); big(); assert.equal(gained(g, () => { move(g, 'attack', '+1'); move(g, 'attack', '+1'); run(g); }), 6);
  start(g, 'c2_deep', 'c2_shades'); big(); assert.equal(gained(g, () => { for (let i = 0; i < 3; i++) move(g, 'attack', '+1'); }), 0, 'the same three lessons');
  assert.equal(gained(g, () => { move(g, 'attack', '+1'); move(g, 'attack', '+1'); }), 4, 'further than before');
  g.S.hp = 1; g.w.Math.random = () => 0.99; move(g, 'attack', '+1'); g.settle(); assert.equal(g.S.fight, null, 'you fell'); g.w.Math.random = () => 0.5;
  g.S.hp = 500; start(g, 'c2_deep', 'c2_shades'); big(); assert.equal(gained(g, () => { for (let i = 0; i < 6; i++) move(g, 'attack', '+1'); }), 0, 'after a fall too');
  g.S.fight.enemies.forEach(e => { e.hp = 1; }); while (g.S.fight && !g.S.fight.over) move(g, 'attack', '+1'); assert.deepEqual(Object.keys(g.S.lessons), []);
});

test('an event that comes round again is a new meeting', () => {
  const g = hero(), C = g.w.CHAPTERS.world, id = 'wv_rd_wolves' in C.scenes ? 'wv_rd_wolves' : Object.keys(C.scenes).find(k => /^wv_/.test(k) && (C.scenes[k].choices || []).some(c => c.fight));
  const key = C.scenes[id].choices.find(c => c.fight).fight; start(g, id, key); assert.equal(gained(g, () => run(g)), 2);
  start(g, id, key); assert.equal(gained(g, () => run(g)), 0, 'the same meeting');
  C.decks.testdeck = [id]; g.S.decks.testdeck = [id]; (g.S.tried = g.S.tried || {})[id + '#x'] = 1; assert.equal(g.w.H.drawEvent(g.S, 'testdeck'), id); assert.equal(g.S.tried[id + '#x'], undefined);
  start(g, id, key); assert.equal(gained(g, () => run(g)), 2);
});

test('closing the game in the middle of a move does not teach you anything twice', () => {
  let g = hero(); start(g, 'c2_deep', 'ice_bear'); const xp = g.S.xp; g.nextCards('+1'); g.q('[data-f="0"]').click(); g.q('#flipcard').click();
  for (let i = 0; i < 5; i++) { g = game({ 0: JSON.parse(g.w.localStorage.getItem('ysmund_slot_0')) }); g.q('[data-load="0"]').click(); assert.ok(g.S.fight); assert.equal(g.S.xp, xp); }
  g.q('#ckgo').click(); assert.equal(g.S.xp, xp + 2);
});

test('a card you change counts as it ends, once', () => {
  const g = hero({ cls: 'fighter' }, S => { S.perks.push('spark_core'); }); g.w.RULES.perks.spark_core = { type: 'passive', fx: { passive: { sparkCore: true } } };
  start(g, 'c2_deep', 'ice_bear'); const x = g.S.xp; g.nextCards('miss'); g.q('[data-f="0"]').click(); g.q('#flipcard').click(); assert.ok(g.q('#cspark')); g.q('#cspark').click(); assert.equal(g.S.xp, x); g.q('#ckgo').click(); assert.equal(g.S.xp, x + 2);
});

test('a fight saved before this rule goes on as it was', () => {
  const g = hero(); start(g, 'c2_deep', 'c2_shades'); for (const k of ['scene', 'learned', 'taught']) delete g.S.fight[k]; delete g.S.lessons;
  assert.equal(gained(g, () => run(g)), 2); assert.deepEqual(g.errors, []);
});

test('Intimidate scares off one enemy, the weakest; the more there are, the harder; Spark Core does not help', () => {
  const g = hero({ cls: 'fighter' }, S => { S.skills.intimidation = 9; S.perks.push('spark_core'); }); start(g, 'c2_deep', 'c3_wardens'); const P = g.w.__ysmund.part, F = g.S.fight, n = F.enemies.length;
  assert.ok(n > 1); F.enemies.forEach((e, i) => { e.hp = e.max = 40 + i; });
  const dc = () => P.actionDc(P.fightActions().find(a => a.id === 'intimidate')), most = dc();
  g.nextCards('-1'); g.q(`[data-f="${P.fightActions().findIndex(a => a.id === 'intimidate')}"]`).click(); g.q('#flipcard').click(); assert.equal(g.q('#cspark'), null); g.q('#ckgo').click(); g.settle();
  assert.deepEqual(F.enemies.map(e => e.hp > 0), F.enemies.map((e, i) => i > 0), 'only the weakest ran'); assert.equal(dc(), most - 1);
});

test('the highest roll of an enemy is a hard blow, for double damage; an ordinary enemy from level 4 on hits harder, a boss does not', () => {
  const g = hero(), P = g.w.__ysmund.part, R = g.w.RULES, blow = roll => { start(g, 'c2_deep', 'ice_bear'); g.S.conditions = {}; g.S.gear = {}; const e = g.S.fight.enemies[0]; e.hp = e.max = 900; const hp = g.S.hp; g.w.Math.random = () => roll; move(g, 'attack', 'miss'); const t = g.S.fight.log.map(l => l.t).join(' '); return { lost: hp - g.S.hp, dmg: e.dmg, t }; };
  const plain = blow(0.85), hard = blow(0.99);
  assert.equal(plain.lost, plain.dmg); assert.doesNotMatch(plain.t, /hard blow/); assert.equal(hard.lost, hard.dmg * R.combat.hardBlow); assert.match(hard.t, /A hard blow!/);
  const at = lv => { g.S.level = lv; g.S.place = 'ysmund'; g.S.gear = {}; g.w.H.startFight('night_hollow'); assert.equal(g.S.fight.lv, lv); return g.S.fight.enemies[0].dmg; };
  assert.equal(at(4) - at(3), R.scale.tough.dmg);
});

test('the Fate Deck: twenty cards, as many good as bad, and two that miss', () => {
  const D = game().start().w.RULES.deck, n = c => D.filter(x => x === c).length;
  assert.equal(D.length, 20); assert.equal(n('miss'), 2); assert.equal(n('+1'), n('-1')); assert.equal(n('+2'), n('-2'));
});
