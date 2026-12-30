const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');
test('#111 repeated mine descent costs time and cannot farm XP', (t) => {
  const g = game(null, { random: require('./apf/player').random(108005) })
    .start()
    .at('chapter_end', (s) => {
      s.flags.outcome = 'The True Light';
    });
  t.after(() => g.w.close());
  g.q('#toworld').click();
  g.settle();
  Object.assign(g.S, { place: 'greyhold', pendingCity: false });
  g.at('w_gh_mine');
  g.pick('Ask Brann about the new seam');
  g.pick('Promise Brann');
  g.pick('Side with the clan');
  const mouth = g.S.scene,
    clock = () => g.S.time.day * 4 + g.S.time.phase;
  for (let i = 0; i < 5; i++) {
    g.at(mouth);
    const xp = g.S.xp,
      before = clock();
    g.pick('Go down into the Hollow');
    g.pick('Climb back up to Greyhold');
    assert.equal(g.S.scene, 'w_greyhold');
    assert.ok(clock() > before);
    if (i) assert.equal(g.S.xp, xp);
  }
});
