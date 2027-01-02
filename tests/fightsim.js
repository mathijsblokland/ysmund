// Fight simulation: how often each class wins the big fights, at the level a player usually has there.
// Run: npm run fightsim  (optional: npm run fightsim -- 40   for 40 fights per class and fight;
//      GEAR=1 npm run fightsim   for heroes with bought gear)
// Each hero levels up the real way, puts every skill point into the skill its class fights with, and learns
// talents in its first branch. In the fight it heals when low, hits a group with a move that hits them all, and
// otherwise takes the move with the best odds.
// A crude player, so read the patterns, not the exact numbers. Aim: every class wins most of these fights.
// Conditions (1 January):
//   KOND=uit npm run fightsim        without conditions: no enemy gives you one, no weapon or bomb gives one
//   KOND=wapen npm run fightsim      every hero wields a weapon that gives a condition on a good hit (WEAPON below)
//   KOND=aan npm run fightsim        as the game is: enemies give you conditions, your own starting weapon
//   KOND=vergelijk npm run fightsim  all three (uit → aan → wapen), side by side on the same cards
// Besides the wins it shows how many rounds a fight took, how much health it cost, how often you gave an enemy a
// condition and how often you walked away with one.
const { game } = require('./game');
const N = +process.argv[2] || 20;
//      FIGHTS=th_barrow:2,th_wolf_den:3 npm run fightsim   for other fights (key:level)
const FIGHTS = process.env.FIGHTS ? process.env.FIGHTS.split(',').map(f => { const [k, l] = f.split(':'); return [k, +l]; })
  : [['road_wolves', 3], ['silence', 4], ['c2_crawlers', 5], ['c3_lamplighter', 7]];
// With GEAR=1 every hero wears what they could buy in the shops by then (data/shops.js).
const KIT = { fighter: ['steel_sword', 'scale_mail', 'round_shield', 'iron_helm'], mage: ['runed_staff', 'warded_robes', 'soft_boots'],
  rogue: ['stiletto', 'studded_leather', 'dark_hood', 'soft_boots'], ranger: ['longbow', 'studded_leather', 'archers_bracer'], alchemist: ['vial_bandolier', 'studded_leather', 'work_gloves'] };
const MAIN = { fighter: 'arms', mage: 'arcana', rogue: 'stealth', ranger: 'arms', alchemist: 'craft' };
const WEAPON = { fighter: 'shieldbreaker', mage: 'frost_staff', rogue: 'quick_knife', ranger: 'recurve_bow', alchemist: 'quick_knife' };
// Without conditions: nobody gives one. The hero's own bad conditions are cleared before each fight in both modes.
function noConditions(w) { const R = w.RULES; for (const id in R.enemies) delete R.enemies[id].hit; for (const k in R.items) delete R.items[k].causes; }
function hero(cls, lvl, seed, mode) {
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const g = game(); g.w.Math.random = rnd; if (mode === 'uit') noConditions(g.w); g.start({ cls });
  const S = g.S, R = g.w.RULES;
  let xp = 0; for (let i = 1; i < lvl; i++) xp += R.xpToNext(i); S.xp = xp;
  g.q('[data-nav=hero]').click(); g.q('[data-nav=story]').click();
  for (let k = 0; k < 30 && g.q('#lvok'); k++) g.q('#lvok').click();
  while (S.level < lvl) { S.level++; S.abilityPts++; S.talentPts++; S.baseHp += 2; }
  while (S.abilityPts > 0) { S.skills[MAIN[cls]] = (S.skills[MAIN[cls]] || 0) + 1; S.abilityPts--; }
  (g.q('[data-nav=hero]').click(), g.q('[data-htab=skills]').click());
  // Like a player who prepares for a fight: talents that do something in one first, story talents last.
  for (let k = 0; k < 40; k++) { const c = g.all('.tn.can').map(b => b.dataset.sel.slice(5)).sort((a, b) => (R.perks[a].type === 'key') - (R.perks[b].type === 'key')); if (!c.length) break; g.w.H.learnTalent(S, c[0]); (g.q('[data-nav=hero]').click(), g.q('[data-htab=skills]').click()); }
  g.q('[data-nav=story]').click();
  if (process.env.GEAR) for (const k of KIT[cls]) S.gear[R.items[k].slot] = k;
  if (mode === 'wapen') S.gear.main = WEAPON[cls];
  S.hp = g.w.H.maxhp(S);
  return g;
}
function fight(g, key) {
  const S = g.S;
  if (/^(c\d|th)_/.test(key)) { g.at('chapter_end', s => { s.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle(); S.place = key.startsWith('c3') ? 'saltmere' : key.startsWith('th_') ? g.w.THREATS[key.slice(3)].near : 'greyhold'; S.hp = g.w.H.maxhp(S); }
  g.w.H.startFight(key); const F0 = S.fight; g.settle();
  for (let i = 0; i < 80 && S.fight && !S.fight.over; i++) {
    const bs = g.all('#app [data-f]'); if (!bs.length) { g.settle(); continue; }
    const info = bs.map(b => { const t = b.textContent.replace(/\s+/g, ' '), m = t.match(/(\d+) vs (\d+)/); return { b, t, edge: m ? +m[1] - +m[2] : null }; });
    const low = S.hp < g.w.H.maxhp(S) * 0.4;
    const many = S.fight.enemies.filter(e => e.hp > 0).length > 1;
    const pick = (low && info.find(x => /Draught|Mending|Stew/.test(x.t))) || info.find(x => /Firepot|Flare/.test(x.t)) ||
      (many && info.find(x => /Firestorm|Volley|Whirlwind|Winter|Firepot Toss|Detonation/i.test(x.t) && x.edge >= 0)) ||
      info.filter(x => x.edge != null && !/Run for it|Brace|Rally/.test(x.t)).sort((a, b) => b.edge - a.edge || /^Skill/.test(b.t) - /^Skill/.test(a.t))[0] || info[0];   // on equal odds, a talent: it usually hits harder
    pick.b.click(); g.settle();
  }
  const F = F0, log = F ? F.log.map(l => l.t).join('\n') : '', bad = Object.keys(S.conditions).filter(c => !(g.w.RULES.conditions[c] || {}).good);
  const out = { rounds: F ? F.round : 0, lost: F && F.hp0 != null ? Math.max(0, F.hp0 - S.hp) : 0, gave: (log.match(/: (Wounded|Poisoned|Frostbitten|Blinded|Disarmed|Sundered|Marked)\.$/gm) || []).length, got: bad.length };
  out.won = S.fight && S.fight.over ? !!g.q('#victory') : !S.fight && S.hp > 0 && !/ko|washed|end_silence|beacon_fall|cold/.test(S.scene);
  if (!out.won && F) out.lost = F.hp0;   // fell: it cost everything
  return out;
}
const MODES = process.env.KOND === 'vergelijk' ? ['uit', 'aan', 'wapen'] : [process.env.KOND || 'gewoon'];
const avg = (l, k) => (l.reduce((n, x) => n + x[k], 0) / l.length).toFixed(1);
const rows = [], detail = [];
// async: jsdom frees a page only once Node gets a moment, so every hero's page is closed and we wait a tick.
const one = async (cls, lvl, seed, mode, key) => { const g = hero(cls, lvl, seed, mode), out = fight(g, key); g.w.close(); await new Promise(r => setTimeout(r, 0)); return out; };
(async () => {
for (const [key, lvl] of FIGHTS) {
  const row = { fight: `${key} (lv ${lvl})` };
  for (const cls of (process.env.CL ? process.env.CL.split(',') : Object.keys(MAIN))) {
    const res = [];
    for (const mode of MODES) {
      const runs = []; for (let r = 0; r < N; r++) runs.push(await one(cls, lvl, r * 7919 + 13, mode, key));
      const won = runs.filter(x => x.won).length;
      detail.push({ fight: key, class: cls, mode, won: `${won}/${N}`, rounds: avg(runs, 'rounds'), 'health lost': avg(runs, 'lost'), 'conditions given': avg(runs, 'gave'), 'you had one after': avg(runs, 'got') });
      res.push(`${won}/${N}`);
    }
    row[cls] = res.join(' → ');
  }
  rows.push(row); console.log(Object.values(row).join('  '));
}
console.table(rows);
if (process.env.KOND) console.table(detail);
})();
