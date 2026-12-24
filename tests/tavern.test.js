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
  const g = kettle(); stake(g, 10);
  assert.equal(g.S.gold, 90); assert.equal(g.S.scene, 'w_drink_round'); assert.equal(g.S.drink.rivalSk, 2);
  assert.match(text(g), /Survival/); assert.match(text(g), /At stake: 20 crowns/);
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
  const g = kettle(); stake(g, 20); g.w.TAVERN.rivalDrinks = () => true;
  for (let i = 0; i < 3; i++) { g.S.pile = ['x2']; g.S.needShuffle = false; g.pick('Drink'); cont(g); }
  assert.equal(g.S.drinks, 3, 'drinks'); assert.ok(g.q('.drunkrim.d3'), 'blur 3'); assert.ok(g.q('.screen.sway'), 'sway');
  const day = g.S.time.day;
  g.S.pile = ['miss']; g.S.needShuffle = false; g.pick('Drink'); cont(g);
  assert.equal(g.S.scene, 'w_drink_out'); assert.ok(g.q('.blackout #wake'), 'blackout');
  g.q('#wake').click(); g.settle();
  assert.equal(g.S.scene, 'w_drink_morning'); assert.equal(g.S.drinks, 0);
  assert.ok(g.S.conditions.hungover, 'hungover'); assert.ok(g.S.time.day > day, 'next day'); assert.equal(g.S.gold, 80);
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

function inn(place, scene, o) {
  const g = game().start(o).at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = 100; });
  g.q('#toworld').click(); g.settle(); g.S.pendingCity = false; g.S.place = place; g.at(scene); return g;
}
const card = (g, c) => { g.S.pile = [c]; g.S.needShuffle = false; };

test("Goblin's Eye: three throws, you choose the ring; the eye is never made easier", () => {
  const g = inn('greyhold', 'w_gh_inn', { cls: 'ranger' }); g.pick("Play Goblin's Eye at the back"); g.pick('Put down 5 crowns');
  g.w.TAVERN.rivalCard = () => false;
  const eye = g.all('button[data-c]').find(b => /goblin's eye/.test(b.textContent));
  assert.match(eye.textContent, /vs 7/, 'the eye keeps 7');
  card(g, '+2'); g.pick('Aim for the outer ring (worth 1)'); cont(g);
  card(g, '+2'); g.pick('Aim for the inner ring (worth 2)'); cont(g);
  card(g, 'miss'); g.pick("Aim for the goblin's eye (worth 4)"); cont(g);
  assert.equal(g.S.scene, 'w_game_end'); assert.equal(g.S.gold, 105); assert.match(text(g), /\+5 crowns/);
});

test("Dragon's Dice: a bet, the first die, then the second", () => {
  const g = inn('saltmere', 'w_sm_tavern'); g.pick("Sit down at the Dragon's Dice table"); g.pick('Put down 10 crowns');
  let n = 0; g.w.Math.random = () => [0.5, 0.0][n++ % 2];   // 4, then 1: five, low
  g.pick('Bet on low (2 to 6)'); assert.match(text(g), /first die stops on 4/);
  g.pick('Let it roll'); cont(g);
  assert.equal(g.S.scene, 'w_game_end'); assert.equal(g.S.gold, 110);
});

test("Dragon's Dice: caught with a loaded die costs the stake, the Merchants' goodwill and the table", () => {
  const g = inn('saltmere', 'w_sm_tavern'); const rep = g.S.rep.merchants || 0;
  g.pick("Sit down at the Dragon's Dice table"); g.pick('Put down 5 crowns');
  card(g, 'miss'); g.pick('Swap in a loaded die'); cont(g);
  assert.equal(g.S.gold, 95); assert.equal(g.S.rep.merchants, rep - 1); assert.equal(g.w.TAVERN.played(g.S), 3);
});

test('arm wrestling: best of three, and a stare that loosens their grip', () => {
  const g = inn('camp', 'w_camp_fire', { cls: 'fighter' }); g.pick('Arm-wrestle a hunter'); g.pick('Put down 20 crowns');
  card(g, '+2'); g.pick('Stare them down first'); cont(g);
  assert.equal(g.S.game.grip, -1);
  card(g, '+2'); g.pick('Wrestle'); cont(g); card(g, 'miss'); g.pick('Wrestle'); cont(g); card(g, '+2'); g.pick('Wrestle'); cont(g);
  assert.equal(g.S.scene, 'w_game_end'); assert.equal(g.S.gold, 120); assert.equal(g.S.stats.tavernWins, 1);
});
