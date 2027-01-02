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
  const g = inWorld(); g.S.perks = [];          // no Sea Legs
  assert.deepEqual(g.all('[data-nav]').map(b => b.dataset.nav), ['story', 'map', 'quests', 'hero', 'caravan', 'deck']);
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
  const g = inWorld(); g.S.perks = [];          // no Sea Legs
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

test('quest journal in the world: after chapter 1 the main quest points to Greyhold and chapter 2', () => {
  const g = inWorld();
  toPlace(g, 'camp');
  g.q('[data-nav=quests]').click();
  const t = g.q('.main').textContent;
  assert.match(t, /The Hollow Below/); assert.match(t, /Main quest · Chapter 2/);
  assert.doesNotMatch(t, /Between the chapters/);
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

test('threats on the map: pick a den, travel there, hunt it, win a reward; then it is quiet for some days', () => {
  const g = inWorld(); g.w.RULES.variantChance = 0; g.S.gold = 0; g.S.known.camp = 1; g.S.level = 5; g.S.hp = 40; g.S.baseHp = 40;
  openMap(g);
  assert.ok(g.q('[data-sel="threat:wolf_den"]'), 'the wolf den near Hvitmark');
  assert.ok(g.q('[data-sel="threat:barrow"]'), 'the barrow near Ysmund');
  g.q('[data-sel="threat:wolf_den"]').click();
  assert.match(g.q('.mapsheet').textContent, /The Wolf Den/); assert.match(g.q('.mapsheet').textContent, /3 × Frost Wolf/);
  assert.match(g.q('#thgo').textContent, /Travel to Hvitmark Camp first/);
  g.w.Math.random = () => 0.99; g.S.pendingCity = false; g.q('#thgo').click(); g.settle();
  assert.equal(g.S.place, 'camp');
  openMap(g); g.q('[data-sel="threat:wolf_den"]').click();
  assert.match(g.q('#thgo').textContent, /Go on the hunt/);
  g.q('#thgo').click(); assert.equal(g.S.scene, 'w_th_wolf_den');
  g.pick('Attack'); assert.ok(g.S.fight);
  g.S.fight.enemies.forEach(e => { e.hp = 1; });
  g.nextCards('+2', '+2', '+2', '+2', '+2', '+2');
  for (let i = 0; i < 6 && g.S.fight; i++) { g.q('[data-f="0"]').click(); g.settle(); }
  assert.equal(g.S.gold, 6, 'the reward'); assert.equal(g.S.mats.hide, 2);
  assert.equal(g.S.scene, 'w_th_won'); assert.match(g.q('#app').textContent, /quiet here until day/);
  openMap(g); g.q('[data-sel="threat:wolf_den"]').click();
  assert.match(g.q('.mapsheet button[disabled]').textContent, /Quiet until day/);
});

// Wins the fight that is open now.
function winFight(g) { g.S.fight.enemies.forEach(e => { e.hp = 1; }); for (let i = 0; i < 12 && g.S.fight; i++) { g.S.hp = 40; g.nextCards('+2', '+2', '+2', '+2', '+2', '+2'); g.q('[data-f="0"]').click(); g.settle(); } assert.equal(g.S.fight, null, 'won'); }

test('every den and camp can be fought again when it is back: no reward without a fight', () => {
  const g = inWorld(), T = g.w.THREATS; g.w.RULES.variantChance = 0; g.w.Math.random = () => 0.99; Object.assign(g.S, { level: 5, baseHp: 40, hp: 40, pendingCity: false });
  for (const id in T) for (const round of [1, 2]) {
    Object.assign(g.S, { place: T[id].near, time: { day: round * 40, phase: 3 }, hp: 40 }); g.S.known[T[id].near] = 1;
    openMap(g); g.q(`[data-sel="threat:${id}"]`).click(); g.q('#thgo').click(); assert.equal(g.S.scene, 'w_th_' + id);
    const c = g.choices().join(' | '); assert.match(c, /Attack/, `${id}, time ${round}: ${c}`); assert.doesNotMatch(c, /Return to/, `${id}, time ${round}`);
    const gold = g.S.gold; g.pick('Attack'); assert.equal(g.S.gold, gold, 'nothing yet'); winFight(g); assert.equal(g.S.scene, 'w_th_won'); assert.equal(g.S.gold, gold + T[id].reward.gold); assert.equal(g.S.threats[id].n, round);
  }
});

test('an event with a fight that comes back is a new meeting: you do not walk past it because you won before', () => {
  const g = inWorld(), C = g.w.CHAPTERS.world, D = C.decks; let seen = 0;
  for (const deck in D) for (const id of D[deck]) {
    const sc = C.scenes[id]; if (!sc || !Array.isArray(sc.choices) || !sc.choices.some(c => c.fight) || sc.req && !sc.req(g.S)) continue;
    const look = () => { g.S.decks = { [deck]: [id] }; g.S.cityEv = null; assert.equal(g.w.H.drawEvent(g.S, deck, 'w_greyhold'), id); g.at(id); return g.choices(); };
    g.S.mem = {}; const first = look(); g.S.mem['reach|' + id + '|w_greyhold'] = 1; for (const c of sc.choices) if (c.id) g.S.mem[id + '#' + c.id] = 1;
    assert.deepEqual(look(), first, id); seen++;
  }
  assert.ok(seen >= 3, 'rovers, wolves and the night walker: ' + seen);
});

test('the good name a hunt wins goes through the reputation rules, and you read what it really gave', () => {
  const g = inWorld(), win = g.w.CHAPTERS.world.encounters.th_wolf_den.winFx, T = g.w.THREATS.wolf_den;
  Object.assign(g.S.rep, { rimeborn: 0, guild: 0 }); g.S.repPart = {}; g.S.repGrudge = {};
  const said = () => g.w.CHAPTERS.world.scenes.w_th_won.text(g.S);
  win(g.S); assert.equal(g.S.rep.rimeborn, T.reward.rep.rimeborn); assert.match(said(), /\+1 [^<]*Rimeborn/);
  assert.equal(g.S.repLog.find(x => x.f === 'rimeborn').w, 'a hunt: ' + T.name, 'the reason under Reputation');
  g.S.rep.rimeborn = 2; g.S.repPart = {}; g.S.repGrudge = {};
  win(g.S); assert.equal(g.S.rep.rimeborn, 2, 'near the top one good turn is half a point'); assert.ok(!/Rimeborn<|Rimeborn\./.test(said()));
  win(g.S); assert.equal(g.S.rep.rimeborn, 3);
});

test('the barrow only stirs at night', () => {
  const g = inWorld(); g.S.time.phase = 0;
  openMap(g); g.q('[data-sel="threat:barrow"]').click();
  assert.match(g.q('.mapsheet').textContent, /Only at night/);
  assert.equal(g.q('#thgo'), null);
  g.S.time.phase = 3; openMap(g); g.q('[data-sel="threat:barrow"]').click(); assert.ok(g.q('#thgo'));
});

test('open-world city and road events use the event card from the design study', () => {
  const g = inWorld();
  g.S.after = 'w_ysmund'; g.at('wv_rd_traveller');
  assert.ok(g.q('.evopt'), 'options as event cards'); assert.match(g.q('#app').textContent, /Road Event/i);
  g.at('wv_ys_song'); assert.ok(g.q('.evopt')); assert.match(g.q('#app').textContent, /City Event/i);
  g.at('w_ysmund'); assert.equal(g.q('.evopt'), null, 'a normal scene stays a scene');
});

test('pictures are kept when the screen is drawn again, so they do not blink', () => {
  const g = inWorld(); g.S.items = { fish_stew: 2 };
  g.at('w_ys_kettle'); g.pick('Buy and sell at the bar');
  const art = g.q('#sceneart img');
  g.q('[data-shop="sell:fish_stew"]').click();
  assert.ok(art && g.q('#sceneart img') === art, 'the same picture element, moved into the new screen');
});

test('a city event never waits at the gate: it finds you after you have walked about the town', () => {
  const g = inWorld(); g.w.Math.random = () => 0.01;    // an event whenever one can come
  g.S.pendingCity = true;
  openMap(g); g.q('[data-sel="place:ysmund"]').click(); g.q('#mapgo').click(); g.settle();
  assert.equal(g.S.scene, 'w_ysmund', 'you arrive in peace');
  assert.equal(g.S.cityIn, 1);
  g.pick('Go to the Frozen Kettle'); g.pick('Back to the square'); g.settle();
  assert.ok(g.w.CHAPTERS.world.decks.city_ysmund.includes(g.S.scene), 'a city event, once you walk back through town');
});

test('a picture is still recognised when the host rewrites its src after it is on screen', () => {
  const g = inWorld(); g.S.items = { fish_stew: 2 };
  g.at('w_ys_kettle'); g.pick('Buy and sell at the bar');
  const art = g.q('#sceneart img'); assert.ok(art);
  art.setAttribute('src', 'blob:https://host/1234');   // what a sandboxed host may do
  g.q('[data-shop="sell:fish_stew"]').click();
  assert.ok(g.q('#sceneart img') === art, 'the same picture element');
});

test('a faction shows under Reputation once you have been to its home; the place you are in has a pin, not a star', () => {
  const g = inWorld(); g.S.rep.merchants = 0; g.S.met = {}; delete g.S.visited.saltmere;
  g.q('[data-nav=quests]').click(); g.q('[data-qtab=rep]').click();
  assert.ok(!/The Saltmere Merchants/.test(g.q('.main').textContent));
  g.S.visited.saltmere = 1; g.q('[data-qtab=quests]').click(); g.q('[data-qtab=rep]').click();
  assert.match(g.q('.main').textContent, /The Saltmere Merchants/);
  openMap(g);
  assert.ok(g.q('[data-sel="place:ysmund"] .mherepin'), 'a pin where you are');
  assert.ok(!/★/.test(g.q('.mpins').textContent), 'no star');
});
