// New tasks on the Quests tab, and handing Jorik over to Hedda in chapter 1.
const test = require('node:test');
const assert = require('node:assert/strict');
const game = require('./game.js').game || require('./game.js');
const badge = g => { const b = g.q('[data-nav=quests] .navbadge'); return b ? b.textContent : null; };
const act2 = (scene, setup) => game().start().at(scene, S => { S.act = 2; S.nights = 0; if (setup) setup(S); });
const confessed = S => { S.flags.confession = true; S.flags.jorik_done = true; };

test('a new task puts a number on Quests until you look at it; the journal opens at that task', () => {
  const g = game().start().at('harbour');
  assert.equal(badge(g), null);
  g.pick('Ask Rurik what troubles him');
  assert.equal(badge(g), '1');
  const r = g.reload(); assert.equal(badge(r), '1', 'still there after closing the game');
  g.q('[data-nav=quests]').click();
  assert.equal(g.q('[data-qopen=q_compass]').getAttribute('aria-expanded'), 'true');
  assert.ok(g.q('[data-qopen=q_compass] .qnew')); assert.match(g.q('main').textContent, /Search the wreck of the Grey Tern/);
  assert.equal(badge(g), null);
  g.q('[data-nav=story]').click(); g.q('[data-nav=quests]').click();
  assert.equal(g.q('.qnew'), null); assert.deepEqual(g.errors, []);
});
test('a finished task never counts as new', () => {
  const g = game().start(); g.w.H.quest(g.S, 'q_wolves', 'active'); g.w.H.quest(g.S, 'q_wolves', 'done');
  assert.equal(g.S.questNew.length, 0);
});
test('no confession: nobody to hand over', () => { const g = act2('square'); assert.ok(!g.has('Take Jorik')); });
test('Jorik handed over before the raid: the attack is off, and stays off', () => {
  const g = act2('watch'); g.at('square', confessed);
  const w = g.S.rep.watch, r = g.S.rep.rimeborn;
  g.pick('Take Jorik to Commander Hedda');
  assert.ok(g.S.flags.hedda_peace && g.S.flags.raid_done && g.S.flags.jorik_jailed);
  assert.equal(g.S.rep.watch, w + 1); assert.equal(g.S.rep.rimeborn, r + 2);
  assert.equal(g.S.scene, 'watch'); assert.ok(!g.has('Take Jorik') && !g.has('Join the attack'));
  assert.match(g.q('#scroll').textContent, /in the cells/);
  g.S.nights = 4; g.at('square'); assert.ok(!g.S.flags.war); assert.notEqual(g.S.scene, 'raid_without');
  assert.equal(g.w.CHAPTERS[1].scenes.finale.redirect(g.S), 'end_light');
});
test('too late: the camp already burned, and it stays a bitter ending', () => {
  const g = act2('square', S => { confessed(S); S.flags.raid_done = true; S.flags.war = true; });
  g.pick('Take Jorik to Commander Hedda');
  assert.ok(!g.S.flags.hedda_peace); assert.equal(g.S.flags.jorik_when, 'war');
  assert.equal(g.w.CHAPTERS[1].scenes.finale.redirect(g.S), 'end_bitter');
});
test('a closed Watchtower opens for a prisoner; at the raid Jorik can speak too', () => {
  let g = act2('square', S => { confessed(S); S.flags.watch_visited = true; S.flags.watch_closed = true; });
  g.pick('Take Jorik to Commander Hedda'); assert.ok(!g.S.flags.watch_closed);
  g = act2('raid', S => { confessed(S); S.flags.watch_visited = true; });
  assert.ok(!g.has('show your proof')); g.pick('Push Jorik forward');
  assert.ok(g.S.flags.hedda_peace); assert.equal(g.S.scene, 'square'); assert.deepEqual(g.errors, []);
});
