// Feedback on B2: badges for travel and trade, the Drowned Spire you can try again, clue texts,
// the Sea Chart reward, Rurik's compass and throwing away items nobody needs.
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

function inWorld() {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = 60; });
  g.q('#toworld').click(); g.settle();
  g.w.Math.random = () => 0.99; g.S.pendingCity = false;
  return g;
}
const choice = (g, text) => g.all('#app .choice').find(b => b.textContent.includes(text));

test('"Take the road" and "Trade" have their own badges, not a numbered shield', () => {
  const g = inWorld();
  const road = choice(g, 'Take the road'), trade = choice(g, 'Trade at the harbour market'), kettle = choice(g, 'Go to the Frozen Kettle');
  assert.ok(road.querySelector('.actbadge') && !road.querySelector('.shield'));
  assert.match(road.textContent, /Travel/);
  assert.ok(trade.querySelector('.actbadge')); assert.match(trade.textContent, /Trade/);
  assert.ok(kettle.querySelector('.actbadge') && !kettle.querySelector('.shield'), 'a place in town has its own badge too (Visit)');
});

test('the Drowned Spire: you can cross again after turning back, and camp only while it is unfinished', () => {
  const g = inWorld();
  g.S.known.ruin = 1; g.S.quests.q_ruin = 'active';
  g.at('w_ruin'); g.nextCards('+2').pick('Cross the causeway');
  assert.equal(g.q('h1').textContent, 'Inside the Spire');
  g.at('w_ruin');                                  // left without finishing
  assert.ok(g.has('Cross the causeway'), 'can try again');
  g.S.time.phase = 3; g.at('w_ruin');
  assert.ok(g.has('Make camp on the cliff and wait for low tide'));
  g.pick('Make camp'); assert.equal(g.S.time.phase, 0);
  assert.ok(g.has('Cross the causeway'));
  g.S.flags.spire_done = true; g.S.time.phase = 3; g.at('w_ruin');
  assert.equal(g.has('Make camp'), false); assert.equal(g.has('Cross the causeway'), false);
});

test('Rimewild clues read as sentences in the journal', () => {
  const g = inWorld();
  Object.assign(g.S.flags, { spire_runes: true, two_fires: true, saw_charts: true });
  g.S.quests.q_ruin = 'active'; g.S.quests.q_letter = 'active';
  g.q('[data-nav=quests]').click(); g.q('[data-qopen=q_ruin]').click();
  let t = g.q('main').textContent;
  assert.doesNotMatch(t, /spire_runes|saw_charts|two_fires/);
  assert.match(t, /Two fires keep the dark/);
  g.q('[data-qopen=q_letter]').click(); t = g.q('main').textContent;
  assert.match(t, /second flame/);
});

test('A Letter for the Keeper rewards the Sea Chart, which helps with the runes', () => {
  const g = inWorld();
  g.S.quests.q_letter = 'active'; g.S.items.keeper_reply = 1;
  g.at('w_sm_abbey'); g.pick("Give Sister Ada the keeper's reply");
  assert.equal(g.S.items.sea_chart, 1);
  const runes = g.w.CHAPTERS.world.scenes.w_spire_in.choices.find(c => c.t === 'Read the runes');
  assert.equal(runes.bonus(g.S), 1);
  g.q('[data-nav=quests]').click();
  assert.doesNotMatch(g.q('main').textContent, /an old chart/);
});

test("Rurik takes his brother's compass if you still carry it", () => {
  const g = inWorld(); g.S.items.brass_compass = 1; const quay = g.S.rep.quay;
  g.at('w_ys_harbour'); g.pick("Give Rurik his brother's compass");
  assert.equal(g.S.items.brass_compass, undefined);
  assert.equal(g.S.rep.quay, quay + 1);
});

test('items: what a story file asks for is needed too, in every chapter', () => {
  const need = (g, k) => g.w.eval(`itemNeed('${k}')`), g = game().start(); for (const k of ['black_shell', 'ice_feather', 'cloudberry_cask', 'brass_compass']) assert.equal(need(g, k), 'quest', k);
  const w = inWorld(); assert.equal(need(w, 'brass_compass'), 'quest'); assert.equal(need(w, 'ice_feather'), null);
});

test('items: throw away what nobody needs; story items and items a quest asks for stay', () => {
  const g = inWorld();
  Object.assign(g.S.items, { black_shell: 1, keepers_lantern: 1, brass_compass: 1 });
  const open = k => { g.q('[data-nav=hero]').click(); if (g.q('[data-htab=pack]')) g.q('[data-htab=pack]').click(); g.q(`[data-sel="pack:${k}"]`).click(); };
  open('keepers_lantern');
  assert.match(g.q('#pop').textContent, /A story item/); assert.equal(g.q('#tipdrop'), null);
  open('brass_compass');
  assert.match(g.q('#pop').textContent, /still needs this/); assert.equal(g.q('#tipdrop'), null);
  open('black_shell');
  assert.match(g.q('#pop').textContent, /Nothing here needs this/);
  g.q('#tipdrop').click();
  assert.match(g.q('#tipdrop').textContent, /for good/);
  g.q('#tipdrop').click();
  assert.equal(g.S.items.black_shell, undefined);
});

test('icons inside text sit on the line', () => {
  const g = inWorld();
  g.S.time.phase = 2; g.q('[data-nav=map]').click(); g.q('[data-sel="place:saltmere"]').click();
  assert.ok(g.q('.mapsheet .icoin'), 'night warning icon is an inline icon');
});

test('the compass quest shows in the journal, and an old save that hid the choice still sees it', () => {
  const g = inWorld(); g.S.items.brass_compass = 1;
  g.S.mem['w_ys_harbour#1'] = 1;                 // remembered by place, before choices were remembered by text
  delete g.S.memV;
  const r = g.reload(); r.w.Math.random = () => 0.99; r.S.pendingCity = false;
  r.at('w_ysmund');
  assert.equal(r.S.quests.q_compass, 'active');
  r.q('[data-nav=quests]').click(); assert.match(r.q('main').textContent, /A Brother's Compass/);
  r.q('[data-nav=story]').click(); r.pick('Go to the harbour');
  assert.ok(r.has("Give Rurik his brother's compass"));
  r.pick("Give Rurik his brother's compass");
  assert.equal(r.S.quests.q_compass, 'done');
});

test('travel stands at the bottom with craft and trade, in the normal colour', () => {
  const g = inWorld();
  const c = g.choices();
  assert.match(c[c.length - 1], /Take the road/);
  assert.equal(g.q('#app .choice.start'), null);
});

test('the map is new after chapter 1: a New mark until you open it', () => {
  const g = inWorld();
  assert.ok(g.q('[data-nav=map] .navnew'));
  g.q('[data-nav=map]').click(); g.q('[data-nav=story]').click();
  assert.equal(g.q('[data-nav=map] .navnew'), null);
});

test('the Rimewild quest leads to Greyhold, where Chapter 2 begins', () => {
  const g = inWorld();
  g.q('[data-nav=quests]').click();
  assert.match(g.q('main').textContent, /Foreman Brann has been asking for you/);
  assert.match(g.q('main').textContent, /Main quest · Chapter 2/);
  assert.match(g.q('main').textContent, /Chapter 2: The Hollow Below/, 'the reward is the next chapter, not chapter 3');
  g.q('[data-nav=story]').click();
  g.S.place = 'greyhold'; g.at('w_gh_mine'); g.pick('Ask Brann about the new seam');
  assert.equal(g.S.flags.ch2_hook, true);
  assert.match(g.q('#app').textContent, /Doran and young Pell/);
  g.q('[data-nav=quests]').click();
  assert.match(g.q('main').textContent, /Promise Foreman Brann to find them, and Chapter 2 begins/);
});
