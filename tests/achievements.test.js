// Demo feedback D: achievements in the Quest Journal, clues with their quests, finished chapters to look back at.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

function inWorld() {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = 100; });
  g.q('#toworld').click(); g.settle(); g.S.pendingCity = false;
  return g;
}
const journal = (g, tab) => { g.q('[data-nav=quests]').click(); if (tab) g.q(`[data-qtab=${tab}]`).click(); return g.q('main').textContent.replace(/\s+/g, ' '); };

test('the end of chapter 1 is kept, and can be opened again from the journal', () => {
  const g = inWorld();
  const t = journal(g, 'achieve');
  assert.match(t, /Chapter I complete/); assert.match(t, /The True Light/);
  g.q('[data-recap="0"]').click();
  assert.match(g.q('main').textContent, /Your verdict\s*The True Light/);
  g.q('#recapback').click(); assert.match(g.q('main').textContent, /Achievements/);
});

test('achievements count what you do: fights, journeys, deals, craft levels, crew', () => {
  const g = inWorld();
  Object.assign(g.S.stats, { fights: 6, journeys: 21, deals: 3, hired: 1, passed: 12 });
  g.S.craftXp = { cooking: 7 };
  const t = journal(g, 'achieve');
  assert.match(t, /Monster Slayer/); assert.match(t, /6 \/ 25/, 'bronze reached, on to silver');
  assert.match(t, /Wanderer.*21 \/ 60/); assert.match(t, /Merchant.*3 \/ 10/);
  assert.match(t, /Cook.*Reach Cooking level 4/, 'level 3 is bronze; next is 4');
  assert.match(t, /Captain/);
  assert.ok(g.q('[data-qtab=achieve]').textContent.match(/\d+/), 'the tab shows how many you have');
});

test('the counters really count: a journey on the map', () => {
  const g = inWorld(); const before = Object.assign({}, g.S.stats);
  g.q('[data-nav=map]').click(); g.q('[data-sel="place:camp"]').click(); g.q('#mapgo').click(); g.settle();
  assert.equal(g.S.stats.journeys, (before.journeys || 0) + 1); assert.ok(g.S.stats.roadDays >= 1);
});

test('clues live in the quest they belong to', () => {
  const g = inWorld(); Object.assign(g.S.flags, { spire_runes: true }); g.S.quests.q_ruin = 'active';
  journal(g); g.q('[data-qopen=q_ruin]').click();
  assert.match(g.q('.qcard.open').textContent, /Clues · 1/);
  assert.equal(g.q('[data-qtab=clues]'), null, 'no separate clues tab any more');
});
