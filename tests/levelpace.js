// Level pace: how much xp each chapter gives, and what level that makes you, compared with what the big
// fights are tuned for (fightsim: the Pale Silence at level 4, the deepcrawlers at 5, the Lamplighter at 7).
// Run: npm run levelpace   (optional: npm run levelpace -- 30   for 30 runs a chapter)
// Chapter 1: a careful player that tries what it has not tried yet. Chapters 2 and 3: random walks through
// the chapter's own scenes, as in the chapter tests, counting only the xp gained inside the chapter.
// The open world between chapters (trade, crafting, road events) gives xp too; that is not counted here.
const { game } = require('./game');
const N = +process.argv[2] || 20;
const R = () => game().w.RULES;
const total = lv => { let t = 0; for (let i = 1; i < lv; i++) t += R().xpToNext(i); return t; };
const levelAt = xp => { let lv = 1; while (lv < R().maxLevel && xp >= total(lv + 1)) lv++; return lv; };
const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

function chapter1() {
  const done = [];
  for (let run = 0; run < N * 3 && done.length < N; run++) {
    const rnd = rng(run * 31 + 5), g = game(); g.w.Math.random = rnd; g.start({ cls: ['fighter', 'mage', 'rogue', 'ranger', 'alchemist'][run % 5] });
    const tried = new Set(), lab = b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 60);
    for (let i = 0; i < 900; i++) {
      if (g.q('#toworld')) { done.push(g.S.xp); break; }
      if (g.q('#restart')) break;
      if (g.S.fight) { const bs = g.all('#app [data-f]'); if (!bs.length) { g.settle(); continue; }
        const info = bs.map(b => { const m = b.textContent.match(/(\d+) vs (\d+)/); return { b, t: b.textContent, e: m ? +m[1] - +m[2] : -99 }; }).filter(x => !/Run for it|Brace/.test(x.t));
        (info.sort((a, b) => b.e - a.e)[0] || { b: bs[0] }).b.click(); g.settle(); continue; }
      const bs = g.all('#app .choice:not([disabled]), #app .evopt:not([disabled])');
      if (!bs.length) { g.settle(); if (!g.all('#app .choice:not([disabled]), #app .evopt:not([disabled])').length && !g.q('#toworld') && !g.q('#restart')) break; continue; }
      const fresh = bs.filter(b => !tried.has(lab(b))), pick = bs.find(b => b.classList.contains('start')) || (fresh.length ? fresh[Math.floor(rnd() * fresh.length)] : bs[Math.floor(rnd() * bs.length)]);
      tried.add(lab(pick)); pick.click(); g.settle();
    }
  }
  return done;
}
function strong(S) { S.level = 7; S.baseHp = 50; S.hp = 50; ['arms', 'survival', 'stealth', 'persuasion', 'lore', 'deceit', 'intimidation'].forEach(k => { S.skills[k] = Math.max(S.skills[k] || 0, 5); }); }
function walk(g, rnd, until, place) {
  const xp0 = g.S.xp;
  for (let i = 0; i < 300 && !until(g.S); i++) {
    if (/^(ko|c3_washed)$/.test(g.S.scene)) return null;
    if (g.S.fight) { const a = g.all('#app [data-f]'); if (a.length) a[0].click(); g.settle(); continue; }
    if (place && place(g, rnd)) continue;
    const bs = g.all('#app .choice:not([disabled]), #app .evopt:not([disabled])').filter(b => !/Back to Greyhold|Climb back up|Back to the mine|No\. Find|Turn back to Ysmund|Leave the bar|Buy and sell|Trade at|Take the road|Cook and craft|Send a search|Walk through|Comb the|Visit Saltmere|Go to the Striped|Sit down with/.test(b.textContent));
    if (!bs.length) { g.settle(); if (!g.all('#app .choice:not([disabled])').length) return null; continue; }
    bs[Math.floor(rnd() * bs.length)].click(); g.settle();
  }
  return until(g.S) ? g.S.xp - xp0 : null;
}
function chapter2() {
  const out = [];
  for (let run = 0; run < N; run++) {
    const rnd = rng(run + 1), g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle();
    g.w.Math.random = rnd; Object.assign(g.S, { place: 'greyhold', pendingCity: false }); g.S.visited.greyhold = 1; strong(g.S);
    g.at('w_gh_mine'); const xp0 = g.S.xp; g.pick('Ask Brann about the new seam'); g.pick('Promise Brann');
    const got = walk(g, rnd, S => !!S.flags.outcome2); if (got != null) out.push(g.S.xp - xp0);
  }
  return out;
}
function chapter3() {
  const out = [];
  const jump = (g, rnd) => { if (/^w_/.test(g.S.scene) && (!['w_sm_tavern', 'w_ys_watch', 'w_ys_harbour', 'w_saltmere'].includes(g.S.scene) || rnd() < 0.3)) {
    const to = ['w_saltmere', 'w_sm_tavern', 'w_ys_watch', 'w_ys_harbour'][Math.floor(rnd() * 4)]; g.S.place = /^w_ys/.test(to) ? 'ysmund' : 'saltmere'; if (/harbour/.test(to)) g.S.time.phase = 3; g.at(to); return true; } return false; };
  for (let run = 0; run < N; run++) {
    const rnd = rng(run + 7), g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle();
    g.w.Math.random = rnd; Object.assign(g.S, { place: 'saltmere', pendingCity: false }); g.S.visited = { ysmund: 1, camp: 1, greyhold: 1, saltmere: 1, ruin: 1 };
    Object.assign(g.S.flags, { outcome2: 'The Sealed Deep', ch2_done: true }); g.S.quests.q_hollow = 'done'; strong(g.S);
    g.at('w_saltmere'); const xp0 = g.S.xp; g.pick('Ask at the Salt Exchange');
    const got = walk(g, rnd, S => !!S.flags.outcome3, jump); if (got != null) out.push(g.S.xp - xp0);
  }
  return out;
}
const c1 = chapter1(), c2 = chapter2(), c3 = chapter3();
const x1 = med(c1), x2 = med(c2), x3 = med(c3);
console.log(`Chapter 1: ${c1.length} careful runs reached the end. xp at the end: median ${x1} (low ${Math.min(...c1)}, high ${Math.max(...c1)}) = level ${levelAt(x1)}`);
console.log(`Chapter 2: ${c2.length} walks reached an ending. xp gained: median ${x2} (low ${Math.min(...c2)}, high ${Math.max(...c2)})`);
console.log(`Chapter 3: ${c3.length} walks reached an ending. xp gained: median ${x3} (low ${Math.min(...c3)}, high ${Math.max(...c3)})`);
console.log(`Without the open world between chapters: level ${levelAt(x1)} after chapter 1, ${levelAt(x1 + x2)} after chapter 2, ${levelAt(x1 + x2 + x3)} after chapter 3.`);
console.log(`The fights are tuned for: the Pale Silence at level 4 (end of chapter 1), the deepcrawlers at 5 (chapter 2), the Lamplighter at 7 (chapter 3).`);
console.log(`Xp needed: level 4 = ${total(4)}, level 5 = ${total(5)}, level 7 = ${total(7)}.`);
