// The skill tree of choices: one of two at every step, one mastery, and every talent does what it says.
const test = require('node:test'), assert = require('node:assert/strict');
const { game } = require('./game');

// A hero in a fight with these enemies (hp 40, so nobody falls by accident), who always acts first.
function fight(cls, talents, foes = ['quay_thug'], opt = {}) {
  const g = game().start({ cls }), S = g.S, w = g.w;
  S.level = 20; S.baseHp = 60; S.perks.push(...talents); S.hp = opt.hp || w.H.maxhp(S); if (opt.setup) opt.setup(S);
  w.Math.random = () => opt.dice == null ? 0.89 : opt.dice;                 // 0.89: every enemy blow lands, none is a hard blow
  w.CHAPTERS[1].encounters.t = { enemies: foes, win: 'square', lose: 'square' };
  w.H.startFight('t'); S.fight.init = 1; S.fight.enemies.forEach((e, i) => { e.hp = e.max = 40; e.dmg = 6; e.dc = 1; e.init = 5 + i; delete e.v; });
  if (!opt.keepHp) S.hp = opt.hp || w.H.maxhp(S); S.fight.log = [];
  g.q('[data-nav=hero]').click(); g.q('[data-nav=story]').click();
  g.act = (text, card = '0') => { if (card) g.nextCards(card, '0', '0'); const b = g.all('#app [data-f]').find(x => x.textContent.includes(text)); assert.ok(b, `move "${text}" in: ${g.all('#app [data-f]').map(x => x.textContent).join(' | ')}`); b.click(); g.settle(); return g; };
  g.first = (card = '0') => { g.nextCards(card, '0', '0'); g.q('#app [data-f="0"]').click(); g.settle(); return g; };
  g.foe = i => S.fight.enemies[i || 0]; g.lost = i => 40 - g.foe(i).hp;
  return g;
}
const lost = (cls, talents, card, foes, opt) => fight(cls, talents, foes, opt).first(card).lost();

test('talents: 24 for every class, all with a name, a text and an effect', () => {
  const { w } = game(), R = w.RULES, P = w.LANG ? w.LANG.en.perks : null;
  for (const c in R.classes) { const ids = R.classes[c].branches.flatMap(b => R.branches[b].flat()); assert.equal(new Set(ids).size, 24, c);
    for (const id of ids) { assert.ok(R.perks[id], id); assert.ok(Object.keys(R.perks[id].fx).length, id + ' does something'); if (P) assert.ok(P[id] && P[id][1], id); } }
});
test('talents: choosing one closes the other, steps go in order, levels and points count', () => {
  const g = game().start({ cls: 'fighter' }), S = g.S, H = g.w.H; S.level = 20; S.talentPts = 40;
  assert.equal(H.canLearnTalent(S, 'cleave').ok, false, 'step 2 needs step 1');
  assert.ok(H.learnTalent(S, 'keen_edge')); assert.equal(H.canLearnTalent(S, 'steady_hand').closed, true); assert.equal(H.learnTalent(S, 'steady_hand'), false);
  for (const id of ['cleave', 'whirlwind', 'duelist', 'bulwark', 'unbroken', 'stand_firm']) assert.ok(H.learnTalent(S, id), id);
  assert.equal(H.canLearnTalent(S, 'last_stand').closed, true, 'one mastery');
  assert.equal(S.talentPts, 40 - (1 + 1 + 2 + 3) - (1 + 1 + 2));
  S.level = 3; assert.match(H.canLearnTalent(S, 'battle_cry').ok ? '' : 'x', /^$/); H.learnTalent(S, 'battle_cry'); assert.match(H.canLearnTalent(S, 'war_drums').why, /level 4/);
});
test('talents: a save from before gets its class talents back as points, once; the folk keeps theirs', () => {
  const g = game().start({ cls: 'mage', race: 'human' }), S = g.S; const lore = S.skills.lore;
  S.level = 5; S.perks.push('rune_sight', 'firebolt', 'adaptable'); S.skills.lore = lore + 1; S.talentPts = 0; delete S.treeV;
  const g2 = g.reload(), s = g2.S;
  assert.ok(!s.perks.includes('firebolt') && s.perks.includes('adaptable')); assert.equal(s.skills.lore, lore);
  assert.equal(s.talentPts, 5 + 1 + 2 - 1); (g2.q('[data-nav=hero]').click(), g2.q('[data-htab=skills]').click()); assert.ok(g2.q('#treenews')); g2.q('#treeok').click(); assert.equal(g2.q('#treenews'), null);
  s.perks.push('firebolt'); assert.ok(g2.reload().S.perks.includes('firebolt'), 'only once');
});
test('talents: choosing again is possible in one place, after a story and a page that names what you lose', () => {
  const g = game().start({ cls: 'ranger' }).at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle();
  const S = g.S; S.level = 4; S.gold = 100; S.talentPts = 5; g.w.H.learnTalent(S, 'aimed_shot'); g.w.H.learnTalent(S, 'split_arrow');
  for (const inn of ['w_ys_kettle', 'w_camp_fire', 'w_gh_inn', 'w_sm_tavern']) { g.at(inn); assert.ok(!g.has('Rethink') && !g.has('pool')); }
  S.place = 'saltmere'; g.at('w_sm_abbey'); g.pick('Ask about the pool'); g.pick('Look into the water');
  assert.match(g.q('#app').textContent, /these 2 skills: Aimed Shot, Split Arrow/); assert.equal(S.gold, 100); assert.ok(S.perks.includes('aimed_shot'), 'nothing has happened yet');
  g.pick('No, step back'); assert.ok(S.perks.includes('split_arrow'));
  g.pick('Ask about the pool'); g.pick('Look into the water'); g.pick('Yes, step in'); g.settle();
  assert.equal(S.gold, 80); assert.ok(!S.perks.includes('aimed_shot')); assert.equal(S.talentPts, 5); g.at('w_sm_abbey'); assert.ok(!g.has('Ask about the pool'));
});
test('talents: the tree shows forks, a choice on parchment, and the level-up sends you there and back', () => {
  const g = game().start({ cls: 'rogue' }); (g.q('[data-nav=hero]').click(), g.q('[data-htab=skills]').click());
  assert.equal(g.all('.tn').length, 24 + 3 + 1); g.q('[data-sel="perk:backstab"]').click(); assert.equal(g.all('.tcard').length, 2);
  g.q('[data-learn="backstab"]').click(); assert.ok(g.S.perks.includes('backstab')); assert.match(g.q('[data-card="shadowstep"]').textContent, /Closed/);
  g.q('#popclose').click(); assert.equal(g.q('.tsheet'), null);
  g.at('town', S => { S.xp = 20; }); g.S.level = 2; g.S.pendingLevel = 1; g.S.talentPts = 1; g.all('#app .choice')[0].click();
  for (let i = 0; i < 5 && !g.q('#lvtree'); i++) { const b = g.q('#flipcard') && !g.q('#ckgo') ? g.q('#flipcard') : g.q('#ckgo') || g.q('#cont'); if (b) b.click(); }
  g.q('#lvtree').click(); assert.ok(g.q('#treemain')); g.q('[data-nav=story]').click(); assert.ok(g.q('#lvok')); g.q('#lvok').click(); assert.equal(g.S.pendingLevel, 0);
});
test('deck talents: cards out, in and swapped; class cards count as 0 and never change how many cards you have', () => {
  const g = game().start({ cls: 'fighter' }), S = g.S, n = c => g.w.H.baseDeck(S).filter(x => x === c).length;
  S.perks.push('steady_hand', 'unbroken', 'war_drums', 'cleave'); assert.equal(n('-1'), 2); assert.equal(n('-2'), 0); assert.equal(n('c_cleave'), 2); assert.equal(n('c_drums'), 2); assert.equal(n('0'), 1);
  assert.equal(g.w.H.baseDeck(S).length, 16);
  S.perks.push('shield_slam'); assert.equal(n('c_slam'), 2, 'no 0 cards left: a -1 makes room'); assert.equal(g.w.H.baseDeck(S).length, 16); S.perks.pop();
  const r = game().start({ cls: 'rogue' }); r.S.perks.push('loaded_dice'); assert.equal(r.w.H.baseDeck(r.S).filter(x => x === 'miss').length, 1);
  const m = game().start({ cls: 'mage' }); m.S.perks.push('rune_of_luck', 'kindle'); assert.equal(m.w.H.baseDeck(m.S).filter(x => x === '-1').length, 2); assert.equal(m.w.H.baseDeck(m.S).filter(x => x === '+1').length, 6);
  g.w.H.learnTalent(S, 'x'); S.pile = g.w.H.baseDeck(S); g.q('[data-nav=deck]').click(); g.q('[data-sel="card:c_cleave"]').click(); assert.match(g.q('#pop').textContent, /counts as 0.*damage left over/);
});
test('class cards in a fight', () => {
  let g = fight('fighter', ['cleave'], ['quay_thug', 'quay_thug']); g.foe(0).hp = 1; g.first('c_cleave'); assert.ok(g.lost(1) > 0, 'cleave');
  g = fight('fighter', ['shield_slam']).first('c_slam'); assert.equal(g.foe().wary, true, 'slam: lost its turn'); assert.equal(g.S.hp, g.w.H.maxhp(g.S));
  g = fight('fighter', ['war_drums']).first('c_drums'); assert.ok(g.S.conditions.inspired);
  g = fight('mage', ['smoulder']); const plain = fight('mage', []).first('0').lost(); g.first('c_smoulder'); assert.equal(g.lost(), plain + 1); assert.equal(g.foe().dot, 1);
  g = fight('rogue', ['deep_cut']).first('c_cut'); assert.equal(g.foe().dot, 1);
  g = fight('ranger', ['split_arrow'], ['quay_thug', 'quay_thug']).first('c_split'); assert.equal(g.lost(1), Math.ceil(g.lost(0) / 2));
  assert.equal(lost('ranger', ['savage_bite'], 'c_bite'), lost('ranger', [], '0') + 2);
  g = fight('alchemist', ['splash'], ['quay_thug', 'quay_thug', 'quay_thug']).first('c_splash'); assert.equal(g.lost(1), 1); assert.equal(g.lost(2), 1);
  g = fight('alchemist', ['refreshing'], ['quay_thug'], { hp: 20 }); g.foe().dmg = 1; g.first('c_refresh'); assert.equal(g.S.hp, 21);
});
test('attack talents: damage', () => {
  const two = ['quay_thug', 'quay_thug'], base = (c, card, foes) => lost(c, [], card || '0', foes || two);
  for (const [c, id, d] of [['fighter', 'keen_edge', 1], ['fighter', 'battle_plan', 2], ['ranger', 'ambush', 2], ['mage', 'fuel_the_fire', 2], ['mage', 'runesmith', 1], ['rogue', 'twin_blades', 2], ['ranger', 'animal_companion', 2], ['ranger', 'pack_leader', 2], ['ranger', 'hunters_mark', 1], ['ranger', 'alpha', 3], ['alchemist', 'acid_edge', 1], ['alchemist', 'short_fuse', 2], ['alchemist', 'shrapnel', 1]])
    assert.equal(lost(c, [id], '0', two), base(c) + d, id);
  assert.equal(lost('fighter', ['duelist'], '0', ['quay_thug']), base('fighter') + 2); assert.equal(lost('fighter', ['duelist'], '0', two), base('fighter'));
  assert.equal(lost('mage', ['sparkrune'], '0', ['hollowed']), base('mage', '0', ['hollowed']) + 2); assert.equal(lost('alchemist', ['philosophers_spark'], '0', ['hollowed']), base('alchemist', '0', ['hollowed']) + 3);
  let g = fight('fighter', ['relentless'], two); g.foe(0).hp = 1; g.first('0'); g.first('0'); assert.equal(g.lost(1), base('fighter') + 2, 'relentless'); const h = g.foe(1).hp; g.first('0'); assert.equal(h - g.foe(1).hp, base('fighter'), 'once');
  g = fight('ranger', ['arrow_storm'], two).first('x2'); assert.ok(g.lost(1) > 0); g = fight('mage', ['wildfire'], two).first('x2'); assert.ok(g.lost(1) > 0);
  for (const [c, id] of [['fighter', 'perfect_strike'], ['alchemist', 'chain_reaction']]) assert.equal(lost(c, [id], 'x2', two, { dice: 0.99 }), base(c, 'x2') + base(c), id);   // 0.99: a fresh deck stays in order
  assert.ok(lost('rogue', ['unseen'], 'miss') > 0); assert.equal(lost('rogue', [], 'miss'), 0);
  g = fight('mage', ['shatter', 'frostbind']); g.foe().stun = true; g.act('Shatter'); assert.equal(g.lost(), 6 + 2 + 2, 'shatter on a frozen enemy');
});
test('attack talents: moves', () => {
  let g = fight('rogue', ['distract', 'turncoat', 'golden_handshake'], ['quay_thug', 'quay_thug', 'frost_wolf'], { setup: S => { S.gold = 10; } });
  g.act('Distract'); assert.equal(g.foe(0).wary, true); assert.equal(g.lost(), 0); g.act('Turncoat'); assert.equal(g.foe(0).hp, 0); g.act('Golden Handshake', null); assert.equal(g.foe(1).hp, 0); assert.equal(g.S.gold, 0);
  assert.ok(!g.all('[data-f]').some(b => /Turncoat|Handshake/.test(b.textContent)), 'not a wolf, and once a fight');
  g = fight('ranger', ['pinning_shot']).act('Pinning Shot'); assert.ok(g.lost() > 0); assert.equal(g.foe().wary, true);
  g = fight('fighter', ['crew_strike']); assert.ok(!g.all('[data-f]').some(b => /Crew Strike/.test(b.textContent)), 'no crew, no strike');
  g.S.crew = [{ id: 'a', name: 'Aslak', role: 'scout', lv: 1, wage: 1, mood: 7, prog: {} }]; g.q('[data-nav=hero]').click(); g.q('[data-nav=story]').click(); g.act('Crew Strike', null); assert.equal(g.lost(), 4);
});
test('body talents: what you do not feel', () => {
  const hurt = (c, ids, opt = {}) => { const g = fight(c, ids, opt.foes, opt); const h = g.S.hp; g.first(opt.card || '0'); return h - g.S.hp; };
  const f = hurt('fighter', []), m = hurt('mage', []);
  assert.equal(hurt('fighter', ['stand_firm']), f - 1); assert.equal(hurt('alchemist', ['iron_salve']), hurt('alchemist', []) - 1); assert.equal(hurt('ranger', ['guardian']), hurt('ranger', []) - 1);
  assert.equal(hurt('fighter', ['shield_wall']), Math.floor(f / 2)); assert.equal(hurt('fighter', ['living_fortress'], { hp: 20 }), f - 2); assert.equal(hurt('fighter', ['living_fortress']), f);
  assert.equal(hurt('mage', ['rime_shell']), m - 1); assert.equal(hurt('mage', ['ward_rune']), 0); assert.equal(hurt('mage', ['heart_of_ice'], { foes: ['hollowed'] }), hurt('mage', [], { foes: ['hollowed'] }) - 2);
  assert.equal(hurt('ranger', ['snow_ghost']), 0); assert.equal(hurt('ranger', ['calm_the_wild'], { foes: ['frost_wolf'] }), 0); assert.ok(hurt('ranger', ['calm_the_wild']) > 0);
  assert.equal(hurt('rogue', ['evasion'], { dice: 0.75 }), 0); assert.ok(hurt('rogue', [], { dice: 0.75 }) > 0);
  let g = fight('mage', ['deep_cold', 'frostbind']); g.act('Frostbind'); const cold = g.lost(); assert.equal(cold, fight('mage', ['frostbind']).act('Frostbind').lost() + 2);
  g = fight('fighter', ['battle_plan']); g.S.fight = null; g.w.H.startFight('t'); assert.equal(g.S.fight.init, 1);
  for (const [c, id, n] of [['mage', 'inner_fire', 4], ['ranger', 'hardened', 4], ['fighter', 'bulwark', 5]]) { const h = game().start({ cls: c }), b = h.w.H.maxhp(h.S); h.S.talentPts = 9; h.S.perks.push(id); assert.equal(h.w.H.maxhp(h.S), b + n, id); }
});
test('body talents: drinks, and the edge of the grave', () => {
  const hp = (ids, opt) => { const g = fight('alchemist', ids, ['quay_thug'], Object.assign({ hp: 10 }, opt)); g.foe().dmg = 2; return g; };
  let g = hp(['quick_sip']); g.act('Healing Draught', null); assert.equal(g.S.fight.round, 1); assert.equal(g.S.hp, 17); g.act('Healing Draught', null); assert.equal(g.S.fight.round, 2, 'only the first');
  g = hp(['panacea']); g.S.conditions.wounded = true; g.S.extra = ['curse']; g.S.pile.push('curse'); g.act('Healing Draught', null); assert.ok(!g.S.conditions.wounded && !g.S.pile.includes('curse'));
  g = hp(['second_wind'], { hp: 1 }); g.first('miss'); assert.ok(g.S.hp > 1 && g.S.fight, 'drank in time');
  g = game().start({ cls: 'alchemist' }); g.S.perks.push('antivenom'); g.w.H.addCondition(g.S, 'poisoned'); assert.ok(!g.S.conditions.poisoned);
});
test('talents that change the card you drew, once a fight', () => {
  const open = (c, id, ...cards) => { const g = fight(c, [id], undefined, { dice: 0.99 }); g.nextCards(...cards); g.q('#app [data-f="0"]').click(); return g; };
  let g = open('rogue', 'sleight_of_hand', 'miss', '+2'); g.q('#flipcard').click(); g.q('#cswap').click(); assert.equal(g.q('#cswap'), null); g.settle(); assert.ok(g.lost() > 0); g.first('miss'); assert.equal(g.S.fight.swapped, true);
  g = open('alchemist', 'spark_core', 'miss'); g.q('#flipcard').click(); g.q('#cspark').click(); g.settle(); assert.ok(g.lost() > 0);
  g = open('mage', 'foresight', 'miss', '+1'); g.q('#cpeek').click(); assert.match(g.q('.main').textContent, /MISS/); g.q('#cthrow').click(); g.settle(); assert.ok(g.lost() > 0);
  g = fight('rogue', ['marked_cards']); g.first('miss'); assert.equal(g.S.marked, true); g.first('0'); assert.equal(g.S.marked, false);
});
test('story talents: tests, lies, blessings, recipes', () => {
  let g = game().start({ cls: 'rogue' }), S = g.S, H = g.w.H; const st = H.skill(S, 'stealth'); S.perks.push('vanish'); assert.equal(H.skill(S, 'stealth'), st + 1);
  g = game().start({ cls: 'fighter' }); S = g.S; S.talentPts = 9; const b = H.blessings;
  g = game().start({ cls: 'rogue' }); S = g.S; S.talentPts = 9; g.w.H.learnTalent(S, 'lucky_coin'); assert.equal(b(S), 1); g.w.H.rethink(S); g.w.H.learnTalent(S, 'lucky_coin'); assert.equal(b(S), 1, 'not twice in a chapter');
  g.w.H.snapChapter(S, 1, 'x', 'y'); assert.equal(b(S), 2);
  g = game().start({ cls: 'alchemist' }); S = g.S; S.talentPts = 9; g.w.H.learnTalent(S, 'smoke_craft'); assert.ok(g.w.H.knows(S, 'smokebomb')); assert.equal(S.items.smokebomb, 2); g.w.H.rethink(S); g.w.H.learnTalent(S, 'smoke_craft'); assert.equal(S.items.smokebomb, 2);
  g = game().start({ cls: 'mage' }); S = g.S; const lore = S.skills.lore; S.talentPts = 9; g.w.H.learnTalent(S, 'rune_sight'); assert.equal(S.skills.lore, lore + 1); g.w.H.rethink(S); assert.equal(S.skills.lore, lore);
});
test('story talents: road and market', () => {
  const world = (cls, ...ids) => { const g = game().start({ cls }).at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle(); g.w.Math.random = () => 0.5; g.S.perks.push(...ids); g.S.known = { ysmund: 1, camp: 1, greyhold: 1, saltmere: 1 }; return g; };
  const price = (g, side) => g.w.H.trade.dealTotal('ysmund', side === 'buy' ? 'whale_oil' : 'wine', side, 6);
  const p = world('rogue'), h = world('rogue', 'haggler'), t = world('rogue', 'trade_empire'), f = world('rogue', 'fence');
  assert.ok(price(h, 'buy') < price(p, 'buy') && price(h, 'sell') > price(p, 'sell')); assert.ok(price(t, 'sell') > price(p, 'sell')); assert.equal(price(t, 'buy'), price(p, 'buy'));
  // Buying and selling back in one place never pays, whatever you learned.
  const all = world('rogue', 'haggler', 'trade_empire'); for (const m in all.w.TRADE.markets) for (const g of Object.keys(all.w.TRADE.markets[m].makes)) assert.ok(all.w.H.trade.unitPrice(m, g, 'sell', 0) < all.w.H.trade.unitPrice(m, g, 'buy', -1) + 1, `${m} ${g}`);
  const M = all.w.CRAFT; for (const pl in M.supplies) for (const m in M.supplies[pl]) { let v = 0; for (const q in M.supplies) v = Math.max(v, M.supplies[q][m] || 0); assert.ok(Math.max(1, Math.floor(v * M.matSale.share * 1.5)) <= M.supplies[pl][m], `silver from lead: ${m} in ${pl}`); }
  p.S.place = f.S.place = 'saltmere'; assert.ok(f.w.H.makePrice(f.S, 'clear_lens') > p.w.H.makePrice(p.S, 'clear_lens'));
  const c = world('rogue', 'contacts'); c.S.place = 'ysmund'; c.S.seen = {}; c.S.time.phase = 1; c.at('w_ysmund'); c.pick('Trade at the harbour market'); assert.deepEqual(Object.keys(c.S.seen).sort(), ['camp', 'greyhold', 'saltmere', 'ysmund']);
});
test('checked against the text: weapons, gear, beasts and Blessings count where they should', () => {
  const hit = (cls, t, name, main, card = '0', foes) => { const g = fight(cls, t, foes, { setup: S => { S.gear.main = main; } }); g.act(name, card); return g.lost(); };
  for (const main of ['dagger', 'stiletto', 'silver_blade', 'oathblade']) assert.ok(hit('rogue', ['backstab'], 'Backstab', main) >= hit('rogue', [], 'Cut from the shadows', main) * 1.6, main);
  const w = game().start().w.RULES.items; for (const [id, name] of [['volley', 'Volley'], ['heartseeker', 'Heartseeker']]) assert.ok(hit('ranger', [id], name, 'storm_bow', id === 'heartseeker' ? null : '0') - hit('ranger', [id], name, 'bow', id === 'heartseeker' ? null : '0') >= w.storm_bow.weaponDmg - w.bow.weaponDmg, id);
  assert.equal(hit('ranger', ['heartseeker'], 'Heartseeker', 'bow', null), 7, 'as before with the first bow'); assert.equal(hit('ranger', ['heartseeker', 'animal_companion'], 'Heartseeker', 'bow', null), 9, 'the beast bites');
  let g = fight('mage', ['wildfire'], ['quay_thug', 'quay_thug']); g.S.extra = ['blessing']; g.first('blessing'); assert.ok(g.lost(1) > 0, 'a Blessing is a ×2');
  g = fight('alchemist', ['potent_brews'], ['quay_thug'], { hp: 10 }); g.foe().stun = true; g.act('Healing Draught', null); assert.equal(g.S.hp, 10 + 7 + 4, '50% more');
  g = fight('fighter', ['bog_remedy'], ['quay_thug'], { hp: 10 }); g.foe().stun = true; g.act('Healing Draught', null); assert.equal(g.S.hp, 10 + 7 + 2, 'Bog Remedy');
  g = fight('fighter', ['riposte'], ['quay_thug', 'quay_thug']); g.first('miss'); assert.equal(g.lost(0) + g.lost(1), 2, 'once a round');
});
test('talents of folk and past, and of the road, do what they say', () => {
  const inWorld = (...ids) => { const g = game().start({ cls: 'rogue' }).at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle(); g.S.perks = ids; g.S.gold = 200; g.S.known = { ysmund: 1, camp: 1, greyhold: 1, saltmere: 1 }; g.S.cityIn = 0; g.S.pendingCity = false; return g; };
  const sk = (id, k) => { const g = game().start({ cls: 'fighter' }), v = g.w.H.skill(g.S, k); g.S.perks.push(id); return g.w.H.skill(g.S, k) - v; };
  assert.equal(sk('common_tongue', 'persuasion'), 1);
  // Haggler and Bog Remedy in the shops; and selling back at once never pays.
  const cost = (perks, shop, k) => { const g = inWorld(...perks); return g.w.H.shopCost(g.w.SHOPS[shop], k); };
  assert.equal(cost([], 'hunters', 'longbow'), 50); assert.equal(cost(['haggler'], 'hunters', 'longbow'), 43); assert.equal(cost(['bog_remedy'], 'hunters', 'longbow'), 50);
  assert.equal(cost(['bog_remedy'], 'hunters', 'healing_draught'), 7); assert.equal(cost(['bog_remedy'], 'hunters', 'frost_salve'), 9);
  for (const shop in inWorld().w.SHOPS) { const g = inWorld('haggler', 'fence', 'bog_remedy'), sh = g.w.SHOPS[shop]; if (sh.chapter !== 'world') continue; for (const k in sh.stock) for (const pl of ['ysmund', 'camp', 'greyhold', 'saltmere']) assert.ok(g.w.H.makePrice(Object.assign(g.S, { place: pl }), k) < g.w.H.shopCost(sh, k), `${shop} ${k} ${pl}`); }
  const days = (...ids) => { const g = inWorld(...ids); g.S.place = 'ysmund'; g.at('w_ysmund'); g.q('[data-nav=map]').click(); g.q('[data-sel="place:saltmere"]').click(); return +g.q('.mapsheet').textContent.match(/(\d) days?/)[1]; };
  assert.equal(days(), 3); assert.equal(days('sea_legs'), 2);
  let g = game().start({ cls: 'mage' }); g.S.level = 9; g.S.talentPts = 9; ['rune_sight', 'warding_glyph', 'sparkrune'].forEach(t => g.w.H.learnTalent(g.S, t)); assert.ok(g.S.flags.sparkrune_learned);
});
test('Adaptable is worth a point, also for humans who learned it when it gave back only what it cost', () => {
  const g = game().start({ race: 'human' }), S = g.S; S.talentPts = 3; g.w.H.learnTalent(S, 'adaptable'); assert.equal(S.talentPts, 4);
  g.w.H.rethink(S); assert.equal(S.talentPts, S.level + 1 + 2 - 1);
  const old = JSON.parse(JSON.stringify(S)); delete old.adapted; old.talentPts = 0; const fix = o => { g.w.localStorage.setItem('ysmund_slot_0', JSON.stringify(o)); g.w.__ysmund.title && g.w.__ysmund.title(); return o; };
  fix(old); g.q('#hMenu').click(); g.q('#menuquit').click(); g.w.localStorage.setItem('ysmund_slot_0', JSON.stringify(old)); const b = g.q('[data-load="0"]'); b.click(); assert.equal(g.S.talentPts, 1);
});
test('Velvet Purse works with the merchant houses of Saltmere, and nowhere else', () => {
  const g = game().start({ race: 'felari' }).at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle(); g.w.Math.random = () => 0.5; const p = (pl, good, side) => g.w.H.trade.dealTotal(pl, good, side, 4);
  g.S.perks = []; const a = p('saltmere', 'wine', 'buy'), b = p('ysmund', 'whale_oil', 'buy'); g.S.perks = ['velvet_purse']; assert.ok(p('saltmere', 'wine', 'buy') < a); assert.equal(p('ysmund', 'whale_oil', 'buy'), b);
});
test('no talent promises something that nothing in the game does', () => {
  const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), R = game().start().w.RULES;
  const src = [...fs.readdirSync(path.join(root, 'js')).filter(f => f.endsWith('.js')).map(f => 'js/' + f), ...fs.readdirSync(path.join(root, 'data')).filter(f => f.endsWith('.js') && !/^(rules|lang|help|news)/.test(f)).map(f => 'data/' + f), ...require('../tools/storycheck/world').storyPaths()].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n');
  for (const id in R.perks) { const fx = R.perks[id].fx || {}; for (const k in fx.passive || {}) assert.ok(new RegExp(`\\b${k}\\b`).test(src), `${id}: ${k}`);
    if (Object.keys(fx).join() === 'key') assert.ok(new RegExp(`['"]${fx.key}['"]|learned\\.${fx.key}\\b`).test(src), `${id} does nothing`); }
});
test('every talent of every class survives a few fights without an error', () => {
  for (const cls of ['fighter', 'mage', 'rogue', 'ranger', 'alchemist']) for (const side of [0, 1]) {
    const R0 = game().w.RULES, ids = R0.classes[cls].branches.flatMap(b => R0.branches[b].map(f => f[side]));
    let seed = 11 + side; const g = fight(cls, ids, ['quay_thug', 'frost_wolf', 'hollowed']), rnd = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
    g.S.crew = [{ id: 'a', name: 'Aslak', role: 'scout', lv: 1, wage: 1, mood: 7, prog: {} }]; g.S.gold = 50; g.w.Math.random = rnd; g.S.pile = [];
    for (let i = 0; i < 60; i++) { if (!g.S.fight || g.S.fight.over) { g.S.fight = null; g.S.hp = g.w.H.maxhp(g.S); g.w.H.startFight('t'); g.settle(); if (!g.S.fight) continue; }
      const bs = g.all('#app [data-f]').filter(b => !/Run for it|Intimidate|smokebomb|Smoke/i.test(b.textContent)); if (!bs.length) { g.settle(); continue; }
      bs[Math.floor(rnd() * bs.length)].click(); for (const k of ['#cpeek', '#cthrow']) if (g.q(k)) g.q(k).click(); if (g.q('#flipcard') && !g.q('#ckgo')) g.q('#flipcard').click(); for (const k of ['#cswap', '#cspark']) if (g.q(k)) g.q(k).click(); g.settle();
      g.S.hp = Math.max(g.S.hp, 30); }
    assert.deepEqual(g.errors, [], cls);
  }
});
test('Long Leap: the first blow that would hit you misses, once per fight, and a boss is no exception', () => {
  for (const foe of ['quay_thug', 'pale_silence']) {
    const g = fight('fighter', ['long_leap'], [foe]), full = g.S.hp;
    g.first(); assert.equal(g.S.hp, full, foe + ': leapt clear'); assert.ok(g.S.fight.log.some(l => /you leap clear/.test(l.t)));
    g.first(); assert.ok(g.S.hp < full, foe + ': only once');
  }
});
