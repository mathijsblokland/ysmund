// A craft for every class, class work, and gear that never works against the one who wears it.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');
function world(cls) {
  const g = game().start({ cls }).at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = 50; });
  g.q('#toworld').click(); g.settle(); g.S.pendingCity = false; g.S.flags.craft_open = true; g.at('w_ysmund'); return g;
}
const CLASSES = ['fighter', 'mage', 'rogue', 'ranger', 'alchemist'];

test('every class has two pieces of class work, known from the start and by nobody else', () => {
  for (const cls of CLASSES) { const g = world(cls), C = g.w.CRAFT.recipes;
    const mine = Object.keys(C).filter(r => C[r].cls === cls); assert.equal(mine.length, 2, cls);
    for (const r in C) if (C[r].cls) { assert.equal(g.w.H.knows(g.S, r), C[r].cls === cls, cls + ' ' + r); assert.equal(g.w.H.learn(g.S, r), false);
      assert.ok(g.w.RULES.items[C[r].makes], r); assert.notEqual(g.w.H.iname(r), r, 'a name for ' + r); } }
});

test('your own craft uses your own ability', () => {
  for (const [cls, r, sk] of [['fighter', 'lockpicks', 'arms'], ['ranger', 'hunters_snare', 'survival'], ['rogue', 'lockpicks', 'stealth'], ['rogue', 'iron_spikes', 'craft'], ['mage', 'lockpicks', 'craft'], ['mage', 'ember_rune', 'arcana'], ['alchemist', 'firepot', 'craft']])
    assert.equal(world(cls).w.H.craftSkill(r), sk, cls + ' ' + r);
  const g = world('fighter'); g.S.skills.craft = 9; assert.equal(g.w.H.craftSkill('lockpicks'), 'craft', 'the better of the two');
});

test('a fighter forges a spiked shield with Arms, and Steady Hand helps', () => {
  const g = world('fighter'); g.w.H.giveMat(g.S, 'iron_bar', 2); g.w.H.giveMat(g.S, 'cured_leather', 1);
  g.pick('Cook and craft'); g.q('[data-st=forge]').click(); g.make('spiked_shield');
  const n = () => +g.q('#crgo').textContent.match(/Arms (\d+) vs 3/)[1], a = n();
  assert.match(g.q('main').textContent, /own work: you use Arms/);
  g.S.perks.push('steady_hand'); g.q('#crlist').click(); g.make('spiked_shield'); assert.equal(n(), a + 1);
  g.nextCards('0'); g.q('#crgo').click(); g.settle(); assert.equal(Object.keys(g.S.items).filter(k => k.split('~')[0] === 'spiked_shield').length, 1, 'one shield, of whatever quality');
});

test('the Recipe Book shows the work of other classes as theirs', () => {
  const g = world('mage'); g.pick('Cook and craft'); g.q('#crbook').click(); g.q('[data-bk=smithing]').click();
  assert.match(g.q('main').textContent, /Oathblade\s*Fighter work: nobody else can make this/);
});

test('enemies grow only with gear that helps your class', () => {
  const lv = (cls, gear) => { const g = world(cls); Object.assign(g.S.gear, gear); g.S.level = 9; g.w.RULES.variantChance = 0; g.w.H.startFight('c3_wardens'); return g.S.fight.enemies[0].max; };
  assert.equal(lv('mage', { main: 'steel_sword', body: 'wool_robes' }), lv('mage', {}), 'a sword does nothing for a mage');
  assert.ok(lv('fighter', { main: 'oathblade' }) > lv('fighter', {}));
});
