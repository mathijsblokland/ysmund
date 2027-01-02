// No endless gold or experience: repeatable choices are limited, practice gives no test experience,
// and a market never buys back for more than it sells. Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

// Every choice you can take again and again that gives something, with the reason it cannot be farmed.
// A new one must be added here on purpose; the test below fails otherwise.
const ALLOWED = {
  'kettle|armwrestle': 'three tries a week, the stake doubles each try (10, 20, 40)',
  'w_sm_market|haggle-for-draught': 'costs gold',
  'w_ys_watch|night-watch': 'a whole night, once every three days, a test, a few crowns: a way to win the Watch (data/reputation.js)',
  'w_ys_harbour|gather_ysmund': 'materials only, half a day, three tries a week, nothing on a failure, no test experience',
  'w_camp_fire|gather_camp': 'materials only, half a day, three tries a week, nothing on a failure, no test experience',
  'w_gh_mine|gather_greyhold': 'materials only, half a day, three tries a week, nothing on a failure, no test experience',
  'w_sm_flats|gather_saltmere': 'materials only, half a day, three tries a week, nothing on a failure, no test experience',
  'w_spire_in|pick-the-lock': 'once: the chest stays open (spire_chest)',
  'w_ys_kettle|ask-about-ruin': 'gone once it worked',
  'w_sm_abbey|study-the-charts': 'gone once it worked',
  'w_spire_in|force-the-chest': 'gone once it worked',
  'w_spire_in|guardchest': 'gone once it worked',
  'w_ys_harbour|give-compass': 'takes the compass',
  'w_ys_harbour|salt-the-catch': 'one shift a day, a few crowns, gone after the second shift (then the recipe)',
  'w_gh_forge|work-guild-shift': 'one shift a day, a few crowns, gone after the second shift (then the recipe)',
  'w_sm_market|help-pack-crates': 'one shift a day, a few crowns, gone after the second shift (then the recipe)',
  'w_ysmund|pick-a-pocket': 'thieves only, twice a week per town, a few crowns, a noticed theft costs standing with the Watch and the town',
  'w_greyhold|pick-a-pocket': 'thieves only, twice a week per town, a few crowns, a noticed theft costs standing with the Watch and the town',
  'w_camp|pick-a-pocket': 'thieves only, twice a week per town, a few crowns, a noticed theft costs standing with the Watch and the town',
  'w_saltmere|pick-a-pocket': 'thieves only, twice a week per town, a few crowns, a noticed theft costs standing with the Watch and the town',
};

// Does an effect give something? In a story file it stands in words, elsewhere in code.
const gives = fx => { const said = fx && g0.w.STORY_LANGUAGE.told(fx); if (!said) return /gold\s*\+=|H\.give\(|addXp|giveMat|H\.gather/.test(String(fx || ''));
  const up = v => typeof v === 'number' ? v > 0 : typeof v === 'string' ? !/^[−-]/.test(v) : v && typeof v === 'object' ? Object.values(v).some(up) : false;
  const look = x => Array.isArray(x) ? x.some(look) : !!x && typeof x === 'object' && (Object.keys(x).some(k => ['gold', 'xp', 'item', 'material', 'bet'].includes(k) && up(k === 'gold' && typeof x[k] === 'object' ? [x[k].is, x[k].else] : x[k])) || look(x.else) || look(x.first)); return look(said.x); };
let g0;

test('every repeatable choice that gives gold, items, materials or experience is known and limited', () => {
  const g = g0 = game(); const C = g.w.CHAPTERS, found = [];
  for (const ch in C) for (const id in C[ch].scenes) (C[ch].scenes[id].choices || []).forEach(c => {
    if (!c.repeat && !c.cooldown) return;
    const parts = [c, c.ok, c.fail].filter(Boolean);
    if (parts.some(o => gives(o.fx) || o.xp)) found.push(`${id}|${c.id || (typeof c.t === 'string' ? c.t : '?')}`);
  });
  const unknown = found.filter(k => !ALLOWED[k]);
  assert.deepEqual(unknown, [], 'add these to ALLOWED with a reason, or limit them');
});

function hero(o) { return game().start(o); }

test('arm-wrestling the smith: three tries a week, the stake doubles each try', () => {
  const g = hero({ cls: 'fighter' }).at('kettle', S => { S.gold = 200; });
  const wrestle = () => g.choices().find(t => t.includes('Arm-wrestle'));
  assert.match(wrestle(), /\(10 crowns\)/); assert.match(wrestle(), /Try 1 of 3/);
  g.nextCards('+2').pick('Arm-wrestle the smith');
  assert.equal(g.S.gold, 210);
  assert.match(wrestle(), /\(20 crowns\)/); assert.match(wrestle(), /Try 2 of 3/);
  g.nextCards('miss').pick('Arm-wrestle the smith');
  assert.equal(g.S.gold, 190);
  assert.match(wrestle(), /\(40 crowns\)/);
  g.nextCards('+2').pick('Arm-wrestle the smith');
  assert.equal(g.S.gold, 230);
  assert.match(wrestle(), /Again on day 8/);
  assert.match(wrestle(), /\(10 crowns\)/, 'next week the stake starts low again');
  g.S.day = 8; g.at('kettle');
  assert.doesNotMatch(wrestle(), /Again on day/);
  assert.match(wrestle(), /Try 1 of 3/);
});

test('you cannot bet what you do not have', () => {
  const g = hero({ cls: 'fighter' }).at('kettle', S => { S.gold = 25; });
  g.nextCards('miss').pick('Arm-wrestle the smith');
  assert.match(g.choices().find(t => t.includes('Arm-wrestle')), /Needs 20 crowns/);
});

test('practice gives no test experience: repeatable tests and making a known recipe again', () => {
  const g = hero({ cls: 'fighter' }).at('kettle', S => { S.gold = 50; });
  const xp = g.S.xp;
  g.nextCards('+2').pick('Arm-wrestle the smith');
  assert.equal(g.S.xp, xp, 'no experience for arm-wrestling');
  g.at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle();
  g.w.Math.random = () => 0.99; g.S.flags.craft_open = true; g.S.skills.survival = 3; g.at('w_ys_harbour');
  const x2 = g.S.xp; g.nextCards('+2').pick('Fish off the harbour wall');
  assert.equal(g.S.xp, x2, 'no experience for gathering'); g.at('w_ysmund');
  g.w.H.learn(g.S, 'fish_stew'); g.w.H.giveMat(g.S, 'cod', 4); g.w.H.giveMat(g.S, 'salt', 2);
  g.pick('Cook and craft'); g.make('fish_stew');
  const x3 = g.S.xp; g.nextCards('+2'); g.q('#crgo').click(); g.settle();
  assert.equal(g.S.xp, x3 + 3, 'the first fish stew: test (2) and making it (1)');
  g.nextCards('+2'); g.q('#crgo').click(); g.settle();
  assert.equal(g.S.xp, x3 + 3, 'the second one: nothing');
});

test('a market never buys back for more than it just sold, whatever your reputation', () => {
  const g = hero({ cls: 'fighter' }).at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = 5000; });
  g.q('#toworld').click(); g.settle(); g.w.Math.random = () => 0.99;
  const T = g.w.H.trade, TR = g.w.TRADE;
  for (const place in TR.markets) for (const rep of [-2, 0, 2, 4]) for (const good in TR.markets[place].makes) for (const n of [1, 3, 6]) {
    const f = TR.markets[place].faction; g.S.rep[f] = rep; g.S.place = place;
    T.market(place).stock[good] = 20; g.S.cart.cap = 50; g.S.cart.goods = {}; g.S.cart.cost = {};
    const before = g.S.gold; if (!T.buy(place, good, n)) continue; T.sell(place, good, n);
    assert.ok(g.S.gold < before, `${place} ${good} ×${n} at rep ${rep}: ${before} → ${g.S.gold}`);
    T.market(place).p = {};
  }
});
