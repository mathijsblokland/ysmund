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

test('planning a search: length, who goes, a purse for the search and the waiting', () => {
  const g = inWorld(100); hireOne(g); g.S.flags.spire_done = true; g.at('w_ysmund');
  const m = g.S.crew[0]; m.role = 'guard';
  g.pick('Send out a search party'); assert.match(g.q('#app').textContent, /Skerry Point/);
  assert.match(g.q('.exinfo').textContent, /two to five days/, 'no deep search yet');
  g.pick('Plan a search of Skerry Point');
  assert.equal(g.q('[data-exlen=deep]'), null, 'no deep search before The Hollow Below is done');
  assert.ok(g.q('#explan .csheet'), 'the plan comes over the page');
  assert.equal(g.q('[data-exlen=long]').getAttribute('aria-pressed'), 'true');
  assert.equal(g.q(`[data-expick="${m.id}"]`).getAttribute('aria-pressed'), 'true', 'a guard suits the wreck');
  g.q('[data-exlen=short]').click(); g.q('#exless').click(); g.q('#exless').click();
  assert.match(g.q('.exledger').textContent, /none: be there on day/);
  assert.doesNotMatch(g.q('.exledger').textContent, /%/, 'odds in words');
  g.q('#exmore').click();                                     // one day of waiting
  const gold = g.S.gold;
  g.q('#exsend').click();
  assert.equal(g.S.gold, gold - m.wage * 3, 'two days searching, one waiting');
  assert.ok(m.away && m.away.site === 'skerry_point' && m.away.back === g.S.time.day + 2);
  assert.equal(g.S.parties.skerry_point.until, g.S.time.day + 3);
  assert.equal(H(g).crewWith(g.S, 'guard'), null, 'an away guard does not guard');
  g.settle();
  assert.match(caravan(g), /Out searching/);
  assert.match(caravan(g), /On a search party at Skerry Point/);
});

test('the purse: what is left comes back; unpaid, they sell common finds, sulk, and at last walk out', () => {
  const g = inWorld(200); hireOne(g); g.S.flags.spire_done = true;
  const m = g.S.crew[0]; m.lv = 3; m.mood = 7;
  assert.ok(H(g).sendParty(g.S, 'skerry_point', [m.id], 'short', 4));
  g.S.time.day += 3; g.at('w_ysmund'); g.settle();                   // back a day later than the search: three days back
  assert.ok(!m.away);
  const g2 = inWorld(200); hireOne(g2); g2.S.flags.spire_done = true;
  const n = g2.S.crew[0]; n.lv = 3; n.mood = 5;
  assert.ok(H(g2).sendParty(g2.S, 'skerry_point', [n.id], 'long', 0));
  const P = g2.S.parties.skerry_point;
  g2.S.place = 'saltmere'; g2.S.time.day += 6; g2.at('w_saltmere');
  assert.match(g2.q('#app').textContent, /A letter from Ysmund/);
  g2.settle();
  assert.ok(P.sold > 0, 'they sold common finds'); assert.equal(n.mood, 5, 'not yet sulking');
  const rep = g2.S.rep.watch || 0;
  g2.S.time.day += 20; g2.at('w_saltmere'); g2.settle();
  assert.ok(!g2.S.crew.includes(n), 'they walked out'); assert.equal(g2.S.flags.parted[n.id], 'left');
  assert.ok(!g2.S.parties.skerry_point);
  assert.ok(g2.S.rep.watch < rep || g2.S.repLog.some(x => x.k === 'crew'), 'Ysmund thinks less of you');
});

test('late in their own town: no letter, the report says what they sold and kept', () => {
  const g = inWorld(200); hireOne(g); g.S.flags.spire_done = true;
  const m = g.S.crew[0]; m.lv = 3; m.mood = 7;
  assert.ok(H(g).sendParty(g.S, 'skerry_point', [m.id], 'short', 0));
  g.S.place = 'saltmere'; g.S.time.day += 1; g.at('w_saltmere'); g.settle();   // still searching: nothing yet
  g.S.place = 'ysmund'; g.S.time.day += 4; g.at('w_ysmund');                   // the purse ran dry on the way back
  const t = g.q('#app').textContent;
  assert.doesNotMatch(t, /A letter from/); assert.match(t, /Your search party is back/); assert.match(t, /sold \d+ of the common finds/);
  g.settle(); assert.ok(!m.away);
});

test('send wages by courier: from any town, the purse is full again and their mood comes back', () => {
  const g = inWorld(200); hireOne(g); g.S.flags.spire_done = true;
  const m = g.S.crew[0]; m.lv = 3; m.mood = 6; m.wage = 2;
  assert.ok(H(g).sendParty(g.S, 'skerry_point', [m.id], 'short', 0));
  const P = g.S.parties.skerry_point;
  g.S.place = 'saltmere'; g.S.time.day += 7; g.at('w_saltmere'); g.settle();
  assert.ok(m.mood < 6 && g.S.crew.includes(m), 'sulking, not gone yet');
  g.q('[data-nav=caravan]').click(); g.q('[data-ctab=crew]').click();
  assert.match(g.q('main').textContent, /Unpaid/);
  g.q('[data-sel="wages:skerry_point"]').click();
  const gold = g.S.gold; g.q('#wgsend').click();
  assert.equal(g.S.gold, gold - (4 * 2 + 2), 'four days and the courier');
  assert.equal(m.mood, 6); assert.equal(P.until, g.S.time.day + 4);
});

test('a deep search uses up more of a site, and what does not fit on the cart stays behind', () => {
  const g = inWorld(300); hireOne(g); g.S.flags.spire_done = true;
  const m = g.S.crew[0]; m.lv = 3;
  assert.equal(H(g).sendParty(g.S, 'skerry_point', [m.id], 'deep', 0) && g.S.parties.skerry_point.len, 'short', 'no deep search before The Hollow Below is done');
  delete g.S.parties.skerry_point; delete m.away; g.S.flags.ch2_done = true;
  assert.ok(H(g).sendParty(g.S, 'skerry_point', [m.id], 'deep', 0));
  g.S.mats = {}; const cap = H(g).supplyCap ? H(g).supplyCap(g.S) : 0;
  for (const k of ['hide', 'bone', 'coal', 'iron_ore', 'frostcap', 'pine_resin', 'snowberries', 'silver', 'tin', 'flax', 'wool', 'amber']) g.S.mats[k] = 10;
  g.S.time.day += 7; g.at('w_ysmund');
  assert.match(g.q('#app').textContent, /leave (it )?behind/);
  g.settle();
  assert.equal(g.S.exped.skerry_point.n, 2, 'a deep search counts twice');
});

test('they report when you are in town after their return day; the first good search finds the wreckers ledger', () => {
  const g = inWorld(100); hireOne(g); g.S.flags.spire_done = true; g.at('w_ysmund');
  g.S.crew[0].lv = 3;                                       // skill 4, dc 4: a sure thing with any luck
  g.pick('Send out a search party'); g.pick('Plan a search of'); g.q('[data-exlen=short]').click(); g.q('#exsend').click(); g.settle();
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
  H(g).sendParty(g.S, 'ice_barrows', ['aslak']); g.S.time.day += 2; g.at('w_camp'); g.settle();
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

test('a search party from a save before v2 gets a purse, but pays nothing back', () => {
  const g = inWorld(100); g.S.flags.spire_done = true; H(g).joinNamed(g.S, 'rurik');
  const m = g.S.crew[0]; m.away = { site: 'skerry_point', back: g.S.time.day + 2, from: 'ysmund' }; delete g.S.parties;
  g.S.time.day += 3; g.at('w_ysmund');
  assert.doesNotMatch(g.q('#app').textContent, /Left in the wage purse|A letter from/);
  g.settle(); assert.ok(!m.away);
});
