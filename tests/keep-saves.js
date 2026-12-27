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
  return out;
}
function keepSaves(version, root = path.join(__dirname, 'saves')) {
  const dir = path.join(root, version), all = heroes(); fs.mkdirSync(dir, { recursive: true });
  for (const [name, s] of Object.entries(all)) fs.writeFileSync(path.join(dir, name + '.json'), JSON.stringify(s) + '\n');
  return Object.keys(all);
}
module.exports = { keepSaves };
if (require.main === module) { const v = process.argv[2]; if (!/^\d+\.\d+\.\d+$/.test(v || '')) { console.error('Usage: node tests/keep-saves.js 0.1.0'); process.exit(1); } console.log(`Kept ${keepSaves(v).join(', ')}`); process.exit(0); }
