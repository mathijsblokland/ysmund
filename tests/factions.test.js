// Reputation is hard won and easily lost (data/rules.js repRules). Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

test('standing: slow near the top, a rival that notices, a friend who feels betrayed, a friend who slips back, a noticed theft', () => {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle();
  const S = g.S, H = g.w.H, RR = g.w.RULES.repRules, T = g.w.TRADE;
  for (const f of g.w.RULES.factions) S.rep[f] = 0;
  S.repPart = {}; S.repGrudge = {};
  // Up to Friendly one good turn is a point; from Friendly on it takes two, from Devoted three.
  H.repChange(S, 'watch', 2); assert.equal(S.rep.watch, 2);
  H.repChange(S, 'watch', 1); assert.equal(S.rep.watch, 2, 'half a point'); H.repChange(S, 'watch', 1); assert.equal(S.rep.watch, 3);
  H.repChange(S, 'watch', 2); assert.equal(S.rep.watch, 4); H.repChange(S, 'watch', 2); assert.equal(S.rep.watch, 4, 'Devoted takes three');
  // Four points with the Watch: its rival trusts you two less, and never below the floor.
  assert.equal(T.rivals.watch, 'quay'); assert.equal(S.rep.quay, -(Math.floor(8 / RR.rivalEvery) > 2 ? 2 : Math.floor(8 / RR.rivalEvery)));
  assert.ok(S.rep.quay >= T.rivalFloor);
  // A friend who loses faith in you loses a little more.
  S.rep.guild = 2; H.repChange(S, 'guild', -1); assert.equal(S.rep.guild, 0);
  S.rep.guild = 1; H.repChange(S, 'guild', -1); assert.equal(S.rep.guild, 0, 'not yet a friend: just the one');
  // A friend you do nothing for slips back, but never below Neutral's top.
  S.rep.rimeborn = 3; S.repSeen.rimeborn = S.time.day; S.time.day += RR.fade.days; H.rest(S); assert.equal(S.rep.rimeborn, 2);
  S.time.day += RR.fade.days; H.rest(S); assert.equal(S.rep.rimeborn, 1); S.time.day += RR.fade.days; H.rest(S); assert.equal(S.rep.rimeborn, 1);
  // A noticed theft in Greyhold: the Watch and the Guild.
  S.place = 'greyhold'; S.rep.guild = 0; S.rep.watch = 3; H.crime(S); assert.equal(S.rep.guild, -1); assert.equal(S.rep.watch, 3 - 1 - RR.betrayed.extra);
  // A story effect goes through the same rules, and says so when a good turn is not yet a point.
  S.rep.merchants = 2; S.repPart.merchants = 0; S.place = 'saltmere'; S.after = 'w_saltmere';
  g.at('wv_sm_cutpurse'); [...g.w.document.querySelectorAll('#app .choice, #app .evopt')].find(b => /Walk up to the guards/.test(b.textContent)).click(); assert.equal(S.rep.merchants, 2); assert.match(g.q('#app').textContent, /think a little better of you/);
});
