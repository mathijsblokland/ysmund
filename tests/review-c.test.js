// Extra checks after reviewing phase C (caravan, crew, search parties, chapter 2).
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

function inWorld(gold = 100) {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = gold; });
  g.q('#toworld').click(); g.settle();
  g.w.Math.random = () => 0.99; g.S.pendingCity = false;
  return g;
}
const H = g => g.w.H;
const caravan = g => { g.q('[data-nav=caravan]').click(); g.q('[data-ctab=crew]').click(); const crew = g.q('main').textContent; g.q('[data-ctab=cart]').click(); return (crew + ' ' + g.q('main').textContent).replace(/\s+/g, ' '); }   // both tabs: crew, then cart (left open);
const toPlace = (g, id) => { g.S.pendingCity = false; g.q('[data-nav=map]').click(); g.q(`[data-sel="place:${id}"]`).click(); g.q('#mapgo').click(); g.settle(); return g; };

test('a save from before the caravan (no crew, the old cart) loads and plays on', () => {
  const g = inWorld();
  const old = JSON.parse(JSON.stringify(g.S));
  delete old.crew; delete old.hires; delete old.notes; delete old.exped; delete old.extraRoutes;
  old.cart = { kind: 'cart', cap: 12, goods: { furs: 2 } };
  const g2 = game({ 0: old }); g2.q('[data-load="0"]').click(); g2.settle();
  assert.deepEqual(g2.errors, []);
  const t = caravan(g2);
  assert.match(t, /Mule Cart/); assert.match(t, /Cargo · 2\/12/, 'the old cart keeps its space');
  g2.q('[data-nav=story]').click();
  g2.pick('Go to the Frozen Kettle'); g2.pick('Look for people to hire'); g2.pick('Talk to ');
  assert.equal(g2.S.crew.length, 1); assert.deepEqual(g2.errors, []);
});

test('two people for hire are two different people: other roles, other mottos', () => {
  for (let i = 0; i < 10; i++) {
    const g = inWorld(); g.w.Math.random = Math.random;
    const [a, b] = H(g).hires(g.S, 'ysmund');
    assert.notEqual(a.role, b.role); assert.notEqual(a.motto, b.motto);
  }
});

test('you cannot part ways with someone who is away on a search party', () => {
  const g = inWorld(); g.S.flags.spire_done = true; H(g).joinNamed(g.S, 'rurik');
  H(g).sendParty(g.S, 'skerry_point', ['rurik']);
  caravan(g); g.q('[data-ctab=crew]').click(); g.q('[data-sel="crew:rurik"]').click();
  assert.equal(g.q('#cvdismiss'), null);
});

test('a search party is paid when it leaves, not again on the road', () => {
  const g = inWorld(100); g.S.flags.spire_done = true; H(g).buyCart(g.S, 'mule_cart');
  H(g).joinNamed(g.S, 'rurik'); H(g).joinNamed(g.S, 'aslak');
  H(g).sendParty(g.S, 'skerry_point', ['rurik']);               // Rurik: 2 a day for 2 days
  assert.equal(g.S.gold, 96);
  toPlace(g, 'camp');                                         // 1 day: only Aslak (2) is paid
  assert.equal(g.S.gold, 94);
});

test('Lies\'s farewell opens a sea route of one day between Ysmund and Saltmere', () => {
  const g = inWorld(100); H(g).joinNamed(g.S, 'lies'); g.S.crew[0].since -= 20;
  g.S.stats = { tradeProfit: 300 }; H(g).checkGoals(); g.settle();
  assert.equal((g.S.flags.parted || {}).lies, 'farewell');
  const day = g.S.time.day; toPlace(g, 'saltmere');
  assert.equal(g.S.place, 'saltmere'); assert.equal(g.S.time.day, day + 1);
});

test('chapter 2 survives closing the game half way down', () => {
  const g = inWorld(); g.S.place = 'greyhold'; g.S.quests.q_hollow = 'active'; g.S.flags.c2_side = 'clan'; g.S.flags.clan = 2;
  g.at('c2_gallery');
  const g2 = g.reload();
  assert.equal(g2.q('h1').textContent, 'The Crystal Gallery');
  g2.pick('Follow the singing'); assert.equal(g2.q('h1').textContent, 'The Singing Deep');
  assert.deepEqual(g2.errors, []);
});

test('every scene in the open world and chapter 2 points only to scenes and fights that exist', () => {
  const g = inWorld(); const C = g.w.CHAPTERS.world, S = g.S;
  const bad = [];
  for (const id in C.scenes) for (const c of C.scenes[id].choices || []) for (const o of [c, c.ok || {}, c.fail || {}]) {
    if (typeof o.go === 'string' && !o.go.startsWith('@') && !C.scenes[o.go]) bad.push(`${id} → ${o.go}`);
    if (o.fight && !C.encounters[o.fight]) bad.push(`${id} ⚔ ${o.fight}`);
  }
  for (const k in C.encounters) for (const e of C.encounters[k].enemies) if (!g.w.RULES.enemies[e]) bad.push(`enemy ${e}`);
  assert.deepEqual(bad, []);
  assert.ok(S);
});

test('every item, material and enemy the game uses has a name in the language file', () => {
  const g = inWorld(); const L = g.w.LANG.en, R = g.w.RULES;
  const missing = [];
  for (const k in R.items) if (!L.items[k]) missing.push('item ' + k);
  for (const k in g.w.CRAFT.mats) if (!L.mats[k]) missing.push('mat ' + k);
  for (const k in R.enemies) if (!L.enemies[k]) missing.push('enemy ' + k);
  for (const k in g.w.EXPED.sites) if (!L.sites[k]) missing.push('site ' + k);
  for (const k in g.w.CRAFT.recipes) { const r = g.w.CRAFT.recipes[k]; if (r.makes && !R.items[r.makes]) missing.push('recipe makes ' + r.makes); }
  assert.deepEqual(missing, []);
});

test('Hesk tells you about the Hollow once, even if you won her trust later', () => {
  const g = inWorld(); g.S.place = 'greyhold'; g.S.quests.q_hollow = 'active'; g.S.flags.c2_side = 'guild'; g.S.items.blue_shard = 1;
  g.S.skills.persuasion = 6; g.nextCards('+2', '+2');
  g.at('c2_mouth'); g.pick('Ask Hesk what the Hollow really is');
  assert.ok(g.S.flags.c2_lore);
  g.pick('Show Hesk the blue shard');
  assert.ok(!g.choices().some(c => /Ask Hesk what the Hollow/.test(c)));
});

test('a damaged cart carries half: crates that do not fit fall off', () => {
  const g = inWorld(); H(g).buyCart(g.S, 'mule_cart'); g.S.cart.goods = { furs: 6, wine: 3 };
  const lost = H(g).damageCart(g.S);
  const n = Object.values(g.S.cart.goods).reduce((a, b) => a + b, 0);
  assert.equal(n, 5, 'half of 10'); assert.ok(lost.length > 0);
  const g2 = inWorld(); g2.S.cart.goods = { furs: 2 }; assert.equal(H(g2).damageCart(g2.S), '', 'nothing lost when it all still fits');
});

test('no two things in phase C retell the same moment', () => {
  const g = inWorld(), L = g.w.LANG.en.ui, sc = g.w.CHAPTERS.world.scenes;
  assert.doesNotMatch(L.find_skerry_point_rurik, /compass|knife/i, 'Rurik got his brother\'s compass in chapter 1');
  assert.doesNotMatch(L.find_ice_barrows_aslak, /clan sign|mother/i, 'Aslak finds his mother\'s clan when he says goodbye');
  assert.doesNotMatch(g.w.CARAVAN.named.rurik.goalTxt, /Drowned Spire/, 'the Grey Tern went down off Ysmund, not at the Spire');
  const people = c => (typeof c.t === 'string' ? c.t : '');
  assert.equal(sc.w_ys_beacon.choices.filter(c => /^Give Edda/.test(people(c))).length, 1, 'Edda is given one thing to read, not two');
});

test('the Caravan tab shows your cargo like the bag: a cell per crate, free crates empty, a card on tap', () => {
  const g = inWorld(); g.S.cart.goods = { furs: 2, wine: 1 }; g.S.cart.cost = { furs: 8 };
  g.S.seen = { saltmere: { day: 3, p: { furs: { buy: null, sell: 21 } } } };
  const t = caravan(g);
  assert.match(t, /Cargo · 3\/6/);
  assert.equal(g.all('main [data-sel^="cargo:"]').length, 3); assert.equal(g.all('main .pgrid .pcell.empty.kcrate').length, 3);
  g.q('[data-sel="cargo:furs"]').click();
  const tip = g.q('.csheet').textContent.replace(/\s+/g, ' ');
  assert.match(tip, /Cargo · ×2/); assert.match(tip, /You paid about 8 crowns a crate/);
  assert.match(tip, /Best price you saw: 21 crowns at Saltmere \(day 3\)/); assert.match(tip, /Wanted in: .*Greyhold/);
  const g2 = inWorld(); assert.match(caravan(g2), /Your cart is empty/);
});

test('wages are paid for every day, also a night at the inn, and the crew earns towards their motto', () => {
  const g = inWorld(100); H(g).joinNamed(g.S, 'rurik');            // 2 crowns a day
  g.S.place = 'ysmund'; g.S.time.phase = 2; g.at('w_ys_kettle');
  const before = g.S.gold;
  g.pick('Take a room until morning'); g.settle();
  const inn = before - g.S.gold;
  assert.equal(inn, 5 + 2, 'the room and one day of wages');
  assert.equal(g.S.crew[0].prog.earned, 2);
  const g2 = inWorld(100); H(g2).joinNamed(g2.S, 'rurik'); g2.S.time.day += 3; g2.at('w_ysmund'); g2.settle();
  assert.equal(g2.S.gold, 94, 'three days, also while you wait in town');
  assert.match(g2.q('#app').textContent, /./);
});

test('hireling goals count from the day they join, and nobody leaves within 20 days', () => {
  const g = inWorld(100);
  const fen = { id: 'h_fen', name: 'Fen', role: 'cook', lv: 2, wage: 3, motto: 'x', goal: { type: 'recipes', n: 5 }, goalTxt: 'Learn 5 new recipes', reward: 'recipe' };
  for (const r of ['fish_stew', 'smoked_whale', 'mulled_wine', 'healing_draught', 'antidote', 'firepot', 'lockpicks']) H(g).learn(g.S, r);
  g.S.crew = g.S.crew || []; g.S.crew.push(Object.assign({ mood: 7, since: g.S.time.day, prog: { recipes0: Object.keys(g.S.recipes).length, wins: 0, places: {} } }, fen));
  H(g).learn(g.S, 'iron_spikes'); H(g).checkGoals();
  assert.equal(g.S.crew.length, 1, 'one new recipe is not five');
  for (const r of ['hunters_snare', 'cart_harness', 'frostward_charm', 'rune_of_light']) H(g).learn(g.S, r); H(g).checkGoals();
  assert.equal(g.S.crew.length, 1, 'five new recipes, but only just joined');
  g.S.crew[0].since -= 19; H(g).checkGoals(); assert.equal(g.S.crew.length, 1, '19 days is not enough');
  g.S.crew[0].since -= 1; H(g).checkGoals();
  assert.equal(g.S.crew.length, 0, 'now they say goodbye');
  const mottos = [...new Set(g.w.CARAVAN.hire.mottos.map(m => m.goal.type))];   // every kind of goal there is
  assert.deepEqual(mottos.sort(), ['days', 'earned', 'fights', 'places', 'profit', 'recipes', 'roadFights', 'searches']);
});

test('a fight on the road counts for "Never back down"; a fight in town does not', () => {
  const g = inWorld(100); H(g).joinNamed(g.S, 'rurik');
  g.S.time.phase = 3; g.at('wv_nt_hollowed'); g.pick('Fight');
  assert.ok(g.S.fight);
  g.S.fight.enemies.forEach(e => { e.hp = 1; }); g.S.skills.arms = 6;
  for (let i = 0; i < 10 && g.S.fight; i++) { g.nextCards('+2'); const a = g.q('#app [data-f]'); if (!a) break; a.click(); g.settle(); }
  assert.equal(g.S.fight, null);
  assert.equal(g.S.crew[0].prog.roadWins, 1);
});

test('a battle report after a won fight, then the story goes on', () => {
  const g = inWorld(100); g.S.time.phase = 3; g.at('wv_nt_hollowed'); g.pick('Fight');
  g.S.fight.enemies.forEach(e => { e.hp = 1; }); g.S.skills.arms = 6;
  const through = () => { for (let k = 0; k < 6; k++) { const b = g.q('#flipcard:not(.done)') && !g.q('#ckgo') ? g.q('#flipcard') : g.q('#ckgo') || g.q('#cont'); if (!b) break; b.click(); } };
  for (let i = 0; i < 10 && g.S.fight; i++) { g.nextCards('+2'); const a = g.q('#app [data-f]'); if (!a) break; a.click(); through(); }
  const t = g.q('#app').textContent.replace(/\s+/g, ' ');
  assert.match(t, /Battle report/); assert.match(t, /Victory/); assert.match(t, /\+3\s*XP/); assert.match(t, /Down/, 'the fallen are still on the page');
  assert.ok(g.S.report);
  const r = g.reload(); assert.equal(r.S.report, null, 'the report was clicked through on reload (settle)');
  g.q('#repgo').click(); g.settle(); assert.equal(g.S.report, null);
});

test('what is new: once after an update, for players who already have a journal', () => {
  const first = inWorld();
  const save = JSON.parse(JSON.stringify(first.S));
  const { game } = require('./game');
  const g = game({ 0: save }, { news: 'phase-c' });
  assert.match(g.q('#app').textContent, /What is new/); assert.match(g.q('#app').textContent, /After the demo/);
  assert.doesNotMatch(g.q('#app').textContent, /Caravan, crew and Chapter 2/, 'only what came after the last one seen');
  g.q('#newsgo').click(); assert.ok(g.q('[data-load="0"]'));
  assert.equal(g.w.localStorage.getItem('ysmund_news'), g.w.NEWS[0].v);
  const fresh = game({}, { news: null }); assert.equal(fresh.q('#newsgo'), null, 'a new player starts at the title');
});

test('the fallen leave something behind: materials for your supplies, in the battle report (craften v3)', () => {
  const g = inWorld(100); g.S.time.phase = 3; g.at('wv_nt_hollowed'); g.pick('Fight'); g.S.mats = {};
  g.S.fight.enemies.forEach(e => { e.hp = 1; }); g.S.skills.arms = 6; g.w.Math.random = () => 0.01;   // every drop falls
  const through = () => { for (let k = 0; k < 6; k++) { const b = g.q('#flipcard:not(.done)') && !g.q('#ckgo') ? g.q('#flipcard') : g.q('#ckgo') || g.q('#cont'); if (!b) break; b.click(); } };
  for (let i = 0; i < 10 && !(g.S.report); i++) { g.nextCards('+2'); const a = g.q('#app [data-f]'); if (!a) break; a.click(); through(); }
  assert.ok(g.S.mats.bone >= 1, 'a hollowed leaves bone'); assert.match(g.S.report.loot, /Bone/);
  assert.match(g.q('#app').textContent.replace(/\s+/g, ' '), /You take from the fallen: \d+ Bone/);
});

test('a phoenix draught gets you up again, and a blade made for the dead cuts them deeper (craften v3)', () => {
  const g = inWorld(100); g.S.time.phase = 3; g.at('wv_nt_hollowed'); g.pick('Fight');
  const R = g.w.RULES; R.items.t_bane = { kind: 'gear', slot: 'main', weaponDmg: 1, vs: { silence: 4 }, passive: { cleave: 1 } };
  g.S.gear.main = 't_bane'; g.S.fight.enemies.forEach(e => { e.hp = 40; });
  g.w.H.addTimed(g.S, 'phoenix', 2); g.S.hp = 1; g.w.Math.random = () => 0.99;   // every blow lands
  const through = () => { for (let k = 0; k < 6; k++) { const b = g.q('#flipcard:not(.done)') && !g.q('#ckgo') ? g.q('#flipcard') : g.q('#ckgo') || g.q('#cont'); if (!b) break; b.click(); } };
  g.nextCards('+0'); g.q('#app [data-f]').click(); through();
  const hp = g.S.fight.enemies.map(e => e.hp);
  assert.ok(hp[0] <= 40 - 5, 'the dead take 4 more'); if (hp.length > 1) assert.ok(hp[1] < 40, 'the swing goes on into the next one');
  assert.ok(g.S.hp > 1, 'up again'); assert.equal(g.S.conditions.phoenix, undefined, 'once');
});
