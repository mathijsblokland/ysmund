// Running away and tests in a fight that were out of reach.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');
function fight(o, key = 'c3_wardens') {
  const g = game().start(o).at('chapter_end', S => { S.flags.outcome = 'The True Light'; });
  g.q('#toworld').click(); g.settle(); g.S.pendingCity = false; g.at('w_ysmund'); g.w.RULES.variantChance = 0;
  g.w.H.startFight(key); g.settle(); return g;
}
const btn = (g, re) => g.all('button.act').find(b => re.test(b.textContent));

test('Run for it uses your best of Stealth and Survival, and is never above that skill +1', () => {
  const g = fight({ cls: 'fighter' }); g.S.skills.stealth = 0; g.S.skills.survival = 2;
  g.S.fight.enemies.forEach(e => { e.dc = 9; });
  g.q('[data-nav=story]').click();
  const run = btn(g, /Run for it/); assert.ok(run, 'the run button');
  assert.match(run.textContent, /Survival 2 vs 3/);
});

test('every try that fails makes the next one easier', () => {
  const g = fight({ cls: 'fighter' }); g.S.skills.stealth = 0; g.S.skills.survival = 0;
  g.S.fight.enemies.forEach(e => { e.dc = 9; });
  const a = { id: 'flee', skill: 'stealth' };
  assert.equal(g.w.__ysmund.part.actionDc(a), 1);
  g.S.fight.fleeTries = 1; assert.equal(g.w.__ysmund.part.actionDc(a), 0);
  g.S.fight.fleeTries = 5; assert.equal(g.w.__ysmund.part.actionDc(a), 0, 'never below 0');
});

test('an attack is never harder than your skill +2', () => {
  const g = fight({ cls: 'fighter' }); g.S.skills.arms = 1;
  g.S.fight.enemies.forEach(e => { e.dc = 8; });
  assert.equal(g.w.__ysmund.part.actionDc({ id: 'attack', skill: 'arms' }), g.w.eval('skill')(g.S, 'arms', true) + 2);
  g.S.fight.enemies.forEach(e => { e.dc = 2; });
  assert.equal(g.w.__ysmund.part.actionDc({ id: 'attack', skill: 'arms' }), 2, 'an easy enemy stays easy');
});

test('a test in the story is never above your skill +2, and the choice shows that', () => {
  const g = game().start({ cls: 'fighter' }); g.S.skills.lore = 0;
  const c = { t: 'Read the runes', check: ['lore', 5] };
  const want = g.w.eval('skill')(g.S, 'lore') + g.w.RULES.combat.reach;
  assert.equal(g.w.eval('storyDc')(c), Math.min(5, want));
  assert.equal(g.w.eval('storyDc')({ check: ['lore', 1] }), 1, 'an easy test stays easy');
});

test('stories grow with your level in the open world; work you can repeat does not, and chapter 1 does not', () => {
  const g = game().start({ cls: 'fighter' }); g.S.skills.lore = 9; const dc = o => g.w.eval('storyDc')(Object.assign({ check: ['lore', 3] }, o));
  g.S.level = 10; assert.equal(dc(), 3, 'chapter 1');
  g.S.world = true; for (const [l, d] of [[1, 3], [3, 3], [4, 4], [7, 5], [10, 6], [15, 6]]) { g.S.level = l; assert.equal(dc(), d, 'level ' + l); }
  assert.equal(dc({ repeat: true }), 3); assert.equal(dc({ cooldown: 3 }), 3); assert.equal(dc({ noReach: true }), 3);
  const at = n => { g.S.skills.lore = n; return [g.w.eval('skill')(g.S, 'lore'), dc()]; };
  for (const n of [0, 1, 3, 4, 5, 6, 9]) { const [mine, d] = at(n); assert.equal(d, Math.min(mine + 2, Math.max(3, Math.min(6, mine - 1))), 'ability ' + mine); }
  assert.ok(at(3)[1] === 3, 'what you are weak at does not get harder');
});

test('a failed test hurts more at a higher level, the story says the same number, and the extra never knocks you down', () => {
  const g = game().start({ cls: 'fighter' }).at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle(); g.S.pendingCity = false;
  const choice = { t: 'Jump', check: ['stealth', 9], ok: { txt: 'ok', go: 't_fall' }, fail: { txt: 'You fall. <b>−3 health.</b>', fx: S => { S.hp -= 3; }, go: 't_fall' } };
  const fall = (level, hp, more) => {
    g.w.CHAPTERS.world.scenes.t_fall = { title: 'T', text: '<p>.</p>', choices: [Object.assign({}, choice, more)] };
    g.at('t_fall', S => { Object.assign(S, { level, baseHp: 60, hp, mem: {}, inter: null, step: null }); });
    g.nextCards('miss'); g.q('#app [data-c]').click(); g.q('#flipcard').click(); g.q('#ckgo').click();
    const said = +g.S.inter.match(/−(\d+) health/)[1], lost = hp - g.S.hp; assert.equal(said, lost, 'the text and the loss'); g.settle(); return lost;
  };
  assert.equal(fall(3, 30), 3); assert.equal(fall(4, 30), 4); assert.equal(fall(10, 30), 6); assert.equal(fall(10, 5), 4, 'one health left'); assert.equal(fall(10, 30, { repeat: true }), 3, 'work stays as it is');
});

test('the Restless Barrow has its own, easier shades', () => {
  const g = game(); const E = g.w.RULES.enemies;
  assert.deepEqual([...g.w.THREATS.barrow.enemies], ['barrow_shade', 'barrow_shade']);
  assert.ok(E.barrow_shade.dc < E.hollowed.dc);
});
