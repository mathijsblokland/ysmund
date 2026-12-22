// Chapter 2: The Hollow Below (phase C3), under Greyhold, with your crew.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

// A hero in the open world, in Greyhold, with the coast explored.
function atSeam(setup) {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = 100; });
  g.q('#toworld').click(); g.settle();
  g.w.Math.random = () => 0.99;
  Object.assign(g.S, { place: 'greyhold', pendingCity: false });
  g.S.visited = { ysmund: 1, camp: 1, greyhold: 1, saltmere: 1, ruin: 1 };
  if (setup) setup(g.S);
  g.at('w_gh_mine');
  return g;
}
const text = g => g.q('#app').textContent.replace(/\s+/g, ' ');
const easy = g => { g.S.skills.persuasion = 5; g.S.skills.lore = 5; g.S.skills.survival = 6; g.S.skills.stealth = 5; g.S.skills.arms = 5; g.nextCards('+2', '+2', '+2', '+2', '+2', '+2', '+2', '+2'); };

test('chapter 2 starts at the new seam and is a main quest', () => {
  const g = atSeam();
  g.pick('Ask Brann about the new seam');
  assert.match(text(g), /Doran and young Pell/);
  assert.doesNotMatch(text(g), /still being written/);
  g.pick('Promise Brann');
  assert.equal(g.S.quests.q_hollow, 'active');
  assert.match(text(g), /Orsa Vane/); assert.match(text(g), /Hesk/);
});

test('the Guild pays, the clan trusts', () => {
  const g = atSeam(); g.pick('Ask Brann about the new seam'); g.pick('Promise Brann');
  const gold = g.S.gold; g.pick('Side with the Guild');
  assert.equal(g.S.gold, gold + 30); assert.equal(g.S.rep.guild, 1); assert.equal(g.S.flags.c2_side, 'guild');
  const g2 = atSeam(); g2.pick('Ask Brann about the new seam'); g2.pick('Promise Brann'); g2.pick('Side with the clan');
  assert.equal(g2.S.flags.clan, 2); assert.equal(g2.S.rep.guild, -1);
});

test('the Keeper\'s Lantern and the blue shard help at the mouth', () => {
  const g = atSeam(S => { S.items.keepers_lantern = 1; S.items.blue_shard = 1; });
  g.pick('Ask Brann about the new seam'); g.pick('Promise Brann'); g.pick('Side with the clan');
  g.pick('Show Hesk the blue shard'); assert.equal(g.S.flags.clan, 3);
  g.pick("Light the Keeper's Lantern"); assert.ok(g.S.flags.c2_lamp);
  g.pick('Go down into the Hollow');
  g.pick("Follow the lantern's golden line");
  assert.equal(g.q('h1').textContent, 'The Crystal Gallery');
});

test('the whole way down to the best ending: the light returned', () => {
  const g = atSeam(S => { S.items.rune_of_light = 1; S.items.mulled_wine = 1; S.flags.ysa_hint = true; });
  easy(g);
  g.pick('Ask Brann about the new seam'); g.pick('Promise Brann'); g.pick('Side with the clan');
  g.pick('Go down into the Hollow'); g.pick('Follow the chalk marks');
  assert.equal(g.q('h1').textContent, 'The Crystal Gallery');
  g.pick('Give Doran something warm'); assert.ok(g.S.flags.doran_up); assert.ok(!g.S.items.mulled_wine);
  g.pick('Follow the singing');
  g.pick('Hold up a rune of light to Pell'); assert.ok(g.S.flags.pell_saved); assert.ok(!g.S.items.rune_of_light);
  assert.equal(g.q('h1').textContent, 'The Hollow');
  g.pick('Run across'); 
  assert.equal(g.q('h1').textContent, 'The Heartstone');
  const gold = g.S.gold;
  g.pick('Give the light back to the Silence');
  assert.equal(g.S.flags.outcome2, 'The Light Returned'); assert.equal(g.S.quests.q_hollow, 'done', 'chapter 3 exists, so chapter 2 can be done');
  assert.equal(g.S.gold, gold + 40);
  assert.match(text(g), /Pell walks out of the mine/);
  g.pick('Climb back up into the light'); assert.ok(g.S.flags.ch2_done);
  g.pick('Out into Greyhold'); assert.equal(g.q('h1').textContent, 'Greyhold');
});

test('the choices at the Heartstone depend on chapter 1 and on trust', () => {
  const g = atSeam(S => { S.flags.outcome = 'A Bitter Flame'; S.flags.ysa_hint = true; });
  g.S.flags.c2_side = 'guild'; g.S.quests.q_hollow = 'active'; g.at('c2_heart');
  const c = g.choices();
  assert.match(c.find(t => /Give the light back/.test(t)), /does not trust you/, 'after a bitter flame the Silence does not trust you');
  assert.match(c.find(t => /Seal the Hollow/.test(t)), /trust of the old clan/);
  assert.match(text(g), /You burned the ones who sang to me/);
  // Without knowing the truth, giving the light back is not even an idea.
  const g2 = atSeam(); g2.S.quests.q_hollow = 'active'; g2.at('c2_heart');
  assert.ok(!g2.choices().some(t => /Give the light back/.test(t)));
  // Rimeborn friends can sing the seal.
  const g3 = atSeam(S => { S.rep.rimeborn = 2; }); g3.S.quests.q_hollow = 'active'; g3.at('c2_heart');
  g3.pick('Seal the Hollow'); assert.equal(g3.S.flags.outcome2, 'The Sealed Deep');
});

test('the Guild gets rich, unless the Silence already hates you: then the Hollow wakes', () => {
  const g = atSeam(); g.S.quests.q_hollow = 'active'; g.at('c2_heart');
  const gold = g.S.gold; g.pick('Let the Guild dig');
  assert.equal(g.S.flags.outcome2, 'The Blue Rush'); assert.equal(g.S.gold, gold + 80); assert.ok(g.S.flags.silence_stirs);
  const g2 = atSeam(S => { S.flags.outcome = 'A Bitter Flame'; }); g2.S.quests.q_hollow = 'active'; g2.at('c2_heart');
  g2.pick('Let the Guild dig'); assert.equal(g2.S.flags.outcome2, 'The Hollow Wakes');
  assert.match(text(g2), /The Silence has found a door/);
});

test('taking the light yourself is an ending of its own, but while chapter 3 is unwritten your hero lives on', () => {
  const g = atSeam(); delete g.w.CHAPTERS.world.written[3]; g.S.quests.q_hollow = 'active'; g.at('c2_heart');
  g.pick('take its light');
  assert.equal(g.S.flags.outcome2, 'The Cold Heart');
  assert.match(text(g), /thief/);
  assert.match(text(g), /Chapter II complete\s*The Hollow Below/); assert.match(text(g), /Your verdict\s*The Cold Heart/);
  assert.equal(g.q('#restart'), null, 'no new tale: you keep your hero');
  assert.match(text(g), /still being written/);
  g.q('#endback').click(); g.settle();
  assert.equal(g.S.scene, 'c2_after'); assert.equal(g.S.flags.outcome, 'The True Light', 'chapter 1 is remembered as it was');
  g.pick('Out into Greyhold'); assert.equal(g.S.scene, 'w_greyhold');
});

test('once chapter 3 exists, the Cold Heart ends the game again', () => {
  const g = atSeam(); g.S.quests.q_hollow = 'active'; g.at('c2_heart');   // chapter 3 exists now
  g.pick('take its light');
  assert.ok(g.q('#restart')); assert.equal(g.q('#endback'), null);
});

test('the last step of chapter 2 stays open until chapter 3 exists; Brann gives a hint about what comes next', () => {
  const g = atSeam(); delete g.w.CHAPTERS.world.written[3]; g.S.quests.q_hollow = 'active'; g.S.flags.outcome2 = 'The Sealed Deep'; g.at('w_gh_mine');
  assert.ok(g.has('Ask Brann what comes next'));
  g.all('#app .choice').find(b => /what comes next/.test(b.textContent)).click();
  assert.match(text(g), /Vael silver/);
  g.settle(); g.at('w_gh_mine'); assert.ok(g.has('Ask Brann what comes next'), 'you can ask again');
  assert.equal(g.S.quests.q_hollow, 'active');
  const last = g.w.CHAPTERS.world.quests.q_hollow.steps.slice(-1)[0];
  assert.match(last[0], /Ask Brann in Greyhold what comes next/); assert.equal(last[1](g.S), false, 'not ticked, even after asking');
});

test('a crew member can hold the bridge, with a warning first, and does not come back', () => {
  const g = atSeam(); g.w.H.joinNamed(g.S, 'rurik'); g.S.quests.q_hollow = 'active'; g.at('c2_vault');
  assert.match(text(g), /Rurik grips his axe/);
  g.pick('Let Rurik hold the bridge');
  assert.match(text(g), /Rurik will not come back/);
  g.pick('No. Find another way'); assert.equal(g.q('h1').textContent, 'The Hollow'); assert.equal(g.S.crew.length, 1);
  g.pick('Let Rurik hold the bridge'); g.pick('Yes. Let Rurik hold it');
  assert.equal(g.S.crew.length, 0); assert.equal(g.S.flags.parted.rurik, 'fell');
  assert.equal(g.q('h1').textContent, 'The Heartstone');
  g.pick('Let the Guild dig'); g.pick('Climb back up');
  assert.match(text(g), /raises a mug to Rurik/);
  // He is gone for good: no "ask Rurik to come with you".
  g.S.flags.rurik_friend = true; g.S.place = 'ysmund'; g.at('w_ys_harbour'); assert.ok(!g.choices().some(c => /Ask Rurik to come/.test(c)));
  assert.match(text(g), /carved his name/);
});

test('the hollowed: a fight when you cannot sneak or light the way', () => {
  const g = atSeam(); g.S.quests.q_hollow = 'active'; g.at('c2_deep');
  g.pick('Fight your way through');
  assert.ok(g.S.fight); assert.deepEqual(g.S.fight.enemies.map(e => e.id || e.key || e.type).length, 2);
});

test('random walks through chapter 2 always reach an ending, without errors', () => {
  const endings = {};
  for (let run = 0; run < 25; run++) {
    let seed = run + 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const g = atSeam(S => { if (run % 3 === 0) S.items.keepers_lantern = 1; if (run % 4 === 0) S.flags.ysa_hint = true; if (run % 5 === 0) S.flags.outcome = 'A Bitter Flame'; S.rep.rimeborn = run % 2 ? 2 : 0; S.level = 6; S.baseHp = 45; S.hp = 45; ['arms', 'survival', 'stealth', 'persuasion', 'lore'].forEach(k => { S.skills[k] = Math.max(S.skills[k] || 0, 5); }); });   // a hero ready for chapter 2
    g.w.Math.random = rnd;
    if (run % 2) g.w.H.joinNamed(g.S, 'rurik');
    g.pick('Ask Brann about the new seam'); g.pick('Promise Brann');
    let ko = false;
    for (let i = 0; i < 200 && !g.S.flags.outcome2; i++) {
      if (g.S.scene === 'ko') { ko = true; break; }
      if (g.S.fight) { const a = g.all('#app [data-f]'); if (a.length) a[0].click(); g.settle(); continue; }
      const btns = g.all('#app .choice:not([disabled])').filter(b => !/Back to Greyhold|Climb back up to Greyhold|Back to the mine|No\. Find|Back to Greyhold for now/.test(b.textContent));
      if (!btns.length) { g.settle(); if (!g.all('#app .choice:not([disabled])').length) break; continue; }
      btns[Math.floor(rnd() * btns.length)].click(); g.settle();
    }
    if (ko) continue;            // knocked out on the way: you wake up in town, the quest waits
    assert.ok(g.S.flags.outcome2, `run ${run} ended at ${g.S.scene}`);
    endings[g.S.flags.outcome2] = (endings[g.S.flags.outcome2] || 0) + 1;
    assert.deepEqual(g.errors, []);
  }
  assert.ok(Object.keys(endings).length >= 3, JSON.stringify(endings));
});

test('Pell can be woken with what Doran told you, and a cook can lure the hollowed away', () => {
  const g = atSeam(); g.S.quests.q_hollow = 'active'; g.S.flags.doran_told = true; g.S.skills.persuasion = 5; g.nextCards('+2');
  g.at('c2_deep'); g.pick('Call Pell the way his mother does');
  assert.ok(g.S.flags.pell_saved); assert.equal(g.q('h1').textContent, 'The Hollow');
  const g2 = atSeam(); g2.S.quests.q_hollow = 'active'; g2.w.H.hire && 0;
  g2.S.crew = [{ id: 'h1', name: 'Mette', role: 'cook', lv: 3, wage: 2, mood: 7, prog: {}, goal: { type: 'days', n: 99 } }];
  g2.nextCards('+2'); g2.at('c2_deep');
  assert.ok(!g2.choices().some(c => /keep them back/.test(c)), 'no guard holding the line twice');
  g2.pick('Let Mette draw them off'); assert.equal(g2.q('h1').textContent, 'The Hollow');
});

test('a firepot shows which stones of the bridge still hold', () => {
  const g = atSeam(S => { S.items.firepot = 1; S.items.iron_spikes = 1; }); g.S.quests.q_hollow = 'active'; g.at('c2_vault');
  assert.ok(!g.choices().some(c => /iron spikes/.test(c)), 'iron spikes are for the Spire causeway');
  g.pick('Throw a firepot'); assert.equal(g.q('h1').textContent, 'The Heartstone'); assert.ok(!g.S.items.firepot);
});

test('the start of chapter 2 stands first, in its own colour', () => {
  const g = atSeam();
  assert.match(g.choices()[0], /Ask Brann about the new seam/);
  assert.ok(g.all('#app .choice')[0].classList.contains('start'));
  g.pick('Ask Brann about the new seam');
  assert.match(g.choices()[0], /Promise Brann/);
  assert.ok(g.all('#app .choice')[0].classList.contains('start'));
});

test('Brann sends you away until you know the coast, and the step stays open', () => {
  const g = atSeam(S => { S.visited = { ysmund: 1, greyhold: 1, camp: 1 }; });
  g.all('#app .choice').find(b => /new seam/.test(b.textContent)).click();
  assert.match(text(g), /Go and see Saltmere and the Drowned Spire first/);
  assert.ok(!g.S.flags.ch2_hook);
  g.settle(); g.at('w_gh_mine');
  assert.ok(g.has('Ask Brann about the new seam'), 'you can ask him again');
  assert.equal(g.q('#app .choice.start'), null);
  g.S.visited.saltmere = 1; g.S.visited.ruin = 1; g.at('w_gh_mine');
  assert.ok(g.all('#app .choice')[0].classList.contains('start'));
});

test('an old save that heard about the seam can still start chapter 2', () => {
  const g = atSeam(S => { S.flags.ch2_hook = true; });
  assert.ok(g.has('Ask Brann about the new seam'));
  g.pick('Ask Brann about the new seam'); g.pick('Promise Brann');
  assert.equal(g.S.quests.q_hollow, 'active');
});

test('now that chapter 3 exists, Brann sends you to Saltmere and the last step of chapter 2 ticks', () => {
  const g = atSeam(); g.S.quests.q_hollow = 'active'; g.S.flags.outcome2 = 'The Sealed Deep'; g.at('w_gh_mine');
  g.all('#app .choice').find(b => /what comes next/.test(b.textContent)).click();
  assert.match(text(g), /Salt Exchange/); assert.ok(!/still being written/.test(text(g)));
  const last = g.w.CHAPTERS.world.quests.q_hollow.steps.slice(-1)[0];
  assert.equal(last[1](g.S), true);
});
