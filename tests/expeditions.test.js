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
const hireOne = g => { g.pick('Go to the Frozen Kettle'); g.pick('Look for people to hire'); g.pick('Talk to '); g.pick('Back'); g.pick('Back to the square'); };
const caravan = g => { g.q('[data-nav=caravan]').click(); g.q('[data-ctab=crew]').click(); const crew = g.q('main').textContent; g.q('[data-ctab=cart]').click(); return (crew + ' ' + g.q('main').textContent).replace(/\s+/g, ' '); }   // both tabs: crew, then cart (left open);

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
  g.pick('Send out a search party'); assert.match(g.q('#app').textContent, /Skerry Point/);
  g.pick('Plan a search of Skerry Point');
  const c = g.choices().find(t => t.includes('Send ' + m.name));
  assert.match(c, /% chance, \d+ crowns wages/);
  const gold = g.S.gold;
  g.pick('Send ' + m.name);
  assert.equal(g.S.gold, gold - m.wage * 2);
  assert.ok(m.away && m.away.site === 'skerry_point' && m.away.back === g.S.time.day + 2);
  assert.equal(H(g).crewWith(g.S, 'guard'), null, 'an away guard does not guard');
  assert.match(caravan(g), /On a search party at Skerry Point/);
});

test('they report when you are in town after their return day; the first good search finds the wreckers ledger', () => {
  const g = inWorld(100); hireOne(g); g.S.flags.spire_done = true; g.at('w_ysmund');
  g.S.crew[0].lv = 3;                                       // skill 4, dc 4: a sure thing with any luck
  g.pick('Send out a search party'); g.pick('Plan a search of'); g.pick('Send ' + g.S.crew[0].name);
  assert.ok(g.choices().some(c => /Wait in town until the search party is back/.test(c)));
  const day = g.S.time.day;
  g.pick('Wait in town'); g.settle();
  assert.equal(g.S.time.day, day + 2);
  assert.ok(!g.S.crew[0].away);
  assert.ok(g.S.items.wreckers_ledger, 'the ledger');
  assert.ok(Object.keys(g.S.mats).length > 0, 'materials');
  assert.equal(g.S.exped.skerry_point.n, 1);
});

test('a failed search: a little, unhappy crew, and no unique find', () => {
  const g = inWorld(100); hireOne(g); g.S.flags.spire_done = true; g.at('w_ysmund');
  const m = g.S.crew[0]; m.lv = 1; m.role = 'cook'; m.mood = 7;
  assert.ok(H(g).sendParty(g.S, 'skerry_point', [m.id]));
  g.w.Math.random = () => 0;                                 // the worst luck: 2 + 0 < 4
  g.S.time.day += 2; g.at('w_ysmund'); g.settle();
  assert.ok(!m.away); assert.ok(!g.S.items.wreckers_ledger);
  assert.equal(m.mood, 5);
  assert.equal((g.S.exped.skerry_point || {}).n || 0, 0);
});

test('a site is picked clean after three good searches, and grows back', () => {
  const g = inWorld(500); hireOne(g); g.S.flags.spire_done = true; g.at('w_ysmund');
  const m = g.S.crew[0]; m.lv = 3;
  for (let i = 0; i < 3; i++) { assert.ok(H(g).sendParty(g.S, 'skerry_point', [m.id])); g.S.time.day += 2; g.at('w_ysmund'); g.settle(); }
  assert.ok(H(g).pickedClean(g.S, 'skerry_point'));
  assert.equal(H(g).sendParty(g.S, 'skerry_point', [m.id]), false);
  g.pick('Send out a search party'); assert.match(g.q('#app').textContent, /Picked clean until day/);
  assert.ok(!g.choices().some(c => /Plan a search of Skerry/.test(c)));
  g.S.time.day += 10;
  assert.ok(!H(g).pickedClean(g.S, 'skerry_point'));
});

test('they only report in the town they left from', () => {
  const g = inWorld(100); hireOne(g); g.S.flags.spire_done = true; g.at('w_ysmund');
  const m = g.S.crew[0]; m.lv = 3; H(g).sendParty(g.S, 'skerry_point', [m.id]);
  g.S.time.day += 5; g.S.place = 'saltmere'; g.at('w_saltmere'); g.settle();
  assert.ok(m.away, 'still waiting in Ysmund');
  g.S.place = 'ysmund'; g.at('w_ysmund'); g.settle();
  assert.ok(!m.away);
});

test('Rurik at Skerry Point: the Grey Tern was lured onto the rocks; that is his life motto, and Hedda wants the ledger', () => {
  const g = inWorld(100); g.S.flags.rurik_friend = true; g.S.flags.spire_done = true;
  H(g).joinNamed(g.S, 'rurik'); g.S.crew[0].since -= 20;
  assert.match(g.S.crew[0].goalTxt || g.w.CARAVAN.named.rurik.goalTxt, /Skerry Point/);
  H(g).sendParty(g.S, 'skerry_point', ['rurik']); g.S.time.day += 2; g.at('w_ysmund');
  assert.match(g.q('#app').textContent, /It was never the sea/);
  g.settle();
  assert.equal(g.S.flags.parted.rurik, 'farewell', 'his question is answered: he says goodbye');
  assert.ok(g.S.flags.rurik_harbourmaster);
  assert.doesNotMatch(g.w.LANG.en.ui.find_skerry_point_rurik, /knife|compass/, 'not his brother\'s things again: the compass was chapter 1');
  g.at('w_ys_watch'); g.pick("Show Hedda the wreckers' ledger");
  assert.ok(g.S.flags.false_light); assert.equal(g.S.rep.watch, 2);
  g.q('[data-nav=quests]').click();   // the main quest is open at first; its clues are in it
  assert.match(g.q('main').textContent, /A false light on Skerry Point/);
});

test('the Seventh Shaft: the blue shard', () => {
  const g = inWorld(100); g.S.visited = { greyhold: 1 }; g.S.place = 'greyhold';
  H(g).joinNamed(g.S, 'rurik');
  assert.deepEqual(Array.from(H(g).sitesFrom(g.S, 'greyhold')), ['seventh_shaft']);
  H(g).sendParty(g.S, 'seventh_shaft', ['rurik']); g.S.time.day += 2; g.at('w_greyhold'); g.settle();
  assert.ok(g.S.items.blue_shard && g.S.flags.shaft_clue);
  g.at('w_gh_mine'); assert.ok(!g.choices().some(c => /blue shard/.test(c)), 'only Hesk reads the shard, in chapter 2');
});

test('the Ice Barrows need Rimeborn trust and teach the Rune of Light', () => {
  const g = inWorld(100); g.S.place = 'camp'; H(g).joinNamed(g.S, 'aslak');
  g.S.rep.rimeborn = 0; assert.equal(H(g).sitesFrom(g.S, 'camp').length, 0);
  g.S.rep.rimeborn = 1; assert.deepEqual(Array.from(H(g).sitesFrom(g.S, 'camp')), ['ice_barrows']);
  H(g).sendParty(g.S, 'ice_barrows', ['aslak']); g.S.time.day += 1; g.at('w_camp'); g.settle();
  assert.ok(H(g).knows(g.S, 'rune_of_light'));
});

test('the map shows where a search party comes back, and that travelling leaves them waiting', () => {
  const g = inWorld(100); hireOne(g); g.S.flags.spire_done = true; g.at('w_ysmund');
  const m = g.S.crew[0];
  assert.ok(H(g).sendParty(g.S, 'skerry_point', [m.id]));
  g.q('[data-nav=map]').click();
  assert.ok(g.q('[data-sel="place:ysmund"] .mparty'), 'a flag on Ysmund');
  assert.match(g.q('.partynote').textContent, new RegExp(m.name + ' is out on a search party. Back in Ysmund on day'));
  g.q('[data-sel="place:camp"]').click();
  assert.match(g.q('.partynote').textContent, /they wait for you in Ysmund/);
});

test('a road event comes first; the search party meets you when you reach the town', () => {
  const g = inWorld(100); hireOne(g); g.S.flags.spire_done = true; g.at('w_ysmund');
  const m = g.S.crew[0];
  assert.ok(H(g).sendParty(g.S, 'skerry_point', [m.id]));
  g.S.time.day += 5; g.S.place = 'ysmund'; g.S.after = 'w_ysmund';
  g.at('wv_rd_traveller');
  assert.ok(m.away, 'still away during the road event');
  assert.ok(g.q('.evopt'), 'the road event card');
  g.at('w_ysmund'); g.settle();
  assert.ok(!m.away, 'back once you are in town');
});
