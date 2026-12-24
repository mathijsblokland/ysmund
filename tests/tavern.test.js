// Games at the inns (data/tavern.js): the drinking contest at the Frozen Kettle.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');
function kettle(o) {
  const g = game().start(o).at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = 100; });
  g.q('#toworld').click(); g.settle(); g.S.pendingCity = false; g.at('w_ys_kettle'); return g;
}
const text = g => g.q('#app').textContent.replace(/\s+/g, ' ');
const cont = g => { for (let i = 0; i < 4 && !g.q('[data-c]'); i++) { const b = g.q('#app button'); if (!b) break; b.click(); g.settle(); } };
const stake = (g, n) => { g.pick('Join the drinking contest'); g.pick(`Put down ${n} crowns`); };

test('the Frozen Kettle has a drinking contest; the stake goes on the table', () => {
  const g = kettle(); stake(g, 15);
  assert.equal(g.S.gold, 85); assert.equal(g.S.scene, 'w_drink_round'); assert.equal(g.S.drink.rivalSk, 2);
  assert.match(text(g), /Survival/); assert.match(text(g), /At stake: 30 crowns/);
});

test('you win when the rival cannot finish: both stakes, a win in the stats', () => {
  const g = kettle(); stake(g, 5); g.w.TAVERN.rivalDrinks = () => false;
  g.w.H.setDeck && 0; g.S.pile = ['+2']; g.S.needShuffle = false;
  g.pick('Drink'); cont(g);
  assert.equal(g.S.scene, 'w_drink_end'); assert.equal(g.S.gold, 105); assert.equal(g.S.stats.drinkWins, 1);
  assert.equal(g.S.drinks, 1, 'still a little blurred at the table');
  assert.ok(g.q('.drunkrim.d1'));
  g.pick('Back to the bar'); assert.equal(g.S.drinks, 0); assert.equal(g.q('.drunkrim'), null);
});

test('every drink blurs more; after many you black out and wake up with a hangover', () => {
  const g = kettle(); stake(g, 30); g.w.TAVERN.rivalDrinks = () => true;
  for (let i = 0; i < 3; i++) { g.S.pile = ['x2']; g.S.needShuffle = false; g.pick('Drink'); cont(g); }
  assert.equal(g.S.drinks, 3, 'drinks'); assert.ok(g.q('.drunkrim.d3'), 'blur 3'); assert.ok(g.q('.screen.sway'), 'sway');
  const day = g.S.time.day;
  g.S.pile = ['miss']; g.S.needShuffle = false; g.pick('Drink'); cont(g);
  assert.equal(g.S.scene, 'w_drink_out'); assert.ok(g.q('.blackout #wake'), 'blackout');
  g.q('#wake').click(); g.settle();
  assert.equal(g.S.scene, 'w_drink_morning'); assert.equal(g.S.drinks, 0);
  assert.ok(g.S.conditions.hungover, 'hungover'); assert.ok(g.S.time.day > day, 'next day'); assert.equal(g.S.gold, 70);
  assert.ok(g.q('.screen.fx-hangover'), 'hangover rim');
});

test('lose early: no blackout, no hangover', () => {
  const g = kettle(); stake(g, 5); g.S.pile = ['miss']; g.S.needShuffle = false; g.pick('Drink'); cont(g);
  assert.equal(g.S.scene, 'w_drink_end'); assert.ok(!g.S.conditions.hungover); assert.match(text(g), /−5 crowns/);
});

test('at most three games in one inn on one day, and no xp for them', () => {
  const g = kettle(); const xp = g.S.xp;
  for (let i = 0; i < 3; i++) { stake(g, 5); g.S.pile = ['miss']; g.S.needShuffle = false; g.pick('Drink'); cont(g); g.pick('Back to the bar'); }
  assert.equal(g.S.xp, xp);
  g.pick('Join the drinking contest');
  assert.ok(g.all('button[data-c]').filter(b => /Put down/.test(b.textContent)).every(b => b.disabled));
  assert.match(text(g), /seen enough of you/);
});

test('a Rimeborn holds their drink better', () => {
  const g = kettle({ race: 'rimeborn' }); stake(g, 5);
  const c = g.w.CHAPTERS.world.scenes.w_drink_round.choices[0];
  assert.equal(c.bonus(g.S), 1);
});
