// Test helper: loads the real game (index.html with all scripts) in a fake browser.
const { JSDOM } = require('jsdom');
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = process.env.GAME_ROOT || path.join(__dirname, '..');   // GAME_ROOT: another copy of the game (tests/story-tools.js)
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
// The scripts stand at the end of the page. They are compiled once and then run in every new game: letting the fake browser
// read half a million characters of code as page text, for every game again, was most of the time the tests took.
const scripts = [];
html = html.replace(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g, (_, src, code) => {
  scripts.push({ src, run: new vm.Script(src ? fs.readFileSync(path.join(root, src), 'utf8') : code, { filename: src || 'index.html' }) }); return ''; });
html = html.replace(/<link[^>]+fonts[^>]*>/g, '');
const css = (html.match(/<style>([\s\S]*?)<\/style>/) || [])[1] || '';

// saves: optional journals to put in storage before the game starts, e.g. { 0: heroObject }
// opts.news: the last 'what is new' entry this player saw (null: never saw that page). Default: nothing new.
// opts.tips: true to show the first-time tips (most tests leave them off, so screens look as they did).
// opts.online, opts.fetch: a database for accounts (tests/fake-supabase.js). Without them the game has none, whatever data/online.js says.
// Compile the optional seeded deck once, separately from the normal game.
let fateEngine;
function deckScript() {
  if (fateEngine) return fateEngine;
  const filename = 'js/engine.js';
  let code = fs.readFileSync(path.join(root, filename), 'utf8');
  for (const call of ['shuffle(baseDeck(S).concat(S.extra || []))', 'shuffle(S.pile)']) {
    if (!code.includes(call)) throw Error('Fate Deck instrumentation outdated');
    code = code.replace(call, 'window.__withFate(() => ' + call + ')');
  }
  return fateEngine = new vm.Script(code, { filename });
}
function game(saves, opts = {}) {
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://ysmund.test/',
    beforeParse(win) { if (opts.random) win.Math.random = opts.random; if (opts.fetch) win.fetch = opts.fetch; if (!opts.tips) win.localStorage.setItem('ysmund_prefs', JSON.stringify({ tips: false })); for (const k in opts.store || {}) win.localStorage.setItem(k, opts.store[k]); if (opts.news !== null) win.localStorage.setItem('ysmund_news', opts.news || '__seen__'); for (const k in saves || {}) win.localStorage.setItem('ysmund_slot_' + k, JSON.stringify(saves[k])); } });
  const inPage = dom.getInternalVMContext();
  if (opts.fate) dom.window.__withFate = fn => {
    const rng = dom.window.Math.random;
    try { dom.window.Math.random = opts.fate; return fn(); }
    finally { dom.window.Math.random = rng; }
  };
  for (const x of scripts) { (opts.fate && x.src === 'js/engine.js' ? deckScript() : x.run).runInContext(inPage); if (x.src === 'data/online.js') dom.window.ONLINE = JSON.parse(JSON.stringify(opts.online || {})); }
  const w = dom.window; w.scrollTo = () => {}; w.setTimeout = opts.fetch ? () => 0 : f => f();
  if (w.WORLD && !opts.realStart) w.WORLD.start = { place: 'ysmund', day: 1 };   // most tests begin in Ysmund; the game itself begins in Greyhold
  const errors = []; w.console.error = (...a) => errors.push(a.join(' '));
  w.addEventListener('error', e => errors.push(String(e.message)));
  const d = w.document, q = s => d.querySelector(s), all = s => [...d.querySelectorAll(s)];
  const g = {
    w, d, q, all, errors,
    run: code => new vm.Script(code).runInContext(inPage),   // code in the page itself: reaches the engine's own variables (let CR_MSG)
    get S() { return w.__ysmund.S; },
    // Start a new hero. Options: race, cls, bg
    start(o = {}) {
      q('[data-new]').click();
      q('#iskip').click();                                   // skip the story intro
      if (o.race) q(`[data-r="${o.race}"]`).click(); q('#cnext').click();
      if (o.bg) q(`[data-b="${o.bg}"]`).click(); q('#cnext').click();
      if (o.cls) q(`[data-c="${o.cls}"]`).click(); q('#cnext').click();
      g.type(o.name || 'Tester'); q('#go').click(); g.settle(); return g;
    },
    type(text) { const nm = q('#nm'); nm.value = text; nm.dispatchEvent(new w.Event('input')); return g; },
    // Jump to a scene, as if you just walked in.
    at(scene, setup) { if (setup) setup(g.S); g.S.scene = scene; q('[data-nav=hero]').click(); q('[data-nav=story]').click(); return g; },
    // Make the next card(s) drawn from the Fate Deck known.
    nextCards(...cards) { g.S.pile = cards.slice().reverse(); g.S.needShuffle = false; return g; },
    // The texts of the choices on screen.
    choices() { return all('#app .choice, #app .evopt').map(b => b.textContent.replace(/\s+/g, ' ').trim()); },
    has(text) { return g.choices().some(c => c.includes(text)); },
    // Pick a choice by (part of) its text, then click through test, outcome and level up.
    pick(text) {
      const b = all('#app .choice, #app .evopt').find(x => x.textContent.includes(text));
      if (!b) throw new Error(`No choice "${text}". On screen: ${g.choices().join(' | ')}`);
      b.click(); g.settle(); return g;
    },
    settle() {
      for (let i = 0; i < 10; i++) {
        if (q('#flipcard') && !q('#ckgo')) { q('#flipcard').click(); continue; }
        if (q('#ckgo')) { q('#ckgo').click(); continue; }
        if (q('#hiretake:not([disabled])')) { q('#hiretake').click(); continue; }   // you looked someone over: take them along
        if (q('#cont')) { q('#cont').click(); continue; }
        if (q('#repgo')) { q('#repgo').click(); continue; }
        if (q('#lvok')) { q('#lvok').click(); continue; }
        break;
      }
      return g;
    },
    // Cook & Craft: open the card of a recipe in the list and go to making it, where #crgo starts the test.
    make(r) { const b = q(`[data-rc="${r}"]`); if (!b) throw new Error(`No recipe "${r}" in the list`); b.click(); q('#crmake').click(); return g; },
    // Experiment: put these materials in the pot and taste.
    tryMats(...ms) { if (!q('[data-xm]')) q('[data-st=exp]').click(); ms.forEach(m => q(`[data-xm="${m}"]`).click()); q('#crgo').click(); q('#crtaste').click(); return g; },
    // Close and reopen the game, then load journal 0 from the title screen.
    reload() { const g2 = game({ 0: JSON.parse(JSON.stringify(g.S)) }); g2.q('[data-load="0"]').click(); return g2.settle(); }
  };
  return g;
}
module.exports = { game, css };
