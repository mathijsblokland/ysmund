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
const caravan = g => { g.q('[data-nav=hero]').click(); g.q('[data-htab=caravan]').click(); return g.q('main').textContent.replace(/\s+/g, ' '); };
const toPlace = (g, id) => { g.S.pendingCity = false; g.q('[data-nav=map]').click(); g.q(`[data-sel="place:${id}"]`).click(); g.q('#mapgo').click(); g.settle(); return g; };

test('a save from before the caravan (no crew, the old cart) loads and plays on', () => {
  const g = inWorld();
  const old = JSON.parse(JSON.stringify(g.S));
  delete old.crew; delete old.hires; delete old.notes; delete old.exped; delete old.extraRoutes;
  old.cart = { kind: 'cart', cap: 12, goods: { furs: 2 } };
  const g2 = game({ 0: old }); g2.q('[data-load="0"]').click(); g2.settle();
  assert.deepEqual(g2.errors, []);
  const t = caravan(g2);
  assert.match(t, /Mule Cart/); assert.match(t, /2\/12\s*Cargo/, 'the old cart keeps its space');
  g2.q('[data-nav=story]').click();
  g2.pick('Go to the Frozen Kettle'); g2.pick('Look for people to hire'); g2.pick('Hire ');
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
  caravan(g); g.q('[data-sel="crew:rurik"]').click();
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
  const g = inWorld(100); H(g).joinNamed(g.S, 'lies');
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
  assert.equal(g.all('main [data-sel^="cargo:"]').length, 3); assert.equal(g.all('main .pgrid .pcell.empty').length, 3);
  g.q('[data-sel="cargo:furs"]').click();
  const tip = g.q('main').textContent.replace(/\s+/g, ' ');
  assert.match(tip, /Cargo · ×2/); assert.match(tip, /You paid about 8 crowns a crate/);
  assert.match(tip, /Best price you saw: 21 crowns at Saltmere \(day 3\)/); assert.match(tip, /Wanted in: .*Greyhold/);
  const g2 = inWorld(); assert.match(caravan(g2), /Your cart is empty/);
});
