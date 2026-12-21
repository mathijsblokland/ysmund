// Phase C2: search parties. Crew go out from a town to a wreck, a mine, a barrow or a sandbank,
// come back after some days with materials, crowns and, the first time, something unique.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

function inWorld(gold = 100) {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = gold; });
  g.q('#toworld').click(); g.settle();
  g.w.Math.random = () => 0.99; g.S.pendingCity = false;
  return g;
}
const H = g => g.w.H;
const hireOne = g => { g.pick('Go to the Frozen Kettle'); g.pick('Look for people to hire'); g.pick('Hire '); g.pick('Back'); g.pick('Back to the square'); };
const caravan = g => { g.q('[data-nav=hero]').click(); g.q('[data-htab=caravan]').click(); return g.q('main').textContent.replace(/\s+/g, ' '); };

test('no crew, or no known site: no search party', () => {
  const g = inWorld();
  assert.ok(!g.choices().some(c => /search party/.test(c)));
  hireOne(g);
  assert.ok(!g.choices().some(c => /search party/.test(c)), 'the wreck is not known before the Spire');
  g.S.flags.spire_done = true; g.at('w_ysmund');
  assert.ok(g.choices().some(c => /Send out a search party/.test(c)));
});

test('sending a party: wages up front, they are away and do not help on the road', () => {
  const g = inWorld(100); hireOne(g); g.S.flags.spire_done = true; g.at('w_ysmund');
  const m = g.S.crew[0]; m.role = 'guard';
  g.pick('Send out a search party'); assert.match(g.q('#app').textContent, /Wreck of the Grey Tern/);
  g.pick('Plan a search of Wreck of the Grey Tern');
  const c = g.choices().find(t => t.includes('Send ' + m.name));
  assert.match(c, /% chance, \d+ crowns wages/);
  const gold = g.S.gold;
  g.pick('Send ' + m.name);
  assert.equal(g.S.gold, gold - m.wage * 2);
  assert.ok(m.away && m.away.site === 'grey_tern' && m.away.back === g.S.time.day + 2);
  assert.equal(H(g).crewWith(g.S, 'guard'), null, 'an away guard does not guard');
  assert.match(caravan(g), /On a search party at Wreck of the Grey Tern/);
});

test('they report when you are in town after their return day; the first good search finds the logbook', () => {
  const g = inWorld(100); hireOne(g); g.S.flags.spire_done = true; g.at('w_ysmund');
  g.S.crew[0].lv = 3;                                       // skill 4, dc 4: a sure thing with any luck
  g.pick('Send out a search party'); g.pick('Plan a search of'); g.pick('Send ' + g.S.crew[0].name);
  assert.ok(g.choices().some(c => /Wait in town until the search party is back/.test(c)));
  const day = g.S.time.day;
  g.pick('Wait in town'); g.settle();
  assert.equal(g.S.time.day, day + 2);
  assert.ok(!g.S.crew[0].away);
  assert.ok(g.S.items.tern_logbook, 'the logbook');
  assert.ok(Object.keys(g.S.mats).length > 0, 'materials');
  assert.equal(g.S.exped.grey_tern.n, 1);
});

test('a failed search: a little, unhappy crew, and no unique find', () => {
  const g = inWorld(100); hireOne(g); g.S.flags.spire_done = true; g.at('w_ysmund');
  const m = g.S.crew[0]; m.lv = 1; m.role = 'cook'; m.mood = 7;
  assert.ok(H(g).sendParty(g.S, 'grey_tern', [m.id]));
  g.w.Math.random = () => 0;                                 // the worst luck: 2 + 0 < 4
  g.S.time.day += 2; g.at('w_ysmund'); g.settle();
  assert.ok(!m.away); assert.ok(!g.S.items.tern_logbook);
  assert.equal(m.mood, 5);
  assert.equal((g.S.exped.grey_tern || {}).n || 0, 0);
});

test('a site is picked clean after three good searches, and grows back', () => {
  const g = inWorld(500); hireOne(g); g.S.flags.spire_done = true; g.at('w_ysmund');
  const m = g.S.crew[0]; m.lv = 3;
  for (let i = 0; i < 3; i++) { assert.ok(H(g).sendParty(g.S, 'grey_tern', [m.id])); g.S.time.day += 2; g.at('w_ysmund'); g.settle(); }
  assert.ok(H(g).pickedClean(g.S, 'grey_tern'));
  assert.equal(H(g).sendParty(g.S, 'grey_tern', [m.id]), false);
  g.pick('Send out a search party'); assert.match(g.q('#app').textContent, /Picked clean until day/);
  assert.ok(!g.choices().some(c => /Plan a search of Wreck/.test(c)));
  g.S.time.day += 10;
  assert.ok(!H(g).pickedClean(g.S, 'grey_tern'));
});

test('they only report in the town they left from', () => {
  const g = inWorld(100); hireOne(g); g.S.flags.spire_done = true; g.at('w_ysmund');
  const m = g.S.crew[0]; m.lv = 3; H(g).sendParty(g.S, 'grey_tern', [m.id]);
  g.S.time.day += 5; g.S.place = 'saltmere'; g.at('w_saltmere'); g.settle();
  assert.ok(m.away, 'still waiting in Ysmund');
  g.S.place = 'ysmund'; g.at('w_ysmund'); g.settle();
  assert.ok(!m.away);
});

test('Rurik at the wreck of his brother\'s ship, and the logbook for Edda', () => {
  const g = inWorld(100); g.S.flags.rurik_friend = true; g.S.flags.spire_done = true;
  H(g).joinNamed(g.S, 'rurik'); g.S.crew[0].mood = 5;
  H(g).sendParty(g.S, 'grey_tern', ['rurik']); g.S.time.day += 2; g.at('w_ysmund');
  assert.match(g.q('#app').textContent, /his brother's knife/);
  g.settle(); assert.equal(g.S.crew[0].mood, 10);
  g.S.time.phase = 3; g.at('w_ys_beacon'); g.pick("Give Edda the Grey Tern's logbook");
  assert.ok(g.S.flags.false_light);
});

test('the Seventh Shaft: the blue shard, and Brann', () => {
  const g = inWorld(100); g.S.visited = { greyhold: 1 }; g.S.place = 'greyhold';
  H(g).joinNamed(g.S, 'rurik');
  assert.deepEqual(Array.from(H(g).sitesFrom(g.S, 'greyhold')), ['seventh_shaft']);
  H(g).sendParty(g.S, 'seventh_shaft', ['rurik']); g.S.time.day += 2; g.at('w_greyhold'); g.settle();
  assert.ok(g.S.items.blue_shard && g.S.flags.shaft_clue);
  g.at('w_gh_mine'); g.pick('Show Brann the blue shard');
  assert.equal(g.S.rep.guild, 1);
});

test('the Ice Barrows need Rimeborn trust and teach the Rune of Light', () => {
  const g = inWorld(100); g.S.place = 'camp'; H(g).joinNamed(g.S, 'aslak');
  g.S.rep.rimeborn = 0; assert.equal(H(g).sitesFrom(g.S, 'camp').length, 0);
  g.S.rep.rimeborn = 1; assert.deepEqual(Array.from(H(g).sitesFrom(g.S, 'camp')), ['ice_barrows']);
  H(g).sendParty(g.S, 'ice_barrows', ['aslak']); g.S.time.day += 1; g.at('w_camp'); g.settle();
  assert.ok(H(g).knows(g.S, 'rune_of_light'));
});
