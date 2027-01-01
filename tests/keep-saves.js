// Plays a few heroes and keeps their saves in tests/saves/<version>/, so every later version can prove that it still
// opens them (tests/old-saves.test.js). Part of `npm run release`; by hand: node tests/keep-saves.js <version>
const fs = require('fs'), path = require('path');
const { game } = require('./game');

// The same heroes every time: a small random generator with a seed.
const seeded = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const HEROES = [['human', 'fighter'], ['frogfolk', 'rogue'], ['drakkin', 'mage'], ['felari', 'ranger'], ['rimeborn', 'alchemist']];
const copy = o => JSON.parse(JSON.stringify(o));
const alive = g => g.S && !g.S.passed && g.S.hp > 0 && !g.errors.length;
// Click around like a curious player: choices, attacks, and now and then the map.
function wander(g, steps, rnd) {
  for (let i = 0; i < steps && alive(g); i++) {
    g.S.hp = g.S.baseHp;   // this is about saves, not about winning
    if (g.S.world && !g.S.fight && rnd() < 0.2 && g.q('[data-nav=map]')) {
      g.q('[data-nav=map]').click(); const to = g.all('[data-sel^="place:"]'); if (to.length) to[Math.floor(rnd() * to.length)].click();
      const go = g.q('#mapgo'); if (go && !go.disabled) go.click(); else g.q('[data-nav=story]').click(); g.settle(); continue;
    }
    const b = g.all('#app .choice, #app .evopt, #app [data-f]').filter(x => !x.disabled); if (!b.length) { const s = g.q('[data-nav=story]'); if (s) s.click(); if (!g.all('#app .choice, #app .evopt, #app [data-f]').length) break; continue; }
    b[Math.floor(rnd() * b.length)].click(); g.settle();
  }
}
function heroes() {
  const out = {};
  HEROES.forEach(([race, cls], n) => {
    const rnd = seeded(n + 1), g = game(); g.w.Math.random = rnd; g.start({ race, cls, name: 'Old ' + cls });
    const keep = when => { if (alive(g)) out[`${cls}-${when}`] = copy(g.S); };
    if (n === 0) keep('new');
    wander(g, 25, rnd); keep('chapter-1');
    if (!alive(g)) return;
    g.S.fight = null; g.S.inter = null; g.at('chapter_end', s => { s.flags.outcome = 'The True Light'; }); if (!g.q('#toworld')) return;
    g.q('#toworld').click(); g.settle(); g.S.gold += 200; wander(g, 90, rnd); keep('world');
    if (n < 2) { g.S.fight = null; g.S.inter = null; g.w.H.startFight('road_wolves_w'); g.settle(); if (g.S.fight) keep('fight'); }
  });
  Object.assign(out, midway()); return out;
}
// Heroes who are in the middle of chapter 2 or 3: far more of the story is behind them.
const been = { ysmund: 1, camp: 1, greyhold: 1, saltmere: 1, ruin: 1 };
const DOOR = {
  2: S => { Object.assign(S, { place: 'greyhold', level: 6, baseHp: 250, hp: 250 }); return 'w_gh_mine'; },
  3: S => { Object.assign(S, { place: 'saltmere', level: 9, baseHp: 250, hp: 250 }); Object.assign(S.flags, { outcome2: 'The Sealed Deep', ch2_done: true }); S.quests.q_hollow = 'done'; return 'w_saltmere'; }
};
function midway() {
  const out = {};
  for (const ch of [2, 3]) for (const [n, [race, cls]] of [HEROES[1], HEROES[3], HEROES[4]].entries()) {
    const rnd = seeded(ch * 100 + n), g = game(), w = g.w; w.Math.random = rnd; g.start({ race, cls, name: `Chapter ${ch} ${cls}` });
    g.at('chapter_end', s => { s.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle(); const S = g.S, story = `c${ch}_`;
    S.visited = Object.assign({}, been); S.gold = 300; S.pendingCity = false; for (const k in S.skills) S.skills[k] = Math.max(S.skills[k], 4);
    g.at(DOOR[ch](S)); const count = {}; let deep = 0;
    // Into the chapter, and stop somewhere inside it, before an ending. In chapter 3 you find your leads in the towns first.
    for (let i = 0; i < 400 && alive(g); i++) {
      S.hp = S.baseHp;
      if (S.fight) { const f = g.all('#app [data-f]').filter(b => !b.disabled); f[Math.floor(rnd() * f.length)].click(); g.settle(); continue; }
      if (S.scene.startsWith(story) && Object.keys(S.mem).filter(k => k.startsWith(story)).length >= 3 + n * (ch - 1)) { deep = 1; break; }
      const sc = w.CHAPTERS.world.scenes[S.scene], seen = w.__ysmund.visibleChoices(sc), key = b => S.scene + '|' + b.textContent.trim(); let b = g.all('#app [data-c]').filter(x => !x.disabled);
      if (!b.length || S.flags['outcome' + ch]) break;
      const go = x => { const c = seen[+x.dataset.c]; return c && typeof c.go === 'string' ? c.go : ''; };
      if (!S.scene.startsWith(story)) { const into = b.filter(x => (go(x).startsWith(story) || x.classList.contains('start') || go(x) === 'w_gh_seam') && !(count[key(x)] > 2)); if (into.length) b = into; else { const towns = ['w_saltmere', 'w_sm_tavern', 'w_sm_market', 'w_ysmund', 'w_ys_harbour', 'w_ys_watch', 'w_ys_kettle', 'w_gh_mine', 'w_gh_seam'], to = towns[Math.floor(rnd() * (ch === 3 ? 7 : towns.length))]; S.place = /_(sm|sa)|saltmere/.test(to) ? 'saltmere' : /_gh/.test(to) ? 'greyhold' : 'ysmund'; S.time.phase = Math.floor(rnd() * 4); S.pendingCity = false; g.at(to); continue; } }
      const least = Math.min(...b.map(x => count[key(x)] || 0)); b = b.filter(x => (count[key(x)] || 0) === least); const x = b[Math.floor(rnd() * b.length)]; count[key(x)] = least + 1; x.click(); g.settle();
    }
    if (deep && alive(g)) out[`${cls}-chapter-${ch}`] = copy(S);
  }
  return out;
}
function keepSaves(version, root = path.join(__dirname, 'saves')) {
  const dir = path.join(root, version), all = heroes(); fs.mkdirSync(dir, { recursive: true });
  for (const [name, s] of Object.entries(all)) fs.writeFileSync(path.join(dir, name + '.json'), JSON.stringify(s) + '\n');
  return Object.keys(all);
}
module.exports = { keepSaves };
if (require.main === module) { const v = process.argv[2]; if (!/^\d+\.\d+\.\d+$/.test(v || '')) { console.error('Usage: node tests/keep-saves.js 0.1.0'); process.exit(1); } console.log(`Kept ${keepSaves(v).join(', ')}`); process.exit(0); }
