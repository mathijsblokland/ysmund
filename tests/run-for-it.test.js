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

test('the Restless Barrow has its own, easier shades', () => {
  const g = game(); const E = g.w.RULES.enemies;
  assert.deepEqual([...g.w.THREATS.barrow.enemies], ['barrow_shade', 'barrow_shade']);
  assert.ok(E.barrow_shade.dc < E.hollowed.dc);
});
