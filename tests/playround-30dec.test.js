// Bugs from playing on the phone, 30 December 2026. Run: node --test tests/playround-30dec.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

const text = g => g.q('#app').textContent.replace(/\s+/g, ' ');

test('The Road South shows the road over the pass, not the arrival by boat', () => {
  const g = game().start();
  assert.equal(g.w.CHAPTERS[1].scenes.farewell.art, 'scene_road_pass');
});

test('no ship words like "aft" that players do not know', () => {
  const g = game().start(); const C = g.w.CHAPTERS[1];
  const all = JSON.stringify(Object.values(C.scenes).map(sc => [typeof sc.text === 'function' ? '' : sc.text, (sc.choices || []).map(c => [c.t, c.txt, c.ok && c.ok.txt, c.fail && c.fail.txt].map(x => typeof x === 'function' ? '' : x))]));
  assert.doesNotMatch(all, /\baft\b/);
});

test("Jorik's bag gives the boots, the wine and the ticket it names, and the wine and ticket can be sold", () => {
  const g = game().start().at('cellar_end'); g.w.CHAPTERS[1].scenes.cellar_end.enter(g.S);   // at() jumps in without entering
  for (const k of ['soft_boots', 'good_wine', 'ship_ticket']) assert.equal(g.S.items[k], 1, k);
  assert.match(text(g), /Soft Boots, a Bottle of Good Wine and a Ticket to Saltmere/);
  for (const k of ['good_wine', 'ship_ticket', 'soft_boots']) assert.ok(g.w.H.sellable(g.S).includes(k), k + ' can be sold');
});

test('after Jorik is jailed, Corporal Bodil keeps the store, with a shop that also buys', () => {
  const g = game().start().at('square', S => { S.act = 2; S.flags.jorik_jailed = true; S.flags.suspect_jorik = true; S.flags.jorik_done = true; });
  g.pick("Go to the Quartermaster's Store"); assert.equal(g.S.scene, 'store_watch');
  assert.match(text(g), /Corporal Bodil/);
  g.pick("Look at Bodil's shelves"); assert.equal(g.S.scene, 'store_watch_shop');
  assert.ok(g.w.SHOPS.bodil.buys);
  g.pick('Back to the store'); g.pick('Back into town'); assert.equal(g.S.scene, 'square');
  const a3 = game().start().at('aftermath', S => { S.act = 3; });
  a3.pick("Go to the Quartermaster's Store"); assert.equal(a3.S.scene, 'store_watch');
  a3.pick('Back into town'); assert.equal(a3.S.scene, 'aftermath');
  assert.deepEqual(g.errors, []); assert.deepEqual(a3.errors, []);
});

test('starting gear that no shop sells can be sold once you carry it', () => {
  const g = game().start();
  for (const k of ['axe', 'spear', 'bow', 'staff', 'wool_robes', 'chain_mail']) { g.S.items[k] = 1; assert.ok(g.w.H.sellable(g.S).includes(k), k); }
});

test('good conditions such as Well-fed show in green under What changed', () => {
  const g = game().start();
  for (const c of ['well_fed', 'inspired', 'warm']) assert.ok(g.w.RULES.conditions[c].good, c);
  for (const c of ['wounded', 'drunk', 'near_death']) assert.ok(!g.w.RULES.conditions[c].good, c);
});

test("Dragon's Dice says the total and your bet when you lose", () => {
  const g = game().start(), sc = g.w.CHAPTERS.world.scenes.w_dice_first;
  const rolls = [4 / 6];   // the second die: 5
  g.w.Math.random = () => rolls.shift() ?? 0;
  g.S.game = { id: 'dice', stake: 20, bet: 'low', a: 5 };
  sc.choices[0].fx(g.S);
  assert.match(g.w.CHAPTERS.world.scenes.w_game_end.text(g.S), /5 and 5<\/b>: 10\. You bet on low \(2 to 6\)/);
});

test('Planning the Search does not repeat what the page before already said', () => {
  const g = game().start(); const sc = g.w.CHAPTERS.world.scenes.w_exped_site;
  g.S.exSite = 'salt_shoals';
  const t = sc.text(g.S);
  assert.match(t, /A search of <b>The Salt Shoals<\/b> takes/);
  assert.doesNotMatch(t, /Sandbanks off Saltmere/);
});

test('a job that does not fit in the cart says so in a few words', () => {
  const g = game().start();
  assert.equal(g.w.LANG.en.ui.jobNoRoom, 'Not enough room in your cart');
  assert.match(g.w.LANG.en.ui.noRoom, /journal/);
});

test('finishing Living off the Land shows a page of its own', () => {
  const g = game().start(); const S = g.S;
  S.world = true; S.quests.q_craft = 'active'; S.notes = [];
  Object.assign(S.flags, { craft_gathered: true, craft_cooked: true, craft_ate: true });
  g.w.__ysmund.part.ensureCraft(S); const R = g.w.CRAFT.recipes; g.w.H.learn(S, Object.keys(R).find(r => !S.recipes[r] && !R[r].cls));
  assert.equal(S.quests.q_craft, 'done');
  assert.match(S.notes.join(' '), /Quest done: Living off the Land/);
});

test("an enemy's next move stands under its picture, not on it", () => {
  const g = game().start(); g.w.H.startFight('wolves'); g.settle(); g.at(g.S.scene);
  const foes = g.all('#app .foe'); assert.ok(foes.length > 1);
  for (const f of foes) {
    assert.equal(f.querySelector('.foeart .chip'), null, 'nothing on the picture');
    assert.match(f.querySelector('.foetag').textContent, /·/);
  }
  assert.deepEqual(g.errors, []);
});
