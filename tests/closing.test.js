// Closing the game at any moment and opening it again: you go on where you were. Nothing is lost, nothing is skipped and
// nothing happens twice. A phone closes games in the background all the time. Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');
const saved = g => JSON.parse(g.w.localStorage.getItem('ysmund_slot_0'));
const reopen = g => { const h = game({ 0: saved(g) }); h.w.RULES.variantChance = 0; h.q('[data-load="0"]').click(); return h; };
function hero(o = { cls: 'rogue' }, setup) {
  const g = game().start(o).at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle(); g.w.RULES.variantChance = 0;
  Object.assign(g.S, { pendingCity: false, place: 'greyhold', hp: 60, baseHp: 60 }); g.S.quests.q_hollow = 'active'; g.S.flags.doran_told = true; if (setup) setup(g.S); return g;
}
const click = (g, re) => { const b = g.all('#app .choice, #app .evopt').find(x => re.test(x.textContent)); assert.ok(b, String(re) + ' in ' + g.choices()); b.click(); };
const flip = g => g.q('#flipcard').click(), next = g => g.q('#ckgo').click(), on = g => g.q('#cont').click();
// Everything about a hero, but for the clock and what opening a journal tidies up: an empty pile is shuffled, a list is made.
const facts = g => { const { sessionStart, played, lastAt, version, cured, pile, needShuffle, ...s } = JSON.parse(JSON.stringify(g.S)); return s; };

test('a test in the story waits for you, with the same card: before you turn it and after', () => {
  let g = hero().at('c2_deep'); g.nextCards('+2'); click(g, /Call Pell/); const card = g.S.tests[0].r.card, xp = g.S.xp;
  g = reopen(g); assert.ok(g.q('#flipcard')); assert.equal(g.q('#ckgo'), null, 'not turned yet'); assert.equal(g.S.tests[0].r.card, card); flip(g);
  g = reopen(g); assert.ok(g.q('#ckgo'), 'still turned'); assert.equal(g.S.tests.length, 1); next(g);
  assert.match(g.q('#app').textContent, /Pell wakes/); assert.equal(g.S.flags.pell_saved, true); assert.equal(g.S.xp, xp + 2 + 4); on(g); g.settle(); assert.equal(g.S.scene, 'c2_vault');
});

test('an outcome waits for you, and then goes where it was going: on, or into a fight', () => {
  let g = hero().at('c2_deep'); g.nextCards('+2'); click(g, /Call Pell/); flip(g); next(g); const was = facts(g);
  g = reopen(g); assert.match(g.q('#app').textContent, /Pell wakes/); assert.match(g.q('#app').textContent, /success/); assert.deepEqual(facts(g), was, 'nothing happens twice'); g = reopen(reopen(g)); on(g); g.settle(); assert.equal(g.S.scene, 'c2_vault'); assert.equal(g.S.step, null);
  g = hero().at('c2_deep'); g.nextCards('miss'); click(g, /Call Pell/); flip(g); next(g); g = reopen(g); on(g); g.settle(); assert.equal(g.S.fight.key, 'c2_shades', 'a fight you cannot close away');
});

test('a move in a fight waits for you: the same card, the same enemy, and it counts once', () => {
  let g = hero({ cls: 'fighter' }); g.S.scene = 'c2_deep'; g.w.H.startFight('ice_bear'); g.settle(); const hp = g.S.fight.enemies[0].hp, xp = g.S.xp;
  g.nextCards('+1'); g.q('[data-f="0"]').click(); g = reopen(g); flip(g); g = reopen(g); assert.equal(g.S.fight.enemies[0].hp, hp); assert.equal(g.S.xp, xp); next(g);
  assert.ok(g.S.fight.enemies[0].hp < hp); assert.equal(g.S.xp, xp + 2); assert.equal(g.S.fight.round, 2); assert.equal(g.S.tests.length, 0); const now = facts(g); assert.deepEqual(facts(reopen(g)).fight.enemies, now.fight.enemies);
});

test('away from a fight and on the road: you arrive', () => {
  let g = hero({ cls: 'fighter' }); g.S.scene = 'c2_deep'; g.w.H.startFight('c2_shades'); g.settle(); g.nextCards('+2'); const i = g.w.__ysmund.part.fightActions().findIndex(a => a.id === 'flee'); g.q(`[data-f="${i}"]`).click(); flip(g); next(g);
  g = reopen(g); assert.ok(g.q('#cont')); on(g); g.settle(); assert.equal(g.S.scene, 'w_greyhold');
  g = hero(); g.at('w_greyhold'); g.w.Math.random = () => 0.99; g.w.__ysmund.part.travel('ysmund'); assert.equal(g.S.scene, 'w_travel'); g = reopen(g); assert.ok(g.q('#cont')); on(g); assert.equal(g.S.scene, 'w_ysmund'); assert.ok(g.choices().length);
});

test('a journal that was stuck on the road by an older version is put back in town', () => {
  const g = hero(); const s = saved(g); s.scene = 'w_travel'; s.place = 'greyhold'; delete s.step; delete s.tests; const h = game({ 0: s }); h.q('[data-load="0"]').click(); h.settle(); assert.equal(h.S.scene, 'w_greyhold'); assert.ok(h.choices().length);
});

test('opening a journal is not arriving again: no gold, no experience, no second fall', () => {
  for (const id of ['cellar_end', 'camp_peace', 'ko']) {
    let g = game().start({ cls: 'fighter' }); g.w.CHAPTERS[1].scenes.square.choices.unshift({ t: 'Go there', repeat: true, go: id }); g.at('square'); g.pick('Go there'); assert.equal(g.S.scene, id); const was = facts(g); for (let i = 0; i < 3; i++) g = reopen(g); assert.deepEqual(facts(g), was, id);
  }
  let g = hero(); g.S.scene = 'w_greyhold'; g.w.H.startFight('c2_shades'); g.settle(); g.S.hp = 1; g.w.Math.random = () => 0.99; for (let i = 0; i < 9 && g.S.fight; i++) { g.nextCards('miss'); g.q('[data-f="0"]').click(); flip(g); next(g); }
  assert.equal(g.S.scene, 'ko'); const was = facts(g); assert.deepEqual(facts(reopen(reopen(g))), was);
});

test('crafting: the ingredients are in the pot, and the stew is there when you come back', () => {
  let g = hero(); g.S.place = 'ysmund'; g.S.flags.craft_open = true; g.S.skills.survival = 3; g.at('w_ysmund'); g.w.H.learn(g.S, 'fish_stew'); g.w.H.giveMat(g.S, 'cod', 4); g.w.H.giveMat(g.S, 'salt', 2); g.pick('Cook and craft'); g.make('fish_stew');
  const had = g.S.items.fish_stew || 0, xp = g.S.xp; g.nextCards('+2'); g.q('#crgo').click(); const cod = JSON.stringify(g.S.mats); g = reopen(g); flip(g); g.settle();
  assert.ok(g.S.items.fish_stew > had); assert.equal(JSON.stringify(g.S.mats), cod); assert.equal(g.S.xp, xp + 3); assert.deepEqual(g.errors, []);
});

test('looking in your pack in the middle of a test, taking something apart and repairing your cart there, loses neither test', () => {
  const g = hero(); g.w.H.giveMat(g.S, 'cod', 1); g.at('c2_deep'); g.nextCards('+2'); click(g, /Call Pell/);
  g.q('[data-nav=hero]').click(); g.S.items.lockpicks = 1; g.w.eval('takeApart')('lockpicks'); assert.ok(!g.S.items.lockpicks); assert.equal(g.S.tests.length, 1, 'taking apart is no test: the one of the story waits');
  const H = g.w.H; H.damageCart(g.S); H.giveMat(g.S, 'iron_ore', 1); H.giveMat(g.S, 'pine_resin', 1); (g.q('[data-nav=caravan]').click(), g.q('[data-ctab=cart]').click()); g.q('#cvrepair').click(); assert.equal(g.S.tests.length, 2); flip(g); next(g); assert.equal(g.S.tests.length, 1);
  g.q('[data-nav=story]').click(); assert.ok(g.q('#flipcard')); flip(g); next(g); assert.equal(g.S.flags.pell_saved, true);
});

test('news stays until you have read it', () => {
  let g = hero(); g.at('w_greyhold'); g.S.notes = ['<p>First letter</p>', '<p>Second letter</p>']; g.q('[data-nav=hero]').click(); g.q('[data-nav=story]').click(); assert.match(g.q('#app').textContent, /First letter/);
  g = reopen(g); assert.match(g.q('#app').textContent, /First letter/); on(g); assert.match(g.q('#app').textContent, /Second letter/); g = reopen(g); on(g); assert.equal(g.S.notes.length, 0); assert.ok(g.choices().length);
});

test('a new level waits too, and an update that takes a choice away does not trap you', () => {
  let g = hero().at('c2_deep'); g.S.xp = g.w.eval('xpForLevel')(g.S.level + 1) - 1; g.nextCards('+2'); click(g, /Call Pell/); flip(g); next(g); g = reopen(g); assert.ok(g.S.pendingLevel > 0); g.settle(); if (g.q('#cont')) on(g); g.settle(); assert.equal(g.S.scene, 'c2_vault');
  g = hero().at('c2_deep'); click(g, /Call Pell/); const s = saved(g); s.tests[0].p.at.key = 'c2_deep#An old text'; s.mem['c2_deep#An old text'] = 1; const h = game({ 0: s }); h.q('[data-load="0"]').click(); assert.equal(h.S.tests.length, 0); assert.equal(h.S.mem['c2_deep#An old text'], undefined); assert.ok(h.choices().length); assert.deepEqual(h.errors, []);
});

test('people for hire, market news and delivery jobs stay the same: opening the game again is no new roll', () => {
  const g = hero(), H = g.w.H; g.S.place = 'ysmund'; g.at('w_ysmund'); g.S.known = { ysmund: 1, greyhold: 1, camp: 1 }; g.w.eval('save')();
  const names = H.hires(g.S, 'ysmund').map(m => m.name + m.role).join(), m = JSON.stringify(g.w.H.trade.market('ysmund')), job = JSON.stringify(g.w.H.trade.offerAt('ysmund')); assert.ok(names.length && job !== 'null');
  for (let i = 0; i < 3; i++) { const h = reopen(g); assert.equal(h.w.H.hires(h.S, 'ysmund').map(x => x.name + x.role).join(), names); assert.equal(JSON.stringify(h.w.H.trade.market('ysmund')), m); assert.equal(JSON.stringify(h.w.H.trade.offerAt('ysmund')), job); }
});
