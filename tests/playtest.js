// Automatic playtest: plays the game many times and reports errors and endings.
// Every other run is a "careful" player: in fights it picks the best odds and heals when low, and in the
// open world it trades: sell what is on the cart, then fill it with what this place makes, then travel on.
// The other runs click at random, which finds odd paths but rarely gets far.
// Run: npm install && npm run playtest  (optional: npm run playtest -- 100)
const { JSDOM } = require('jsdom');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, src) => '<script>' + fs.readFileSync(path.join(root, src), 'utf8') + '</script>');
html = html.replace(/<link[^>]+fonts[^>]*>/g, '');
const RUNS = +process.argv[2] || 40;
const errors = [], endings = {}, careful = {}, steps = [], world = { runs: 0, places: {}, days: [], profit: [], profitC: [], deals: 0, jobs: 0, crafts: 0, crew: 0, searches: 0 };
const WORLD_STEPS = 400;
// The last runs start at the door of chapter 2 and of chapter 3, with a hero who is strong enough, and follow the main story
// to its end. The other runs almost never get that far. This is about the story, not about the balance: these heroes have
// far more health than a real one, because they start without the gear and the talents of the way there.
const LATER = Math.max(3, Math.ceil(RUNS / 4)), LATER_STEPS = 1500, later = { 2: { ends: {}, stuck: 0 }, 3: { ends: {}, stuck: 0 } };
const been = { ysmund: 1, camp: 1, greyhold: 1, saltmere: 1, ruin: 1 };
const DOOR = {
  2: S => { Object.assign(S, { place: 'greyhold', scene: 'w_gh_mine', visited: been, level: 6, baseHp: 250, hp: 250 }); },
  3: S => { Object.assign(S, { place: 'saltmere', scene: 'w_saltmere', visited: been, level: 9, baseHp: 250, hp: 250 }); Object.assign(S.flags, { outcome2: 'The Sealed Deep', ch2_done: true }); S.quests.q_hollow = 'done'; }
};
// Things that must always hold in the open world. Returns what is wrong, or ''.
const seen = new Set();
function broken(w) {
  const S = w.__ysmund.S, H = w.H; if (!S || !S.world) return '';
  if (!Number.isInteger(S.gold) || S.gold < 0) return 'gold is ' + S.gold;
  if (S.hp > H.maxhp(S)) return `health ${S.hp} over max ${H.maxhp(S)}`;
  if (!(S.time.phase >= 0 && S.time.phase <= 3)) return 'part of the day is ' + S.time.phase;
  const seats = w.CARAVAN.carts[(S.cart || {}).kind || 'handcart'].seats;
  if ((S.crew || []).length > seats) return `${S.crew.length} crew on ${seats} seats`;
  for (const m of S.crew || []) if (!(m.mood >= 0 && m.mood <= 10)) return `${m.name} has mood ${m.mood}`;
  const slots = Object.values(S.mats || {}).reduce((n, v) => n + Math.ceil(v / w.CRAFT.bag.stack), 0);
  if (slots > w.CRAFT.bag.slots) return `bag uses ${slots} slots`;
  for (const k in S.items) if (!(S.items[k] > 0)) return `item ${k} is ${S.items[k]}`;
  return '';
}   // clicks spent in the open world after chapter 1
// Half of the runs start in the open world right away (few random runs reach the end of chapter 1).
const FREE = RUNS + Math.ceil(RUNS / 2);
// async: jsdom frees a closed page only once Node gets a moment (await below). Without it, 120 pages stay in memory.
(async () => {
// Progress on stderr, so you can see it is still going: one line that updates on a terminal, a line per tenth elsewhere.
const TOTAL = FREE + 2 * LATER, began = Date.now(), tty = process.stderr.isTTY;
const mmss = ms => { const t = Math.round(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const progress = done => {
  const spent = Date.now() - began, left = done ? spent / done * (TOTAL - done) : 0;
  const line = `Playtest ${done}/${TOTAL} heroes · ${mmss(spent)} so far${done < TOTAL ? ` · about ${mmss(left)} left` : ''}`;
  if (tty) process.stderr.write('\r' + line + (done === TOTAL ? '\n' : ''));
  else if (done === TOTAL || done % Math.max(1, Math.round(TOTAL / 10)) === 0) process.stderr.write(line + '\n');
};
progress(0);
for (let run = 0; run < TOTAL; run++) {
  const worldRun = run >= RUNS, chapter = run < FREE ? 0 : run < FREE + LATER ? 2 : 3;
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://ysmund.test/' });
  const w = dom.window; w.scrollTo = () => {}; w.setTimeout = f => f();
  w.console.error = (...a) => errors.push(a.join(' '));
  w.addEventListener('error', e => errors.push(String((e.error && e.error.stack) || e.message)));
  const d = w.document, q = s => d.querySelector(s), all = s => [...d.querySelectorAll(s)], rnd = a => a[Math.floor(Math.random() * a.length)];
  const smart = !!chapter || run % 2 === 0;
  // A careful fighter: heal when low, else the action with the best odds ("4 vs 3"), never run.
  const fightPick = bs => {
    const S = w.__ysmund.S, info = bs.map(b => { const t = b.textContent.replace(/\s+/g, ' '), m = t.match(/(\d+) vs (\d+)/); return { b, t, edge: m ? +m[1] - +m[2] : null }; });
    const low = S.hp < w.H.maxhp(S) * 0.4;
    return (low && info.find(x => /Draught|Stew|Chowder|Salve|Mending|heal/i.test(x.t))) ||
      info.filter(x => x.edge != null && !/Run for it|Brace/.test(x.t)).sort((a, b) => b.edge - a.edge)[0] || rnd(info);
  };
  // In a run of chapter 2 or 3: the choice that leads into the story, else the way to where the story goes on.
  const count = {}, leads = S => ['c3_manifest', 'c3_jorik', 'c3_wenna', 'c3_signal', 'c3_ledger'].filter(k => S.flags[k]).length;
  const goal = S => chapter === 2 ? 'greyhold' : leads(S) >= 2 ? 'ysmund' : '';
  const guide = bs => {
    const S = w.__ysmund.S, seen = (w.__ysmund.visibleChoices || w.visibleChoices)(w.CHAPTERS.world.scenes[S.scene] || {}), all = bs.map(b => ({ b, c: seen[+b.dataset.c] || {}, t: b.textContent.replace(/\s+/g, ' ').trim().slice(0, 60) }));
    for (const x of all) { x.go = typeof x.c.go === 'string' ? x.c.go : ''; x.n = count[S.scene + x.t] || 0; }
    const off = /^w_(hire|crew|exped|dice|eye|drink|arm|peace|pool|work|cart|cook)|_(market|shop)/, story = 'c' + chapter + '_', least = xs => { const n = Math.min(...xs.map(x => x.n)); return rnd(xs.filter(x => x.n === n)); };
    const start = all.filter(x => x.b.classList.contains('start') && x.n < 9), into = all.filter(x => x.go.startsWith(story) && x.n < 3), quiet = all.filter(x => !off.test(x.go) && !/Trade at|Buy|Sell|craft|Cook/i.test(x.t));
    const road = goal(S) && goal(S) !== S.place && all.find(x => /the road/i.test(x.t));
    const pick = start.length ? rnd(start) : into.length ? least(into) : road || least(quiet.length ? quiet : all);
    count[S.scene + pick.t] = pick.n + 1; pick.b.click();
  };
  // A careful trader at a market: sell the cart, then buy one good this place makes.
  const trade = () => {
    const tab = t => { const b = q(`[data-mtab="${t}"]`); if (b) b.click(); };
    tab('orders'); if (q('[data-deliver]')) { q('[data-deliver]').click(); world.jobs++; } if (q('#takejob') && !q('#takejob').disabled) q('#takejob').click();
    tab('buy'); const made = new Set(all('.mplus[data-mq]').map(b => b.dataset.mq));
    tab('sell'); for (let i = 0; i < 40; i++) { const p = all('.mplus[data-mq]:not([disabled])').find(b => !made.has(b.dataset.mq)); if (!p) break; p.click(); }
    if (q('#mktok') && !q('#mktok').disabled) { q('#mktok').click(); world.deals++; }
    tab('buy'); const goods = [...new Set(all('.mplus[data-mq]').map(b => b.dataset.mq))];
    if (goods.length) { const g = rnd(goods); for (let i = 0; i < 20; i++) { const p = q(`.mplus[data-mq="${g}"]:not([disabled])`); if (!p) break; p.click(); if (q('#mktok') && q('#mktok').disabled) { const m = q(`[data-mq="${g}"][data-d="-1"]`); if (m) m.click(); break; } } }
    if (q('#mktok') && !q('#mktok').disabled) { q('#mktok').click(); world.deals++; }
    if (q('#mktleave')) q('#mktleave').click();
  };
  try {
    q('[data-new]').click(); q('#iskip').click();
    all('[data-r]')[run % 5].click(); q('#cnext').click();
    all('[data-b]')[Math.floor(run / 5) % 6].click(); q('#cnext').click();
    all('[data-c]')[(run * 7) % 5].click(); q('#cnext').click();
    for (let p = 0; p < 3; p++) { const ps = all('[data-p]:not([disabled])'); if (ps.length) rnd(ps).click(); }
    const nm = q('#nm'); nm.value = 'Bot ' + run; nm.dispatchEvent(new w.Event('input'));
    q('#go').click();
    if (worldRun) { const S = w.__ysmund.S; S.scene = 'chapter_end'; S.flags.outcome = 'The True Light'; q('[data-nav=hero]').click(); q('[data-nav=story]').click(); }
    let n = 0, inWorld = 0; const tried = new Set(), traded = new Set();
    while (n++ < 3000) {
      if (q('#toworld')) { if (!worldRun) { const e = smart ? careful : endings; e['Into the Rimewild'] = (e['Into the Rimewild'] || 0) + 1; steps.push(n); } q('#toworld').click(); world.runs++; inWorld = 1; continue; }
      if (inWorld === 1 && chapter && w.__ysmund.S.world) {
        for (let k = 0; k < 9 && (q('#cont') || q('#lvok') || q('#repgo')); k++) (q('#cont') || q('#lvok') || q('#repgo')).click();
        const S = w.__ysmund.S; DOOR[chapter](S); for (const k in S.skills) S.skills[k] = Math.max(S.skills[k], 4); S.pendingCity = false; S.gold = 300;
        inWorld++; q('[data-nav=hero]').click(); q('[data-nav=story]').click(); continue;
      }
      if (chapter && inWorld) {
        const S = w.__ysmund.S, end = S.flags['outcome' + chapter];
        if (end) { later[chapter].ends[end] = (later[chapter].ends[end] || 0) + 1; break; }
        if (inWorld++ > LATER_STEPS) { later[chapter].stuck++; (later.where = later.where || []).push(`${chapter}: ${S.scene} ${S.place} day ${S.time.day}`); break; }
      } else if (inWorld && inWorld++ > WORLD_STEPS) { const S = w.__ysmund.S; Object.keys(S.visited || {}).forEach(p => world.places[p] = (world.places[p] || 0) + 1); world.days.push(S.time.day); (smart ? world.profitC : world.profit).push((S.stats || {}).tradeProfit || 0); world.crew += (S.crew || []).length; world.searches += (S.stats || {}).searches || 0; break; }
      if (q('.mapsheet')) { // on the map: pick a place and go
        if (smart || Math.random() < 0.7) { const S = w.__ysmund.S, ps = all('[data-sel^="place:"]').filter(b => !smart || b.dataset.sel !== 'place:' + S.place); const to = chapter && ps.find(b => b.dataset.sel === 'place:' + goal(S)); if (to) to.click(); else if (ps.length) rnd(ps).click(); }
        const go = q('#mapgo'); if (go) go.click(); else q('[data-nav=story]').click(); continue;
      }
      if (q('.ctabs')) { // cooking and crafting: pick a station, a recipe or materials, make or taste, then leave
        const r = Math.random(), go = ['#crmake', '#crgo', '#crtaste'].map(q).find(x => x && !x.disabled);
        if (q('.csheet') && r < 0.3) q('#shclose').click();
        else if (r < 0.2) { const b = all('[data-st],[data-rc],[data-xm]'); if (b.length) rnd(b).click(); }
        else if (r < 0.45 && go) { if (go.id === 'crgo' && q('#crlist')) world.crafts++; go.click(); }
        else if (r < 0.5) q('#crbook').click();
        else if (q('#crleave')) q('#crleave').click();
        else if (q('#crlist')) q('#crlist').click();
        else q('[data-st]').click();
        continue;
      }
      if (q('#bkback')) { const b = all('[data-bk],[data-br]'); if (q('.csheet')) q('#shclose').click(); else if (b.length && Math.random() < 0.3) rnd(b).click(); else q('#bkback').click(); continue; }
      if (q('#mktleave')) { // at a market: browse, buy or sell, take or deliver a job, then leave
        if (chapter) { q('#mktleave').click(); continue; }
        if (smart) { trade(); continue; }
        const r = Math.random();
        if (r < 0.15) rnd(all('[data-mtab]')).click();
        else if (r < 0.55) { const b = all('[data-mq]:not([disabled])'); if (b.length) rnd(b).click(); }
        else if (r < 0.7 && q('#mktok') && !q('#mktok').disabled) { q('#mktok').click(); world.deals++; }
        else if (r < 0.75 && q('#takejob') && !q('#takejob').disabled) q('#takejob').click();
        else if (r < 0.8 && q('[data-deliver]')) { q('[data-deliver]').click(); world.jobs++; }
        else q('#mktleave').click();
        continue;
      }
      if (q('#flipcard') && !q('#ckgo')) { q('#flipcard').click(); continue; }
      if (q('#ckgo')) { q('#ckgo').click(); continue; }
      if (q('#lvtree')) {      // a level: choose talents in the tree, then back to the story
        q('#lvtree').click(); for (let k = 0; k < 9; k++) { const c = all('.tn.can'); if (!c.length) break; rnd(c).click(); if (q('#learn')) q('#learn').click(); if (q('#popclose')) q('#popclose').click(); }
        q('[data-nav=story]').click(); q('#lvok').click(); continue; }
      if (q('#lvok')) { q('#lvok').click(); continue; }
      if (q('#restart')) { const t = w.__ysmund.S.flags.outcome || '?', e = smart && !worldRun ? careful : endings; e[t] = (e[t] || 0) + 1; steps.push(n); break; }
      if (q('#hireno')) { const t = q('#hiretake:not([disabled])'); if (t && Math.random() < 0.7) t.click(); else q('#hireno').click(); continue; }   // looking someone over
      if (q('#cont')) { q('#cont').click(); continue; }
      if (q('#repgo')) { q('#repgo').click(); continue; }
      // Carts & Workshops (Hallvard, the wright in Greyhold): sometimes buy what is picked, then leave.
      if (q('#stleave')) { const b = q('#stbuy:not([disabled])'); if (b && Math.random() < 0.3) b.click(); else q('#stleave').click(); continue; }
      // A shop: sometimes buy or sell something, then the choices below take you out again.
      if (q('[data-shop]') && Math.random() < 0.5) { const c = all('[data-shop]:not(.nosale)'); if (c.length) { rnd(c).click(); if (q('#shopmore') && Math.random() < 0.5) q('#shopmore').click(); const d = q('#shopdeal'); if (d) d.click(); } }
      if (Math.random() < 0.04) { // visit a tab, poke around, come back
        rnd(all('[data-nav]')).click();
        if (q('[data-sel]') && Math.random() < 0.6) { rnd(all('[data-sel]')).click(); const a = q('#learn') || q('#tipact'); if (a && Math.random() < 0.5) a.click(); }
        for (const t of ['[data-qtab]', '[data-htab]', '[data-ctab]', '[data-ttab]', '[data-qopen]']) if (q(t) && Math.random() < 0.3) rnd(all(t)).click();
        q('[data-nav=story]').click(); continue;
      }
      const bs = all('#app [data-c]:not([disabled]),#app [data-f]');
      if (!bs.length) { errors.push('No choices at: ' + (q('h1') || {}).textContent); break; }
      const fb = smart && all('#app [data-f]');
      if (fb && fb.length) fightPick(fb).b.click();
      else if (chapter && inWorld && q('#app [data-c]')) guide(bs);
      else if (smart) { // try what you have not tried yet; the chapter start first
        const lab = b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 60);
        const fresh = bs.filter(b => !tried.has(lab(b)));
        const S = w.__ysmund.S, stop = inWorld && S.time ? S.place + ':' + S.time.day : '';
        const market = inWorld && !traded.has(stop) && bs.find(b => /Trade at /.test(b.textContent));
        if (market) traded.add(stop);
        const pick = market || bs.find(b => b.classList.contains('start')) || (fresh.length ? rnd(fresh) : rnd(bs));
        tried.add(lab(pick)); pick.click();
      } else rnd(bs).click();
      if (inWorld) { const bad = broken(w); if (bad && !seen.has(bad)) { seen.add(bad); errors.push(`Rule broken in run ${run} at ${(q('h1') || {}).textContent}: ${bad}`); } }
    }
    if (n >= 3000) errors.push('Endless loop at: ' + (q('h1') || {}).textContent);
  } catch (e) { errors.push(e.stack); }
  w.close(); await new Promise(r => setTimeout(r, 0));   // free the page
  progress(run + 1);
}
steps.sort((a, b) => a - b);
if (process.env.WHERE) console.log(later.where);
console.log(`Runs: ${RUNS}`);
console.log('Endings (random):', endings);
console.log('Endings (careful):', careful);
console.log('Median clicks per playthrough:', steps[steps.length >> 1]);
world.days.sort((a, b) => a - b);
console.log(`Open world: ${world.runs} runs, places visited:`, world.places, 'median days:', world.days[world.days.length >> 1]);
world.profit.sort((a, b) => a - b); world.profitC.sort((a, b) => a - b);
for (const c of [2, 3]) console.log(`Chapter ${c} from its door (${LATER} runs):`, later[c].ends, later[c].stuck ? `${later[c].stuck} did not reach the end` : '');
console.log(`Crafting: ${world.crafts} attempts`);
console.log(`Caravan: ${world.crew} crew at the end, ${world.searches} search parties back`);
console.log(`Trade: ${world.deals} deals, ${world.jobs} deliveries, median trading profit per run: random ${world.profit[world.profit.length >> 1] || 0}, careful ${world.profitC[world.profitC.length >> 1] || 0} crowns (best ${world.profitC[world.profitC.length - 1] || 0})`);
// The careful runs should show that the game can be played well: trading pays, and chapter 1 can be won.
// These are warnings, not errors: a bot that does not read the story can be unlucky.
const warnings = [];
if (world.profitC.length >= 5 && !(world.profitC[world.profitC.length >> 1] > 0)) warnings.push('Careful traders made no money: median profit ' + world.profitC[world.profitC.length >> 1]);
if (RUNS >= 20 && !careful['Into the Rimewild']) warnings.push('No careful run got through chapter 1');
for (const c of [2, 3]) if (!Object.keys(later[c].ends).length) warnings.push(`No run reached the end of chapter ${c}`);
if (warnings.length) console.log('WARNINGS:\n' + warnings.join('\n'));
const unique = [...new Set(errors)];
console.log(unique.length ? 'ERRORS:\n' + unique.slice(0, 15).join('\n') : 'No errors');
process.exit(unique.length ? 1 : 0);
})();
