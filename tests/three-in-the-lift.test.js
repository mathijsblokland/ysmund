// Three in the Lift (data/story/chapter-2/side-quests/three-in-the-lift.js): every way through, and what stays behind.
const test = require('node:test'), assert = require('node:assert/strict');
const { game } = require('./game');
const at = (g, scene, phase = 0) => { g.S.place = 'greyhold'; g.S.time.phase = phase; g.S.cityIn = 0; g.S.pendingCity = false; g.at(scene); return g; };
function world(setup) {
  const g = game().start({ cls: 'fighter', bg: 'hunter' }).at('chapter_end', S => { S.flags.outcome = 'The True Light'; });
  g.q('#toworld').click(); g.settle(); g.w.Math.random = () => 0.99; Object.assign(g.S, { level: 6, baseHp: 40, hp: 40, gold: 20 }); g.S.visited = { ysmund: 1, greyhold: 1 };
  g.S.flags.c2_side = 'none'; g.S.quests.q_hollow = 'active'; if (setup) setup(g.S); return at(g, 'w_gh_mine');
}
const text = g => g.q('#app').textContent.replace(/\s+/g, ' ');
const total = g => { let x = g.S.xp; for (let l = 6; l < g.S.level; l++) x += g.w.RULES.xpToNext(l); return x; };
const down = setup => { const g = world(setup); g.x0 = total(g); g.pick('Two people stand in the lift'); g.pick('Step in'); return g; };

test('Three in the Lift: from chapter 2 on, by day, and also when chapter 2 is over', () => {
  assert.equal(world(S => { delete S.flags.c2_side; S.quests.q_hollow = undefined; }).has('Two people stand'), false, 'not before you have met them');
  const g = world(); assert.equal(g.all('button[data-c]').find(b => /Two people stand/.test(b.textContent)).disabled, false); at(g, 'w_gh_mine', 3); assert.equal(g.all('button[data-c]').find(b => /Two people stand/.test(b.textContent)).disabled, true, 'by day');
  at(g, 'w_gh_mine').pick('Two people stand'); g.pick('I have a bad back'); assert.equal(g.S.scene, 'w_gh_mine'); assert.ok(!g.S.quests.q_lift); assert.ok(g.has('Two people stand'), 'they still need a witness');
  assert.ok(world(S => { S.quests.q_hollow = 'done'; S.flags.outcome2 = 'The Sealed Deep'; S.flags.ch2_done = true; }).has('Two people stand')); assert.deepEqual(g.errors, []);
});

test('Three in the Lift: every ending is fair, pays, and leaves something behind', () => {
  const light = ['Blow out the candle', 'Let it burn'], secret = { kept: 'Say nothing', swapped: 'Talk about what you are afraid of', told: 'Hesk is afraid' };
  const ends = { together: ['You two go', 12, 0, /bench in the lift/], orsa: ['Go up with Hesk', 6, -1, /lamp burns in the lift/], hesk: ['Go up with Orsa', 6, 1, /takes the ladders now/] };
  for (const l of light) for (const s in secret) for (const e in ends) { const [pick, gold, rep, after] = ends[e], name = `${l} · ${s} · ${e}`, g = down(), rep0 = g.S.rep.guild || 0, clan = g.S.flags.clan;
    g.pick(l); g.pick(secret[s]); g.pick(pick); assert.equal(g.S.scene, 'st_daylight', name); assert.equal(g.S.flags.lift_secret, s); assert.equal(g.S.flags.lift_end, e); assert.equal(g.S.quests.q_lift, 'done');
    assert.equal(g.S.gold, 20 + gold, name); assert.equal((g.S.rep.guild || 0) - rep0, rep, name); assert.equal(g.S.flags.clan, clan, 'the ways through chapter 2 stay as they were'); const xp = total(g) - g.x0; assert.ok(xp >= 8 && xp <= 34, `${name}: ${xp} xp`);
    assert.doesNotMatch(text(g), /undefined/); g.pick('Back to the mine'); at(g, 'w_gh_mine'); assert.match(text(g), after, name); assert.equal(g.has('Two people stand'), false); if (e === 'together') { at(g, 'c2_mouth'); assert.match(text(g), /facing each other/); } assert.deepEqual(g.errors, [], name); }
});

test('Three in the Lift: the rope can be climbed once, and it matters', () => {
  let g = down(); g.nextCards('+2').pick('Climb the rope'); g.settle(); assert.equal(g.S.scene, 'st_stuck'); assert.equal(g.has('Climb the rope'), false); assert.match(text(g), /ticks on the roof/); g.pick('Let it burn'); g.pick('Say nothing'); assert.match(text(g), /quicker than Brann thought/);
  g = down(); const hp = g.S.hp; g.nextCards('miss').pick('Climb the rope'); g.settle(); assert.equal(g.S.hp, hp - 3, 'two, and one more at level 6'); assert.equal(g.has('Climb the rope'), false); g.pick('Blow out'); g.pick('Say nothing'); assert.match(text(g), /another hour/); assert.deepEqual(g.errors, []);
});
