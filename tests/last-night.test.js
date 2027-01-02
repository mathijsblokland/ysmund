// The last fight of chapter 1: one second chance at the Beacon, and what the Rogue and the Ranger bring to it.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');
const text = g => g.q('#app').textContent.replace(/\s+/g, ' ');
// Loses the fight you are in: no health left, and every card a miss.
function fall(g) { for (let i = 0; i < 40 && g.S.fight; i++) { g.S.hp = 0; const b = g.q('#app [data-f]'); if (b) b.click(); g.settle(); } }
const atBeacon = o => { const g = game().start(o).at('beacon', S => { S.act = 2; g_give(S); }); g.pick('Set the Sparkstone back'); g.settle(); return g; };
const g_give = S => { S.items.sparkstone = 1; };

test('losing to the Pale Silence gives one second chance, at full health', () => {
  const g = atBeacon({}); assert.ok(g.S.fight); fall(g);
  assert.equal(g.S.scene, 'beacon_fall'); assert.match(text(g), /It will not be enough twice/);
  assert.ok(!g.S.conditions.near_death, 'you pay afterwards'); assert.equal(g.S.hp, g.w.H.maxhp(g.S));
  g.pick('Stand up and face'); g.settle(); assert.equal(g.S.fight.key, 'silence'); fall(g);
  assert.equal(g.S.scene, 'end_silence'); assert.match(text(g), /stays on your home screen/);
});

test('winning the second time goes on to the normal ending, and then you pay for it', () => {
  const g = atBeacon({}); fall(g); g.pick('Stand up and face'); g.settle();
  g.S.fight.enemies[0].hp = 1; g.S.fight.enemies[0].phased = true;
  for (let i = 0; i < 60 && g.S.fight && !g.S.fight.over; i++) { g.S.hp = 20; const b = g.q('#app [data-f]'); if (b) b.click(); g.settle(); }
  const b = g.q('#repgo'); if (b) { b.click(); g.settle(); }
  assert.match(g.S.scene, /^end_(light|half|bitter)$/); assert.ok(g.S.conditions.near_death);
});

test('you may also stay down', () => {
  const g = atBeacon({}); fall(g); g.pick('Stay down'); g.settle(); assert.equal(g.S.scene, 'end_silence');
});

test('a Brush with Death from the last night goes on in the Rimewild for as long as it had left', () => {
  const g = game(undefined, { realStart: true }).start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.day = 8; g_near(S); });
  g.q('#toworld').click(); g.settle(); assert.equal(g.S.time.day, 10, 'day 8 of chapter 1, then two days over the pass'); assert.equal(g.S.condUntil.near_death, 11); assert.ok(g.S.conditions.near_death);
});
const g_near = S => { S.conditions.near_death = true; S.condUntil = { near_death: 11 }; };

test('every class starts with something that heals', () => {
  for (const cls of ['fighter', 'mage', 'rogue', 'ranger', 'alchemist']) assert.ok(game().start({ cls }).S.items.healing_draught >= 1, cls);
});

test('Aimed Shot is never weaker than a plain shot, whatever the bow', () => {
  const R = game().start().w.RULES; assert.ok(R.actions.aimed_shot.weapon); assert.ok(R.actions.aimed_shot.dmg >= R.actions.attack.dmg); assert.ok(R.actions.aimed_shot.safe, 'and safer');
});
