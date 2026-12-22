// Phase B1: the open world after chapter 1. Map, travel, day and night, places and their quests.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

// A hero who has finished chapter 1 and stepped into the Rimewild.
function inWorld(o) {
  const g = game().start(o).at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = 60; });
  g.q('#toworld').click(); g.settle();
  return g;
}
const openMap = g => { g.q('[data-nav=map]').click(); return g; };
const travelTo = (g, id) => { openMap(g); g.q(`[data-sel="place:${id}"]`).click(); g.q('#mapgo').click(); g.settle(); return g; };
const toPlace = (g, id) => { g.w.Math.random = () => 0.99; g.S.pendingCity = false; return travelTo(g, id); };  // no road or city events

test('chapter end opens the Rimewild instead of starting over', () => {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; });
  assert.ok(g.q('#toworld'), 'Into the Rimewild button');
  assert.equal(g.q('#restart'), null, 'no "new tale" that would wipe the save');
  g.q('#toworld').click(); g.settle();
  assert.equal(g.S.world, true);
  assert.deepEqual({ ...g.S.time }, { day: 1, phase: 0 });
  assert.equal(g.q('h1').textContent, 'Ysmund');
  assert.match(g.q('.hud').textContent, /Day 1 · Morning/);
});

test('endings that end the story still offer a new tale', () => {
  const g = game().start().at('end_silence', S => { S.flags.outcome = 'The Pale Silence'; });
  assert.ok(g.q('#restart')); assert.equal(g.q('#toworld'), null);
});

test('map: the Map tab appears in the world, with the four known places and no ruin yet', () => {
  const g = inWorld();
  assert.deepEqual(g.all('[data-nav]').map(b => b.dataset.nav), ['story', 'map', 'quests', 'hero', 'skills', 'deck']);
  openMap(g);
  assert.deepEqual(g.all('[data-sel^="place:"]').map(b => b.dataset.sel.slice(6)).sort(), ['camp', 'greyhold', 'saltmere', 'ysmund']);
  g.q('[data-sel="place:saltmere"]').click();
  assert.match(g.q('.mapsheet').textContent, /3 days/);
  assert.match(g.q('.mapsheet').textContent, /Low danger/);
});

test('travel takes whole days and keeps the part of the day; you arrive at the place', () => {
  const g = inWorld();
  g.S.time = { day: 1, phase: 1 };
  toPlace(g, 'greyhold');
  assert.deepEqual({ ...g.S.time }, { day: 3, phase: 1 }, '2 days, still afternoon');
  assert.equal(g.S.place, 'greyhold');
  assert.ok(g.S.visited.greyhold);
});

test('travel goes the shortest way over known roads', () => {
  const g = inWorld();
  g.S.place = 'camp';
  openMap(g); g.q('[data-sel="place:saltmere"]').click();
  assert.match(g.q('.mapsheet').textContent, /4 days/, 'camp → Ysmund → Saltmere is 1 + 3');
  assert.match(g.q('.mapsheet').textContent, /By way of Ysmund/);
});

test('night: shops and the abbey are closed, the inn is open', () => {
  const g = inWorld();
  toPlace(g, 'saltmere');
  g.S.time.phase = 3; g.q('[data-nav=map]').click(); g.q('[data-nav=story]').click();
  const market = g.all('#app .choice').find(b => b.textContent.includes('Walk through the market'));
  assert.ok(market.disabled); assert.match(market.textContent, /Closed at night/);
  assert.ok(!g.all('#app .choice').find(b => b.textContent.includes('Striped Sail')).disabled);
  assert.match(g.q('.hud').textContent, /Night/);
});

test('resting at an inn heals you and wakes you in the morning', () => {
  const g = inWorld();
  g.S.time = { day: 2, phase: 2 }; g.S.hp = 3;
  g.pick('Go to the Frozen Kettle').pick('Take a room until morning');
  assert.deepEqual({ ...g.S.time }, { day: 3, phase: 0 });
  assert.equal(g.S.hp, g.w.H.maxhp(g.S));
});

test('things you do in a place take parts of the day', () => {
  const g = inWorld();
  g.pick('Go to the Frozen Kettle');
  const ask = g.all('#app .choice').find(b => b.textContent.includes('roads are like'));
  assert.match(ask.textContent, /1 part of the day/);
  g.pick('Ask Greta what the roads are like');
  assert.equal(g.S.time.phase, 1);
});

test('quest: The First Fire, from the keeper at night to the Drowned Spire and back', () => {
  const g = inWorld();
  g.pick('Climb to the beacon');
  assert.match(g.q('.prose').textContent, /Come back after dark/);
  g.pick('Wait here until nightfall');
  g.pick('Ask Edda about the old logbook');
  assert.equal(g.S.quests.q_ruin, 'active');
  openMap(g); assert.ok(g.q('[data-sel="place:ruin"]'), 'the ruin shows as a rumour');
  g.q('[data-nav=story]').click(); g.pick('Back to the square').pick('Go to the harbour').pick('Ask Rurik about the light on the sea stack');
  assert.equal(g.S.known.ruin, 1);
  g.S.time.phase = 0; toPlace(g, 'ruin');
  g.S.skills.survival = 5; g.S.skills.stealth = 5;
  g.nextCards('+2').pick('Cross the causeway');
  g.pick('Climb straight to the top');
  g.nextCards('+2').pick('Slip past and take the lantern');
  assert.ok(g.S.items.keepers_lantern);
  assert.ok(g.S.flags.spire_done);
});

test('quest: Three Knocks only happens at night', () => {
  const g = inWorld();
  toPlace(g, 'greyhold');
  g.pick('Go to the mine').pick('Ask Brann about the knocking');
  const down = g.all('#app .choice').find(b => b.textContent.includes('Go down the old shaft'));
  assert.ok(down.disabled, 'not by day');
  g.pick('Wait at the mine until nightfall');
  g.S.skills.stealth = 5; g.nextCards('+2');
  g.pick('Go down the old shaft').pick('Shield your lantern');
  assert.ok(g.S.flags.mine_done);
  g.pick('Climb back up').pick('Tell Brann what you found');
  assert.equal(g.S.quests.q_mine, 'done');
});

test('quest journal in the world: The Rimewild main quest tracks places you visited', () => {
  const g = inWorld();
  toPlace(g, 'camp');
  g.q('[data-nav=quests]').click();
  const t = g.q('.main').textContent;
  assert.match(t, /The Rimewild/);
  assert.match(t, /Visit Hvitmark Camp/);
});

test('saves and reloads in the world, with time and place', () => {
  const g = inWorld();
  toPlace(g, 'camp');
  const g2 = g.reload();
  assert.equal(g2.S.world, true); assert.equal(g2.S.place, 'camp');
  assert.ok(g2.all('[data-nav=map]').length);
});

test('the road never runs out of events: an empty deck is shuffled again', () => {
  const g = inWorld();
  for (const k in g.S.decks) g.S.decks[k] = [];
  g.S.lastEv = { road: 'wv_rd_rovers' };
  g.w.Math.random = () => 0.01;
  openMap(g); g.q('[data-sel="place:camp"]').click(); g.q('#mapgo').click();
  g.q('#cont') && g.q('#cont').click();
  assert.match(g.S.scene, /^wv_/, 'an event on the road');
  assert.notEqual(g.S.scene, 'wv_rd_rovers', 'not the one you saw last');
});

test('an event that comes round again has all its choices open again', () => {
  const g = inWorld();
  g.S.mem = { 'wv_nt_lights#Run for it': 1 };
  g.S.decks.night = ['wv_nt_lights'];
  assert.equal(g.w.H.drawEvent(g.S, 'night', 'w_ysmund'), 'wv_nt_lights');
  g.at('wv_nt_lights'); assert.ok(g.has('Run for it'));
});
