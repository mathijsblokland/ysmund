// Chapter 3: The Crown's Bargain, in Saltmere and at Skerry Point.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

// A hero in the open world after chapter 2, in Saltmere, by day.
function after2(setup) {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = 100; });
  g.q('#toworld').click(); g.settle();
  g.w.Math.random = () => 0.99;
  Object.assign(g.S, { place: 'saltmere', pendingCity: false, cityIn: 0, level: 7, baseHp: 50, hp: 50 });
  g.S.visited = { ysmund: 1, camp: 1, greyhold: 1, saltmere: 1, ruin: 1 };
  Object.assign(g.S.flags, { outcome2: 'The Sealed Deep', ch2_done: true });
  g.S.quests.q_hollow = 'done';
  ['arms', 'survival', 'stealth', 'persuasion', 'lore', 'deceit', 'intimidation'].forEach(k => { g.S.skills[k] = Math.max(g.S.skills[k] || 0, 5); });
  if (setup) setup(g.S);
  g.at('w_saltmere');
  return g;
}
const text = g => g.q('#app').textContent.replace(/\s+/g, ' ');
const good = g => g.nextCards('+2', '+2', '+2', '+2', '+2', '+2', '+2', '+2', '+2', '+2');
const at = (g, place, scene, phase) => { g.S.place = place; if (phase != null) g.S.time.phase = phase; g.at(scene); return g; };
// Two leads, then a dark night at Ysmund harbour.
function toSkerry(g, setup) {
  good(g); g.pick('Ask at the Salt Exchange'); g.pick('Ask to see the cargo papers');
  g.pick('Back to the harbour'); g.S.flags.c3_wenna = true;
  if (setup) setup(g.S);
  at(g, 'ysmund', 'w_ys_harbour', 3);
  good(g); g.pick('Row out to Skerry Point');
  assert.equal(g.S.scene, 'c3_crossing');
  g.pick("Take Wenna's way");
  assert.equal(g.S.scene, 'c3_cove');
  return g;
}
function winBoss(g) {
  g.pick('Climb the tower');
  assert.ok(g.S.fight, 'a fight');
  g.S.fight.enemies.forEach(e => { e.hp = 1; });
  for (let i = 0; i < 10 && g.S.fight; i++) { good(g); const a = g.all('#app [data-f]'); a[0].click(); g.settle(); }
  assert.equal(g.S.scene, 'c3_lamp');
  return g;
}

test('chapter 3 starts in Saltmere only after chapter 2, first and in its own colour', () => {
  const before = after2(S => { delete S.flags.ch2_done; delete S.flags.outcome2; });
  assert.ok(!before.has('Ask at the Salt Exchange who pays in Vael silver'));
  const g = after2();
  assert.match(g.choices()[0], /Ask at the Salt Exchange who pays in Vael silver/);
  assert.ok(g.all('#app .choice')[0].classList.contains('start'));
  g.pick('Ask at the Salt Exchange');
  assert.equal(g.S.quests.q_crown, 'active');
  assert.match(text(g), /Ismay Corvane/); assert.match(text(g), /My man Flint/);
});

test('Brann, after chapter 2, sends you to the Salt Exchange', () => {
  const g = after2(); at(g, 'greyhold', 'w_gh_mine', 0);
  g.all('#app .choice').find(b => /what comes next/.test(b.textContent)).click();
  assert.match(text(g), /Salt Exchange/);
});

test('leads: the cargo papers, Jorik in the back room, old Wenna; two of them open the way to Skerry Point', () => {
  const g = after2(); good(g);
  g.pick('Ask at the Salt Exchange'); g.pick('Ask to see the cargo papers');
  assert.ok(g.S.flags.c3_manifest);
  g.pick('Back to the harbour');
  at(g, 'ysmund', 'w_ys_harbour', 3);
  assert.ok(g.all('#app .choice').some(b => /Row out to Skerry Point/.test(b.textContent) && b.disabled), 'one lead is not enough');
  at(g, 'saltmere', 'w_sm_tavern', 0); good(g);
  g.pick('Look for Jorik Flint'); assert.match(text(g), /gold tooth/);
  g.pick('They promised you a ship south'); assert.ok(g.S.flags.c3_jorik);
  at(g, 'ysmund', 'w_ys_harbour', 3);
  assert.ok(g.has('Row out to Skerry Point'));
  assert.ok(!g.all('#app .choice').some(b => /Row out to Skerry Point/.test(b.textContent) && b.disabled));
});

test('Wenna: the sea cave, Rurik, and the oilskin coat', () => {
  const g = after2(S => { S.quests.q_crown = 'active'; S.flags.c3_flint = true; S.flags.c3_wenna_named = true; });
  g.w.H.joinNamed(g.S, 'rurik'); g.at('w_saltmere');
  g.pick('Find old Wenna'); assert.match(text(g), /Skerry Point/);
  g.pick('Let Rurik speak to her'); assert.ok(g.S.flags.c3_rurik_wenna);
  g.pick('Ask her how the wreckers walked the flats'); assert.ok(g.w.H.knows(g.S, 'oilskin_coat'));
  g.pick('Ask her how to get into the tower unseen'); assert.ok(g.S.flags.c3_wenna);
});

test("the Watch's Light: Hedda's flares call the Watch, Skerry Point gets an honest lamp, the oil price rises in Ysmund", () => {
  const g = after2(); good(g);
  g.pick('Ask at the Salt Exchange'); g.pick('Ask to see the cargo papers'); g.pick('Back to the harbour');
  at(g, 'ysmund', 'w_ys_watch', 0);
  g.pick("Tell Hedda about the Crown's ship"); g.pick('Promise her a sign');
  assert.equal(g.S.items.signal_flare, 2); assert.ok(g.w.H.knows(g.S, 'signal_flare'));
  g.S.flags.c3_wenna = true;
  at(g, 'ysmund', 'w_ys_harbour', 3); good(g); g.pick('Row out to Skerry Point'); g.pick("Take Wenna's way");
  winBoss(g);
  assert.match(text(g), /Ismay Corvane/);
  g.pick('Fire a red flare');
  assert.equal(g.S.flags.outcome3, "The Watch's Light");
  assert.equal(g.S.quests.q_crown, 'active', 'the last step waits for chapter 4');
  g.pick('Row home'); assert.equal(g.S.scene, 'c3_after'); assert.match(text(g), /Chapter 4 is still being written/);
  g.pick('Into Ysmund'); assert.equal(g.S.scene, 'w_ysmund');
  assert.ok(g.S.flags.skerry_watch);
  const mod = g.w.TRADE.mods.find(m => m.place === 'ysmund' && m.good === 'whale_oil');
  assert.ok(mod.when(g.S), 'the new lamp burns whale oil');
});

test('every ending of chapter 3 lets you roam on, and the last step stays open', () => {
  for (const [pick, name, setup] of [['Smash the black lamp', 'The Dark Tower'], ["Take Ismay's hand", "The Crown's Bargain"], ["Whistle for Mira's boats", "The Quay's Cut", S => { S.flags.c3_mira = true; }]]) {
    const g = toSkerry(after2(), setup); winBoss(g);
    g.pick(pick);
    assert.equal(g.S.flags.outcome3, name);
    g.pick('Row home'); g.pick('Into Ysmund');
    assert.equal(g.S.scene, 'w_ysmund', name);
    assert.ok(g.S.flags.ch3_done);
    assert.equal(g.S.quests.q_crown, 'active');
    at(g, 'ysmund', 'w_ys_watch', 0);
    g.all('#app .choice').find(b => /what the Watch saw at sea/.test(b.textContent)).click();
    assert.match(text(g), /Murkwater/);
    const last = g.w.CHAPTERS.world.quests.q_crown.steps.slice(-1)[0];
    assert.equal(last[1](g.S), false, 'not ticked, even after asking');
    assert.deepEqual(g.errors, []);
  }
});

test("the Crown's Bargain changes the Saltmere market for good, and the mist follows the ship if the Silence already stirs", () => {
  const g = toSkerry(after2(S => { S.flags.outcome2 = 'The Blue Rush'; S.flags.silence_stirs = true; }));
  assert.match(text(g), /forty crates/, 'the Blue Rush filled the House\'s cove');
  winBoss(g);
  g.pick("Take Ismay's hand");
  assert.ok(g.S.flags.mist_south); assert.match(text(g), /learned the way south/);
  const T = g.w.TRADE.mods.filter(m => m.place === 'saltmere' && m.when(g.S)).map(m => m.good);
  assert.ok(T.includes('frost_crystals') && T.includes('spices'));
});

test("the Crown's Bargain after a quiet end of chapter 2: the mist watches, and stays", () => {
  for (const [outcome2, before, south] of [['The Sealed Deep', false, false], ['The Light Returned', false, false], ['The Blue Rush', true, true], ['The Hollow Wakes', true, true], ['The Hollow Wakes', false, true]]) {
    const g = toSkerry(after2(S => { S.flags.outcome2 = outcome2; if (before) S.flags.silence_stirs = true; })); winBoss(g);
    g.pick("Take Ismay's hand"); const sc = g.w.CHAPTERS.world.scenes.c3_end_bargain;
    assert.equal(!!g.S.flags.mist_south, south, outcome2); assert.match(text(g), south ? /learned the way south/ : /It does not follow\. Not yet/);
    assert.equal(typeof sc.art === 'function' ? sc.art(g.S) : sc.art, south ? 'ending_mist_south' : 'ending_crowns_bargain'); assert.equal(g.S.flags.silence_stirs, true);
    g.pick('Row home'); const done = g.S.chapters.find(c => c.outcome === "The Crown's Bargain"); assert.equal(done.stars, south ? 1 : 2, outcome2); assert.deepEqual(g.errors, []);
  }
});

test('while the chapter runs, House Corvane pushes up the price of blue crystal in Saltmere, and the market says why', () => {
  const g = after2(); g.pick('Ask at the Salt Exchange'); g.pick('Back to the harbour');
  g.pick('Trade at the Salt Exchange');
  assert.match(text(g), /House Corvane buys every crate of blue crystal/);
});

test('the boss: allies weaken the Lamplighter, and at half health he feeds the lamp', () => {
  const g = toSkerry(after2(S => { S.flags.c3_mira = true; S.flags.c3_jorik_ally = true; }));
  g.pick('Climb the tower');
  const b = g.S.fight.enemies[0];
  assert.equal(b.id, 'lamplighter');
  assert.ok(b.hp < b.max, 'the sea cave, the smugglers and Jorik hurt him before you start');
  assert.ok(b.hp >= b.max * 0.6, 'but never most of him');
  g.w.H.hitEnemy(0, b.hp - Math.floor(b.max * 0.5) + 1); g.q('[data-nav=hero]').click(); g.q('[data-nav=story]').click();
  assert.match(text(g), /feeds a handful of crystal/);
});

test('losing to the Lamplighter washes you ashore; the light burns again tomorrow', () => {
  const g = toSkerry(after2()); g.pick('Climb the tower');
  g.S.hp = 1; g.S.fight.enemies.forEach(e => { e.dmg = 99; });
  for (let i = 0; i < 6 && g.S.fight; i++) { g.nextCards('miss', 'miss', 'miss'); g.all('#app [data-f]')[0].click(); g.settle(); }
  assert.equal(g.S.scene, 'c3_washed');
  g.pick('Back to the harbour'); g.S.time.phase = 3; g.at('w_ys_harbour');
  assert.ok(g.has('Row out to Skerry Point'));
});

test('new recipes of the coast: where to learn them, unique ingredients, and the new sea glass', () => {
  const g = after2(); const CR = g.w.CRAFT;
  for (const k of ['spiced_chowder', 'signal_flare', 'oilskin_coat', 'clear_lens']) {
    assert.ok(CR.recipes[k] && CR.recipes[k].how, k); assert.ok(g.w.RULES.items[k], k);
  }
  const sets = Object.values(CR.recipes).map(r => r.craft + JSON.stringify(Object.keys(r.needs).sort().map(m => m + r.needs[m])));
  assert.equal(new Set(sets).size, sets.length, 'no two recipes need the same things');
  g.at('w_sm_tavern'); g.pick("Ask the cook for the sailors' chowder"); assert.ok(g.w.H.knows(g.S, 'spiced_chowder'));
  g.w.H.giveMat(g.S, 'sea_glass', 2); g.at('w_sm_abbey'); g.pick('Show Sister Ada your sea glass'); assert.ok(g.w.H.knows(g.S, 'clear_lens'));
  assert.ok(CR.roads.coast.includes('sea_glass') && CR.gather.saltmere.rare.includes('sea_glass'));
});

test('a signal flare blinds every ordinary enemy for a turn', () => {
  const g = after2(); g.S.items.signal_flare = 1; g.w.H.startFight('c3_wardens'); g.settle();
  const b = g.all('#app [data-f]').find(x => /Signal Flare/.test(x.textContent)); assert.ok(b);
  g.w.RULES.combat.defence = 0; const hp = g.S.hp;
  b.click(); g.settle();
  assert.equal(g.S.hp, hp, 'they lose their turn'); assert.ok(g.S.fight.enemies.every(e => e.wary || e.hp <= 0));
});

test('the coast road between Ysmund and Saltmere has its own events, and old saves get the new events once', () => {
  const g = after2(); const W = g.w.WORLD;
  assert.equal(W.routes.find(r => r.a === 'ysmund' && r.b === 'saltmere').deck, 'coast');
  assert.ok(g.w.CHAPTERS.world.decks.coast.includes('wv_co_pools'));
  const old = JSON.parse(JSON.stringify(g.S)); delete old.lateIn; old.decks.city_saltmere = ['wv_sm_cat'];
  const g2 = game({ 0: old }); g2.q('[data-load="0"]').click(); g2.settle();
  assert.ok(g2.S.decks.city_saltmere.includes('wv_sm_auction')); assert.ok(g2.S.decks.coast.includes('wv_co_signal'));
  const n = g2.S.decks.city_saltmere.length; const g3 = g2.reload();
  assert.equal(g3.S.decks.city_saltmere.length, n, 'only once');
});

test('what you see on the road counts as a lead while the chapter runs', () => {
  const g = after2(S => { S.quests.q_crown = 'active'; }); good(g);
  g.S.after = 'w_saltmere'; g.at('wv_co_signal');
  g.all('#app .evopt, #app .choice').find(b => /Work out the code/.test(b.textContent)).click(); g.settle();
  assert.ok(g.S.flags.c3_signal);
});

test('random walks through chapter 3 always reach an ending, without errors', () => {
  const endings = {};
  for (let run = 0; run < 16; run++) {
    let seed = run + 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const g = after2(S => { if (run % 3 === 0) S.flags.c3_mira = true; if (run % 4 === 0) S.flags.false_light = true; S.rep.quay = run % 2 ? 2 : 0; });
    g.w.Math.random = rnd;
    if (run % 2) g.w.H.joinNamed(g.S, 'rurik');
    good(g); g.pick('Ask at the Salt Exchange');
    let washed = false; const trail = [];
    for (let i = 0; i < 300 && !g.S.flags.outcome3; i++) {
      trail.push(g.S.scene);
      if (g.S.scene === 'c3_washed') { washed = true; break; }
      if (g.S.fight) { const a = g.all('#app [data-f]'); if (a.length) a[0].click(); g.settle(); continue; }
      // Walk the chapter's own places: Saltmere, Ysmund at night, Skerry Point.
      if (/^w_/.test(g.S.scene) && (!['w_sm_tavern', 'w_ys_watch', 'w_ys_harbour', 'w_saltmere'].includes(g.S.scene) || rnd() < 0.3)) { const goTo = ['w_saltmere', 'w_sm_tavern', 'w_ys_watch', 'w_ys_harbour'][Math.floor(rnd() * 4)]; at(g, /^w_ys/.test(goTo) ? 'ysmund' : 'saltmere', goTo, /harbour/.test(goTo) ? 3 : 0); continue; }
      const btns = g.all('#app .choice:not([disabled]), #app .evopt:not([disabled])').filter(b => !/Turn back to Ysmund|Leave the bar|Buy and sell|Trade at|Take the road|Cook and craft|Send a search|Walk through|Comb the|Visit Saltmere|Go to the Striped|Sit down with/.test(b.textContent));
      if (!btns.length) { g.settle(); at(g, 'ysmund', 'w_ys_harbour', 3); continue; }
      btns[Math.floor(rnd() * btns.length)].click(); g.settle();
    }
    if (washed) continue;
    assert.ok(g.S.flags.outcome3, `run ${run} ended at ${g.S.scene}: ${trail.slice(-25).join(' ')} leads ${['c3_manifest', 'c3_jorik', 'c3_wenna', 'c3_signal'].filter(k => g.S.flags[k])}`);
    endings[g.S.flags.outcome3] = (endings[g.S.flags.outcome3] || 0) + 1;
    assert.deepEqual(g.errors, []);
  }
  assert.ok(Object.keys(endings).length >= 3, JSON.stringify(endings));
});

test('no new scene or event in chapter 3 retells a moment that was already in the game', () => {
  const g = after2(); const sc = g.w.CHAPTERS.world.scenes;
  const own = Object.keys(sc).filter(k => /^c3_|^wv_(sm_auction|sm_spicefire|sm_painter|ys_choir|gh_letter|co_|rd_post|nt_walkers)/.test(k));
  const old = Object.keys(sc).filter(k => !own.includes(k));
  const firstLine = id => { try { const t = typeof sc[id].text === 'function' ? sc[id].text(g.S) : sc[id].text; return String(t || '').replace(/<[^>]+>/g, '').slice(0, 60); } catch (e) { return ''; } };
  const seen = new Set(old.map(firstLine).filter(Boolean));
  for (const id of own) assert.ok(!seen.has(firstLine(id)) || !firstLine(id), id);
  const titles = Object.values(sc).map(s => typeof s.title === 'string' ? s.title : '').filter(t => /Event/.test(t));
  assert.equal(new Set(titles).size, titles.length, 'every event has its own title');
});

test('the Lamplighter fight has its own way past, not the bowl from chapter 1', () => {
  const g = toSkerry(after2());
  g.pick('Climb the tower');
  const labels = g.all('#app [data-f]').map(b => b.textContent);
  assert.ok(labels.some(t => /Get past him to the black lamp/.test(t)), labels.join(' | '));
  assert.ok(!labels.some(t => /bowl/.test(t)), 'no bowl outside chapter 1');
});

test('the wreckers\' ledger and the Watch post from Rurik\'s story carry on into chapter 3', () => {
  const g = after2(S => { S.items.wreckers_ledger = 1; S.flags.hedda_ledger = true; S.flags.c3_manifest = true; S.flags.c3_flint = true; S.quests.q_crown = 'active'; });
  at(g, 'ysmund', 'w_ys_watch', 1);
  g.pick("Tell Hedda about the Crown's ship");
  assert.match(text(g), /I had a post on that rock/);
  const watch = g.S.rep.watch || 0;
  g.pick("Lay the wreckers' ledger beside");
  assert.ok(g.S.flags.c3_ledger, 'the ledger is a lead');
  assert.equal(g.S.rep.watch, watch + 1);
  at(g, 'ysmund', 'w_ys_harbour', 3);
  good(g); g.pick('Row out to Skerry Point');
  assert.equal(g.S.scene, 'c3_crossing', 'manifest and ledger are two leads');
  assert.match(text(g), /Watch hut below it is dark/);
});
