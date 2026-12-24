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
for (let run = 0; run < RUNS + Math.ceil(RUNS / 2); run++) {
  const worldRun = run >= RUNS;
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://ysmund.test/' });
  const w = dom.window; w.scrollTo = () => {}; w.setTimeout = f => f();
  w.console.error = (...a) => errors.push(a.join(' '));
  w.addEventListener('error', e => errors.push(String((e.error && e.error.stack) || e.message)));
  const d = w.document, q = s => d.querySelector(s), all = s => [...d.querySelectorAll(s)], rnd = a => a[Math.floor(Math.random() * a.length)];
  const smart = run % 2 === 0;
  // A careful fighter: heal when low, else the action with the best odds ("4 vs 3"), never run.
  const fightPick = bs => {
    const S = w.__ysmund.S, info = bs.map(b => { const t = b.textContent.replace(/\s+/g, ' '), m = t.match(/(\d+) vs (\d+)/); return { b, t, edge: m ? +m[1] - +m[2] : null }; });
    const low = S.hp < w.H.maxhp(S) * 0.4;
    return (low && info.find(x => /Draught|Stew|Chowder|Salve|Mending|heal/i.test(x.t))) ||
      info.filter(x => x.edge != null && !/Run for it|Brace/.test(x.t)).sort((a, b) => b.edge - a.edge)[0] || rnd(info);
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
      if (inWorld && inWorld++ > WORLD_STEPS) { const S = w.__ysmund.S; Object.keys(S.visited || {}).forEach(p => world.places[p] = (world.places[p] || 0) + 1); world.days.push(S.time.day); (smart ? world.profitC : world.profit).push((S.stats || {}).tradeProfit || 0); world.crew += (S.crew || []).length; world.searches += (S.stats || {}).searches || 0; break; }
      if (q('.mapsheet')) { // on the map: pick a place and go
        if (smart || Math.random() < 0.7) { const S = w.__ysmund.S, ps = all('[data-sel^="place:"]').filter(b => !smart || b.dataset.sel !== 'place:' + S.place); if (ps.length) rnd(ps).click(); }
        const go = q('#mapgo'); if (go) go.click(); else q('[data-nav=story]').click(); continue;
      }
      if (q('#crleave')) { // cooking and crafting: pick a station or recipe, try things, then leave
        const r = Math.random();
        if (r < 0.2) { const b = all('[data-st],[data-rc],[data-xm]'); if (b.length) rnd(b).click(); }
        else if (r < 0.45 && q('#crgo') && !q('#crgo').disabled) { q('#crgo').click(); world.crafts++; }
        else if (r < 0.5) q('#crbook').click();
        else q('#crleave').click();
        continue;
      }
      if (q('#bkback')) { q('#bkback').click(); continue; }
      if (q('#mktleave')) { // at a market: browse, buy or sell, take or deliver a job, then leave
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
      if (q('#cont')) { q('#cont').click(); continue; }
      if (q('#repgo')) { q('#repgo').click(); continue; }
      // A shop: sometimes buy or sell something, then the choices below take you out again.
      if (q('[data-shop]') && Math.random() < 0.5) { const c = all('[data-shop]:not(.nosale)'); if (c.length) { rnd(c).click(); if (q('#shopmore') && Math.random() < 0.5) q('#shopmore').click(); const d = q('#shopdeal'); if (d) d.click(); } }
      if (Math.random() < 0.04) { // visit a tab, poke around, come back
        rnd(all('[data-nav]')).click();
        if (q('[data-sel]') && Math.random() < 0.6) { rnd(all('[data-sel]')).click(); const a = q('#learn') || q('#tipact'); if (a && Math.random() < 0.5) a.click(); }
        for (const t of ['[data-qtab]', '[data-htab]', '[data-ttab]', '[data-qopen]']) if (q(t) && Math.random() < 0.3) rnd(all(t)).click();
        q('[data-nav=story]').click(); continue;
      }
      const bs = all('#app [data-c]:not([disabled]),#app [data-f]');
      if (!bs.length) { errors.push('No choices at: ' + (q('h1') || {}).textContent); break; }
      const fb = smart && all('#app [data-f]');
      if (fb && fb.length) fightPick(fb).b.click();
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
}
steps.sort((a, b) => a - b);
console.log(`Runs: ${RUNS}`);
console.log('Endings (random):', endings);
console.log('Endings (careful):', careful);
console.log('Median clicks per playthrough:', steps[steps.length >> 1]);
world.days.sort((a, b) => a - b);
console.log(`Open world: ${world.runs} runs, places visited:`, world.places, 'median days:', world.days[world.days.length >> 1]);
world.profit.sort((a, b) => a - b); world.profitC.sort((a, b) => a - b);
console.log(`Crafting: ${world.crafts} attempts`);
console.log(`Caravan: ${world.crew} crew at the end, ${world.searches} search parties back`);
console.log(`Trade: ${world.deals} deals, ${world.jobs} deliveries, median trading profit per run: random ${world.profit[world.profit.length >> 1] || 0}, careful ${world.profitC[world.profitC.length >> 1] || 0} crowns (best ${world.profitC[world.profitC.length - 1] || 0})`);
// The careful runs should show that the game can be played well: trading pays, and chapter 1 can be won.
// These are warnings, not errors: a bot that does not read the story can be unlucky.
const warnings = [];
if (world.profitC.length >= 5 && !(world.profitC[world.profitC.length >> 1] > 0)) warnings.push('Careful traders made no money: median profit ' + world.profitC[world.profitC.length >> 1]);
if (RUNS >= 20 && !careful['Into the Rimewild']) warnings.push('No careful run got through chapter 1');
if (warnings.length) console.log('WARNINGS:\n' + warnings.join('\n'));
const unique = [...new Set(errors)];
console.log(unique.length ? 'ERRORS:\n' + unique.slice(0, 15).join('\n') : 'No errors');
process.exit(unique.length ? 1 : 0);
