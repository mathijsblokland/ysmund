// Gathering at its own place, three tries a day, nothing on a failure; the Spire chest: picks or force, three tries.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');
function world() {
  const g = game().start({ cls: 'fighter' }).at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = 50; });
  g.q('#toworld').click(); g.settle(); g.S.pendingCity = false; g.S.flags.craft_open = true; return g;
}
const matCount = S => Object.values(S.mats || {}).reduce((a, b) => a + b, 0);

test('gathering is not on the square any more, but at the harbour, the fire, the mine and the salt flats', () => {
  const g = world(); g.at('w_ysmund'); assert.equal(g.has('Fish off the harbour wall'), false);
  for (const [place, scene, t] of [['ysmund', 'w_ys_harbour', 'Fish off the harbour wall'], ['camp', 'w_camp_fire', 'Go out hunting'], ['greyhold', 'w_gh_mine', 'Dig through the spoil heaps'], ['saltmere', 'w_sm_flats', 'Comb the salt flats']]) {
    g.S.place = place; g.at(scene); assert.ok(g.has(t), t);
  }
  g.S.place = 'saltmere'; g.at('w_saltmere'); assert.ok(g.has('Walk out to the salt flats'));
});

test('a failed try finds nothing; three tries a week at each place', () => {
  const g = world(); g.S.time.phase = 0; g.at('w_ys_harbour');
  const n = matCount(g.S);
  g.nextCards('miss').pick('Fish off the harbour wall'); g.settle();
  assert.equal(matCount(g.S), n, 'nothing on a failure');
  g.at('w_ys_harbour'); assert.ok(g.has('2 of 3 left this week'));
  g.S.time.phase = 0; g.nextCards('+2').pick('Fish off the harbour wall'); g.at('w_ys_harbour');
  g.S.time.phase = 0; g.nextCards('+2').pick('Fish off the harbour wall'); g.at('w_ys_harbour');
  g.S.time.phase = 0; g.at('w_ys_harbour');
  const fish = g.all('button[data-c]').find(b => /Fish off/.test(b.textContent));
  assert.ok(fish.disabled); assert.match(fish.textContent, /moved on\. Again on day 8/);
  g.S.time.day = 7; g.at('w_ys_harbour'); assert.ok(g.all('button[data-c]').find(b => /Fish off/.test(b.textContent)).disabled, 'still the same week');
  g.S.time.day = 8; g.at('w_ys_harbour'); assert.ok(g.has('3 of 3 left this week'), 'a new week');
});

test('the Spire chest: no picks, no picking; forcing costs 2 health, and after three tries you must rest', () => {
  const g = world(); g.S.place = 'ruin'; g.S.hp = 14; g.at('w_spire_in');
  const lock = g.all('button[data-c]').find(b => /Pick the lock/.test(b.textContent));
  assert.ok(lock.disabled); assert.match(lock.textContent, /Needs Iron Lockpicks/);
  for (let i = 0; i < 3; i++) { g.nextCards('miss').pick('Force open the rusted chest'); g.at('w_spire_in'); }
  assert.equal(g.S.hp, 14 - 6);
  const force = g.all('button[data-c]').find(b => /Force open/.test(b.textContent));
  assert.ok(force.disabled); assert.match(force.textContent, /need a rest/);
  g.w.H.rest(g.S); g.at('w_spire_in');
  assert.ok(!g.all('button[data-c]').find(b => /Force open/.test(b.textContent)).disabled, 'rested');
});

test('a failed pick breaks the lockpicks', () => {
  const g = world(); g.S.place = 'ruin'; g.S.items.lockpicks = 1; g.at('w_spire_in');
  g.nextCards('miss').pick('Pick the lock of the rusted chest');
  assert.equal(g.S.items.lockpicks || 0, 0); assert.ok(!g.S.flags.spire_chest);
});
