// What the story opens (2 January 2027): Brenna's storehouse in chapter 2, the Salt Vaults in chapter 3, the other
// storehouses once Brenna's is open and the town likes you, Hallvard's covered wagon (chapter 2) and workshops
// (chapter 3), and the deep search after The Hollow Below.
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

function inWorld(gold = 200) {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = gold; });
  g.q('#toworld').click(); g.settle();
  g.w.Math.random = () => 0.99; g.S.pendingCity = false; for (const f in g.S.rep) g.S.rep[f] = 0;
  return g;
}

test('storehouses: Brenna opens hers in chapter 2; Ysmund follows once the town likes you; a hostile town shuts its doors', () => {
  const g = inWorld(), S = g.S, H = g.w.H;
  S.place = 'greyhold'; S.visited = { greyhold: 1 }; g.at('w_greyhold');
  assert.ok(!g.has('Storehouse'), 'no storehouse yet'); assert.ok(!g.has('Brenna the storekeeper'));
  S.quests.q_hollow = 'active'; g.at('w_greyhold');
  g.pick('Brenna the storekeeper wants a word'); g.pick('Promise to sit up one night');
  assert.equal(S.quests.q_cellar, 'active');
  S.time.phase = 3; g.at('w_greyhold'); g.pick(`Keep watch in Brenna's storehouse`);
  g.nextCards('+2').pick('Grab the hand, and hold on'); g.settle();
  assert.ok(S.flags.cellar_seen);
  g.pick('Let him go, and brick up the drift'); g.settle();
  assert.equal(S.quests.q_cellar, 'done'); assert.ok(S.flags.store_greyhold);
  g.at('w_greyhold'); assert.ok(g.has('Storehouse'));

  S.place = 'ysmund'; S.time.phase = 1; g.at('w_ysmund'); assert.ok(!g.has('Harbour Stores'), 'Ysmund does not like you yet');
  S.rep.quay = 1; g.at('w_ysmund'); assert.ok(g.has('Harbour Stores'));
  assert.ok(H.storeRent(S, 'ysmund', 2, 0));
  S.rep.quay = -3; assert.ok(H.storeLocked(S, 'ysmund'), 'shut like the market');
  g.at('w_ysmund'); g.pick('Harbour Stores'); assert.match(g.q('main').textContent, /doors are shut/);
});

test('the Salt Vaults open in chapter 3, for a deposit', () => {
  const g = inWorld(), S = g.S;
  S.place = 'saltmere'; S.visited = { saltmere: 1 }; g.at('w_saltmere');
  assert.ok(!g.has('a vault under the Exchange'));
  S.quests.q_crown = 'active'; g.at('w_saltmere');
  g.pick('Ask the brokers about a vault'); const gold = S.gold;
  g.pick('Pay the deposit'); g.settle();
  assert.equal(S.gold, gold - 30); assert.ok(S.flags.store_saltmere); assert.equal(S.quests.q_vaults, 'done');
  g.at('w_saltmere'); assert.ok(g.has('Salt Vaults'));
});

test('Hallvard: the covered wagon after Guild iron (chapter 2), workshops after Maren\'s drawings (chapter 3)', () => {
  const g = inWorld(300), S = g.S;
  g.pick('Visit the wainwright'); assert.ok(!g.has('covered wagon'));
  S.quests.q_hollow = 'active'; g.at('w_ys_wright');
  g.pick('Ask Hallvard about a covered wagon'); g.pick('Promise to bring him Guild iron');
  S.place = 'greyhold'; g.at('w_gh_forge'); g.pick('Buy the wagon iron'); g.settle();
  assert.ok(S.flags.wagon_iron);
  S.place = 'ysmund'; g.at('w_ys_wright'); g.pick('Give Hallvard the tyres'); g.settle();
  assert.ok(S.flags.wagon_ok); assert.equal(S.quests.q_wagon, 'done');
  g.at('w_ys_wright'); g.pick('Look at his carts and workshops');
  assert.ok(g.q('[data-cart=covered_wagon]')); assert.equal(g.q('[data-fit=forge]'), null);
  g.q('#stleave').click();

  assert.ok(!g.has('carry a workshop'));
  S.flags.ch2_done = true; S.quests.q_crown = 'active'; g.at('w_ys_wright');
  g.pick('Ask Hallvard whether a cart can carry a workshop'); g.pick(`Promise to bring him Maren's drawings`);
  S.place = 'saltmere'; g.at('w_saltmere'); g.pick('Look for old Maren'); g.pick('Buy the drawings'); g.settle();
  S.place = 'ysmund'; g.at('w_ys_wright'); g.pick(`Give Hallvard Maren's drawings`); g.settle();
  assert.ok(S.flags.workshops_ok);
  g.at('w_ys_wright'); g.pick('Look at his carts and workshops'); assert.ok(g.q('[data-fit=forge]'));
});
