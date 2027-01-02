// A town has two events for you at most, for as long as you stay. Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

test('chapter 1: two city events before Lantern Night, two after it, and the one with the quest is among them', () => {
  for (let n = 0; n < 12; n++) {
    const g = game().start(), S = g.S, H = g.w.H; S.act = 2; S.cityEv = null; S.flags.shrine_done = true;
    const seen = []; for (let d = 0; d < 6; d++) { const e = H.drawEvent(S, 'city', 'square'); if (e) seen.push(e); }
    assert.equal(seen.length, 2); if (g.w.CHAPTERS[1].scenes.ev_oskar.req ? g.w.CHAPTERS[1].scenes.ev_oskar.req(S) : true) assert.ok(seen.includes('ev_oskar'), seen.join());
    assert.ok(H.drawEvent(S, 'road', 'square'), 'the road is not a town'); S.act = 3; assert.ok(H.drawEvent(S, 'city', 'aftermath'), 'the story has moved on');
  }
});
test('in the Rimewild: two for every stay, and a new stay after a journey', () => {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle(); const S = g.S, H = g.w.H, draw = () => H.drawEvent(S, 'city_' + S.place, 'w_' + S.place);
  S.cityEv = null; assert.ok(draw()); assert.ok(draw()); assert.equal(draw(), null); assert.equal(draw(), null);
  S.stats.journeys = (S.stats.journeys || 0) + 1; assert.ok(draw());
});
test("the Watch badge opens the toll gate in Greyhold", () => {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle(); g.S.place = 'greyhold'; g.S.after = 'w_greyhold'; g.at('wv_gh_toll'); assert.equal(g.has('Show him your Watch badge'), false);
  g.S.items.watch_badge = 1; const n = g.S.gold; g.at('wv_gh_toll'); g.pick('Show him your Watch badge'); assert.equal(g.S.gold, n);
});

test('events of chapter 1 come in the open world too: what you met before stands at the bottom of the deck', () => {
  const g = game().start(), S = g.S, w = g.w, deal = w.CHAPTERS[1].deal, met = ['ev_snowball', 'ev_raven', 'ev_storm'];
  S.decks = { city: deal.city.filter(id => !met.includes(id)), road: deal.road.filter(id => !met.includes(id)) };
  g.at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle();
  const C = w.CHAPTERS.world, D = S.decks, last = (deck, ids) => assert.deepEqual([...D[deck]].slice(0, ids.length).sort(), ids, deck);
  assert.equal(D.city_ysmund.length, C.decks.city_ysmund.length); last('city_ysmund', ['ev_snowball', 'ev_storm']); last('road', ['ev_raven']); last('city_camp', ['ev_snowball']);
  for (const id of ['ev_oskar', 'ev_drunk_guard', 'ev_hollowed_edge', 'ev_hollowed_road']) assert.ok(!C.scenes[id], `${id} belongs to chapter 1`);
  for (const deck in C.shared) for (const id of C.shared[deck]) { assert.ok(C.scenes[id] && C.decks[deck].includes(id), id); for (const c of C.scenes[id].choices) for (const f of [c.fight, c.ok && c.ok.fight, c.fail && c.fail.fight]) if (f) assert.ok(C.encounters[f], f); }
  // It plays: you go on to where you were going.
  g.at('ev_raven', S => { S.after = 'w_ysmund'; S.gold = 5; }); g.pick('Shoo it away'); assert.equal(S.scene, 'w_ysmund');
  g.at('ev_lantern_maker', S => { S.after = 'w_ysmund'; }); assert.match(g.q('#app').textContent, /folding again/);
  // A hero who was already on his way gets them once, and keeps what he has.
  const old = JSON.parse(JSON.stringify(S)); delete old.sharedEv; old.mem = { 'ev_peddler#haggle-for-fun': 1 }; old.decks = { city: [], road: ['wv_rd_storm'], city_camp: ['wv_cp_race'] };
  for (let i = 0; i < 2; i++) C.migrate.forEach(f => f(old)); assert.equal(old.decks.road.length, 1 + C.shared.road.length); assert.ok(old.decks.road.includes('wv_rd_storm')); assert.ok(['ev_snowball', 'ev_peddler'].includes(old.decks.city_camp[0])); assert.equal(old.decks.city_camp.length, 3); assert.deepEqual(g.errors, []);
});
test('on a road with a deck of its own you also meet what can happen on every road', () => {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle();
  const S = g.S, seen = { coast: 0, road: 0 }; Object.assign(S, { hp: 40, baseHp: 40 }); S.known.saltmere = 1;
  // Which deck lost a card? (An empty deck is shuffled again first: then it is longer.)
  for (let i = 0; i < 120; i++) { S.place = i % 2 ? 'saltmere' : 'ysmund'; S.time.phase = 0; S.fight = null; S.inter = null; S.hp = 40; S.conditions = {}; g.w.H.repairCart(S);   // (since the cart wears: a cart that breaks down is what happens on the road)
    const before = { coast: S.decks.coast.length, road: S.decks.road.length }; g.w.__ysmund.part.travel(i % 2 ? 'ysmund' : 'saltmere'); for (const d in seen) if (S.decks[d].length !== before[d]) seen[d]++; }
  assert.ok(seen.road > seen.coast && seen.coast > 0, JSON.stringify(seen));
});

// Craften v3, 31 December: stories that teach a recipe and tell you of another, or bring a thing to take apart.
test('the smith\'s boy teaches the Quick Knife and tells of iron wheels; the stuck peddler can give you a knife to take apart', () => {
  const g = game().start({ cls: 'fighter' }).at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle();
  const H = g.w.H, S = g.S;
  g.at('wv_ct_spilled'); g.pick('Help him pick them up'); g.settle();
  assert.equal(H.knows(S, 'quick_knife'), true); assert.ok(H.heard(S, 'iron_bound_wheels').story); assert.equal(H.knows(S, 'iron_bound_wheels'), false);
  g.at('wv_rd_peddler'); g.nextCards('miss'); g.pick('Put your shoulder to it'); g.settle();
  assert.equal(S.items.quick_knife, 1);
  assert.ok(['wv_ct_spilled', 'wv_ct_widow'].every(id => g.w.CHAPTERS.world.decks.city_ysmund.includes(id)));
});

// D (1 January): some choices are only there when you carry a certain thing, and say so.
test('the Watch Seal sends the rovers off, a reading rune reads the forge; only when you carry one, finer versions too', () => {
  const g = game().start({ cls: 'fighter' }).at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle();
  const S = g.S;
  g.at('wv_rd_rovers'); assert.ok(!g.has('Show them the Watch Seal'), 'not without the seal');
  S.items['watch_seal~rare~lucky'] = 1; g.at('wv_rd_rovers'); assert.ok(g.has('Show them the Watch Seal'), 'a Lucky Watch Seal is a Watch Seal too');
  assert.ok(g.choices().some(c => /Show them the Watch SealWith your Lucky Watch Seal/.test(c)), 'it says which one');
  const rep = (S.rep || {}).watch || 0; g.pick('Show them the Watch Seal'); g.settle(); assert.equal(S.fight, null, 'no fight'); assert.equal(S.rep.watch, rep + 1);
  S.items.reading_rune = 1; g.at('wv_ps_forge'); g.pick('Read the door post'); g.settle(); assert.equal(g.w.H.knows(S, 'steel_bar'), true);
  assert.equal(g.w.H.has(S, 'watch_seal'), 1); assert.equal(g.w.H.has(S, 'gate_key'), 0);
});

test('meat from your supplies takes the place of paying for food, and is used up; without it you pay as before', () => {
  const g = game().start({ cls: 'fighter' }).at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle();
  const S = g.S; S.gold = 20; S.mats = {};
  g.at('wv_sn_tracks'); assert.ok(g.has('crowns of food'), 'no meat: you pay');
  S.mats.venison = 2; g.at('wv_sn_tracks');
  assert.ok(!g.has('crowns of food'), 'the paid choice gives way'); assert.ok(g.choices().some(c => /look the other wayUses 1 Venison/.test(c)), "it says what it uses");
  g.pick('from your supplies'); g.settle(); assert.equal(S.mats.venison, 1, 'one venison used'); assert.equal(S.gold, 20, 'no crowns');
});
