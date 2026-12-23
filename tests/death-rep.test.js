// When you fall: 1 health, a Brush with Death that nothing cures, counted for the achievements.
// Reputation shows only the factions you have met, also at the end of a chapter.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');
const fall = (g, ch = 'world') => { g.w.CHAPTERS[ch].scenes.ko.enter(g.S); g.at('ko'); return g; };
const inWorld = () => { const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = 50; }); g.q('#toworld').click(); g.settle(); return g; };

test('falling in the open world: you wake in the inn of that place, patched up, with a Brush with Death; the place thinks less of you', () => {
  const g = inWorld(); g.S.place = 'greyhold'; g.S.visited.greyhold = 1; g.S.rep.guild = 1; g.w.H.addCondition(g.S, 'poisoned');
  fall(g);
  assert.equal(g.S.hp, g.w.H.maxhp(g.S), 'full health'); assert.ok(g.S.conditions.near_death); assert.ok(!g.S.conditions.poisoned, 'what the fight did is gone');
  assert.equal(g.S.gold, 50, 'no money'); assert.equal(g.S.rep.guild, -1, 'the Guild patched you up');
  assert.match(g.q('#app').textContent, /Lamp and Pick/);
  g.pick('Get up'); assert.equal(g.S.scene, 'w_gh_inn');
  assert.equal(g.S.stats.deaths, 1);
});

test('a Brush with Death cannot be cured: not by rest, not by a remedy; it passes after the days', () => {
  const g = inWorld(); fall(g); const max = g.w.H.maxhp(g.S);
  g.w.H.rest(g.S); assert.ok(g.S.conditions.near_death, 'rest does not help'); assert.equal(g.w.H.maxhp(g.S), max);
  g.S.time.day += g.w.RULES.death.days + 1; g.w.H.rest(g.S); g.at('w_ysmund');
  assert.ok(!g.S.conditions.near_death, 'gone after the days');
  assert.ok(g.w.H.maxhp(g.S) > max);
});

test('falling in chapter 1: patched up in the Kettle, and the Watch thinks less of you', () => {
  const g = fall(game().start().at('town', S => { S.act = 1; S.rep.watch = 0; }), 1);
  assert.equal(g.S.hp, g.w.H.maxhp(g.S)); assert.ok(g.S.conditions.near_death); assert.equal(g.S.rep.watch, -2);
  assert.match(g.q('#app').textContent, /Brush with Death/);
});

test('the achievements count how often you got back on your feet', () => {
  const g = inWorld(); fall(g); fall(g);
  g.q('[data-nav=quests]').click(); const tab = g.all('[data-qtab]').find(b => /chiev/i.test(b.textContent)); if (tab) tab.click();
  assert.match(g.q('.main').textContent, /Back on Your Feet/);
});

test('the end of chapter 1 shows only the factions you met', () => {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.rep.watch = 2; });
  const t = g.q('#app').textContent;
  assert.match(t, /Watch: /); assert.doesNotMatch(t, /The Saltmere Merchants|The Greyhold Guild/);
});
