// What a hero counts for the logbook (dashboard/): tests per ability, lost fights, profit per good and per town.
// Only game words and numbers, in S.stats; private.numbers() takes them from the save. Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');
const flip = g => g.q('#flipcard').click(), next = g => g.q('#ckgo').click();

test('a hero counts tests per ability, the fights it loses, and trade profit per good and town', () => {
  const g = game().start({ bg: 'thief' }).at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle();
  const S = g.S; S.place = 'ysmund'; S.time.phase = 0;
  // A stealth test that works, then one that does not.
  g.at('w_ysmund'); g.nextCards('+2').pick('Pick a pocket'); g.at('w_ysmund'); g.nextCards('miss').pick('Pick a pocket');
  assert.equal(S.stats.testsBy.stealth, 2); assert.equal(S.stats.passedBy.stealth, 1);
  // Selling at a profit, and at a loss (a loss counts as nothing).
  S.cart.goods.furs = 2; S.cart.cost.furs = 1; g.w.H.trade.sell('saltmere', 'furs', 2);
  assert.ok(S.stats.profitBy.furs > 0); assert.equal(S.stats.soldAt.saltmere, S.stats.profitBy.furs);
  const before = S.stats.profitBy.furs; S.cart.goods.furs = 1; S.cart.cost.furs = 999; g.w.H.trade.sell('saltmere', 'furs', 1); assert.equal(S.stats.profitBy.furs, before);
  // A lost fight.
  S.scene = 'w_greyhold'; g.w.H.startFight('c2_shades'); g.settle(); S.hp = 1; g.w.Math.random = () => 0.99;
  for (let i = 0; i < 9 && S.fight; i++) { g.nextCards('miss'); g.q('[data-f="0"]').click(); flip(g); next(g); }
  assert.equal(S.stats.lostTo.c2_shades, 1);
});
