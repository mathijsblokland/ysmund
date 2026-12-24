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
  assert.equal(g.w.eval('actionDc')(a), 1);
  g.S.fight.fleeTries = 1; assert.equal(g.w.eval('actionDc')(a), 0);
  g.S.fight.fleeTries = 5; assert.equal(g.w.eval('actionDc')(a), 0, 'never below 0');
});

test('an attack is never harder than your skill +2', () => {
  const g = fight({ cls: 'fighter' }); g.S.skills.arms = 1;
  g.S.fight.enemies.forEach(e => { e.dc = 8; });
  assert.equal(g.w.eval('actionDc')({ id: 'attack', skill: 'arms' }), g.w.eval('skill')(g.S, 'arms', true) + 2);
  g.S.fight.enemies.forEach(e => { e.dc = 2; });
  assert.equal(g.w.eval('actionDc')({ id: 'attack', skill: 'arms' }), 2, 'an easy enemy stays easy');
});
