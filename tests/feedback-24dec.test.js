// Feedback of 24 December: locks to pick, fewer city events, fairer fights, and one word for each thing.
const test = require('node:test'), assert = require('node:assert/strict');
const { game } = require('./game');
const world = o => { const g = game().start(o).at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle(); g.S.pendingCity = false; return g; };
const cont = g => { for (let i = 0; i < 4 && !g.q('[data-c]'); i++) { const b = g.q('#app button'); if (!b) break; b.click(); g.settle(); } };

test('locks: you need the picks, a success opens it, a failure breaks one', () => {
  for (const ev of ['wv_ct_strongbox', 'wv_rd_sledge']) for (const card of ['x2', 'miss']) {
    const g = world({ cls: 'rogue' }); g.S.after = 'w_ysmund'; delete g.S.items.lockpicks; g.at(ev);
    const btn = () => g.all('button').find(b => /Pick the lock/.test(b.textContent)); assert.ok(btn().disabled, 'no picks'); 
    g.S.items.lockpicks = 2; g.S.skills.stealth = 4; const gold = g.S.gold; g.at(ev); g.S.pile = [card]; g.S.needShuffle = false; g.pick('Pick the lock'); cont(g);
    assert.equal(g.S.items.lockpicks, card === 'x2' ? 2 : 1); assert.equal(g.S.gold > gold, card === 'x2');
  }
});
test('locks: the events are in the town and road decks, also of a world already being played', () => {
  const g = world(), D = g.w.CHAPTERS.world.decks; for (const d of ['city_ysmund', 'city_greyhold', 'city_saltmere']) assert.ok(D[d].includes('wv_ct_strongbox')); assert.ok(D.road.includes('wv_rd_sledge'));
  g.S.decks.road = ['wv_rd_rain']; delete g.S.evV; const h = g.reload(); assert.ok(h.S.decks.road.includes('wv_rd_sledge')); h.S.decks.road = []; assert.ok(!h.reload().S.decks.road.includes('wv_rd_sledge'), 'once');
});
test('city events come twice in ten, road events less often on a safer road (31 December)', () => { const W = game().w.WORLD; assert.equal(W.cityEvent, 0.2); assert.deepEqual([...W.roadEvent.danger], [0.15, 0.25, 0.4]); });
test('three at once are each weaker, also in a fight from the map, and the map shows the level you meet', () => {
  const g = world({ cls: 'rogue' }), S = g.S; S.level = 7; S.place = 'greyhold'; g.w.RULES.variantChance = 0; g.w.H.startFight('th_reaver_camp');
  const R = g.w.RULES, e = S.fight.enemies[0], lv = S.fight.lv, full = Math.round(R.enemies.road_reaver.hp * (1 + R.scale.hp * (lv - 1)));
  assert.ok(e.max < full); assert.equal(e.dmg, R.enemies.road_reaver.dmg + Math.floor((lv - 1) / R.scale.dmgEvery) + R.scale.tough.dmg - 1);
});
test('an attack on an ordinary enemy is never harder than your ability +1', () => {
  const g = world({ cls: 'rogue' }), S = g.S; S.level = 20; S.skills.stealth = 2; S.skills.arms = 0; S.place = 'greyhold'; g.w.H.startFight('th_reaver_camp'); g.settle();
  assert.match(g.q('[data-f="0"]').textContent, /2 vs 3/);
});
test('words: abilities (Arms, Stealth) and skills (the tree), and the two never mixed up', () => {
  const g = game(), bad = [], walk = (o, k) => { if (typeof o === 'string') { const t = o.replace(/<[^>]*>/g, ''); if (/\btalents?\b|your skill\b(?! point)|skill \+\d|\ba ability\b|\ban skill\b/i.test(t)) bad.push(k + ': ' + o.slice(0, 80)); } else if (o && typeof o === 'object') for (const x in o) walk(o[x], k + '.' + x); };
  walk(g.w.LANG.en, 'en'); walk(g.w.HELP, 'help'); walk(g.w.NEWS.map(n => ({ ...n, v: '' })), 'news'); assert.deepEqual(bad, []);
  g.start().q('[data-nav=hero]').click(); g.q('[data-htab=skills]').click(); assert.match(g.q('[data-htab=skills]').textContent, /Skills/); assert.doesNotMatch(g.q('#app').textContent, /[Tt]alent/);
});
