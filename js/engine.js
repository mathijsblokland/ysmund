// Ysmund game engine. Content lives in data/*.js; this file only knows rules and screens.
// The course of the story (scenes, choices, events and what the hero remembers of them) stands in js/scenes.js,
// fights in js/fights.js, shops and markets in js/trade.js, the map and travelling in js/map.js.
{
const R = window.RULES;
let LANG = 'en';
const L = () => window.LANG[LANG] || window.LANG.en;
const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => o && o[k] != null ? o[k] : '');
const ui = (k, o) => fmt(L().ui[k] != null ? L().ui[k] : k, o);
const NET = window.ONLINE_API, SYNC = window.SYNC, TALLY = window.TALLY;
const ui_ = k => L().ui[k];   // a list of texts
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const val = (v, s) => typeof v === 'function' ? v(s) : v;
const $ = q => document.querySelector(q);
const W = () => window.WORLD;
const pname = id => (L().perks[id] || [id, ''])[0];
const pdesc = id => (L().perks[id] || ['', ''])[1];
const iname = id => (L().items[id] || [id, ''])[0];
const idesc = id => (L().items[id] || ['', ''])[1];
const ename = id => L().enemies[id] || id;
// The name of one enemy in a fight, with its variant: "Scarred Frost Wolf".
const foeName = e => (e.v ? ((L().variants || {})[e.v] || e.v) + ' ' : '') + ename(e.id);
const sname = k => L().skills[k];

let S = null;            // the hero being played
let CH = null;           // current chapter
let RESUME = null;       // a screen the story is waiting on (test, outcome, level up)
// The screen on show. When the same screen is drawn again (you picked a folk, flipped a card,
// learned a skill...), the scroll position stays where it was. Only a new screen starts at the top.
let SCREEN = '';
// Drawing a screen again changes only what is different. Each screen is still written as one HTML string,
// but instead of throwing the old page away, the new one is laid over it node by node (morph): an element
// of the same kind is kept and gets the new attributes and children. So a picture that stays on screen
// never leaves the page, and nothing has to load it again (some hosts load a picture again each time it is
// put into the page, even when it is the same one).
//   data-fresh on an element: always replace it (for elements with an animation that must play again).
//   Form fields and canvases are always replaced, as before.
// A picture remembers its first src in data-src0: some hosts rewrite src once the picture is on screen.
const srcKey = i => i.getAttribute('data-src0') || i.getAttribute('src');
const HANDLERS = ['onclick', 'ondblclick', 'oninput', 'onchange', 'onkeydown', 'onkeyup', 'onsubmit', 'onfocus', 'onblur', 'onscroll', 'onwheel',
  'onpointerdown', 'onpointermove', 'onpointerup', 'onpointercancel', 'ontouchstart', 'ontouchmove', 'ontouchend', 'onanimationend', 'ontransitionend'];
function sameKind(o, n) {
  if (o.nodeType !== n.nodeType || o.nodeName !== n.nodeName) return false;
  if (o.nodeType !== 1) return true;
  if (/^(INPUT|TEXTAREA|SELECT|CANVAS)$/.test(o.nodeName)) return false;
  if (o.hasAttribute('data-fresh') || n.hasAttribute('data-fresh')) return false;
  if ((o.id || n.id) && o.id !== n.id) return false;
  if (o.nodeName === 'IMG' && srcKey(o) !== n.getAttribute('src')) return false;   // another picture is another element
  return true;
}
function syncAttrs(o, n, skip) {
  [...o.attributes].forEach(a => { if (!skip.includes(a.name) && !n.hasAttribute(a.name)) o.removeAttribute(a.name); });
  [...n.attributes].forEach(a => { if (!skip.includes(a.name) && o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value); });
}
function morphEl(o, n, gone, added) {
  if (o.nodeName === 'IMG') {
    const loaded = o.classList.contains('loaded');
    syncAttrs(o, n, ['src', 'data-src0', 'decoding']);
    if (loaded) o.classList.add('loaded');
    return;
  }
  syncAttrs(o, n, []);
  HANDLERS.forEach(h => { if (o[h]) o[h] = null; });
  morphKids(o, n, gone, added);
}
function morphKids(from, to, gone, added) {
  const a = [...from.childNodes], b = [...to.childNodes];
  b.forEach((n, i) => {
    const o = a[i];
    if (!o) { from.appendChild(n); added.push(n); return; }
    if (!sameKind(o, n)) { from.replaceChild(n, o); gone.push(o); added.push(n); return; }
    if (o.nodeType === 1) morphEl(o, n, gone, added); else if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue;
  });
  for (let j = a.length - 1; j >= b.length; j--) { from.removeChild(a[j]); gone.push(a[j]); }
}
// Every picture is made once and then kept for as long as the game is open, on whatever screen it was. A picture
// that leaves the screen goes into KEPT; the next screen that shows it gets that same <img> back, loaded and all.
// So going from a fight to the test card and back, or from the story to a tab and back, loads and fades nothing.
const KEPT = new Map();
const picsIn = n => n.nodeType !== 1 ? [] : [...(n.tagName === 'IMG' ? [n] : []), ...n.querySelectorAll('img[src]')];
function keepPicture(i) { const k = srcKey(i); if (!k) return; const l = KEPT.get(k) || KEPT.set(k, []).get(k); if (l.length < 6 && !l.includes(i)) l.push(i); }
const isReady = i => !!(i && i.complete && i.naturalWidth);
const READY = new Set();                      // every src that has been on screen or loaded once: shown at once, never faded in again
function swapKeepingPictures(el, v, html) {
  const t = document.createElement('template'); html.set.call(t, v);
  if (!t.content || !t.content.querySelectorAll) return html.set.call(el, v);
  t.content.querySelectorAll('img[src]').forEach(n => { const k = n.getAttribute('src'); if (isLost(k)) n.replaceWith(standIn(n, k)); else n.setAttribute('data-src0', k); });
  const gone = [], added = [];
  morphKids(el, t.content, gone, added);
  gone.forEach(g => picsIn(g).forEach(keepPicture));
  added.forEach(a => picsIn(a).forEach(n => {
    const k = n.getAttribute('src'), l = KEPT.get(k); let i = n;
    for (let j = (l || []).length - 1; j >= 0; j--) if (l[j].complete && !l[j].naturalWidth) l.splice(j, 1);   // failed while it was off the screen: try again
    if (l && l.length) { const r = l.findIndex(isReady); i = l.splice(Math.max(0, r), 1)[0]; morphEl(i, n, [], []); n.replaceWith(i); }
    if (isReady(i) || READY.has(k)) { i.decoding = 'sync'; i.classList.add('loaded'); }   // sync: never an empty frame first
  }));
  warmNext(); if (el.querySelector('.nopic')) offlineHint();
}
// A picture that cannot be fetched (no connection, and never seen before): its icon takes its place, with the same size.
// The picture comes back by itself: when the connection does, and otherwise the next time after half a minute.
const LOST = new Map(), STOOD = new WeakMap();   // src → when it failed; the icon → the picture it stands in for
const isLost = src => LOST.has(src) && (navigator.onLine === false || Date.now() - LOST.get(src) < 30000);
let PIC_IDS = null;
function pictureId(src) { if (!PIC_IDS) { PIC_IDS = new Map(); for (const [id, s] of Object.entries(window.IMAGES || {})) PIC_IDS.set(s, id); } return PIC_IDS.get(src); }
function pictureIcon(id) {
  const kind = id.split('_')[0], k = id.slice(kind.length + 1);
  if (kind === 'item' && R.items[k]) return itemIcon(k);
  const thing = [...Object.values(CR().mats), ...Object.values(T().goods)].find(x => x.img === id); if (thing) return thing.icon;
  if (kind === 'class') return { fighter: 'sword', rogue: 'mask', mage: 'star', ranger: 'leaf', alchemist: 'flask' }[k] || 'hero';
  return { item: 'bag', mat: 'leaf', race: 'hero', portrait: 'hero', origin: 'scroll', enemy: 'swords', cart: 'cart', card: 'deck', place: 'pin', title: 'lantern', intro: 'map' }[kind] || 'compass';
}
function standIn(img, src) {
  const n = document.createElement('span'), id = pictureId(src) || ''; n.style.cssText = img.style.cssText; n.style.display = 'flex';
  n.className = 'nopic ' + img.className.replace(/\bloaded\b/, ''); n.dataset.pic = id; n.setAttribute('aria-hidden', 'true'); n.innerHTML = ico(pictureIcon(id), 24, 'currentColor');
  const back = img.cloneNode(); back.classList.remove('loaded'); STOOD.set(n, [back, src]); return n;
}
function pictureLost(img, src) { LOST.set(src, Date.now()); if (img.parentNode) img.replaceWith(standIn(img, src)); offlineHint(); }
function picturesBack() {
  LOST.clear();
  document.querySelectorAll('.nopic').forEach(n => { const [img, src] = STOOD.get(n) || []; if (!img) return; if (n.style.top) img.style.top = n.style.top; img.setAttribute('data-src0', src); n.replaceWith(img); });
}
window.addEventListener('online', picturesBack);
// Playing without a connection while pictures are missing: say once how to keep them all on the phone.
function offlineHint() {
  if (!S || navigator.onLine !== false || !DEVICE.canKeep() || PREFS.pictures || PREFS.seen.offline || $('#offhint')) return;
  const el = document.createElement('div'); el.id = 'offhint'; el.className = 'coach'; el.setAttribute('role', 'status');
  el.innerHTML = `${ico('info', 20, '#8A5A1A')}<span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:3px"><span style="font-family:var(--fell);font-size:17px;line-height:1.1;color:#231A12">${ui('offHintT')}</span><span style="font-size:13.5px;line-height:1.4;color:#5A4632">${ui('offHint')}</span>
    <span style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px"><button class="coachbtn" id="offget">${ui('offGet')}</button><button class="coachbtn more" id="offno">${ui('gotIt')}</button></span></span>`;
  document.body.appendChild(el);
  const done = () => { PREFS.seen.offline = 1; savePrefs(); el.remove(); };
  $('#offno').onclick = done; $('#offget').onclick = () => { PREFS.pictures = true; done(); askToKeep(); fetchPics(); };
}
// Only the very first time a picture is shown it fades in, once it has loaded, instead of popping in half-drawn.
if (typeof document !== 'undefined') {
  const shown = e => { const t = e.target; if (!t || t.tagName !== 'IMG') return; if (e.type === 'load') READY.add(srcKey(t)); else if (pictureId(srcKey(t))) return pictureLost(t, srcKey(t)); t.classList.add('loaded'); };
  document.addEventListener('load', shown, true);
  document.addEventListener('error', shown, true);
}
// Preload: the pictures that a choice on this screen can lead to (scenes, and the enemies of a fight) are fetched
// and decoded in the background. The loaded <img> itself goes into KEPT, so the next screen shows it at once.
const WARM = new Set();
function warm(src) {
  if (!src || WARM.has(src) || READY.has(src) || typeof Image === 'undefined') return;
  WARM.add(src);
  const im = new Image(); im.decoding = 'async'; im.setAttribute('data-src0', src);
  im.onload = () => { im.onload = null; READY.add(src); keepPicture(im); };
  im.onerror = () => WARM.delete(src);
  im.src = src;
}
function warmNext() {
  try {
    if (!S || !S.scene) return;
    const IM = window.IMAGES || {}, C = chapter(), sc = C && C.scenes[S.scene]; if (!sc) return;
    const go = [], foes = [];
    (sc.choices || []).forEach(c => {
      [c.go, c.ok && c.ok.go, c.fail && c.fail.go].forEach(g => { if (typeof g === 'string' && C.scenes[g]) go.push(g); });
      [c.fight, c.ok && c.ok.fight, c.fail && c.fail.fight].forEach(f => { const e = typeof f === 'string' && (C.encounters || {})[f]; if (e && Array.isArray(e.enemies)) foes.push(...e.enemies); }); });
    if (S.world) Object.keys(W().places).forEach(id => { if ((S.known || {})[id]) go.push(W().places[id].hub); });
    const later = () => { warm(IM['class_' + S.cls]); foes.forEach(e => warm(IM['enemy_' + e])); go.forEach(id => { const n = C.scenes[id]; if (!n) return; let a; try { a = val(n.art, S); } catch (e) { return; } warm(IM[a]); if (n.dark) warm(IM[n.dark]); }); };
    (typeof requestIdleCallback !== 'undefined' ? requestIdleCallback : f => setTimeout(f, 200))(later);
  } catch (e) { /* preloading is a nicety */ }
}
function keepScrollOnRedraw(app) {
  const html = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
  const scrollers = ['.main', '#scroll'];
  let last = null;
  Object.defineProperty(app, 'innerHTML', {
    configurable: true,
    get() { return html.get.call(this); },
    set(v) {
      const same = SCREEN && SCREEN === last;
      const pos = same ? scrollers.map(q => { const e = this.querySelector(q); return e ? e.scrollTop : 0; }) : null;
      swapKeepingPictures(this, v, html);
      // The page is reused, so a new screen must start at the top itself; the same screen keeps its place.
      scrollers.forEach((q, i) => { const e = this.querySelector(q); if (e) e.scrollTop = pos ? pos[i] : 0; });
      last = SCREEN;
    }
  });
}
function fixup(s) {
  if (!window.SAVEFILE.isId(s.uid)) s.uid = window.SAVEFILE.newId();   // heroes from before 0.1.3 had no number of their own
  // Sleeping used to add a Blessing every night, without end. Decks from then go back to the limit.
  if (blessings(s) > R.maxBlessings) { let n = 0; s.extra = s.extra.filter(c => c !== 'blessing' || ++n <= R.maxBlessings); reshuffle(s); }
  if (!s.world) ((window.CHAPTERS[s.chapter] || {}).migrate || []).forEach(f => f(s));
  // Chapters can bring their own repairs for old saves (chapter.migrate: functions of the save).
  if (s.world) ((window.CHAPTERS.world || {}).migrate || []).forEach(f => f(s));
  if (s.abilityPts == null) s.abilityPts = s.skillPts || 0;
  // Players who already travelled know the map: no 'New' mark for them.
  // Saves already in the open world get the end page of chapter 1 for the journal (as far as it is known).
  if (s.world && !s.chapters && s.flags && s.flags.outcome) s.chapters = [{ n: 1, title: (window.CHAPTERS[1] || {}).title || 'The Dark Beacon', outcome: s.flags.outcome, stars: { 'The True Light': 4, 'Light Without Answers': 3, 'A Bitter Flame': 2 }[s.flags.outcome] || 2, level: s.level, day: s.day || 1, tests: (s.stats || {}).tests || 0, passed: (s.stats || {}).passed || 0, clues: ((window.CHAPTERS[1] || {}).clues || []).filter(k => s.flags[k]).length, quests: 0, rep: Object.assign({}, s.rep) }];
  if (s.flags && Object.keys(s.visited || {}).length > 1) s.flags.map_seen = true;
  // Skills that cure something do so once, when learned. Saves from before a cure existed get it now, once.
  s.cured = s.cured || [];
  // Saves from before every choice had a name of its own (data/choice-names.js). A choice used to be remembered by its
  // place in the scene, and later by its text. What the save said is kept in s.memOld for a few versions.
  if (s.memV !== 3) nameChoices(s);
  s.v = SAVE_V;
  // Talents from before the tree of choices: back to points, once, to spend again.
// New events also reach a world that is already being played: once, on top of the decks it has.
  if (s.world && s.decks && (s.evV || 0) < 1) { s.evV = 1; const D = window.CHAPTERS.world.decks; for (const [d, id] of [['city_ysmund', 'wv_ct_strongbox'], ['city_greyhold', 'wv_ct_strongbox'], ['city_saltmere', 'wv_ct_strongbox'], ['road', 'wv_rd_sledge']]) if (s.decks[d] && D[d].includes(id) && !s.decks[d].includes(id)) s.decks[d].push(id); }
  // Craften v3: somebody shares a dish with you (a rumour you tasted)
  if (s.world && s.decks && (s.evV || 0) < 2) { s.evV = 2; const D = window.CHAPTERS.world.decks; for (const [d, id] of [['city_ysmund', 'wv_ct_cookstall'], ['city_greyhold', 'wv_ct_cookstall'], ['city_saltmere', 'wv_ct_cookstall'], ['city_camp', 'wv_cp_supper'], ['road', 'wv_rd_shared']]) if (s.decks[d] && D[d].includes(id) && !s.decks[d].includes(id)) s.decks[d].push(id); }
  // Craften v3, 31 December: stories that teach a recipe or bring a thing to take apart
  if (s.world && s.decks && (s.evV || 0) < 3) { s.evV = 3; const D = window.CHAPTERS.world.decks; for (const [d, id] of [['city_ysmund', 'wv_ct_spilled'], ['city_ysmund', 'wv_ct_widow'], ['city_greyhold', 'wv_gh_assayer'], ['city_greyhold', 'wv_gh_belt'], ['city_saltmere', 'wv_sm_kitchen'], ['city_saltmere', 'wv_sm_vellum'], ['city_saltmere', 'wv_sm_pawn'], ['city_camp', 'wv_cp_bowyer'], ['city_camp', 'wv_cp_tales'], ['road', 'wv_rd_peddler'], ['road', 'wv_rd_milestone'], ['snow', 'wv_sn_trapper'], ['snow', 'wv_sn_crampons'], ['pass', 'wv_ps_forge'], ['coast', 'wv_cs_saltpans'], ['coast', 'wv_cs_driftwood'], ['night', 'wv_nt_boglights']]) if (s.decks[d] && D[d].includes(id) && !s.decks[d].includes(id)) s.decks[d].push(id); }
  if (s.treeV !== 2) { if (s.perks.some(id => classTalents(s.cls).includes(id))) { forgetTalents(s); s.treeNews = true; } s.treeV = 2; }
  if (s.perks.includes('adaptable') && s.adapted !== 2) { s.talentPts = (s.talentPts || 0) + 1; s.adapted = 2; }   // it used to give back only what it cost
  s.perks.forEach(id => { const fx = (R.perks[id] || {}).fx || {}; if (fx.cures && !s.cured.includes(id)) { fx.cures.forEach(c => delete s.conditions[c]); s.cured.push(id); } });
  return reconcile(s);
}

// Saves of version 3 and 4 are ours; a higher number comes from a newer game.
const SAVE_V = window.SAVEFILE.SAVE_V, ours = s => !!s && s.v >= 3 && s.v <= SAVE_V;
function nameChoices(s) {
  const old = window.OLD_CHOICES, name = k => { const i = String(k).indexOf('#'), n = i > 0 && (old[k.slice(0, i)] || {})[k.slice(i + 1)]; return n ? k.slice(0, i + 1) + n : k; };
  const all = o => { const m = {}; for (const k in o) m[name(k)] = o[k]; return m; };
  if (Object.keys(s.mem || {}).length) s.memOld = s.mem;
  s.mem = all(s.mem || {}); if (s.tried) s.tried = all(s.tried);
  if (s.lastTry) s.lastTry = name(s.lastTry);
  // A test or an outcome that was still on the screen.
  for (const at of [s.step && s.step.at, ...(s.tests || []).map(t => t && t.p && t.p.at)]) if (at && at.key) at.key = name(at.key);
  s.memV = 3;
}

// ---------- saving ----------
// '0.1.0', and in the test version also which build it is: '0.1.0 test 1a2b3c4' (tools/build.mjs).
const versionName = () => window.VERSION + (window.VERSION_NOTE ? ' ' + window.VERSION_NOTE : '');
const slotKey = i => 'ysmund_slot_' + i;
function save() { if (!S) return; clink(); S.version = window.VERSION; keepCount(); if (S.sessionStart) { const now = Date.now(); S.played = (S.played || 0) + Math.min(now - S.sessionStart, 600000); S.sessionStart = now; }
  try { DEVICE.store.set(slotKey(S.slot), JSON.stringify(S)); SAVE_FAILED = false; SYNC.touch(); TALLY.touch(); } catch (e) { if (!SAVE_FAILED) { SAVE_FAILED = true; notice(ui('saveFailedT'), ui('saveFailed')); } } }
// How often you played (a new time after half an hour) and how much you earned in all, not only what is in your purse now.
function keepCount() {
  const now = Date.now(), start = (S.stats || {}).goldStart; if (now - (S.lastAt || 0) > 18e5) S.times = (S.times || 0) + 1; S.lastAt = now;
  if (S.earned == null) S.earned = Math.max(0, S.gold - (start == null ? S.gold : start)); else S.earned += Math.max(0, S.gold - S.goldSeen); S.goldSeen = S.gold;
}
let SAVE_FAILED = false;   // the phone is full: say so once, not after every choice
// Ask the browser not to clear the journals when it makes room (it may say no; nothing to show then).
let KEPT_ASKED = false;
function askToKeep() { if (KEPT_ASKED) return; KEPT_ASKED = true; try { const p = navigator.storage && navigator.storage.persist && navigator.storage.persist(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
function load(i) { try { const t = DEVICE.store.get(slotKey(i)); return t ? JSON.parse(t) : null; } catch (e) { return null; } }
// Heroes whose story has ended stay on the home screen (S.passed: how, why, title, chapter). They move out of your three
// journals to a place of their own, so a new hero always has room.
const PASSED_FROM = 100, PASSED_MAX = 12;
const JOURNALS = 20;   // the most a phone can hold; how many you may have is in places()
const allSlots = () => [...Array(JOURNALS).keys(), ...Array.from({ length: PASSED_MAX }, (_, n) => PASSED_FROM + n)];
function freePassed() { for (let i = PASSED_FROM; i < PASSED_FROM + PASSED_MAX; i++) if (!load(i)) return i; return -1; }
function layToRest(s) { if (s.slot >= PASSED_FROM) return s.slot; const i = freePassed(); if (i < 0) return s.slot; const old = s.slot; s.slot = i;
  try { DEVICE.store.set(slotKey(i), JSON.stringify(s)); wipe(old); } catch (e) { s.slot = old; } return s.slot; }
// A short message on top of the screen, with one button.
function notice(head, text) {
  const ov = $('#overlay'); if (!ov) return;
  ov.innerHTML = `<div class="dialog" role="alertdialog" aria-label="${esc(head)}">${parchment(`<span style="font-family:var(--fell);font-size:21px;line-height:1.15;color:#231A12">${esc(head)}</span><p style="margin:0;font-size:15px;line-height:1.5">${esc(text)}</p><button class="btn-dark" id="nok" style="margin-top:4px">${ui('gotIt')}</button>`, 'padding:16px')}</div>`;
  ov.classList.add('on'); $('#nok').onclick = () => { ov.classList.remove('on'); ov.innerHTML = ''; };
}
// ---------- the online copy of your heroes (js/sync.js) ----------
// How many heroes you can play: one without an account, three with one, and more when the account has more. A game that
// knows no accounts gives three. Heroes you already have always stay playable.
const places = () => !NET.on() ? R.saveSlots : NET.user ? NET.read().places || R.saveSlots : R.guestSlots;
const heroesHere = () => { let n = 0; for (let i = 0; i < JOURNALS; i++) { const s = load(i); if (s && !s.passed) n++; } return n; };
const placesFree = () => Math.max(0, places() - heroesHere() - (NET.user ? NET.read().elsewhere || 0 : 0));
const openPlace = passed => { if (passed) return freePassed(); if (heroesHere() >= places()) return -1; const i = [...Array(JOURNALS).keys()].find(n => !load(n)); return i == null ? -1 : i; };
// Heroes from before 0.1.3 get their number before anything else happens with them.
function numberHeroes() { for (const i of allSlots()) { const s = load(i); if (ours(s) && !window.SAVEFILE.isId(s.uid)) { s.uid = window.SAVEFILE.newId(); try { DEVICE.store.set(slotKey(i), JSON.stringify(s)); } catch (e) {} } } }
TALLY.use({ yes: () => PREFS.numbers === true, heroes: () => allSlots().map(slot => ({ slot, hero: load(slot) })).filter(x => ours(x.hero) && window.SAVEFILE.isId(x.hero.uid)) });
// We count your heroes: told once, when there is a hero, and nothing is sent before that. The switch in the menu turns it
// off for good (PREFS.numbers false; whoever once said no stays off). Not in a browser that a test steers.
// A short code for one hero, for when a player asks for help: the start of its number online, or of its number for the counting.
function heroCode() {
  if (!S || !NET.on()) return ''; const id = ((NET.read().heroes || {})[S.uid] || {}).rev ? S.uid : TALLY.id(S.uid); return id ? (id.slice(0, 4) + '-' + id.slice(4, 8)).toUpperCase() : '';
}
// Only in the test version: where the numbers and saves of this hero go, and what went wrong.
function storeLine() {
  if (!S || !NET.on() || window.ONLINE_USE === 'live') return ''; const known = ((NET.read().heroes || {})[S.uid] || {}).rev;
  const t = NET.user ? 'account · ' + (SYNC.state.problem || (known ? 'online' : 'not sent yet')) : (NET.read().heroes || {})[S.uid] ? 'signed out: this hero belongs to an account and does not count as a guest' : PREFS.numbers !== true ? 'guest · counting is off' : 'guest · ' + (TALLY.trouble || (TALLY.id(S.uid) ? 'sent' : 'not sent yet'));
  return `<div id="storeline" style="text-align:center;font-size:12px;line-height:1.4;color:#7D8C97;overflow-wrap:anywhere">Test: ${esc(t)}</div>`;
}
function tellNumbers() {
  if (PREFS.numbers != null || !NET.on() || navigator.webdriver || NET.user || !allSlots().some(i => load(i))) return false;
  const seen = () => { PREFS.numbers = true; savePrefs(); const ov = $('#overlay'); ov.classList.remove('on'); ov.innerHTML = ''; TALLY.send(); tell(); };
  $('#overlay').innerHTML = `<div class="dialog" role="alertdialog" aria-label="${esc(ui('numT'))}">${parchment(`<span style="font-family:var(--fell);font-size:21px;line-height:1.15;color:#231A12">${ui('numT')}</span><p style="margin:0;font-size:15px;line-height:1.5">${ui('numText')}</p><p style="margin:0;font-size:13.5px;line-height:1.45">${ui('numMore')}</p><button class="btn-dark" id="numok">${ui('numOk')}</button>`, 'padding:16px')}</div>`;
  $('#overlay').classList.add('on'); $('#numok').onclick = seen; return true;
}
let NOTES = [];   // things to tell once the screen is free
SYNC.use({
  heroes: () => allSlots().map(slot => ({ slot, hero: load(slot) })).filter(x => ours(x.hero) && window.SAVEFILE.isId(x.hero.uid)),
  room: passed => openPlace(passed) >= 0,
  put(h, slot) { const i = slot == null ? openPlace(h.passed) : slot; if (i < 0) return -1; try { DEVICE.store.set(slotKey(i), JSON.stringify(Object.assign({}, h, { slot: i }))); return i; } catch (e) { return -1; } },
  drop(i) { if (S && S.slot === i) title(true); wipe(i); if (SCREEN === 'title') title(true); }, open: () => S ? S.slot : null, fix: h => { h = fixup(h); h.version = window.VERSION; return h; },
  // The hero you are playing got a newer save from another phone.
  replaced(i) { if (!S || S.slot !== i) return; if (SCREEN === 'account' && ACC) { ACC.reopen = i; return; }   // as soon as you leave that page
    const h = load(i); NOTES.push([ui('synNewerT'), ui('synNewer', { h: h.name })]); h.passed && !h.roams ? title(true) : openJournal(i); },
  rests: name => NOTES.push([ui('restsT', { h: name }), ui('rests', { h: name, n: places() })]),
  back: name => NOTES.push([ui('synBackT', { h: name }), ui('synBack', { h: name })]),
  show() { if (SCREEN === 'title' && !SYNC.state.busy && !$('#overlay').classList.contains('on')) title(true); else if (SCREEN === 'account' && ACC && ACC.step === 'in' && !ACC.busy) { if (!NET.user) ACC.step = 'email'; renderAccount(); } tell(); }
});
// Tells what happened online and asks what the player must choose, one at a time and never over another message.
function tell() {
  const ov = $('#overlay'); if (!ov || ov.classList.contains('on') || SYNC.state.busy) return;
  if (NOTES.length) { notice(...NOTES.shift()); const ok = $('#nok'), f = ok.onclick; ok.onclick = () => { f(); tell(); }; return; }
  // Signed out by itself (too long ago, or on purpose from elsewhere): heroes are no longer kept online, so say it, once.
  if (NET.ended && !NET.read().told) { NET.change(m => { m.told = true; }); return notice(ui('endedT'), ui('endedText')); }
  if (tellNumbers()) return;
  const q = SYNC.question(); if (!q || !NET.user) return;
  const n = q.phone.name, close = () => { ov.classList.remove('on'); ov.innerHTML = ''; }, line = (b, t) => `<span style="font-family:var(--body);font-weight:400;letter-spacing:0;text-transform:none;font-size:14px;line-height:1.35;opacity:0.85">${esc(ui('synBrief', { l: b.level, d: b.day }) + (t ? ' · ' + when(t) : ''))}</span>`;
  const btn = (id, label, sub) => `<button class="btn-paper" id="${id}" style="display:flex;flex-direction:column;gap:2px;align-items:flex-start;text-align:left;padding:10px 14px">${esc(label)}${sub}</button>`;
  ov.innerHTML = `<div class="dialog" role="alertdialog" aria-label="${esc(ui(q.deleted ? 'synDelT' : 'synTwoT', { h: n }))}">${parchment(`<span style="font-family:var(--fell);font-size:21px;line-height:1.15;color:#231A12">${esc(ui(q.deleted ? 'synDelT' : 'synTwoT', { h: n }))}</span><p style="margin:0;font-size:15px;line-height:1.5">${esc(ui(q.deleted ? 'synDel' : 'synTwo', { h: n }))}</p>
    ${btn('synphone', q.deleted ? ui('synKeep', { h: n }) : ui('synPhone'), line(q.phone))}${btn('synonline', q.deleted ? ui('synDrop', { h: n }) : ui('synOnline'), q.online ? line(q.online, q.saved_at) : '')}<button class="btn-dark" id="synlater">${ui('synLater')}</button>`, 'padding:16px')}</div>`; ov.classList.add('on');
  $('#synphone').onclick = () => { close(); SYNC.keepPhone(q); }; $('#synlater').onclick = () => { close(); SYNC.wait(q.id); tell(); };
  $('#synonline').onclick = () => { close(); if (!q.deleted) return SYNC.keepOnline(q); askSure(ui('synDrop', { h: n }) + '?', ui('confirmDelete'), ui('yes'), ui('no'), () => SYNC.keepOnline(q)); };
}
const when = t => { const d = new Date(t), two = x => String(x).padStart(2, '0'), day = x => x.toDateString(); return (day(d) === day(new Date()) ? '' : `${d.getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()]} `) + `${two(d.getHours())}:${two(d.getMinutes())}`; };
function syncLine() {
  const s = SYNC.state, at = NET.read().at; if (s.busy) return ui('synBusy'); if (s.problem) return ui('synP_' + s.problem); return at ? ui('synOk', { t: when(at) }) : ui('synSoon');
}
// ---------- a hero as a file (js/savefile.js) ----------
// For the makers only (supabase: private.admins). Where the game has no accounts a file is the only copy, so there it stays for everyone.
const canFile = () => !NET.on() || NET.admin;
async function giveCopy() {
  if (!S) return; save(); const F = window.SAVEFILE;
  try { if (await F.hand(F.fileName(S), F.pack(S)) === 'saved') notice(ui('copySavedT'), ui('copySaved')); } catch (e) { notice(ui('copyFailedT'), ui('copyFailed')); }
}
// Puts the hero from a file in an empty journal. Never replaces a hero you already have.
function bringBack(text) {
  const r = window.SAVEFILE.read(text); let h = r.hero, err = r.error;
  const i = h && !h.passed && !placesFree() ? undefined : [openPlace(h && h.passed)].find(n => n >= 0);
  if (h && (i == null || i < 0)) return notice(ui('noRoomT'), ui('noRoom'));
  // Is this hero still on the phone? Then the one from the file goes its own way, with a number of its own.
  if (h && h.uid && allSlots().some(n => (load(n) || {}).uid === h.uid)) delete h.uid;
  if (h) try { h = fixup(h); h.slot = i; DEVICE.store.set(slotKey(i), JSON.stringify(h)); } catch (e) { err = 'broken'; }
  if (err) return notice(ui('fileT_' + err), ui('file_' + err));
  title(); notice(ui('broughtT', { h: h.name }), ui('brought'));
}
function wipe(i) { try { DEVICE.store.remove(slotKey(i)); } catch (e) {} }

// ---------- derived stats ----------
function perkFx(S) { return S.perks.map(p => (R.perks[p] || {}).fx || {}); }
// Edges that do not come from a talent (craften v3): what you wear, the tools in your Pack, a condition you are in
// (a potion), and the work done on your cart. Each is [its name, { passive }], like a talent's fx.
function gearFx(S_) {
  const out = [], add = (name, p) => { if (p) out.push([name, p]); };
  for (const slot in S_.gear || {}) { const k = S_.gear[slot], it = R.items[k]; if (it && it.passive) add(iname(k), it.passive); }
  for (const k in S_.items || {}) { const it = R.items[k]; if (S_.items[k] > 0 && it && it.kind === 'tool' && it.passive) add(iname(k), it.passive); }
  for (const c in S_.conditions || {}) { const C = R.conditions[c]; if (C && C.passive) add((L().conditions[c] || [c])[0], C.passive); }
  const W_ = (S_.cart || {}).works; if (W_ && window.CRAFT) for (const r in W_) { const c = (CR().recipes[r] || {}).cart; if (c && c.passive) add(recipeName(r), c.passive); }
  return out;
}
// The names of the skills (and things) that give a passive, to show what gave you the edge.
function passiveFrom(S, k) { return S.perks.filter(p => (((R.perks[p] || {}).fx || {}).passive || {})[k] != null).map(pname).concat(gearFx(S).filter(([, p]) => p[k] != null).map(([n]) => n)); }
// Remember in this fight which of your edges did something (shown in the battle report).
function edge(name) { if (S.fight) { S.fight.perks = S.fight.perks || {}; S.fight.perks[name] = 1; } }
function passive(S, k) {
  let v = 0, any = false;
  perkFx(S).concat(gearFx(S).map(([, p]) => ({ passive: p }))).forEach(fx => { if (fx.passive && fx.passive[k] != null) { any = true; v = typeof fx.passive[k] === 'number' ? v + fx.passive[k] : true; } });
  return any ? v : 0;
}
const nowDayOf = S_ => S_.time ? S_.time.day : (S_.day || 1);
// Frostbite and poison get worse every day you do not rest or take a remedy (rules: condTicks). Health never
// drops below 1 this way: you can barely stand, but it is the cold that decides, not a dice roll.
function condTick(c, k) { const n = R.condTicks[c][Math.min(k, R.condTicks[c].length) - 1]; return c === 'frostbitten' && passive(S, 'frostHalf') ? Math.ceil(n / 2) : n; }
function condTicks() {
  const T_ = R.condTicks, day = nowDayOf(S), out = []; S.condFrom = S.condFrom || {}; S.condSeen = S.condSeen || {};
  for (const c in S.conditions) {
    if (!T_[c]) continue;
    if (S.condFrom[c] == null) S.condFrom[c] = day;
    const last = S.condSeen[c] != null ? S.condSeen[c] : S.condFrom[c]; if (day <= last) continue;
    let lost = 0; for (let d = last + 1; d <= day; d++) { const k = d - S.condFrom[c]; lost += condTick(c, k); }
    S.condSeen[c] = day; const before = S.hp; S.hp = Math.max(1, S.hp - lost);
    out.push(`<p>${esc(ui('condWorse_' + c, { n: before - S.hp, d: day - S.condFrom[c] }))}</p>`);
  }
  for (const c in S.condSeen) if (!S.conditions[c]) { delete S.condSeen[c]; delete S.condFrom[c]; }
  if (out.length && nearDeath()) out.push(`<p class="neardeath"><b>${esc(ui('condNearDeath'))}</b></p>`);
  return out.length ? out.join('') + `<p><i>${esc(ui('condCure'))}</i></p>` : '';
}
// What frostbite and poison will cost over the next days, from today (day 1 = tomorrow).
function condLossAhead(days) {
  const T_ = R.condTicks, day = nowDayOf(S); let lost = 0;
  for (const c in S.conditions) { if (!T_[c]) continue; const from = (S.condFrom || {})[c] != null ? S.condFrom[c] : day;
    for (let d = day + 1; d <= day + days; d++) { const k = d - from; if (k >= 1) lost += condTick(c, k); } }
  return lost;
}
// Too weak to go on: one more day of the conditions would be the end of you.
const nearDeath = () => condLossAhead(1) >= S.hp;
// A journey you would not survive: the road takes days, and the conditions take health every day.
const deadlyRoad = days => condLossAhead(days) >= S.hp;

function maxhp(S) { let m = S.baseHp; perkFx(S).forEach(fx => { if (fx.maxhp) m += fx.maxhp; }); for (const c in S.conditions) m += (R.conditions[c] || {}).maxhp || 0; return Math.max(1, m); }
function skill(S, k, inFight) {
  let v = S.skills[k] || 0;
  for (const c in S.conditions) { const C = R.conditions[c]; if (!C) continue; if (C.skills && C.skills[k]) v += C.skills[k]; if (C.all) v += C.all; }
  for (const slot in S.gear) { const it = R.items[S.gear[slot]]; if (!it) continue; if (k === 'stealth' && it.stealth) v += it.stealth; if (inFight && k === 'arcana' && it.arcana) v += it.arcana; if (it.skills && it.skills[k]) v += it.skills[k]; }
  if (!inFight) perkFx(S).forEach(fx => { if (fx.out && fx.out[k]) v += fx.out[k]; });   // talents that help in the story, not in a fight
  return Math.max(0, v);
}
// One place where effects are squared with each other. Runs after every change to the hero:
// story effects, fights, learning a skill, loading a save.
// Immunity comes from skills, from conditions (a warm meal) and from things you carry (a frostward charm).
function immuneTo(S, c) { return perkFx(S).some(fx => (fx.immune || []).includes(c)) || Object.keys(S.conditions).some(k => ((R.conditions[k] || {}).immune || []).includes(c)) || Object.keys(S.items || {}).some(k => S.items[k] > 0 && ((R.items[k] || {}).immune || []).includes(c)) || Object.values(S.gear || {}).some(k => ((R.items[k] || {}).immune || []).includes(c)); }
function reconcile(S) {
  const day = S.time ? S.time.day : (S.day || 1);
  for (const c in S.condUntil || {}) if (S.condUntil[c] < day || !S.conditions[c]) { delete S.conditions[c]; delete S.condUntil[c]; }
  for (const c in S.conditions) if (!R.conditions[c] || immuneTo(S, c)) delete S.conditions[c];
  S.hp = Math.min(S.hp, maxhp(S)); S.gold = Math.max(0, S.gold);
  for (const k in S.skills) S.skills[k] = Math.max(0, Math.min(R.maxSkill, S.skills[k]));
  return S;
}
function clamp() { reconcile(S); }

// ---------- Fate Deck ----------
function baseDeck(S) {
  const d = R.deck.slice();
  perkFx(S).forEach(fx => {
    if (!fx.deck) return;
    (fx.deck.remove || []).forEach(c => { const i = d.indexOf(c); if (i > -1) d.splice(i, 1); });
    if (fx.deck.add) d.push(...fx.deck.add);
    if (fx.deck.swap) for (let n = 0; n < fx.deck.swap[2]; n++) { const i = d.indexOf(fx.deck.swap[0]); if (i > -1) d[i] = fx.deck.swap[1]; }
  });
  return d;
}
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function reshuffle(S) { S.pile = shuffle(baseDeck(S).concat(S.extra || [])); S.needShuffle = false; }
const blessings = S => (S.extra || []).filter(c => c === 'blessing').length;
function addCard(S, c) { S.extra = S.extra || []; if (c === 'blessing' && blessings(S) >= R.maxBlessings) { S.blessFull = true; return; } S.extra.push(c); S.pile.push(c); shuffle(S.pile); }
function draw(S) {
  if (S.needShuffle || !S.pile.length) reshuffle(S);
  const c = S.pile.pop();
  if (c === 'miss' || c === 'x2') S.needShuffle = true;
  if ((c === 'blessing' || c === 'curse') && S.extra) { const i = S.extra.indexOf(c); if (i > -1) S.extra.splice(i, 1); }
  return c;
}
const isClassCard = c => R.classCards.includes(c);   // counts as 0; does more in a fight (cardEffect)
function cardTotal(c, base) {
  if (c === 'miss' || c === 'curse') return null;
  if (c === 'x2' || c === 'blessing') return Math.max(base * 2, base + 2);
  return isClassCard(c) ? base : base + parseInt(c, 10);
}
function doCheck(S, k, dc, bonus, inFight) {
  let insp = 0; if (S.conditions.inspired) { insp = 1; delete S.conditions.inspired; }
  if (S.marked) { insp += passive(S, 'markedCards') || 0; S.marked = false; }
  const base = skill(S, k, inFight) + (bonus || 0) + insp;
  let card = draw(S); if (card === 'miss' && passive(S, 'markedCards')) S.marked = true; let total = cardTotal(card, base);
  // Two cards, the better one counts (craften v3: a Fortune draught, a seeing rune): the other goes back under the pile.
  if (passive(S, 'twoCards')) { const ns = S.needShuffle; S.needShuffle = false; const c2 = draw(S); S.needShuffle = S.needShuffle || ns; const t2 = cardTotal(c2, base); if (t2 !== null && (total === null || t2 > total)) { S.pile.unshift(card); card = c2; total = t2; } else S.pile.unshift(c2); passiveFrom(S, 'twoCards').forEach(edge); }
  const ok = total !== null && total >= dc;
  return { card, total, ok, base, bonus: (bonus || 0) + insp };
}

// ---------- experience & talents ----------
function xpForLevel(lv) { let t = 0; for (let i = 1; i < lv; i++) t += R.xpToNext(i); return t; }
function addXp(S, n) {
  S.xp += n;
  while (S.level < R.maxLevel && S.xp >= xpForLevel(S.level + 1)) { S.level++; S.abilityPts = (S.abilityPts || 0) + 1; S.baseHp += 2; S.hp += 2; S.talentPts++; S.pendingLevel = (S.pendingLevel || 0) + 1; }
}
function perkSource(S, id) {
  for (const b of R.classes[S.cls].branches) { const i = R.branches[b].findIndex(f => f.includes(id)); if (i > -1) return { kind: 'class', branch: b, tier: i + 1, other: R.branches[b][i].find(x => x !== id) }; }
  const i = R.races[S.race].branch.indexOf(id); if (i > -1) return { kind: 'race', tier: 1, before: R.races[S.race].branch[i - 1] };
  return null;
}
// The one talent you took at a step of a path, and the path whose mastery (step 4) you have.
const pickAt = (S, b, tier) => R.branches[b][tier - 1].find(id => S.perks.includes(id));
const masteryOf = S => R.classes[S.cls].branches.find(b => pickAt(S, b, 4));
const classTalents = cls => R.classes[cls].branches.flatMap(b => R.branches[b].flat());
function perkCost(src) { return src.kind === 'race' ? 1 : R.tiers[src.tier].cost; }
function canLearn(S, id) {
  if (S.perks.includes(id)) return { ok: false, why: ui('owned') };
  const src = perkSource(S, id); if (!src) return { ok: false, why: ui('locked') };
  if (src.kind === 'class') {
    // One of two at every step, and one mastery for every hero.
    if (S.perks.includes(src.other)) return { ok: false, closed: true, why: ui('closedW') };
    const m = src.tier === 4 && masteryOf(S); if (m) return { ok: false, closed: true, why: ui('youAreA', { m: L().masteries[m] }) };
    if (src.tier > 1 && !pickAt(S, src.branch, src.tier - 1)) return { ok: false, why: ui('needStep', { n: src.tier - 1 }) };
    const need = R.tiers[src.tier].level;
    if (S.level < need) return { ok: false, why: ui('fromLevel', { n: need }) };
  } else if (src.before && !S.perks.includes(src.before)) return { ok: false, why: ui('needBefore') };
  if (S.talentPts < perkCost(src)) return { ok: false, why: ui(perkCost(src) === 1 ? 'needsPoint' : 'needsPoints', { n: perkCost(src) }) };
  return { ok: true };
}
function applyPerk(S, id) {
  const fx = (R.perks[id] || {}).fx || {};
  if (fx.skill) for (const k in fx.skill) S.skills[k] = Math.min(R.maxSkill, (S.skills[k] || 0) + fx.skill[k]);
  if (fx.maxhp) S.hp += fx.maxhp;
  if (fx.tree) { S.talentPts += fx.tree; S.adapted = 2; }
  if (fx.rep) for (const k in fx.rep) S.rep[k] = (S.rep[k] || 0) + fx.rep[k];
  if (fx.recipe) learnRecipe(S, fx.recipe);
  S.gifts = S.gifts || {};
  if (fx.gift && !S.gifts[id]) { S.gifts[id] = 1; for (const k in fx.gift) H.give(S, k, fx.gift[k]); }   // once, also after you rethink your talents
  chapterBlessing(S);
  if (fx.deck) reshuffle(S);
  if (id === 'sparkrune') S.flags.sparkrune_learned = true;         // the same rune the old seer teaches: it lights a Beacon
  if (fx.cures) { fx.cures.forEach(c => delete S.conditions[c]); S.cured = S.cured || []; if (!S.cured.includes(id)) S.cured.push(id); }
  reconcile(S);
}
// Lucky Coin and Elixir of Fate: one Blessing for every chapter you are in, never two for the same one.
function chapterBlessing(S) {
  if (!passive(S, 'chapterBless')) return; const n = (S.chapters || []).length + 1;
  if (S.blessedCh === n) return; S.blessedCh = n; addCard(S, 'blessing');
}
// Gives back every class talent and its points (your folk's talents stay). At an inn for crowns, and once for
// free for heroes from before you chose one of two at every step.
function forgetTalents(S) {
  const mine = S.perks.filter(id => classTalents(S.cls).includes(id));
  mine.forEach(id => { const fx = (R.perks[id] || {}).fx || {}; for (const k in fx.skill || {}) S.skills[k] = Math.max(0, (S.skills[k] || 0) - fx.skill[k]); });
  S.perks = S.perks.filter(id => !mine.includes(id));
  const folk = R.races[S.race].branch.filter(id => S.perks.includes(id));
  S.talentPts = S.level + (R.races[S.race].treePoints || 0) + folk.reduce((n, id) => n + ((R.perks[id].fx || {}).tree || 0), 0) - folk.length;
  if (folk.includes('adaptable')) S.adapted = 2;
  reshuffle(S); reconcile(S);
}
function learn(S, id) { const c = canLearn(S, id); if (!c.ok) return false; S.talentPts -= perkCost(perkSource(S, id)); S.perks.push(id); applyPerk(S, id); save(); return true; }

// ---------- helpers for story files ----------
const H = window.H = {
  esc, maxhp,
  give(S, item, n = 1) { S.items[item] = (S.items[item] || 0) + n; const r = window.CRAFT && CR().dismantle[item], bp = (R.items[item] || {}).blueprint; if (r) hearOf(S, r, 'apart', item); if (bp) hearOf(S, bp, 'blueprint', item); },   // a thing you could take apart: a rumour of its recipe
  take(S, item, n = 1) { S.items[item] = Math.max(0, (S.items[item] || 0) - n); if (!S.items[item]) delete S.items[item]; },
  addCard, addXp, blessings,
  addCondition(S, c) { if (immuneTo(S, c)) return; if (!S.conditions[c]) { S.condFrom = S.condFrom || {}; S.condFrom[c] = nowDayOf(S); } S.conditions[c] = true; reconcile(S); },
  removeCondition(S, c) { delete S.conditions[c]; },
  rest(S) { ['wounded', 'exhausted', 'frostbitten', 'poisoned'].forEach(c => delete S.conditions[c]); S.hp = maxhp(S); delete S.sore; }   // sore: tries that need a rest first (the Spire chest)
};

// ---------- new hero ----------
function newHero(slot, name, race, bg, cls, extra) {
  const sk = {}; R.skills.forEach(k => sk[k] = 0);
  const add = o => { for (const k in o) sk[k] += o[k]; };
  add(R.classes[cls].skills); add(R.races[race].skills); add(R.backgrounds[bg].skills); add(extra);
  const hp = R.classes[cls].hp + (R.races[race].hp || 0);
  const s = { v: SAVE_V, memV: 3, treeV: 2, evV: 3, uid: window.SAVEFILE.newId(), slot, name, race, bg, cls, chapter: 1, scene: null, skills: sk, baseHp: hp, hp, gold: R.backgrounds[bg].gold,
    xp: 0, level: 1, abilityPts: 0, talentPts: 1 + (R.races[race].treePoints || 0), pendingLevel: 0,
    perks: [R.backgrounds[bg].perk], items: {}, gear: Object.assign({}, R.classes[cls].gear), conditions: {}, flags: {},
    rep: { watch: 0, quay: 0, rimeborn: 0 }, nights: 0, pile: [], extra: [], needShuffle: false, fight: null, inter: null };
  const addItems = o => { for (const k in o) s.items[k] = (s.items[k] || 0) + o[k]; };
  addItems(R.classes[cls].items); addItems(R.backgrounds[bg].items);
  if (s.items.bow && s.gear.main !== 'bow' && cls === 'ranger') delete s.items.bow;
  reshuffle(s);
  s.act = 1; s.day = 1; s.quests = {}; s.decks = {};
  const ch = window.CHAPTERS[1]; if (ch.init) ch.init(s);
  return s;
}


// ---------- scenes ----------

// ---------- time of day (the open world, between chapters) ----------
// A day has four parts. Things you do take parts of the day; travel takes whole days.
const PHASES = ['morning', 'afternoon', 'evening', 'night'];
function passTime(S_, parts) { S_.time = S_.time || { day: 1, phase: 0 }; const p = S_.time.phase + parts; S_.time.day += Math.floor(p / 4); S_.time.phase = p % 4; }
const isNight = (S_ = S) => !!(S_ && S_.world && S_.time && S_.time.phase === 3);
H.passTime = passTime; H.isNight = S_ => isNight(S_); H.condLossAhead = (S_, d) => condLossAhead(d);
H.untilMorning = S_ => { if (S_.time.phase > 0) { S_.time.day += 1; S_.time.phase = 0; } };
// A night (or a whole day) in bed: you always wake up on a new morning, also when you lie down in the morning, like
// after a night of drinking. bedTime: the words on the button; stillUnwell: why your head still hurts, and until when.
H.sleep = S_ => { H.rest(S_); S_.time.day += 1; S_.time.phase = 0; };
H.bedTime = S_ => S_.time.phase === 0 ? 'until tomorrow morning' : 'until morning';
H.stillUnwell = S_ => { const c = ['drunk', 'hungover'].find(k => S_.conditions[k] && (S_.condUntil || {})[k] >= S_.time.day); if (!c) return '';
  const last = S_.condUntil[c] <= S_.time.day; return ` <b>${c === 'drunk' ? 'You are still a little drunk' : 'Your head still hurts'}: −1 on every check ${last ? 'today. Tomorrow it is over' : `until the end of day ${S_.condUntil[c]}`}.</b>`; };
const timeLabel = () => `${ui('dayN', { n: S.time.day })} · ${ui('ph_' + PHASES[S.time.phase])}`;
// ---------- the course of the story (js/scenes.js) ----------
const { chapter, go, resume, visibleChoices, meets, coolKey, coolState, cooling, choose, choiceAt, hub, drawEvent, meetEvent, tryAgain, resolve, backToStep, isBack } = window.PARTS.scenes({
  get S() { return S; }, set CH(c) { CH = c; },
  R, ui, val, L, iname, shuffle, isNight, passTime, addXp, clamp, save, render, levelGate, renderInter, openView, openCraft, openStables: () => openStables(), showCheck, storyDc, choiceBonus,
  crewWith: (S_, role) => crewWith(S_, role), startFight: (...a) => startFight(...a), openMarket: (...a) => openMarket(...a)   // these start later
});
// ---------- design tokens per skill ----------
// One colour per skill. Used for the shield on a choice, its test chip, the label above it,
// the test screen and the ability circles. Documented in docs/ui-colours.md.
const SKILL_STYLE = {
  arms: { badge: '#3F7778', label: '#2E6566', orb: '#3F7778' },          // teal
  arcana: { badge: '#335C8C', label: '#244A75', orb: '#335C8C' },        // blue
  stealth: { badge: '#B8752A', label: '#8A5A1A', orb: '#B8752A' },       // amber
  deceit: { badge: '#A8432F', label: '#8E3524', orb: '#A8432F' },        // brick red
  persuasion: { badge: '#6E5C9E', label: '#5A4A8A', orb: '#6E5C9E' },    // purple
  intimidation: { badge: '#7A2E4A', label: '#651F3A', orb: '#7A2E4A' },  // wine
  lore: { badge: '#5B6E7C', label: '#3E4E5A', orb: '#5B6E7C' },          // slate
  survival: { badge: '#5A6B2E', label: '#4A5A24', orb: '#5A6B2E' },      // moss green
  craft: { badge: '#7A5A2A', label: '#6A4A1A', orb: '#7A5A2A' }          // bronze
};
const FIGHT_COLOUR = '#5E1F1A';   // dark maroon: a choice that starts a fight
const PLAIN_COLOUR = '#2B2118';   // ink: a choice without a test
const COND_STYLE = { tipsy: ['#E9C46A', 'mug'], drunk: ['#F0A04B', 'mug'], hungover: ['#C9A55A', 'drop'], near_death: ['#B9A6D6', 'moon'], well_fed: ['#8FB56A', 'leaf'], warm: ['#E0A040', 'flame'], wounded: ['#E0806A', 'heart'], frostbitten: ['#5E9A9B', 'drop'], poisoned: ['#8FB56A', 'leaf'], exhausted: ['#B9A6D6', 'moon'], inspired: ['#F2C46E', 'star'], stoneskin: ['#9FB0BC', 'shield'], battle_fury: ['#E0806A', 'swords'], fortune: ['#F2C46E', 'dice'], shadowed: ['#B9A6D6', 'mask'], poison_ward: ['#8FB56A', 'drop'], night_eyes: ['#A9B6E0', 'eye'], quiet_road: ['#7FC0C1', 'compass'], phoenix: ['#F0A04B', 'flame'], clear_mind: ['#A9D6D2', 'book'], silver_tongue: ['#E9C46A', 'talk'], hardy: ['#8FB56A', 'heart'], swift: ['#7FC0C1', 'run'], warded: ['#A9D6D2', 'diamondgem'] };

// ---------- pictures: real image, or its description in a placeholder ----------
// below: the picture starts under the top bar, so the bar does not hide the top of it (faces). placeArt puts it
// in place once the bar is on screen: its height differs per phone (status bar) and grows with conditions.
// An event (ev_ in chapter 1, wv_ in the open world) shows its own picture, event_<id without prefix>, once that
// picture exists in data/images.js; until then it shares the picture of its place.
const eventArt = id => 'event_' + String(id).replace(/^(ev|wv)_/, '');
function artOf(id, sc) { const own = /^(ev|wv)_/.test(id) && eventArt(id); return own && (window.IMAGES || {})[own] ? own : val(sc.art, S); }
const ART_H = 240, ART_SHOW = 172, ART_TOP = 88;   // picture height, how much of it shows above the paper, top without a measured bar
function placeArt(art) {
  const hudEl = document.querySelector('.hud'), h = hudEl ? hudEl.offsetHeight : 0;
  const y = h ? h - 16 : ART_TOP;            // the bar ends in 20px of fade: start just under its content
  const img = art.querySelector('img, .nopic'), fade = art.querySelector('.artfade'), ph = art.querySelector('.ph');
  if (img) { img.style.top = y + 'px'; if (fade) fade.style.top = y + 'px'; } else if (ph) ph.style.paddingTop = (y + 14) + 'px';
  art.style.height = (y + ART_H) + 'px';
  return [y + ART_H, y + ART_SHOW];
}
function slot(id, extraStyle, text, below) {
  const src = (window.IMAGES || {})[id];
  if (src && below) return `<div class="ph" style="${extraStyle || ''};padding:0;background:#141A22"><img src="${esc(src)}" alt="" style="position:absolute;left:0;top:${below}px;width:100%;height:${ART_H}px;object-fit:cover;display:block"><div class="artfade" style="position:absolute;left:0;right:0;top:${below}px;height:24px;background:linear-gradient(180deg,#141A22 0%,rgba(20,26,34,0) 100%)"></div></div>`;
  if (src) return `<div class="ph" style="${extraStyle || ''};padding:0"><img src="${esc(src)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:inherit"></div>`;
  const t = text || (window.PICTURE_TEXT || {})[id] || 'Watercolour scene';
  return `<div class="ph" style="${extraStyle || ''}">${esc(t)}</div>`;
}
// The full-body race picture, never cropped.
function figureSlot(race, extraStyle, pad, text) {
  const src = (window.IMAGES || {})['race_' + race];
  if (!src) return slot('race_' + race, extraStyle, text);
  return `<div class="ph" style="${extraStyle};padding:${pad}px"><img src="${esc(src)}" alt="" style="width:100%;height:100%;object-fit:contain;display:block"></div>`;
}
// Round portrait: only the head, cut from the full-body picture (see FACES in data/images.js).
function faceSlot(race, size, fs, label, ring) {
  const id = 'race_' + race; const src = (window.IMAGES || {})[id];
  const base = `position:relative;flex-shrink:0;text-align:center;width:${size}px;height:${size}px;border-radius:50%;background:#2C3A47;color:#8FA3B0;font-size:${fs}px;display:flex;align-items:center;justify-content:center;overflow:hidden;${ring ? 'box-shadow:0 0 0 2px #0E131A,0 0 0 3px #C99A4A' : ''}`;
  if (!src) return `<span style="${base}">${esc(label || 'Portrait')}</span>`;
  const F = window.FACES || {}, f = F[id] || F.default || { x: 50, y: 0, size: 33 }, pc = n => (n / f.size * 100).toFixed(1) + '%';
  return `<span style="${base}"><img class="face" src="${esc(src)}" alt="" style="position:absolute;max-width:none;width:${pc(100)};height:auto;left:${pc(f.size / 2 - f.x)};top:${pc(-f.y)}"></span>`;
}
// ref (item:, mat: or good:) makes the chip something you can tap to see what it is (see: what is this?).
function chip(text, kind, icon, ref) {
  const K = {
    test: ['#3F7778', '#3F7778', '#FFFFFF'], cost: ['rgba(224,160,64,0.25)', 'rgba(138,90,26,0.45)', '#5A3A10'], bad: ['rgba(176,74,52,0.12)', 'rgba(142,53,36,0.4)', '#8E3524'],
    good: ['rgba(94,154,155,0.18)', 'rgba(46,101,102,0.4)', '#2E6566'], lock: ['#6B6257', '#6B6257', '#FFFFFF'], gold: ['rgba(224,160,64,0.25)', 'rgba(138,90,26,0.45)', '#5A3A10'],
    reward: ['rgba(214,196,158,0.55)', 'rgba(140,105,55,0.3)', '#5A3A10'], link: ['rgba(214,196,158,0.55)', 'rgba(140,105,55,0.3)', '#2E6566']
  }[kind] || (String(kind).startsWith('skill:') ? [SKILL_STYLE[kind.slice(6)].badge, SKILL_STYLE[kind.slice(6)].badge, '#FFFFFF'] : ['rgba(214,196,158,0.55)', 'rgba(140,105,55,0.3)', '#5A3A10']);
  const pic = ref && refPic(ref);
  return `<${ref ? `button type="button" data-info="${ref}"` : 'span'} class="chip${ref ? ' tap' : ''}" style="background:${K[0]};border:1px solid ${K[1]};color:${K[2]}">${pic ? `<img src="${esc(pic)}" alt="">` : icon ? ico(icon, 13, K[2]) : ''}<span class="ct">${esc(text)}</span></${ref ? 'button' : 'span'}>`;
}
function darkChip(text, colour, bg, border, icon, size) { return `<span class="chip" style="background:${bg};border:1px solid ${border};color:${colour};font-size:${size || 12}px">${icon ? ico(icon, 13, colour) : ''}<span class="ct">${esc(text)}</span></span>`; }
function parchment(inner, extra) { return `<div class="parch" style="${extra || ''}">${grain()}${corners()}<div class="pin">${inner}</div></div>`; }
function goldBtn(label, id, icon) { return `<button class="btn-gold" id="${id}">${ico(icon || 'arrow', 18, '#1B1208')}${esc(label)}</button>`; }

// ---------- the test screen ----------
// Where your number in a test comes from, beyond your trained skill: your folk, what you wear, how you feel,
// and in a fight what your weapon and skills add to the damage. Shown under the result, and kept for the report.
function checkEdges(k, inFight) {
  const out = [], race = R.races[S.race] || {}, rs = (race.skills || {})[k];
  if (rs) out.push([`${((L().races[S.race] || {}).name || S.race).replace(/ \(.*\)/, '')}: ${rs > 0 ? '+' : ''}${rs} ${sname(k)}`, rs > 0]);
  for (const slot in S.gear || {}) { const id = S.gear[slot], it = R.items[id] || {};
    const v = (it.skills || {})[k] || (k === 'stealth' ? it.stealth || 0 : 0) + (inFight && k === 'arcana' ? it.arcana || 0 : 0);
    if (v) out.push([`${iname(id)}: ${v > 0 ? '+' : ''}${v} ${sname(k)}`, v > 0]); }
  for (const c in S.conditions) { const C = R.conditions[c] || {}, v = ((C.skills || {})[k] || 0) + (C.all || 0); if (v) out.push([`${(L().conditions[c] || [c])[0]}: ${v > 0 ? '+' + v : v} ${sname(k)}`, v > 0]); }
  if (inFight && k === 'arms') {
    const w = (R.items[(S.gear || {}).main] || {}).weaponDmg || 0; if (w) out.push([ui('edgeWeapon', { w: iname(S.gear.main), n: w }), true]);
    passiveFrom(S, 'weaponDmg').forEach(n => out.push([ui('edgeDmg', { s: n, n: passive(S, 'weaponDmg') }), true]));
  }
  if (inFight) out.filter(x => x[1]).forEach(x => edge(x[0].split(':')[0]));
  return out;
}
// t: { k: the skill, dc, bonus, inFight, practice (no experience), sure (a talent makes it certain), label,
//      what: who goes on with it (AFTER_TEST), p: what they need to know }.
// The test is in the save (S.tests) until you go on, card and all: close the game, and it waits for you. So t holds no functions.
const certain = t => { const r = t.r; if (r.ok) return; const lieCh = (S.chapters || []).length + 1;
  if (t.sure) { r.ok = true; r.sure = passiveFrom(S, 'unseen')[0]; } else if (!t.inFight && t.k === 'deceit' && passive(S, 'masterLie') && S.liedCh !== lieCh) { S.liedCh = lieCh; r.ok = true; r.sure = passiveFrom(S, 'masterLie')[0]; } };
function showCheck(t) {
  t.r = doCheck(S, t.k, t.dc, t.bonus, t.inFight); certain(t);
  S.stats = S.stats || { tests: 0, passed: 0 }; S.stats.tests++; if (t.r.ok) S.stats.passed++;
  (S.tests = S.tests || []).push(t); save(); showTest();
}
const AFTER_TEST = {
  choice: (p, ok) => { const c = choiceAt(p.at); if (!c) return render(); S.lastCheck = { skill: c.check[0], ok };
    if (ok && /^wv_/.test(S.scene)) S.stats.eventsWon = (S.stats.eventsWon || 0) + 1; resolve(c, ok ? 'ok' : 'fail', p.before); },
  move: (p, ok, r, dc) => landed(p.a, p.free, ok, r, dc),
  craft: (p, ok, r) => cooked(p.r, p.lv, ok, r),
  apart: (p, ok) => tookApart(p.k, ok),   // (older saves that were in the middle of the old take-apart test)
  read: (p, ok) => readDone(p.k, ok),
  repair: (p, ok) => repaired(ok)
};
function testDone(t) {
  S.tests.pop(); const ok = t.r.ok; if (t.inFight) learnInFight(t.p.a.id, ok); else if (!t.practice) addXp(S, ok ? 2 : 1);
  AFTER_TEST[t.what](t.p, ok, t.r, t.dc);
}
function showTest() {
  const t = S.tests[S.tests.length - 1], { k, dc, inFight, label, r } = t;
  if (t.what === 'craft' && CR().recipes[t.p.r]) return craftTest(t);   // the making screen draws its own card (Cook & Craft)
  // An update took this choice out of the story: then it is simply open again.
  if (t.what === 'choice' && !choiceAt(t.p.at) || t.what === 'move' && !S.fight) { S.tests.pop(); if (t.what === 'choice' && t.p.at) delete (S.mem || {})[t.p.at.key]; return render(); }
  SCREEN = 'test'; const st = SKILL_STYLE[k];
  let flipped = !!t.flipped, peek = !!t.peek;
  // Talents that change the card you drew, once a fight: another card (Sleight of Hand), +2 (Spark Core), or a look
  // at it before you draw (Foresight).
  const F = inFight ? S.fight : null;
  const recard = c => { const was = r.ok; r.card = c; r.total = cardTotal(c, r.base); r.ok = r.total !== null && r.total >= dc; r.sure = null; certain(t);
    if (r.ok !== was) S.stats.passed += r.ok ? 1 : -1; save(); paint(); };
  const cardMoves = () => !F ? '' : [flipped && passive(S, 'swapCard') && !F.swapped ? ['cswap', ui('swapCard')] : 0, flipped && passive(S, 'sparkCore') && !F.sparked && r.card !== 'x2' ? ['cspark', ui('sparkCard')] : 0,
    !flipped && passive(S, 'foresight') && !F.foreseen ? ['cpeek', ui('peekCard')] : 0, !flipped && peek ? ['cthrow', ui('throwCard')] : 0].filter(Boolean).map(([id, t]) => `<button class="btn-line" id="${id}" style="flex:1">${ico('deck', 16, '#F2C46E')}${esc(t)}</button>`).join('');
  const paint = () => {
    t.flipped = flipped; t.peek = peek; VIEW = 'story'; RESUME = paint;
    const result = flipped ? parchment(`<div style="display:flex;align-items:center;justify-content:space-between"><span class="lab" style="color:#8A5A1A">${ui('result')}</span>${darkChip(r.ok ? ui('success') : ui('failure'), '#FFFFFF', r.ok ? '#3F7778' : '#A8432F', r.ok ? '#3F7778' : '#A8432F', r.ok ? 'check' : 'minus')}</div>
      <div style="display:flex;align-items:baseline;justify-content:center;gap:10px;font-family:var(--fell);color:#231A12"><span style="font-size:30px">${r.total === null ? ui('missed') : `${r.base} ${cardSign(r.card)} = ${r.total}`}</span><span style="font-size:20px;color:#6A5440">${r.sure ? esc(r.sure) : `${r.ok ? '≥' : '<'} ${dc}`}</span></div>
      ${(() => { const ed = checkEdges(k, inFight); return ed.length ? `<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center">${ed.map(([t, good]) => chip(t, good ? 'good' : 'bad', good ? 'star' : 'drop')).join('')}</div>` : ''; })()}
      <p style="margin:0;font-size:14px;line-height:1.45;color:#5A4632;text-align:center">${ui(r.card === 'miss' || r.card === 'x2' ? 'reshuffle' : r.card === 'blessing' || r.card === 'curse' ? 'tempGone' : 'discardNote', { c: L().cards[r.card] })}</p>`, 'padding:14px 16px')
      : `<p style="margin:0;text-align:center;font-size:15px;color:#B9C6CF">${peek ? esc(ui('peeked', { c: L().cards[r.card] })) : ui('tapCard')}</p>`;
    $('#app').innerHTML = screen(`${hud('solid')}<div class="glowbg"></div><main class="main" style="gap:16px">
      <div style="display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center"><span class="lab" style="color:#C9A56A">${ui('testOf')}</span><h1 class="h1" style="font-size:34px;color:#F3EBDA">${esc(sname(k))}</h1>${divider(150, '#C99A4A')}${label ? `<p style="margin:4px 0 0;font-size:15px;line-height:1.45;color:#B9C6CF;max-width:300px">${esc(label)}</p>` : ''}</div>
      <div style="display:flex;align-items:center;justify-content:center;gap:10px">
        <div style="display:flex;flex-direction:column;align-items:center;gap:6px"><span class="shield" style="width:54px;height:60px">${shieldBadge(54, 60, st.badge)}<span class="shn">${r.base}</span></span><span class="lab" style="font-size:10px;color:#C4B8E6">${ui('yourSkill', { s: sname(k) })}</span>${r.bonus ? `<span class="lab" style="font-size:10px;color:#F2C46E">${ui('inclBonus', { n: r.bonus })}</span>` : ''}</div>
        <span style="font-family:var(--fell);font-size:30px;color:#C99A4A">+</span>
        <button id="flipcard" aria-label="${ui('drawCard')}" style="position:relative;width:108px;height:156px;padding:0;border:0;background:none;cursor:pointer;perspective:800px"><span class="flipper ${flipped ? 'on' : ''}"><span class="face"><span class="card" style="width:108px;height:156px;border-radius:13px;background:repeating-linear-gradient(45deg,#1B2530 0 6px,#22303C 6px 12px)">${cardEmblem(64)}</span></span><span class="face back">${cardFaceBig(r.card)}</span></span></button>
        <span style="font-family:var(--fell);font-size:30px;color:#C99A4A">vs</span>
        <div style="display:flex;flex-direction:column;align-items:center;gap:6px"><span class="shield" style="width:54px;height:60px">${shieldBadge(54, 60, '#2B2118')}<span class="shn">${dc}</span></span><span class="lab" style="font-size:10px;color:#9FB0BC">${ui('difficulty')}</span></div>
      </div>${result}
      ${cardMoves() ? `<div style="margin-top:auto;display:flex;gap:8px">${cardMoves()}</div>` : ''}<div style="${cardMoves() ? '' : 'margin-top:auto;'}display:flex;gap:8px">${flipped ? goldBtn(ui('continueBtn'), 'ckgo') : ''}</div></main>${nav()}`);
    $('#flipcard').onclick = () => { if (!flipped) { flipped = t.flipped = true; save(); feel('tap'); hear('flip'); setTimeout(() => hear(r.ok ? 'pass' : 'fail'), 420); paint(); } };
    const mv = (id, f) => { const b = $(id); if (b) b.onclick = f; };
    mv('#cswap', () => { F.swapped = true; passiveFrom(S, 'swapCard').forEach(edge); recard(draw(S)); });
    mv('#cspark', () => { F.sparked = true; passiveFrom(S, 'sparkCore').forEach(edge); recard('+2'); });
    mv('#cpeek', () => { F.foreseen = true; peek = t.peek = true; passiveFrom(S, 'foresight').forEach(edge); save(); paint(); });
    mv('#cthrow', () => { peek = t.peek = false; recard(draw(S)); });
    const g = $('#ckgo'); if (g) g.onclick = () => { RESUME = null; testDone(t); };
    bindChrome();
  };
  paint();
}
function cardSign(c) { return isClassCard(c) ? '+ 0' : c === 'x2' || c === 'blessing' ? '×2' : c.startsWith('-') ? '− ' + c.slice(1) : '+ ' + c.replace('+', ''); }
const CLASS_CARD = ['#6E5C9E', '#F1EAFB', '+0'];
const CARD_STYLE = {
  '0': ['#5B6E7C', '#EEF2F4', '+0'], '+1': ['#3F7778', '#EAF4F2', '+1'], '+2': ['#3F7778', '#EAF4F2', '+2'], '-1': ['#8E3524', '#FBEDE8', '−1'], '-2': ['#8E3524', '#FBEDE8', '−2'],
  x2: ['#B8752A', '#FFF4DE', '×2'], miss: ['#2B2118', '#F3EBDA', '✕'], blessing: ['#C99A4A', '#FFF4DE', '★'], curse: ['#4A1A14', '#F3EBDA', '✕']
};
// A class card has its own colour and carries its name.
const cardName = (c, size) => isClassCard(c) ? `<span style="position:absolute;left:2px;right:2px;bottom:${size}px;text-align:center;font-family:var(--sc);font-weight:800;font-size:${size > 20 ? 13 : 10}px;line-height:1;color:#F2C46E">${esc(L().cards[c])}</span>` : '';
function cardFaceBig(c) { const s = CARD_STYLE[c] || CLASS_CARD; return `<span class="card" style="width:108px;height:156px;border-radius:13px;background:radial-gradient(circle at 50% 40%,${s[0]} 0%,#141A22 140%)"><span style="font-family:var(--fell);font-size:56px;line-height:1;color:${s[1]};text-shadow:0 2px 6px rgba(0,0,0,0.4)">${s[2]}</span>${cardName(c, 26)}<span class="cd t"></span><span class="cd b"></span></span>`; }
function cardFaceSmall(c) { const s = CARD_STYLE[c] || CLASS_CARD; return `<span class="card" style="width:66px;height:94px;border-radius:8px;background:radial-gradient(circle at 50% 40%,${s[0]} 0%,#141A22 140%)"><span style="font-family:var(--fell);font-size:33px;line-height:1;color:${s[1]};text-shadow:0 2px 6px rgba(0,0,0,0.4)">${s[2]}</span>${cardName(c, 15)}<span class="cd t"></span><span class="cd b"></span></span>`; }

// ---------- level up ----------
function levelGate(next) { if (S.pendingLevel > 0) showLevelUp(next); else next(); }
function levelChoices() {
  const out = [];
  classTalents(S.cls).forEach(id => { if (canLearn(S, id).ok) out.push(id); });
  R.races[S.race].branch.forEach(id => { if (canLearn(S, id).ok) out.push(id); });
  return out.slice(0, 3);
}
function perkIcon(id) { const t = (R.perks[id] || {}).type; return { action: 'swords', card: 'deck', stat: 'star', key: 'compass', passive: 'shield' }[t] || 'gem'; }
function showLevelUp(next) {
  SCREEN = 'levelup'; feel('level'); hear('level');
  const lv = S.level - S.pendingLevel + 1;
  const paint = () => {
    VIEW = 'story'; RESUME = paint;
    const rays = Array.from({ length: 16 }, (_, i) => `<span style="position:absolute;left:50%;top:50%;width:2px;height:120px;margin-left:-1px;margin-top:-120px;transform-origin:50% 100%;transform:rotate(${Math.round(i * 22.5)}deg);background:linear-gradient(180deg,rgba(224,160,64,0) 0%,rgba(224,160,64,0.35) 100%)"></span>`).join('');
    const can = levelChoices().length;
    $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="overflow-y:auto">
      <div style="position:relative;height:170px;display:flex;align-items:center;justify-content:center;flex-shrink:0"><div style="position:absolute;left:50%;top:50%;width:0;height:0" aria-hidden="true">${rays}</div>
        <div style="position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center"><span class="lab" style="color:#F2C46E">${ui('grownStronger')}</span><span style="font-family:var(--fell);font-size:64px;line-height:1;color:#F3EBDA;text-shadow:0 0 30px rgba(224,160,64,0.55)">${ui('levelN', { n: lv })}</span>
        <div style="display:flex;gap:6px">${darkChip(ui('plusHealth', { n: 2 }), '#F0A592', 'rgba(176,74,52,0.15)', '#B04A3488', 'heart')}${darkChip(ui('plusAbility'), '#F2C46E', 'rgba(224,160,64,0.14)', 'rgba(224,160,64,0.45)')}</div></div></div>
      ${parchment(`<span style="font-size:16px;line-height:1.5;color:#3A2C1E;text-align:center">${esc(can ? ui('lvTalent', { n: S.talentPts === 1 ? ui('pointOne') : ui('pointsN', { n: S.talentPts }) }) : S.talentPts ? ui('lvSave', { n: S.talentPts === 1 ? ui('pointOne') : ui('pointsN', { n: S.talentPts }) }) : ui('noSkillNow'))}</span>`, 'padding:16px')}
      <div style="margin-top:auto;display:flex;flex-direction:column;gap:10px">${can ? goldBtn(ui('openTree'), 'lvtree', 'skills') + `<button class="btn-line" id="lvok" style="width:100%">${ui('lvLater')}</button>` : goldBtn(ui('continueBtn'), 'lvok')}</div></main>${nav()}`);
    const t = $('#lvtree'); if (t) t.onclick = () => openView('skills');   // the Story tab brings you back here
    $('#lvok').onclick = () => { RESUME = null; S.pendingLevel--; save(); if (S.pendingLevel > 0) showLevelUp(next); else next(); };
    bindChrome();
  };
  paint();
}

// ---------- chrome ----------
// Harmful conditions show around the whole screen: a frozen rim, a green pulse, a red edge.
const COND_FX = { frostbitten: 'fx-frost', poisoned: 'fx-poison', wounded: 'fx-wound', hungover: 'fx-hangover' };

// Drink (data/tavern.js, TAVERN.haze: 0 to 9) closes in from the edge of the screen on every page: a warm fog you can
// see on any phone, a blur over what lies under it where the browser can, and the picture itself out of focus.
// A scene marked dark (you blacked out) fades to black, and then its own picture comes up over the whole page (dark: the picture's id).
// Only the scene itself: a page with news has no choice to wake up with.
function hazeRim(n) {
  const clear = 80 - n * 6, a = 0.16 + n * 0.055, px = (0.8 + n * 0.8).toFixed(1), mask = `radial-gradient(ellipse at center,transparent ${clear}%,#000 ${Math.min(130, clear + 45)}%)`;
  return `<div class="drunkrim" data-haze="${n}" aria-hidden="true"><i style="-webkit-mask-image:${mask};mask-image:${mask};-webkit-backdrop-filter:blur(${px}px);backdrop-filter:blur(${px}px)"></i><b style="background:radial-gradient(ellipse at center,rgba(226,176,96,0) ${clear}%,rgba(226,176,96,${(a * 0.6).toFixed(2)}) ${clear + 22}%,rgba(150,92,34,${a.toFixed(2)}) ${clear + 50}%);box-shadow:inset 0 0 ${14 + n * 7}px ${2 + n * 2}px rgba(236,190,110,${(0.2 + n * 0.05).toFixed(2)})"></b></div>`;
}
function screen(inner, bg) { const fx = S && S.conditions ? Object.keys(S.conditions).map(c => COND_FX[c]).filter(Boolean).join(' ') : '';
  const n = window.TAVERN && S && S.scene ? window.TAVERN.haze(S) : 0, sc = S && S.scene && chapter() ? chapter().scenes[S.scene] : null, dark = sc && sc.dark && VIEW === 'story' && SCREEN === 'scene:' + S.scene, pic = dark && (window.IMAGES || {})[sc.dark];
  const drunk = n ? hazeRim(n) : '', black = dark ? `<div class="blackout">${pic ? `<div class="darkart" aria-hidden="true"><img src="${esc(pic)}" alt=""></div>` : ''}<button class="choice plain" id="wake">${ui('wakeUp')}</button></div>` : '';
  return `<div class="screen ${fx} ${n ? 'hazy' : ''} ${n >= 5 ? 'sway' : ''}" style="${n ? `--haze:${(n * 0.35).toFixed(2)}px;` : ''}${bg ? 'background:' + bg : ''}">${inner}${fx ? '<div class="fxrim" aria-hidden="true"></div>' : ''}${drunk}${black}</div>`; }
// ---------- menu, how to play, and first-time tips ----------
// Your settings and which tips you have seen live on this device (localStorage), not in a save.
const PREFS_KEY = 'ysmund_prefs';
const readPrefs = () => { try { return Object.assign({ vibrate: true, sound: false, remind: false, pictures: false, tips: true, seen: {} }, JSON.parse(DEVICE.store.get(PREFS_KEY) || '{}')); } catch (e) { return { vibrate: true, sound: false, remind: false, pictures: false, tips: true, seen: {} }; } };
let PREFS = readPrefs();
// All pictures on this phone: fetched while you play, and again after an update for the ones that changed.
let PICS = null;   // [have, all] while it is busy, 'done', or 'part' when the connection dropped
const picsSub = () => PICS === 'done' ? ui('prefPicsDone') : PICS === 'part' ? ui('prefPicsPart') : PICS ? ui('prefPicsBusy', { n: PICS[0], all: PICS[1] }) : ui('prefPicsSub') + (window.PICTURES_MB ? ' ' + ui('prefPicsSize', { mb: window.PICTURES_MB }) : '');   // the size comes from tools/build.mjs
function showPics() { const b = $('#prefpics'); if (b) b.querySelector('span > span + span').textContent = picsSub(); }
async function fetchPics() { if (!PREFS.pictures || !DEVICE.canKeep()) return; PICS = [0, 0];
  const ok = await DEVICE.keepPictures(Object.values(window.IMAGES || {}), (n, all) => { PICS = [n, all]; showPics(); }).catch(() => false); if (PREFS.pictures) { PICS = ok ? 'done' : 'part'; showPics(); if (ok) picturesBack(); } }
function savePrefs() { try { DEVICE.store.set(PREFS_KEY, JSON.stringify(PREFS)); } catch (e) {} }
// The "?" in the top bar opens the page of How to play that fits the screen you are on.
function helpTopicNow() {
  if (!S) return null;
  if (S.fight) return 'fights';
  if (VIEW === 'story' && /^w_(drink|eye|dice|arm|game_end)/.test(S.scene || '')) return 'tavern';
  return ({ market: 'trade', craft: 'craft', recipes: 'craft', hero: heroTab === 'caravan' ? 'crew' : heroTab === 'gear' ? 'gear' : heroTab === 'pack' ? 'gear' : 'craft', story: 'choices', deck: 'tests', map: 'travel', skills: 'levels', quests: questTab === 'rep' ? 'reputation' : 'quests' })[VIEW] || null;
}
// Back to where you were before the menu or a help page.
function backFromMenu() { SCREEN = null; if (VIEW === 'story') { if (RESUME) RESUME(); else render(); } else openView(VIEW); }
function helpTopic(id) { return ((window.HELP || {}).topics || []).find(t => t.id === id); }
function renderHelp(id, from) {
  const t = helpTopic(id); if (!t) return backFromMenu();
  SCREEN = 'help';
  $('#app').innerHTML = screen(`<main class="main" style="gap:14px;overflow-y:auto;padding-top:calc(var(--top) + 14px)">
    <div style="display:flex;align-items:center;gap:10px"><button class="hbtn" id="helpback" aria-label="${esc(ui('back'))}">${ico('back', 18, '#C9D6DE')}</button><span class="lab" style="color:#C9A56A">${ui('howToPlay')}</span></div>
    ${parchment(`<div class="helpbody" style="display:flex;flex-direction:column;gap:8px"><span style="display:flex;align-items:center;gap:8px">${ico(t.icon, 22, '#8A5A1A')}<span style="font-family:var(--fell);font-size:24px;line-height:1.1;color:#231A12">${esc(t.title)}</span></span>${typeof t.body === 'function' ? t.body() : t.body}</div>`, 'padding:14px 16px 16px')}
    <button class="btn-dark" id="helpdone" style="margin-top:auto">${from === 'menu' ? ui('backToHow') : ui('backToGame')}</button></main>`);
  const back = () => from === 'menu' ? renderHow() : backFromMenu();
  $('#helpback').onclick = back; $('#helpdone').onclick = back;
}
// All pages of How to play, behind one button in the menu.
function renderHow() {
  SCREEN = 'how';
  const topics = ((window.HELP || {}).topics || []).map(t => `<button class="menurow" data-topic="${t.id}">${ico(t.icon, 18, '#F2C46E')}<span style="flex-grow:1;text-align:left">${esc(t.title)}</span>${ico('chev', 16, '#7D8C97')}</button>`).join('');
  $('#app').innerHTML = screen(`<main class="main" style="gap:14px;overflow-y:auto;padding-top:calc(var(--top) + 14px)">
    <div style="display:flex;align-items:center;gap:10px"><button class="hbtn" id="howback" aria-label="${esc(ui('back'))}">${ico('back', 18, '#C9D6DE')}</button><h1 class="h1" style="font-size:26px;color:#F3EBDA">${ui('howToPlay')}</h1></div>
    <div style="display:flex;flex-direction:column;gap:6px">${topics}</div>
    <button class="btn-dark" id="howdone">${ui('backToMenu')}</button></main>`);
  document.querySelectorAll('[data-topic]').forEach(b => b.onclick = () => renderHelp(b.dataset.topic, 'menu'));
  $('#howback').onclick = renderMenu; $('#howdone').onclick = renderMenu;
}
function renderMenu() {
  SCREEN = 'menu';
  const toggle = (id, on, label, sub) => `<button class="menurow" id="${id}" role="switch" aria-checked="${on}"><span style="flex-grow:1;display:flex;flex-direction:column;gap:2px;text-align:left"><span>${esc(label)}</span><span style="font-size:12px;color:#7D8C97">${esc(sub)}</span></span><span class="toggle ${on ? 'on' : ''}"><span></span></span></button>`;
  $('#app').innerHTML = screen(`<main class="main" style="gap:14px;overflow-y:auto;padding-top:calc(var(--top) + 14px)">
    <div style="display:flex;align-items:center;gap:10px"><button class="hbtn" id="menuback" aria-label="${esc(ui('back'))}">${ico('back', 18, '#C9D6DE')}</button><h1 class="h1" style="font-size:26px;color:#F3EBDA">${ui('menuW')}</h1></div>
    <button class="menurow" id="menuhow">${ico('help', 18, '#F2C46E')}<span style="flex-grow:1;display:flex;flex-direction:column;gap:2px;text-align:left"><span>${ui('howToPlay')}</span><span style="font-size:12px;color:#7D8C97">${ui('howSub')}</span></span>${ico('chev', 16, '#7D8C97')}</button>
    ${section(ui('settingsW'), `<div style="display:flex;flex-direction:column;gap:6px">${toggle('prefvib', PREFS.vibrate, ui('prefVibrate'), ui('prefVibrateSub'))}${toggle('prefsound', PREFS.sound, ui('prefSound'), ui('prefSoundSub'))}${DEVICE.native ? toggle('prefremind', PREFS.remind, ui('prefRemind'), ui('prefRemindSub')) : ''}${DEVICE.canKeep() ? toggle('prefpics', PREFS.pictures, ui('prefPics'), picsSub()) : ''}${NET.on() && !NET.user ? toggle('prefnum', PREFS.numbers === true, ui('prefNum'), ui('prefNumSub')) : ''}${toggle('preftips', PREFS.tips, ui('prefTips'), ui('prefTipsSub'))}<button class="menurow" id="tipsagain">${ico('star', 18, '#F2C46E')}<span style="flex-grow:1;text-align:left">${ui('tipsAgain')}</span></button></div>`)}
    ${section(ui('moreW'), `<div style="display:flex;flex-direction:column;gap:6px">${NET.on() ? accRow('menuacc', 'hero', ui('account'), accLine()) : ''}<button class="menurow" id="menunews">${ico('scroll', 18, '#F2C46E')}<span style="flex-grow:1;text-align:left">${ui('whatsNew')}</span>${ico('chev', 16, '#7D8C97')}</button>${canFile() ? `<button class="menurow" id="menucopy">${ico('book', 18, '#F2C46E')}<span style="flex-grow:1;display:flex;flex-direction:column;gap:2px;text-align:left"><span>${ui('giveCopy')}</span><span style="font-size:12px;color:#7D8C97">${ui('giveCopySub')}</span></span></button>` : ''}<button class="menurow" id="menuquit">${ico('book', 18, '#F2C46E')}<span style="flex-grow:1;text-align:left">${ui('saveQuit')}</span></button></div>`)}
    <button class="btn-gold" id="menudone">${ui('backToGame')}</button><div style="text-align:center;font-family:var(--sc);font-weight:700;font-size:11px;color:#7D8C97">${ui('versionMenu', { v: versionName() })}</div>${heroCode() ? `<div id="herocode" style="text-align:center;font-size:13px;line-height:1.4;color:#9FB0BC">${ui('heroCode', { c: `<b style="color:#D7DEE3;user-select:all;-webkit-user-select:all">${heroCode()}</b>` })}</div>` : ''}${storeLine()}</main>`);
  $('#menuhow').onclick = renderHow;
  $('#prefvib').onclick = () => { PREFS.vibrate = !PREFS.vibrate; savePrefs(); renderMenu(); feel('on'); };
  $('#prefsound').onclick = () => { PREFS.sound = !PREFS.sound; savePrefs(); renderMenu(); hear('pass'); };
  const rem = $('#prefremind'); if (rem) rem.onclick = async () => { if (!PREFS.remind && !await DEVICE.askReminder()) return notice(ui('noRemindT'), ui('noRemind')); PREFS.remind = !PREFS.remind; if (!PREFS.remind) DEVICE.forget(); savePrefs(); if (SCREEN === 'menu') renderMenu(); };
  const pics = $('#prefpics'); if (pics) pics.onclick = () => { PREFS.pictures = !PREFS.pictures; PICS = null; savePrefs(); if (PREFS.pictures) { askToKeep(); fetchPics(); } else DEVICE.dropPictures().catch(() => {}); renderMenu(); };
  const num = $('#prefnum'); if (num) num.onclick = () => { PREFS.numbers = PREFS.numbers !== true; savePrefs(); TALLY.send(); renderMenu(); };
  $('#preftips').onclick = () => { PREFS.tips = !PREFS.tips; savePrefs(); renderMenu(); };
  $('#tipsagain').onclick = () => { PREFS.seen = {}; PREFS.tips = true; savePrefs(); renderMenu(); };
  $('#menunews').onclick = () => renderAllNews();
  if (canFile()) $('#menucopy').onclick = giveCopy; const acc = $('#menuacc'); if (acc) acc.onclick = () => { save(); openAccount('menu'); };
  $('#menuquit').onclick = () => { save(); title(); };
  $('#menuback').onclick = backFromMenu; $('#menudone').onclick = backFromMenu;
}
function renderAllNews() {
  SCREEN = 'news';
  $('#app').innerHTML = screen(`<main class="main" style="gap:14px;overflow-y:auto;padding-top:calc(var(--top) + 14px)">
    <div style="display:flex;align-items:center;gap:10px"><button class="hbtn" id="newsback" aria-label="${esc(ui('back'))}">${ico('back', 18, '#C9D6DE')}</button><h1 class="h1" style="font-size:26px;color:#F3EBDA">${ui('whatsNew')}</h1></div>
    ${(window.NEWS || []).map(n => parchment(`<span class="lab" style="color:#8A5A1A">${newsLabel(n)}</span><span style="font-family:var(--fell);font-size:20px;color:#2B2118">${esc(n.title)}</span>${n.items.map(t => `<span style="font-size:14.5px;line-height:1.45">${esc(t)}</span>`).join('')}`, 'padding:12px 16px 14px')).join('')}
    <button class="btn-dark" id="newsdone">${ui('backToMenu')}</button></main>`);
  $('#newsback').onclick = renderMenu; $('#newsdone').onclick = renderMenu;
}
// ---------- your account (js/online.js) ----------
// Only there when the game knows a database (data/online.js). From the first screen or from the menu, and back there.
let ACC = null;   // { from, step: 'email' | 'code' | 'in' | 'keep' | 'earlier', email, agree, busy, err }
const accRow = (id, icon, label, sub) => `<button class="menurow" id="${id}">${ico(icon, 18, '#F2C46E')}<span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:2px;text-align:left"><span>${esc(label)}</span>${sub ? `<span style="font-size:12px;color:#7D8C97;overflow-wrap:anywhere">${esc(sub)}</span>` : ''}</span>${ico('chev', 16, '#7D8C97')}</button>`;
const accWho = () => NET.email ? ui('accountIn', { e: NET.email }) : ui('accInApple');
const accLine = () => NET.user ? accWho() : ui('accountSub');
// A question on top of the screen. The safe answer comes last, as everywhere.
function askSure(head, text, yes, no, then) {
  const ov = $('#overlay'), close = () => { ov.classList.remove('on'); ov.innerHTML = ''; };
  ov.innerHTML = `<div class="dialog" role="alertdialog" aria-label="${esc(head)}">${parchment(`<span style="font-family:var(--fell);font-size:21px;line-height:1.15;color:#231A12">${esc(head)}</span><p style="margin:0;font-size:15px;line-height:1.5">${esc(text)}</p><div style="display:flex;gap:8px;margin-top:6px"><button class="btn-paper" id="sureyes">${esc(yes)}</button><button class="btn-dark" id="sureno" style="flex:1">${esc(no)}</button></div>`, 'padding:16px')}</div>`;
  ov.classList.add('on'); $('#sureno').onclick = close; $('#sureyes').onclick = () => { close(); then(); };
}
function openAccount(from) { ACC = { from, step: NET.user ? 'in' : 'email', email: NET.email, agree: false, busy: false, err: '' }; renderAccount(); }
// Does something online and shows how it went; the player may have left the page in the meantime.
async function accDo(work, then) {
  const a = ACC; if (a.busy) return; a.busy = true; a.err = a.code = ''; renderAccount();
  try { await work(); a.busy = false; then(a); } catch (e) { a.busy = false; a.err = e.kind === 'stopped' ? '' : e.kind || 'other'; a.code = e.kind === 'human' && e.code || ''; if (a.err === 'ended') a.step = 'email'; }
  if (ACC === a && SCREEN === 'account') renderAccount();
}
function renderAccount() {
  SCREEN = 'account'; const a = ACC, leave = () => { ACC = null; if (a.from !== 'menu' || !S) return title(); if (a.reopen == null) return renderMenu(); const h = load(a.reopen); h && (!h.passed || h.roams) ? openJournal(a.reopen) : title(); };
  const back = a.step === 'keep' || a.step === 'earlier' ? () => { a.step = NET.user ? 'in' : 'email'; renderAccount(); } : leave;
  const err = a.err ? `<p role="alert" style="margin:0;font-size:14.5px;line-height:1.45;color:#F0A592">${ui('accErr_' + a.err)}${a.code ? ` (${esc(a.code)})` : ''}</p>` : '', para = t => `<p style="margin:0;font-size:15.5px;line-height:1.5;color:#D7DEE3">${t}</p>`, go = (label, id) => goldBtn(a.busy ? ui('accBusy') : label, id);
  const field = `<label class="lab" for="accmail" style="color:#C9A56A">${ui('accEmail')}</label><input class="field" id="accmail" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="254" value="${esc(a.email)}">`,
    agree = `<button class="menurow" id="accagree" role="switch" aria-checked="${a.agree}"><span style="flex-grow:1;display:flex;flex-direction:column;gap:2px;text-align:left"><span>${ui('accAgree')}</span><span style="font-size:12px;color:#7D8C97">${ui('accAgreeSub')}</span></span><span class="toggle ${a.agree ? 'on' : ''}"><span></span></span></button>`,
    keep = accRow('acckeep', 'scroll', ui('accKeep'));
  const body = {
    email: () => `${NET.ended ? para(ui('accEnded')) : ''}${parchment(`<span style="font-size:15.5px;line-height:1.5">${ui('accWhy')}</span>`, 'padding:14px 16px')}
      ${DEVICE.canApple ? `${agree}${keep}<button id="accapple" style="min-height:50px;border:0;border-radius:10px;background:#fff;color:#000;font:600 19px -apple-system,system-ui,sans-serif;cursor:pointer"><span aria-hidden="true">\uF8FF</span> ${ui('accApple')}</button><p style="margin:0;font-size:13.5px;text-align:center;color:#9FB0BC">${ui('accOr')}</p>${field}` : field + agree + keep}
      ${err}${go(ui('accSend'), 'accsend')}<p style="margin:0;font-size:13.5px;line-height:1.45;color:#9FB0BC">${ui('accYoung')}</p>`,
    code: () => `${para(ui('accCodeSent', { e: esc(a.email) }))}<label class="lab" for="acccode" style="color:#C9A56A">${ui('accCode')}</label><input class="field" id="acccode" inputmode="numeric" autocomplete="one-time-code" maxlength="12" style="font-size:24px;letter-spacing:6px;text-align:center">
      ${err}${go(ui('accGo'), 'accenter')}<button class="btn-line" id="accagain">${ui('accAgain')}</button><button class="btn-line" id="accother">${ui('accOther')}</button>`,
    in: () => `${para(NET.email ? ui('accountIn', { e: `<b>${esc(NET.email)}</b>` }) : ui('accInApple'))}${parchment(`<span role="status" style="font-size:15px;line-height:1.45">${esc(syncLine())}</span>`, 'padding:12px 16px')}${err}
      <div style="display:flex;flex-direction:column;gap:6px">${SYNC.state.asks.length ? accRow('synask', 'dice', ui('synAsk')) : ''}${accRow('synnow', 'check', ui('synNow'))}${accRow('synearlier', 'clock', ui('synEarlier'), ui('synEarlierSub'))}</div>
      ${SYNC.state.waiting.length ? section(ui('synWaiting'), `<div style="display:flex;flex-direction:column;gap:6px">${SYNC.state.waiting.map((w, i) => accRow('bring' + i, 'hero', `${w.name} · ${ui('lv')} ${w.level}`, ui('synW_' + w.why))).join('')}</div>`) : ''}
      ${section(ui('accSettings'), `<div style="display:flex;flex-direction:column;gap:6px">${accRow('acckeep', 'scroll', ui('accKeep'))}${accRow('accout', 'goback', ui('accOut'))}${accRow('accdel', 'close', ui('accDelete'))}</div>`)}`,
    earlier: () => `${err}${!a.list ? para(ui('accBusy')) : !a.list.length ? para(ui('synNone')) : `<div style="display:flex;flex-direction:column;gap:6px">${a.list.map((b, i) => `<button class="menurow" data-earlier="${i}"><span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:2px;text-align:left"><span>${esc(b.name)} · ${ui('synBrief', { l: b.level, d: b.day })}</span><span style="font-size:12px;color:#7D8C97">${when(b.created_at)} · ${ui(b.reason === 'daily' ? 'synDaily' : 'synChoice')}</span></span>${ico('chev', 16, '#7D8C97')}</button>`).join('')}</div>`}`,
    keep: () => parchment(ui_('accKeepText').map(t => `<p style="margin:0;font-size:15px;line-height:1.5">${t}</p>`).join(''), 'padding:14px 16px 16px')
  }[a.step]();
  $('#app').innerHTML = screen(`<main class="main" style="gap:14px;overflow-y:auto;padding-top:calc(var(--top) + 14px)">
    <div style="display:flex;align-items:center;gap:10px"><button class="hbtn" id="accback" aria-label="${esc(ui('back'))}">${ico('back', 18, '#C9D6DE')}</button><h1 class="h1" style="font-size:26px;color:#F3EBDA">${ui(a.step === 'keep' ? 'accKeep' : a.step === 'earlier' ? 'synEarlier' : 'account')}</h1></div>
    ${body}<button class="btn-dark" id="accdone" style="margin-top:auto">${ui('back')}</button></main>`);
  $('#accback').onclick = back; $('#accdone').onclick = back;
  const press = (id, f) => { const b = $('#' + id); if (b) { b.onclick = f; if (a.busy) b.disabled = true; } };
  const send = () => { if (!a.agree) { a.err = 'agree'; return renderAccount(); } accDo(() => NET.sendCode(a.email, { title: ui('accHuman'), stop: ui('accHumanStop') }), () => { a.step = 'code'; }); };
  const inside = () => { a.step = 'in'; SYNC.sync(true).then(() => TALLY.send()); };
  const mail = $('#accmail'); if (mail) { mail.oninput = () => { a.email = mail.value.trim(); }; mail.onkeydown = e => { if (e.key === 'Enter') send(); }; }
  press('accagree', () => { a.agree = !a.agree; if (a.err === 'agree') a.err = ''; renderAccount(); });
  press('accapple', () => { if (!a.agree) { a.err = 'agree'; return renderAccount(); } accDo(() => NET.enterApple(a.agree), inside); });
  press('accsend', send); press('accagain', send);
  const code = $('#acccode'), enter = () => { const c = code.value; accDo(() => NET.enter(a.email, c, a.agree), inside); };
  if (code) code.onkeydown = e => { if (e.key === 'Enter') enter(); };
  press('accenter', enter); press('accother', () => { a.step = 'email'; a.err = ''; renderAccount(); });
  press('acckeep', () => { a.step = 'keep'; a.err = ''; renderAccount(); });
  if (a.step === 'in') SYNC.state.waiting.forEach((w, i) => press('bring' + i, () => { let ok = false; accDo(async () => { ok = await SYNC.bring(w.id); }, () => { if (!ok) notice(ui('bringNoT', { h: w.name }), ui(SYNC.state.problem === 'offline' ? 'accErr_offline' : w.why === 'away' ? 'synW_room' : 'synW_' + w.why) + '.'.repeat(SYNC.state.problem === 'offline' ? 0 : 1)); }); }));
  press('synnow', () => SYNC.push().then(() => SYNC.sync(true))); press('synask', () => { SYNC.question(true); tell(); });
  const list = () => accDo(async () => { a.list = await SYNC.earlier(); }, () => {});
  press('synearlier', () => { a.step = 'earlier'; a.list = null; a.err = ''; list(); });
  document.querySelectorAll('[data-earlier]').forEach(el => { const b = a.list[+el.dataset.earlier]; el.disabled = a.busy; el.onclick = () => askSure(ui('synGoT'), ui('synGo', { h: b.name, l: b.level, d: b.day }), ui('synGoYes'), ui('no'), () =>
    accDo(() => SYNC.goBack(b), () => { a.step = 'in'; notice(ui('synDoneT', { d: b.day }), ui('synDone', { h: b.name })); })); });
  press('accout', () => askSure(ui('accOutT'), ui('accOutText'), ui('accYes'), ui('accNo'), () => { let left = []; const out = () => { a.step = 'email'; a.agree = false; };
    accDo(async () => { left = await SYNC.ready(); if (!left.length) await SYNC.leave(); }, () => { if (!left.length) return out(); askSure(ui('accStillT'), ui('accStill', { h: left.join(', ') }), ui('accStillYes'), ui('accNo'), () => accDo(() => SYNC.leave(), out)); }); }));
  press('accdel', () => { let left = false; askSure(ui('accDeleteT'), ui('accDeleteText'), ui('accDeleteYes'), ui('no'), () => accDo(async () => { left = await NET.remove(); }, () => { a.step = 'email'; a.email = ''; a.agree = false; notice(ui('accGoneT'), ui('accGone') + (left ? ui('accGoneApple') : '')); })); });
}
// The first time you see a screen: one short card with a tip, and "More" for the full page.
function coach(key) {
  const T = ((window.HELP || {}).tips || {})[key];
  if (!T || !PREFS.tips || PREFS.seen[key]) return '';
  return `<div class="coach" role="note">${ico('help', 20, '#8A5A1A')}<span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:3px"><span style="font-family:var(--fell);font-size:17px;line-height:1.1;color:#231A12">${esc(T.title)}</span><span style="font-size:13.5px;line-height:1.4;color:#5A4632">${esc(T.text)}</span>
    <span style="display:flex;gap:8px;margin-top:4px"><button class="coachbtn" data-tipok="${key}">${ui('gotIt')}</button><button class="coachbtn more" data-help="${T.topic}">${ui('moreW')}</button></span></span></div>`;
}
// One listener for the whole page: the menu, the "?" and the tips work on every screen.
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('#hMenu, [data-help], [data-tipok], #wake'); if (!t || !S) return;
  e.preventDefault(); e.stopPropagation();
  if (t.id === 'hMenu') return renderMenu();
  if (t.id === 'wake') { const b = $('#app [data-c="0"]'); if (b) b.click(); return; }   // the dark scene's one way out
  if (t.dataset.tipok) { PREFS.seen[t.dataset.tipok] = 1; savePrefs(); return backFromMenu(); }
  if (t.dataset.help) { const tip = t.closest('.coach'); if (tip) { const k = tip.querySelector('[data-tipok]').dataset.tipok; PREFS.seen[k] = 1; savePrefs(); } return renderHelp(t.dataset.help, 'game'); }
}, true);

function hud(variant) {
  const left = (CH ? CH.maxNights : 6) - S.nights, need = xpForLevel(S.level + 1), prev = xpForLevel(S.level);
  const pct = S.level >= R.maxLevel ? 100 : Math.max(0, Math.min(100, (S.xp - prev) / (need - prev) * 100));
  const mh = maxhp(S), hp = Math.max(0, S.hp), per = mh / 6;
  const segs = Array.from({ length: 6 }, (_, i) => `<span class="seg"><span style="width:${Math.max(0, Math.min(1, (hp - i * per) / per)) * 100}%"></span></span>`).join('');
  const conds = Object.keys(S.conditions).map(c => { const [col, icon] = COND_STYLE[c] || ['#9FB0BC', 'star']; return `<span class="chip" style="background:rgba(14,19,26,0.7);border:1px solid ${col}88;color:${col};font-size:11px">${ico(icon, 13, col)}${esc((L().conditions[c] || [c])[0])}</span>`; }).join('');
  const style = variant === 'over' ? 'position:absolute;left:0;right:0;top:0;z-index:4;padding:var(--top) 16px 20px;background:linear-gradient(180deg,rgba(10,14,19,0.94) 0%,rgba(10,14,19,0.6) 75%,rgba(10,14,19,0) 100%)' : 'position:relative;flex-shrink:0;z-index:4;padding:var(--top) 16px 10px;background:#0E131A;border-bottom:1px solid #2A2418;box-shadow:0 6px 18px rgba(0,0,0,0.35)';
  return `<header class="hud" style="${style}"><div style="display:flex;align-items:center;gap:12px">
    <button id="hAvatar" aria-label="${ui('openHero')}" style="position:relative;flex-shrink:0;padding:0;border:0;background:none">${faceSlot(S.race, 46, 9, 'Portrait', true)}<span class="gemlv"><span>${S.level}</span></span></button>
    <div style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:5px"><div style="display:flex;align-items:baseline;gap:8px;min-width:0"><span style="font-family:var(--fell);font-size:18px;line-height:1;color:#F3EBDA;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(S.name)}</span><span class="lab" style="font-size:10px;color:#9FB0BC;white-space:nowrap">${ui('lv')} ${S.level} ${esc(L().classes[S.cls].name)}</span></div>
      <div style="display:flex;gap:10px;align-items:center"><div style="flex:1 1 0;display:flex;align-items:center;gap:5px;color:#F0A592">${ico('heart', 13, '#F0A592')}<div style="flex-grow:1;display:flex;gap:2px">${segs}</div><span class="num">${hp}</span></div>
      <div style="flex:1 1 0;display:flex;align-items:center;gap:5px;color:#F2C46E">${ico('star', 13, '#F2C46E')}<span class="bar"><span style="width:${pct}%;background:#E0A040"></span></span><span class="num">${S.xp}</span></div></div></div>
    <div style="flex-shrink:0;display:flex;flex-direction:column;align-items:flex-end;gap:5px"><div style="display:flex;align-items:center;gap:6px">${helpTopicNow() ? `<button class="hbtn" data-help="${helpTopicNow()}" aria-label="${esc(ui('helpHere'))}">${ico('help', 17, '#C9D6DE')}</button>` : ''}<button class="hbtn" id="hMenu" aria-label="${esc(ui('menuW'))}">${ico('cog', 17, '#C9D6DE')}</button>${darkChip(String(S.gold), '#F2C46E', 'rgba(224,160,64,0.12)', 'rgba(224,160,64,0.4)', 'coin')}</div>${S.world ? darkChip(timeLabel(), isNight() ? '#B9A6D6' : '#C9D6DE', 'rgba(14,19,26,0.6)', isNight() ? '#5E4C8E' : '#3A4856', isNight() ? 'moon' : 'sun') : S.act === 2 ? darkChip(ui('nightsLeft', { n: Math.max(0, left) }), '#C9D6DE', 'rgba(14,19,26,0.6)', '#3A4856', 'moon') : darkChip(ui('dayN', { n: S.day || 1 }), '#C9D6DE', 'rgba(14,19,26,0.6)', '#3A4856', 'sun')}</div></div>
    ${conds ? `<div style="display:flex;gap:6px;overflow-x:auto">${conds}</div>` : ''}</header>`;
}
let VIEW = 'story';
function nav() {
  const items = [['story', 'book', ui('story2')], ...(S.world ? [['map', 'map', ui('map')]] : []), ['quests', 'quests', ui('quests')], ['hero', 'hero', ui('hero2')], ['skills', 'skills', ui('skills2')], ['deck', 'deck', ui('deck2')]];
  return `<nav class="nav">${items.map(([id, icon, label]) => { const on = VIEW === id || (id === 'story' && (VIEW === 'market' || VIEW === 'craft' || VIEW === 'stables')) || (id === 'hero' && VIEW === 'recipes'); const col = on ? '#F2C46E' : '#9FB0BC';
    const badge = id === 'skills' && S.talentPts ? S.talentPts : id === 'hero' && S.abilityPts ? S.abilityPts : id === 'quests' ? newQuests().length : 0;
    const fresh = id === 'map' && !(S.flags || {}).map_seen && !on;   // the map is new: a dot until you open it
    return `<button class="navb" data-nav="${id}" style="color:${col}" ${on ? 'aria-current="page"' : ''}>${on ? '<span class="navdia"></span>' : ''}${badge ? `<span class="navbadge">${badge}</span>` : fresh ? `<span class="navnew" aria-label="${esc(ui('newW'))}">${esc(ui('newW'))}</span>` : ''}${ico(icon, 23, col)}<span class="navl">${label}</span></button>`; }).join('')}</nav>`;
}
let LEFT = null;        // the story screen you left for a tab, and how far you had scrolled
const storyScroll = () => $('#scroll') || $('#outbox') || $('.main');
function openView(v) {
  SEL = null;
  if (v === 'story') {
    VIEW = 'story'; if (RESUME) RESUME(); else render();
    const e = storyScroll(); if (LEFT && e && LEFT.screen === SCREEN && LEFT.y) { e.scrollTop = LEFT.y; e.dispatchEvent(new Event('scroll')); }
    LEFT = null; return;
  }
  if (VIEW === 'story') { const e = storyScroll(); LEFT = { screen: SCREEN, y: e ? e.scrollTop : 0 }; }
  if (v === 'map') S.flags.map_seen = true;
  if (v === 'quests') { questFresh = newQuests(); if (questFresh.length) { questTab = 'quests'; questOpen = questFresh[questFresh.length - 1]; } }
  VIEW = v; ({ craft: craftView, recipes: recipesView, market: marketView, stables: stablesView, map: mapView, quests: questsView, hero: heroView, skills: treeView, deck: deckView })[v]();
}
function bindChrome() {
  document.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => openView(b.dataset.nav));
  const av = $('#hAvatar'); if (av) av.onclick = () => openView('hero');
}

// ---------- story screens ----------
// City and road events (chapter 1: ev_, the open world: wv_) get the event card from the design study.
function sceneKind(id, sc) { if (/^(ev|wv)_/.test(id) && /^(City|Road) Event/.test(sc.title || '')) return sc.title.startsWith('Road') ? 'road' : 'city'; return 'scene'; }
// A test in the story is never out of reach either: never above your skill (with what the choice adds) +2 (rules: combat.reach).
// A choice marked noReach keeps its difficulty: a game where you pick how high to aim (data/tavern.js).
function storyDc(c) { if (c.noReach) return c.check[1]; return Math.min(c.check[1], skill(S, c.check[0]) + choiceBonus(c) + R.combat.reach); }
function choiceParts(c) {
  const ok = meets(c); const chips = [];
  if (c.check) chips.push(chip(ui('testChip', { s: sname(c.check[0]), v: skill(S, c.check[0]) + choiceBonus(c), d: storyDc(c) }), 'skill:' + c.check[0], 'deck'));
  if (c.fight) chips.push(chip(ui('fight'), 'bad', 'swords'));
  if (c.cost) chips.push(chip(S.act === 2 ? (c.cost === 1 ? ui('oneNight') : ui('nightsN', { n: c.cost })) : (c.cost === 1 ? ui('oneDay') : ui('daysN', { n: c.cost })), 'cost', S.act === 2 ? 'moon' : 'sun'));
  if (c.time && S.world) chips.push(chip(c.time === 1 ? ui('onePart') : ui('nParts', { n: c.time }), 'cost', 'clock'));
  if (c.main) chips.push(chip(ui('mainStory'), 'gold', 'star'));
  if (c.cooldown && (c.limit || 1) > 1 && ok) chips.push(chip(ui('tryNofM', { n: coolState(coolKey(c)).n + 1, m: c.limit }), 'cost', 'clock'));
  if (!ok) chips.push(cooling(c) ? chip(ui('againOnDay', { n: coolState(coolKey(c)).until }), 'lock', 'clock') : chip(c.day && isNight() && (!c.need || c.need(S)) ? ui('closedNight') : val(c.needTxt, S) || ui('locked'), 'lock', c.day && isNight() ? 'moon' : 'lock'));
  return { ok, chips: chips.join('') };
}
function proseHtml(html, dropcap) {
  const div = document.createElement('div'); div.innerHTML = html;
  const ps = [...div.querySelectorAll('p')];
  if (dropcap && ps[0]) { const p = ps[0]; const tn = (function f(n) { for (const ch of n.childNodes) { if (ch.nodeType === 3 && ch.textContent.trim()) return ch; const r = ch.nodeType === 1 ? f(ch) : null; if (r) return r; } return null; })(p);
    if (tn) { const t = tn.textContent; const i = t.search(/\S/); const letter = t.charAt(i); tn.textContent = t.slice(i + 1); const span = document.createElement('span'); span.className = 'dropcap'; span.textContent = letter; if (tn.parentNode === p) p.insertBefore(span, tn); else tn.parentNode.insertBefore(span, tn); } }
  return div.innerHTML;
}
function render() {
  SCREEN = 'scene:' + S.scene;
  CH = chapter(); VIEW = 'story';
  if ((S.tests || []).length) return showTest();   // you were in the middle of something
  if (S.step) return backToStep();
  if (S.fight) return renderFight();
  if (S.report) return renderReport();
  if (S.world && (S.crew || []).length && S.wagesPaid != null && today(S) > S.wagesPaid) { const w = settleWages(); if (w) S.notes.push(`<p>${esc(w)}</p>`); }
  // The travel log of a journey with a road event: shown once the event is over and you are in town.
  if (S.arrival && !S.fight && !/^(wv_|ev_)|^w_travel$/.test(S.scene || '')) { S.notes = S.notes || []; S.notes.unshift(S.arrival); S.arrival = null; }
  // A search party meets you when you arrive in town, so not on the road: the road event comes first.
  if (S.world && window.EXPED && (S.crew || []).some(m => m.away) && !onTheRoad()) returnParties();
  // News of the night (wages, a wound) waits while you lie in the dark: you read it when you wake up.
  const dark = !!(CH.scenes[S.scene] || {}).dark;
  if (S.notes && S.notes.length && !dark) return showNote();
  reconcile(S);                       // timed conditions run out
  const hurt = condTicks(); if (hurt) { S.notes = S.notes || []; S.notes.push(hurt); }
  if (S.notes && S.notes.length && !dark) return showNote();
  const sc = CH.scenes[S.scene]; const kind = sceneKind(S.scene, sc);
  if (kind !== 'scene') return renderEvent(sc, kind);
  if (sc.end) return renderEnd(sc);
  const list = visibleChoices(sc);
  const when = S.world ? timeLabel() : S.act === 2 ? ui('nightN', { n: S.nights + 1 }) : ui('dayN', { n: S.day || 1 });
  let shieldN = 0;
  const choices = list.map((c, i) => { const { ok, chips } = choiceParts(c); const sk = c.check ? SKILL_STYLE[c.check[0]] : null;
    const kind = ok ? choiceKind(c) : null, act = kind && (ACTION_BADGE[kind] || KIND_BADGE[kind]);
    const badge = act ? `<span class="backbadge actbadge" aria-hidden="true" style="${badgeStyle(act)}">${ico(act[0], 18, act[1], 1.8)}</span>` : kind === '@back' ? `<span class="backbadge" aria-hidden="true">${ico('goback', 18, '#F2C46E', 2)}</span>` : ok ? `<span class="shield" style="width:34px;height:38px">${shieldBadge(34, 38, sk ? sk.badge : c.fight ? FIGHT_COLOUR : PLAIN_COLOUR)}<span class="shn">${++shieldN}</span></span>` : `<span style="flex-shrink:0;width:34px;height:38px;display:flex;align-items:center;justify-content:center">${ico('lock', 20, '#6B6257')}</span>`;
    const lab = act && act[3] ? `<span class="lab" style="font-size:11px;letter-spacing:0.1em;color:${act[2]}">${ui(act[3])}</span>` : act ? '' : c.check ? `<span class="lab" style="font-size:11px;letter-spacing:0.1em;color:${ok ? sk.label : '#5A4F45'}">${c.crew ? esc(H.crewName(S, c.crew)) + ' · ' : ''}${esc(sname(c.check[0]))}${startsQuest(c) ? ' · ' + ui('actQuest') : ''}</span>` : c.fight ? `<span class="lab" style="font-size:11px;letter-spacing:0.1em;color:${ok ? '#8E3524' : '#5A4F45'}">${ui('fight')}</span>` : '';
    return `<button class="choice ${ok ? '' : 'locked'} ${!lab && !chips ? 'plain' : ''} ${kind === '@chapter' ? 'start' : ''}" data-c="${i}" ${ok ? '' : 'disabled'}>${badge}<span style="display:flex;flex-direction:column;gap:5px;min-width:0">${lab}<span style="font-size:15.5px;line-height:1.38;color:#2B2118">${esc(val(c.t, S))}</span>${chips ? `<span style="display:flex;gap:5px;flex-wrap:wrap">${chips}</span>` : ''}</span></button>`; }).join('');
  $('#app').innerHTML = screen(`<div id="sceneart" style="position:absolute;left:0;right:0;top:0;height:${ART_TOP + ART_H}px;overflow:hidden">${slot(artOf(S.scene, sc), 'position:absolute;inset:0;height:100%', null, ART_TOP)}<div style="position:absolute;left:0;right:0;bottom:0;height:100px;background:linear-gradient(180deg,rgba(20,26,34,0) 0%,rgba(20,26,34,0.55) 100%);pointer-events:none"></div></div>
    ${hud('over')}
    <section id="scenebox" style="position:absolute;left:0;right:0;top:${ART_TOP + ART_SHOW}px;bottom:82px;display:flex;flex-direction:column"><div style="flex-shrink:0;filter:drop-shadow(0 -6px 8px rgba(0,0,0,0.35))">${TORN}</div>
      <div style="position:relative;flex-grow:1;min-height:0;background:#EFE6D2;color:#2B2118;box-shadow:inset 0 0 60px rgba(150,110,50,0.28)">${grain(0.4)}
        <div id="scroll" style="position:relative;height:100%;overflow-y:auto;padding:4px 18px 30px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px">
          <div style="display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center"><span class="lab" style="color:#8A5A1A">${S.world ? ui('worldLabel', { t: when }) : ui('chapterLabel', { n: roman(S.chapter), t: when })}</span><h1 class="h1" style="font-size:27px;color:#231A12">${esc(sc.title)}</h1>${divider(150, '#B08A4E')}</div>
          <div class="prose">${proseHtml(val(sc.text, S) + (sc.fatal ? `<p><i>${ui('chooseWisely')}</i></p>` : ''), true)}</div>
          ${sc.order ? orderPanel(sc.order(S)) : ''}
          ${sc.shop ? shopPanel(sc) : ''}
          ${choices}
        </div><div style="position:absolute;left:0;right:0;bottom:0;height:30px;background:linear-gradient(180deg,rgba(239,230,210,0) 0%,#EFE6D2 90%);pointer-events:none"></div></div></section>${nav()}`);
  document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => choose(+b.dataset.c));
  if (sc.order) bindOrder(sc.order(S));
  bindShop(sc);
  bindChrome();
  shrinkArtOnScroll($('#scroll'), $('#sceneart'), $('#scenebox'), ...placeArt($('#sceneart')));
  if (S.pendingLevel > 0) showLevelUp(render);
}
// A puzzle on a story page: put things in the right order (data/peace.js). Tap a thing to place it, tap a place to empty it.
function orderPanel(o) {
  const slots = o.things.map((_, i) => { const x = o.put[i], full = x != null;
    return `<button type="button" class="oslot ${full ? 'full' : ''}" data-unput="${i}" ${full ? '' : 'disabled'} aria-label="${esc(ui('orderPlace', { n: i + 1 }))}: ${full ? esc(o.things[x]) : ui('orderEmpty')}"><span class="on">${i + 1}</span><span>${full ? esc(o.things[x]) : ''}</span></button>`; }).join('');
  const left = o.things.map((t, i) => o.put.includes(i) ? '' : `<button type="button" class="othing" data-put="${i}">${esc(t)}</button>`).join('');
  return `<section class="order" aria-label="${esc(o.title)}"><h2 class="ot">${esc(o.title)}</h2><ul>${o.hints.map(h => `<li>${h}</li>`).join('')}</ul>
    <div class="oslots">${slots}</div><div class="oends" aria-hidden="true"><span>${ui('orderFirst')}</span><span>${ui('orderLast')}</span></div><div class="othings">${left || `<span class="ohelp">${ui('orderFull')}</span>`}</div></section>`;
}
function bindOrder(o) {
  const again = () => { const at = $('#scroll').scrollTop; save(); render(); const s = $('#scroll'); if (s) s.scrollTop = at; };
  document.querySelectorAll('[data-put]').forEach(b => b.onclick = () => { const x = +b.dataset.put; if (o.put.includes(x)) return; const i = [0, 1, 2, 3, 4].find(n => o.put[n] == null); o.put[i] = x; again(); });
  document.querySelectorAll('[data-unput]').forEach(b => b.onclick = () => { o.put[+b.dataset.unput] = null; again(); });
}
// When you scroll the story text down, the picture above it shrinks, so the text gets more room.
// It never shrinks past the top bar. Scrolling back up brings the picture back.
// The text box keeps the same size and only slides (transform). Changing its size while you scroll
// changed how far you could scroll, which made the page jump back and forth near the bottom.
function shrinkArtOnScroll(scroller, art, box, artH, top, frame) {
  if (!scroller || !art || !box) return;
  frame = frame || box;
  const hudEl = document.querySelector('.hud');
  const minTop = Math.min(top, hudEl ? hudEl.offsetHeight + 6 : 130);
  const most = Math.max(0, top - minTop);
  frame.style.top = minTop + 'px';
  // Short texts get just enough room to slide all the way up.
  const short = most - (scroller.scrollHeight - scroller.clientHeight);
  if (short > 0) { const sp = document.createElement('div'); sp.setAttribute('aria-hidden', 'true'); sp.style.cssText = `flex-shrink:0;height:${short}px`; scroller.appendChild(sp); }
  let last = -1;
  const apply = () => {
    const shift = Math.round(Math.max(0, Math.min(scroller.scrollTop, most)));
    if (shift === last) return; last = shift;
    art.style.height = (artH - shift) + 'px';
    box.style.transform = `translateY(${most - shift}px)`;
    const ph = art.querySelector('.ph'); if (ph) ph.style.opacity = String(Math.max(0, 1 - shift / (most || 1) * 1.4));
  };
  if (scroller.__shrink) scroller.removeEventListener('scroll', scroller.__shrink);   // the page is reused: one listener only
  scroller.__shrink = apply; scroller.addEventListener('scroll', apply, { passive: true });
  apply();
}
// Choices that open another screen get their own badge instead of a numbered shield.
// Every choice shows what kind of choice it is. Tests and fights keep their numbered shield; everything else gets an
// icon (and a label, but story and talk go without). See choiceKind; a choice can name its kind with badge: '@rest'.
// starts: 'q_id' marks a choice that starts a quest, or leads to the person who has one. The mark is gone once you have
// the quest. Leave starts out for a surprise: a quest from an event, or one you only find at night.
const KIND_BADGE = { '@quest': ['quest', '#231A12', '#8A4A0E', 'actQuest', '#F2B84B'], '@talk': ['talk', '#E9DCC0', null, null], '@visit': ['pin', '#7FC0C1', '#2E6566', 'actVisit'], '@rest': ['moon', '#A9B6E0', '#4A5A85', 'actRest'],
  '@wait': ['clock', '#A9B6E0', '#4A5A85', 'actWait'], '@crew': ['party', '#9CCB9F', '#3F6B4E', 'actCrew'], '@search': ['flag', '#9CCB9F', '#3F6B4E', 'actSearch'],
  '@learn': ['scroll', '#C7A9E0', '#6B4A85', 'actLearn'], '@game': ['dice', '#F2C46E', '#8A5A1A', 'actGame'], '@wagon': ['cart', '#F2C46E', '#8A5A1A', 'actWagon'],
  '@buy': ['coin', '#F2C46E', '#8A5A1A', 'actBuy'], '@peace': ['peace', '#9CCB9F', '#3F6B4E', 'actPeace'] };
const KIND_SCENE = { w_hire: '@crew', w_exped: '@search', w_exped_site: '@search', w_drink: '@game', w_eye: '@game', w_dice: '@game', w_arm: '@game' };
// A badge is dark with a coloured ring; the start of a quest is the other way round, so that it stands out.
const badgeStyle = b => b[4] ? `background:${b[4]};box-shadow:inset 0 0 0 1.5px #8A5A1A,0 0 10px rgba(224,160,64,0.55)` : `box-shadow:inset 0 0 0 1.5px ${b[1]}`;
// What kind a choice is, for its icon: its own badge, where it goes, or what it says. null = the numbered shield.
const startsQuest = c => !!c.starts && !(S.quests || {})[c.starts];
function choiceKind(c) {
  if (startsQuest(c) && !c.check && !c.fight) return '@quest';
  if (c.badge) return c.badge;
  const go = typeof c.go === 'string' ? c.go : '';
  if (go.startsWith('@') && ACTION_BADGE[go]) return go;
  if (c.check || c.fight) return null;
  if (isBack(c)) return '@back';
  if (KIND_SCENE[go]) return KIND_SCENE[go];
  const t = typeof c.t === 'string' ? c.t : val(c.t, S) || '';
  if (/until morning|Sleep\b|Rest\b|Take a room/i.test(t)) return '@rest';
  if (/until nightfall|^Wait\b/i.test(t)) return '@wait';
  if (/teach you|recipe|blueprint|\blearn\b/i.test(t)) return '@learn';
  if (/\b(cart|wagon)\b/i.test(t) && /\b(Buy|repair)\b/i.test(t)) return '@wagon';
  const hubScene = S.world && chapter().hub && chapter().hub(S);
  if (S.world && S.scene === hubScene && /^w_/.test(go) && !c.txt && !c.fx && !c.cost) return '@visit';
  if (/^(Buy|Haggle|Bid)\b/.test(t)) return '@buy';
  return '@talk';
}
// For How to play: one row per kind of choice, with its icon as it looks on a choice.
// '#test' and '#fight' draw the numbered shield.
function kindRows(rows) { return rows.map(([k, text]) => { const b = ACTION_BADGE[k] || KIND_BADGE[k];
  const badge = k === '@back' ? `<span class="backbadge" style="position:static">${ico('goback', 18, '#F2C46E', 2)}</span>` : k[0] === '#' ? `<span class="shield" style="width:30px;height:34px;flex-shrink:0">${shieldBadge(30, 34, k === '#fight' ? FIGHT_COLOUR : SKILL_STYLE.lore.badge)}<span class="shn">1</span></span>` : `<span class="backbadge actbadge" style="position:static;${badgeStyle(b)}">${ico(b[0], 18, b[1], 1.8)}</span>`;
  return `<div style="display:flex;align-items:center;gap:10px;margin:6px 0">${badge}<span>${text}</span></div>`; }).join(''); }
// (H.kindNames, for the tests: every kind a badge exists for)
const ACTION_BADGE = { '@chapter': ['book', '#A9E0DF', '#A9E0DF', 'actChapter'], '@map': ['map', '#7FC0C1', '#2E6566', 'actTravel'], '@market': ['coin', '#F2C46E', '#8A5A1A', 'actTrade'], '@shop': ['coin', '#F2C46E', '#8A5A1A', 'actShop'], '@craft': ['flame', '#F0A592', '#8E3524', 'actCraft'] };
function roman(n) { return ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][n] || String(n); }
function renderEvent(sc, kind) {
  SCREEN = 'event:' + S.scene;
  const P = kind === 'road' ? { bg: 'radial-gradient(ellipse at 50% 30%,#2E3424 0%,#141A22 65%)', frame: 'linear-gradient(160deg,#5A4A2E 0%,#3A3020 60%,#4A3C26 100%)', c: '#5A6B2E', icon: 'map' } : { bg: 'radial-gradient(ellipse at 50% 30%,#23364A 0%,#141A22 65%)', frame: 'linear-gradient(160deg,#3A4A5C 0%,#1E2A35 60%,#2C3A47 100%)', c: '#2E4A66', icon: 'flag' };
  const list = visibleChoices(sc); const letters = 'ABCDE';
  const title = sc.title.replace(/^(City|Road) Event: /, '');
  const opts = list.map((c, i) => { const { ok, chips } = choiceParts(c);
    return `<button class="evopt ${chips ? '' : 'plain'}" data-c="${i}" ${ok ? '' : 'disabled'} style="${ok ? '' : 'opacity:0.62;border-style:dashed'}"><span class="evl">${letters[i]}</span><span style="display:flex;flex-direction:column;gap:4px"><span style="font-size:15px;line-height:1.38;color:#2B2118">${esc(val(c.t, S))}</span>${chips ? `<span style="display:flex;gap:5px;flex-wrap:wrap">${chips}</span>` : ''}</span></button>`; }).join('');
  $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:10px;overflow-y:auto">
    <div style="position:relative;border-radius:18px;padding:10px;background:${P.frame};box-shadow:0 20px 40px rgba(0,0,0,0.6),inset 0 0 0 1px rgba(255,255,255,0.15);flex-shrink:0">
      <div style="position:relative;border-radius:12px;overflow:hidden;background:#EFE6D2;box-shadow:inset 0 0 0 2px ${P.c},inset 0 0 0 5px #EFE6D2,inset 0 0 0 6px ${P.c}">${grain(0.42)}
        <div style="position:relative;display:flex;align-items:center;justify-content:space-between;padding:12px 14px 8px"><span style="display:flex;align-items:center;gap:8px">${ico(P.icon, 18, P.c)}<span class="lab" style="font-size:12px;color:${P.c}">${ui(kind === 'road' ? 'roadEvent' : 'cityEvent')}</span></span><span style="width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:${P.c};color:#FFF4DE;font-family:var(--fell);font-size:18px;box-shadow:inset 0 0 0 2px rgba(255,255,255,0.35)">${String(S.seenEvents || 1).padStart(2, '0')}</span></div>
        <div style="position:relative;margin:0 14px;border:2px solid ${P.c};border-radius:6px;overflow:hidden">${slot(artOf(S.scene, sc), 'width:100%;height:170px')}</div>
        <div style="position:relative;padding:12px 18px 6px;display:flex;flex-direction:column;gap:8px;color:#2B2118"><div style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:4px"><h1 class="h1" style="font-size:24px;color:#231A12">${esc(title)}</h1>${divider(130, '#B08A4E')}</div><div class="prose ev">${val(sc.text, S)}</div></div>
        <div style="position:relative;padding:6px 14px 16px;display:flex;flex-direction:column;gap:8px">${opts}</div></div></div>
    <p style="margin:0;text-align:center;font-size:13px;color:#9FB0BC;font-style:italic">${ui('eventHint')}</p></main>${nav()}`, P.bg);
  document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => choose(+b.dataset.c));
  bindChrome();
}
// News waits in S.notes until you have read it.
function showNote() { S.inter = S.notes[0]; S.interChanges = []; save(); renderInter(() => { S.notes.shift(); save(); render(); }); }
function renderInter(next) {
  SCREEN = 'outcome:' + S.scene;
  VIEW = 'story'; RESUME = () => renderInter(next);
  const sc = chapter().scenes[S.scene]; const lc = S.lastCheck; const ch = S.interChanges || [];
  const title = sc.title.replace(/^(City|Road) Event: /, '');
  const chipsHtml = ch.map(([t, s, ref]) => chip(s, t === 'bad' ? 'bad' : 'good', null, ref)).join('');
  $('#app').innerHTML = screen(`<div id="outart" style="position:absolute;left:0;right:0;top:0;height:${ART_TOP + ART_H}px;overflow:hidden">${slot(artOf(S.scene, sc), 'position:absolute;inset:0;height:100%', null, ART_TOP)}<div style="position:absolute;left:0;right:0;bottom:0;height:130px;background:linear-gradient(180deg,rgba(20,26,34,0) 0%,#141A22 100%)"></div></div>
    ${hud('over')}
    <div id="outclip" style="position:absolute;left:16px;right:16px;top:${ART_TOP + ART_SHOW}px;bottom:100px;overflow:hidden">
    <div id="outbox" style="position:absolute;left:0;right:0;top:0;bottom:0;display:flex;flex-direction:column;gap:12px;overflow-y:auto;padding-bottom:4px">
      ${lc ? `<div style="align-self:center;position:relative;z-index:2;margin-bottom:-34px;flex-shrink:0">${sealOk(lc.ok)}</div>` : ''}
      ${parchment(`<div style="display:flex;flex-direction:column;align-items:center;gap:4px;padding-top:${lc ? 26 : 4}px;text-align:center">${lc ? `<span class="lab" style="color:${lc.ok ? '#2E6566' : '#8E3524'}">${esc(sname(lc.skill))} ${ui('test')} · ${lc.ok ? ui('success').toLowerCase() : ui('failure').toLowerCase()}</span>` : ''}<h1 class="h1" style="font-size:28px;color:#231A12">${esc(title)}</h1>${divider(150, '#B08A4E')}</div>
        <div class="prose out"><p>${S.inter}</p></div>
        ${ch.length ? `<div style="height:1px;background:#D9C9A3;margin:4px 0"></div><span class="lab" style="color:#8A5A1A">${ui('whatChanged')}</span><div style="display:flex;flex-wrap:wrap;gap:6px">${chipsHtml}</div>` : ''}`, 'padding:14px 18px 18px;flex-shrink:0')}
    </div></div>
    <div style="position:absolute;left:16px;right:16px;bottom:100px;z-index:3">${goldBtn(ui('continueBtn'), 'cont')}</div>${nav()}`);
  $('#cont').onclick = () => { RESUME = null; S.inter = null; S.lastCheck = null; levelGate(next); };
  bindChrome();
  shrinkArtOnScroll($('#outbox'), $('#outart'), $('#outbox'), ...placeArt($('#outart')), $('#outclip'));
}
function repLabel(v) { const k = v <= -3 ? '-2' : v < 0 ? '-1' : v < 2 ? '0' : v < 4 ? '1' : '2'; return L().ui.rep[k]; }
function renderEnd(sc) {
  // Where the story goes after this ending: 'world' (chapter 1), a scene (the failsafe while the next chapter is
  // still being written: back to the Rimewild with your hero), or nowhere (a new tale).
  const nx = val(sc.next, S);
  SCREEN = 'end:' + S.scene;
  if (!nx && !S.passed) S.passed = Object.assign({ title: String(sc.title).replace(/^Ending: /, ''), chapter: sc.chapterNo || S.chapter, day: S.world ? S.time.day : (S.day || 1) }, sc.passed);
  const st = S.stats || {}; const out = S.flags.outcome || sc.title;
  const stars = { 'The True Light': 4, 'Light Without Answers': 3, 'A Bitter Flame': 2, 'The Frost Lord': 2, 'The Pale Silence': 1 }[out] || 2;
  const echoes = (chapter().echoes || []).filter(e => e.when(S)).slice(0, 4);
  const gained = S.gold - (st.goldStart != null ? st.goldStart : S.gold);
  const done = Object.keys(S.quests || {}).filter(k => S.quests[k] === 'done').length;
  snapChapter(sc.chapterNo || S.chapter, sc.chapterTitle || CH.title || sc.title, out, stars); save(); if (S.passed) layToRest(S);
  $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:14px;overflow-y:auto">
    <div style="display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center"><span class="lab" style="color:#F2C46E">${ui('chapterComplete', { n: roman(sc.chapterNo || S.chapter) })}</span><h1 class="h1" style="font-size:32px;color:#F3EBDA">${esc(sc.chapterTitle || CH.title || sc.title)}</h1>${divider(170, '#C99A4A')}</div>
    <div style="display:flex;align-items:center;justify-content:center;gap:14px">${medal(esc(out.replace(/^The /, '').charAt(0)))}<div style="display:flex;flex-direction:column;gap:4px"><span class="lab" style="font-size:10px;color:#C9A56A">${ui('yourVerdict')}</span><span style="font-family:var(--fell);font-size:22px;line-height:1.05;color:#F3EBDA;max-width:170px">${esc(out)}</span><span style="display:flex;gap:3px">${[1, 2, 3, 4].map(i => ico('star', 18, i <= stars ? '#E0A040' : '#3A4856')).join('')}</span></div></div>
    ${parchment(`<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px">${[[S.day || 1, ui('days')], [(gained >= 0 ? '+' : '') + gained, ui('crownsW')], [`${st.passed || 0}/${st.tests || 0}`, ui('tests')], [(chapter().clues || []).filter(k => S.flags[k]).length, ui('cluesWord')]].map(([v, l]) => `<div style="display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 4px;border-radius:10px;background:rgba(214,196,158,0.45)"><span style="font-family:var(--fell);font-size:24px;line-height:1;color:#231A12">${esc(String(v))}</span><span class="lab" style="font-size:9px;color:#6A5440">${l}</span></div>`).join('')}</div>
      ${echoes.length ? `<span class="lab" style="color:#8A5A1A">${ui('echoes')}</span>${echoes.map(e => `<span style="font-size:14.5px;line-height:1.4"><span style="color:#8A5A1A">◆</span> ${esc(e.text)}</span>`).join('')}` : ''}
      <span class="lab" style="color:#8A5A1A">${ui('rewards')}</span><div style="display:flex;flex-wrap:wrap;gap:6px">${chip(ui('levelN', { n: S.level }), 'reward', 'star')}${chip(ui('tasksDone', { n: done }), 'reward', 'scroll')}${S.flags.rurik_friend ? chip(L().items.brass_compass[0], 'reward', 'compass', 'item:brass_compass') : ''}${S.items.watch_badge ? chip(iname('watch_badge'), 'reward', 'shield', 'item:watch_badge') : ''}</div>
      <span class="lab" style="color:#8A5A1A">${ui('reputation')}</span><div style="display:flex;flex-wrap:wrap;gap:6px">${metFactions().map(f => chip(`${L().ui.factions[f]}: ${repLabel(S.rep[f])}`, S.rep[f] < 0 ? 'bad' : S.rep[f] >= 2 ? 'good' : 'reward')).join('')}</div>`, 'padding:14px 16px')}
    <div class="prose dark">${val(sc.text, S)}</div>
    ${nx ? '' : `<p style="margin:0;text-align:center;font-size:13px;color:#9FB0BC;font-style:italic">${ui('endingsHint')} ${ui('staysWithYou', { n: esc(S.name) })}</p>`}${nx && nx !== 'world' ? `<p style="margin:0;text-align:center;font-size:13px;color:#9FB0BC;font-style:italic">${ui('notWrittenYet')}</p>` : ''}<div style="margin-top:auto;display:flex;flex-direction:column;gap:10px">${nx === 'world' ? goldBtn(ui('toGreyhold'), 'toworld', 'map') : nx ? goldBtn(ui('backToWild'), 'endback', 'map') : goldBtn(ui('newTale'), 'restart')}</div></main>${nav()}`);
  const rs = $('#restart'); if (rs) rs.onclick = title;   // your hero stays on the home screen, in grey
  const tw = $('#toworld'); if (tw) tw.onclick = enterWorld;
  const eb = $('#endback'); if (eb) eb.onclick = () => go(nx);
  bindChrome();
}

// ---------- tooltips ----------
// Anything you can select that has more to tell (items, skills, abilities, cards) opens a card
// right under it, with a small arrow pointing at it. Tap again or ✕ to close.
let SEL = null;                       // what is selected on this screen, e.g. 'pack:healing_draught'
function tipCard(inner, label) {
  return `<div class="itempop" id="pop" role="dialog" aria-label="${esc(label || '')}"><span class="itemarrow" id="poparrow"></span>${parchment(`<div style="display:flex;align-items:flex-start;gap:10px"><div style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:4px">${inner}</div><button id="popclose" aria-label="${ui('close')}" style="width:30px;height:30px;border:0;background:none;color:#8A5A1A;font-size:15px;flex-shrink:0">✕</button></div>`, 'padding:12px 12px 12px 14px')}</div>`;
}
function placePop() {
  const pop = $('#pop'); if (!pop || !SEL) return;
  const anchor = document.querySelector(`[data-sel="${SEL}"]`); if (!anchor) return;
  const box = pop.parentElement.getBoundingClientRect(), t = anchor.getBoundingClientRect();
  pop.style.top = (t.bottom - box.top + 10) + 'px';
  $('#poparrow').style.left = Math.max(10, Math.min(box.width - 26, t.left - box.left + t.width / 2 - 8)) + 'px';
  const main = $('.main'); if (!main) return;
  const pb = pop.getBoundingClientRect(), mb = main.getBoundingClientRect();
  if (pb.bottom > mb.bottom) main.scrollTop += pb.bottom - mb.bottom + 12;
}
function bindSel(redraw) {
  document.querySelectorAll('[data-sel]').forEach(b => b.onclick = () => { SEL = SEL === b.dataset.sel ? null : b.dataset.sel; redraw(); });
  const c = $('#popclose'); if (c) c.onclick = () => { SEL = null; redraw(); };
  placePop();
}
const tipLab = (t, colour) => `<span class="lab" style="font-size:10px;color:${colour || '#8A5A1A'}">${t}</span>`;
const tipName = t => `<span style="font-family:var(--fell);font-size:19px;line-height:1.1;color:#231A12">${t}</span>`;
const tipText = t => `<span style="font-size:13.5px;line-height:1.4;color:#5A4632">${t}</span>`;
// ---------- what is this? ----------
// Wherever an item, a material or a trade good is shown and tapping it does nothing else, it carries data-info
// ('item:lockpicks', 'mat:furs', 'good:wine') and opens this card: picture, kind, name, and what it does.
const placeNames = ps => ps.map(p => W().places[p].name).join(', ') || '—';
function infoText(ref) {
  const [t, k] = ref.split(':');
  if (t === 'item') { const it = R.items[k] || {}; return `${tipLab(`${itemKind(k)}${it.slot ? ' · ' + ui('slot_' + it.slot) : ''}`)}${tipName(esc(iname(k)))}${tipText(esc(idesc(k)))}`; }
  if (t === 'mat') { const n = (S && S.mats || {})[k] || 0, uses = S && S.perks ? Object.keys(CR().recipes).filter(r => CR().recipes[r].needs[k] && knows(S, r)).map(recipeName) : [];
    return `${tipLab(`${ui(CR().mats[k].rare ? 'rareMat' : 'material')}${n ? ` · ×${n}` : ''}`)}${tipName(esc(mname(k)))}${tipText(esc(mdesc(k)))}${tipText(`${ui('foundW')}: ${esc(whereToGet(k) || '—')}`)}${S.perks.includes('assay') ? tipText(`${ui('worthW')}: ${ui('payN', { n: matSalePrice(k) })}`) : ''}${uses.length ? tipText(`${ui('usedIn')}: ${esc(uses.join(', '))}`) : ''}`; }
  const M = T().markets, by = f => placeNames(Object.keys(M).filter(f));
  return `${tipLab(ui('goodsW'))}${tipName(esc(gname(k)))}${tipText(esc(gdesc(k)))}${tipText(`${ui('madeIn')}: ${esc(by(p => M[p].makes[k] != null))}<br>${ui('wantedIn')}: ${esc(by(p => M[p].wants.includes(k)))}`)}`;
}
const refIcon = ref => { const [t, k] = ref.split(':'); return t === 'item' ? itemIcon(k) : (t === 'mat' ? CR().mats[k] : T().goods[k]).icon; };
function closeInfo() { const o = $('#info'); if (!o) return false; const b = o.from; o.remove(); if (b && b.isConnected) b.focus({ preventScroll: true }); return true; }
function openInfo(ref, from) {
  closeInfo(); const host = document.querySelector('#app .screen') || $('#app'), src = refPic(ref), o = document.createElement('div');
  o.id = 'info'; o.className = 'infoback'; o.from = from;
  o.innerHTML = `<div class="infocard" role="dialog" aria-modal="true" aria-label="${esc(ui('whatIsThis'))}">${parchment(`<div style="display:flex;align-items:flex-start;gap:12px"><span class="infopic">${src ? picImg(src, 88) : ico(refIcon(ref), 30, '#EDE3CC')}</span><div style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:4px">${infoText(ref)}</div><button type="button" id="infoclose" aria-label="${ui('close')}">✕</button></div>`, 'padding:14px 12px 14px 14px')}</div>`;
  host.appendChild(o); $('#infoclose').focus({ preventScroll: true });
}
document.addEventListener('click', e => {
  if (!e.target.closest) return;
  if ($('#info')) { if (!e.target.closest('.infocard') || e.target.closest('#infoclose')) { e.preventDefault(); e.stopPropagation(); closeInfo(); } return; }
  const t = e.target.closest('[data-info]'); if (!t) return;
  e.preventDefault(); e.stopPropagation(); openInfo(t.dataset.info, t);
}, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && closeInfo()) { e.preventDefault(); e.stopPropagation(); } }, true);
function tabs(list, current, attr) {
  return `<div role="tablist" class="tabs">${list.map(([id, label, extra, icon]) => { const on = id === current;
    return `<button role="tab" aria-selected="${on}" data-${attr}="${id}" class="tab ${on ? 'on' : ''}">${icon ? ico(icon, 16, on ? '#1B1208' : '#B9C6CF') : ''}${label}${extra != null ? `<span class="tabcount">${extra}</span>` : ''}</button>`; }).join('')}</div>`;
}

function section(label, inner, extra) { return `<section style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;align-items:center;gap:10px"><span class="lab" style="color:#C9A56A">${label}</span><span style="flex-grow:1;height:1px;background:linear-gradient(90deg,rgba(201,154,74,0.5),rgba(201,154,74,0))"></span>${extra || ''}</div>${inner}</section>`; }

// ---------- hero: Gear and Pack ----------
let heroTab = 'gear', packFilter = 'all';
const GEAR_SLOTS = { left: [['head', 'hood'], ['body', 'armour'], ['main', 'sword'], ['hands', 'glove']], right: [['neck', 'amulet'], ['trinket', 'gem'], ['off', 'shield'], ['feet', 'boot']] };
const ITEM_ICON = { miners_pie: 'flame', frost_salve: 'flask', silver_blade: 'sword', fur_cloak: 'hood', tide_amulet: 'amulet', wreckers_ledger: 'scroll', blue_shard: 'diamondgem', fish_stew: 'flame', smoked_whale: 'fish', mulled_wine: 'flask', lockpicks: 'lock', iron_spikes: 'hammer', hunters_snare: 'leaf', frostward_charm: 'diamondgem', rune_of_light: 'star', sea_chart: 'map', black_shell: 'fish', ice_feather: 'leaf', sparkstone: 'diamondgem', spark_shard: 'diamondgem', brass_compass: 'compass', cloudberry_cask: 'flask', watch_badge: 'shield', signet_ring: 'gem' };
function itemIcon(k) { const it = R.items[k] || {}; return ITEM_ICON[String(k).split('~')[0]] || (it.kind === 'use' ? (k === 'smokebomb' ? 'run' : k === 'firepot' ? 'flame' : 'flask') : it.kind === 'tool' ? 'hammer' : it.kind === 'gear' ? ({ body: 'armour', head: 'hood', hands: 'glove', feet: 'boot', off: 'shield', neck: 'amulet', trinket: 'gem' }[it.slot] || (it.bow ? 'eye' : 'sword')) : 'scroll'); }
// The picture of an item, a material or a trade good; as long as it has none, its icon. Every screen uses these.
const baseOf = k => String(k).split('~')[0];   // an item's quality variant ('silver_blade~rare') has the picture of the thing itself
const refPic = ref => { const [t, k] = ref.split(':'); return (window.IMAGES || {})[t === 'item' ? 'item_' + baseOf(k) : t === 'mat' ? (CR().mats[k] || {}).img : (T().goods[k] || {}).img]; };
const picImg = (src, pct) => `<img src="${esc(src)}" alt="" style="width:${pct || 80}%;height:${pct || 80}%;object-fit:contain;display:block">`;
const itemPic = (k, size, col, pct) => { const src = refPic('item:' + k); return src ? picImg(src, pct) : ico(itemIcon(k), size || 24, col || '#EDE3CC'); };
const matPic = (m, size, pct) => { const src = refPic('mat:' + m); return src ? picImg(src, pct || 86) : ico(CR().mats[m].icon, size || 26, '#EDE3CC'); };
function itemColour(k) { const it = R.items[k] || {}; if (it.quality && window.CRAFT) return CR().quality.colour[it.quality]; return it.kind === 'use' ? '#5E9A9B' : it.kind === 'gear' || it.kind === 'tool' ? '#7D8C97' : '#8C7BB8'; }
const itemKind = k => { const it = R.items[k] || {}; return (it.quality ? ui('q_' + it.quality) + ' ' : '') + ui('kind_' + (it.kind || 'key')); };
function heroView() {
  if (S.world && heroTab === 'mats') heroTab = 'caravan';   // in the open world your materials are the supplies on your cart
  SCREEN = 'hero:' + heroTab;
  VIEW = 'hero';
  const head = tabs([['gear', ui('gear'), null, 'armour'], ['pack', ui('pack'), null, 'pack'], ...(S.world ? [['caravan', ui('caravanW'), null, 'cart']] : [['mats', ui('materials'), null, 'bag']])], heroTab, 'htab');
  KVSHEET = '';
  const body = heroTab === 'gear' ? gearTab() : heroTab === 'mats' ? matsTab() : heroTab === 'caravan' ? caravanTab() : packTab();
  $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:12px">${head}${heroTab === 'caravan' ? coach('caravan') : heroTab === 'gear' ? coach('gear') : ''}${body}</main>${KVSHEET}${nav()}`, 'radial-gradient(ellipse at 50% 30%,#22303C 0%,#141A22 60%)');
  document.querySelectorAll('[data-htab]').forEach(b => b.onclick = () => { heroTab = b.dataset.htab; SEL = null; heroView(); });
  document.querySelectorAll('[data-pf]').forEach(b => b.onclick = () => { packFilter = b.dataset.pf; SEL = null; heroView(); });
  const act = $('#tipact'); if (act) act.onclick = () => itemAction(act.dataset.act);
  const dr = $('#tipdrop'); if (dr) dr.onclick = () => itemAction('drop');
  const ap = $('#tipapart'); if (ap) ap.onclick = () => takeApart(SEL.slice(5));
  const rd = $('#tipread'); if (rd) rd.onclick = () => readBlueprint(SEL.slice(5));
  bindCaravan();
  const ob = $('#openbook'); if (ob) ob.onclick = () => { CR_FROM = 'hero'; BOOK_OPEN = null; openView('recipes'); };
  bindSel(heroView); bindChrome();
}
// Can this be thrown away? Story items (keep) never; others only when nothing in this chapter asks for them.
let DROPPING = null;
function itemNeed(k) {
  if ((R.items[k] || {}).keep) return 'keep';
  if ((R.items[k] || {}).kind !== 'key') return null;
  // A story file says it in words (item.brass_compass); what is still code, in code ('brass_compass').
  const code = new RegExp("['\"]" + k + "['\"]"), words = new RegExp(`\\bitem\\.${k}\\b`), C = chapter(), said = f => window.STORY_LANGUAGE.told(f);
  const uses = f => typeof f === 'function' && (said(f) ? words.test(JSON.stringify(said(f).x) || '') : code.test(f.toString()));
  for (const id in C.scenes) for (const c of C.scenes[id].choices || []) if ([c.show, c.need, c.bonus].some(uses) && !(c.once && S.flags[c.once])) return 'quest';
  for (const id in C.quests || {}) if ((C.quests[id].steps || []).some(st => uses(st[1])) && (S.quests || {})[id] === 'active') return 'quest';
  return null;
}
function itemAction(a) {
  const [where, k] = SEL.split(':'); const it = R.items[k] || {};
  if (a === 'use') { useItem(k); if (!S.items[k]) SEL = null; }
  if (a === 'equip') {
    // Two hands: a bow, a staff or a great axe leave no hand for a shield, and the other way round.
    if (it.slot === 'off' && (R.items[S.gear.main] || {}).twoHanded) { PACKMSG = ui('needsHand', { w: iname(S.gear.main) }); return heroView(); }
    if (it.twoHanded && S.gear.off) { H.give(S, S.gear.off); delete S.gear.off; }
    const old = S.gear[it.slot]; S.gear[it.slot] = k; H.take(S, k); if (old) H.give(S, old); SEL = null; }
  if (a === 'unequip') { const s = where.replace('gear', '') || Object.keys(S.gear).find(x => S.gear[x] === k); delete S.gear[s]; H.give(S, k); SEL = null; }
  if (a === 'raise') { if (S.abilityPts > 0 && S.skills[k] < R.maxSkill) { S.skills[k]++; S.abilityPts--; } }
  if (a === 'openpack') { heroTab = 'pack'; SEL = null; }
  if (a === 'drop') { if (DROPPING === k) { H.take(S, k, S.items[k] || 1); DROPPING = null; SEL = null; } else DROPPING = k; }
  if (a !== 'drop') DROPPING = null;
  reconcile(S); save(); heroView();
}
// ---------- hero: what your gear and skills add up to ----------
// The combat numbers on the Gear page, each with where it comes from (tap for the sources).
function heroStats() {
  const cls = R.classes[S.cls] || {}, gearOf = f => Object.keys(S.gear || {}).map(sl => [S.gear[sl], (R.items[S.gear[sl]] || {})]).filter(([, it]) => f(it));
  const hpSrc = [[ui('srcClass', { c: L().classes[S.cls].name }), cls.hp]]; if (S.level > 1) hpSrc.push([ui('srcLevels', { n: S.level - 1 }), (S.level - 1) * 2]);
  const rest = S.baseHp - cls.hp - (S.level - 1) * 2; if (rest) hpSrc.push([ui('srcFolk'), rest]);
  S.perks.forEach(p => { const m = ((R.perks[p] || {}).fx || {}).maxhp; if (m) hpSrc.push([pname(p), m]); });
  for (const c in S.conditions) { const m = (R.conditions[c] || {}).maxhp; if (m) hpSrc.push([(L().conditions[c] || [c])[0], m]); }
  const arm = gearOf(it => it.armour).map(([k, it]) => [iname(k), it.armour]); passiveFrom(S, 'dmgReduce').forEach(n => arm.push([n, passive(S, 'dmgReduce')]));
  const wpn = []; const main = (R.items[(S.gear || {}).main] || {}); if (main.weaponDmg) wpn.push([iname(S.gear.main), main.weaponDmg]); passiveFrom(S, 'weaponDmg').forEach(n => wpn.push([n, passive(S, 'weaponDmg')]));
  const best = Math.max(...R.combat.you.map(k => skill(S, k, true)));
  const sum = l => l.reduce((n, x) => n + x[1], 0);
  return [
    { id: 'hp', icon: 'heart', label: ui('statHealth'), value: maxhp(S), src: hpSrc, note: '' },
    { id: 'armour', icon: 'shield', label: ui('statArmour'), value: sum(arm), src: arm, note: ui('statArmourNote') },
    { id: 'weapon', icon: 'swords', label: ui('statWeapon'), value: '+' + sum(wpn), src: wpn, note: ui('statWeaponNote') },
    { id: 'init', icon: 'clock', label: ui('statInit'), value: `${Math.max(1, 1 - best)}–${R.combat.die - best}`, src: [], note: ui('statInitNote', { d: R.combat.die, b: best, k: sname(R.combat.you.reduce((a, k) => skill(S, k, true) > skill(S, a, true) ? k : a)), you: R.combat.you.map(k => `${sname(k)} ${skill(S, k, true)}`).join(', '), lo: Math.max(1, 1 - best), hi: R.combat.die - best }) }
  ];
}
// Your attacks outside a fight: the basic one of your class and those your talents give, with what they do now.
function heroAttacks() {
  const own = (R.classes[S.cls] || {}).strike, ids = [own && R.actions['attack_' + S.cls] && skill(S, own, true) > skill(S, 'arms', true) ? 'attack_' + S.cls : 'attack'];
  const from = {};   // an attack from a talent carries the talent's name (Ember Breath, not ember_breath)
  S.perks.forEach(p => { const a = ((R.perks[p] || {}).fx || {}).action; if (a && R.actions[a] && !ids.includes(a)) { ids.push(a); from[a] = p; } });
  return ids.map(id => { const a = Object.assign({ id, perk: from[id] }, R.actions[id]); const extra = [];
    let d = a.dmg || 0;
    if (a.weapon) { const w = (R.items[(S.gear || {}).main] || {}).weaponDmg || 0, pw = passive(S, 'weaponDmg') || 0; if (w) extra.push([iname(S.gear.main), w]); if (pw) extra.push([passiveFrom(S, 'weaponDmg').join(', '), pw]); d += w + pw; }
    if (a.skill) for (const sl in S.gear) { const it = R.items[S.gear[sl]] || {}; const v = (it.skillDmg || {})[a.skill]; if (v) { extra.push([iname(S.gear[sl]), v]); d += v; } }
    if (a.dmg && !S.fight) talentDmg(a, null).forEach(([k, v]) => { extra.push([passiveFrom(S, k).join(', '), v]); d += v; });
    const tags = [a.uses ? ui('atkUses', { n: a.uses }) : a.firstRound ? ui('atkFirst') : ui('atkEvery')];
    if (a.aoe) tags.push(ui('atkAll')); if (a.stun) tags.push(ui('atkStun')); if (a.safe) tags.push(ui('atkSafe')); if (hpCostOf(a)) tags.push(ui('atkCost', { n: hpCostOf(a) })); if (a.heal) tags.push(ui('atkHeal', { n: a.heal }));
    return { a, d, extra, tags, label: actionLabel(a), sk: a.skill, skv: a.skill ? skill(S, a.skill, true) : null }; });
}
function gearTab() {
  const slotBtn = ([s, icon]) => { const id = S.gear[s]; const key = 'gear' + s + ':' + (id || '');
    const sel = SEL === key; const c = id ? '#E0A040' : '#3A4856';
    return `<button class="gslot ${id ? '' : 'empty'}" data-sel="${key}" aria-expanded="${sel}" aria-label="${esc(ui('slot_' + s))}: ${esc(id ? iname(id) : ui('emptySlot'))}" style="${id ? `border:1.5px solid ${c};box-shadow:inset 0 0 12px ${c}40` : ''}${sel ? ';outline:2px solid #F3EBDA;outline-offset:3px' : ''}">${id ? itemPic(id, 24) : ico(icon, 24, '#4A5A68')}${id ? `<span class="tdia" style="background:${c}"></span>` : ''}</button>`; };
  const abil = R.skills.map(k => { const key = 'abil:' + k, sel = SEL === key, can = S.abilityPts > 0 && S.skills[k] < R.maxSkill;
    return `<button class="abil" data-sel="${key}" aria-expanded="${sel}"><span class="orb44" style="background:radial-gradient(circle at 50% 35%,${SKILL_STYLE[k].orb} 0%,#141A22 95%)${sel ? ';outline:2px solid #F3EBDA;outline-offset:3px' : ''}">${skill(S, k)}${can ? '<span class="abplus">+</span>' : ''}</span><span style="font-family:var(--sc);font-weight:700;font-size:11px;color:#9FB0BC">${esc(sname(k))}</span></button>`; }).join('');
  const conds = Object.keys(S.conditions).map(c => { const [col, icon] = COND_STYLE[c] || ['#9FB0BC', 'star']; return `<div style="display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:10px;background:#18212A;border:1px solid ${col}55">${ico(icon, 20, col)}<span style="flex-grow:1;display:flex;flex-direction:column"><span style="font-family:var(--sc);font-weight:800;font-size:13px;letter-spacing:0.05em;color:${col}">${esc((L().conditions[c] || [c])[0])}</span><span style="font-size:13.5px;color:#B9C6CF">${esc((L().conditions[c] || ['', ''])[1])}</span></span><span class="lab" style="font-size:10px;color:#7D8C97">${c === 'inspired' ? ui('nextTest') : (S.condUntil || {})[c] ? ui('untilDay', { n: S.condUntil[c] }) : ui('untilRest')}</span></div>`; }).join('');
  let tip = '';
  if (SEL && SEL.startsWith('gear')) { const [w, k] = SEL.split(':'); const s = w.replace('gear', '');
    tip = k ? tipCard(`${tipLab(`${itemKind(k)} · ${ui('slot_' + s)}`)}${tipName(esc(iname(k)))}${tipText(esc(idesc(k)))}<div style="margin-top:4px"><button class="btn-dark" id="tipact" data-act="unequip">${ui('unequip')}</button></div>`, iname(k))
      : tipCard(`${tipLab(ui('slot_' + s), '#5A4F45')}${tipName(ui('emptySlot'))}${tipText(ui('emptyHelp'))}<div style="margin-top:4px"><button class="btn-dark" id="tipact" data-act="openpack">${ui('pack')}</button></div>`, ui('emptySlot')); }
  let abTip = '';
  if (SEL && SEL.startsWith('abil:')) { const k = SEL.slice(5), can = S.abilityPts > 0 && S.skills[k] < R.maxSkill;
    abTip = tipCard(`${tipLab(ui('abilities'), SKILL_STYLE[k].label)}${tipName(`${esc(sname(k))} · ${skill(S, k)}`)}${tipText(esc((L().skillDesc || {})[k] || ''))}${tipText(ui('abilityTip', { s: esc(sname(k)) }))}${can ? `<div style="margin-top:4px"><button class="btn-dark" id="tipact" data-act="raise">${ui('raise1')}</button></div>` : ''}`, sname(k)); }
  const stats = heroStats(), atks = heroAttacks();
  let stTip = '';
  if (SEL && SEL.startsWith('stat:')) { const st = stats.find(x => x.id === SEL.slice(5));
    if (st) stTip = tipCard(`${tipLab(ui('statsW'))}${tipName(`${esc(st.label)} · ${esc(String(st.value))}`)}${st.src.length ? tipText(st.src.map(([n, v]) => `${esc(n)}: ${v > 0 ? '+' : ''}${v}`).join('<br>')) : ''}${st.note ? tipText(esc(st.note)) : ''}`, st.label); }
  let atTip = '';
  if (SEL && SEL.startsWith('atk:')) { const at = atks.find(x => x.a.id === SEL.slice(4));
    if (at) atTip = tipCard(`${tipLab(ui('attacksW'))}${tipName(esc(at.label))}${tipText(`${at.sk ? esc(ui('atkTest', { s: sname(at.sk), n: at.skv })) + '<br>' : ''}${at.d ? esc(ui('atkDmgFrom', { n: at.d, b: at.a.dmg || 0 })) + at.extra.map(([n, v]) => `<br>${esc(n)}: +${v}`).join('') : ''}`)}${at.sk ? tipText(esc(ui(at.a.weapon ? 'growWeapon' : 'growSkill', { s: sname(at.sk) }))) : ''}`, at.label); }
  const statRow = `<div style="position:relative"><div class="statgrid" style="grid-template-columns:repeat(${stats.length},minmax(0,1fr))">${stats.map(st => `<button class="statcell" data-sel="stat:${st.id}" aria-expanded="${SEL === 'stat:' + st.id}">${ico(st.icon, 16, '#C9A56A')}<span style="font-family:var(--fell);font-size:20px;line-height:1;color:#F3EBDA">${esc(String(st.value))}</span><span class="lab" style="font-size:9.5px;letter-spacing:0.06em;color:#9FB0BC;text-align:center">${esc(st.label)}</span></button>`).join('')}</div>${stTip}</div>`;
  const atkList = `<div style="position:relative;display:flex;flex-direction:column;gap:8px">${atks.map(at => `<button class="atkrow" data-sel="atk:${at.a.id}" aria-expanded="${SEL === 'atk:' + at.a.id}"><span class="atkic">${ico(ACTION_ICON[at.a.id] || 'bolt', 18, '#F2C46E')}</span><span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:2px;text-align:left"><span style="font-family:var(--fell);font-size:17px;line-height:1.1;color:#F3EBDA">${esc(at.label)}</span><span style="font-size:12.5px;line-height:1.3;color:#B9C6CF">${esc([at.sk ? `${sname(at.sk)} ${at.skv}` : '', at.d ? ui('atkDmg', { n: at.d }) : ''].filter(Boolean).join(' · '))}</span><span style="font-size:11.5px;line-height:1.3;color:#7D8C97">${esc(at.tags.join(' · '))}</span></span>${ico('info', 16, '#7D8C97')}</button>`).join('')}${atTip}</div>`;
  const mh = maxhp(S), need = xpForLevel(S.level + 1), prev = xpForLevel(S.level);
  const pct = S.level >= R.maxLevel ? 100 : (S.xp - prev) / (need - prev) * 100;
  return `<div style="position:relative"><div style="display:flex;justify-content:center;align-items:flex-start;gap:12px">
      <div style="display:flex;flex-direction:column;gap:9px">${GEAR_SLOTS.left.map(slotBtn).join('')}</div>
      <div style="position:relative;width:196px;height:251px;flex-shrink:0;padding:5px;border-radius:98px 98px 14px 14px;background:linear-gradient(180deg,#C99A4A,#7A5A2A);box-shadow:0 12px 30px rgba(0,0,0,0.5)">
        ${figureSlot(S.race, 'width:100%;height:100%;border-radius:93px 93px 10px 10px;background:#2C3A47;align-items:center;padding:16px;box-shadow:inset 0 0 0 2px #0E131A', 10, ui('fullBody', { n: S.name }))}
        <span style="position:absolute;left:50%;top:-9px;width:18px;height:18px;margin-left:-9px;transform:rotate(45deg);background:#E0A040;border:2px solid #0E131A;box-shadow:0 0 12px rgba(224,160,64,0.6)"></span></div>
      <div style="display:flex;flex-direction:column;gap:9px">${GEAR_SLOTS.right.map(slotBtn).join('')}</div></div>${tip}</div>
    <div style="display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center"><div style="font-family:var(--fell);font-size:24px;line-height:1;color:#F3EBDA">${esc(S.name)}</div><div class="lab" style="font-size:11px;letter-spacing:0.1em;color:#C9A56A">${esc(L().races[S.race].name.replace(' (Northfolk)', ''))} · ${esc(L().classes[S.cls].name)} · ${esc(L().backgrounds[S.bg].name)}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:4px">${darkChip(`${Math.max(0, S.hp)}/${mh} ${ui('health')}`, '#F0A592', 'rgba(176,74,52,0.12)', '#B04A3466', 'heart', 11)}${darkChip(`${ui('lv')} ${S.level} · ${S.xp}/${need} xp`, '#F2C46E', 'rgba(224,160,64,0.12)', 'rgba(224,160,64,0.4)', 'star', 11)}</div></div>
    ${conds ? section(ui('conditions'), conds) : ''}
    ${section(ui('statsW'), statRow)}
    ${section(ui('abilities'), `<div style="position:relative"><div class="abgrid">${abil}</div>${abTip}</div>`, S.abilityPts ? darkChip(ui('pointsToSpend', { n: S.abilityPts }), '#1B1208', '#E0A040', '#E0A040', null, 11) : '')}
    ${section(ui('attacksW'), atkList)}`;
}
let PACKMSG = '';
// You mended the cart yourself: the materials and a part of the day are spent, whether it worked or not.
function repaired(ok) { const n = CV().repair.self; for (const m in n) takeMat(S, m, n[m]); if (S.world) passTime(S, 1); if (ok) H.repairCart(S); PACKMSG = ui(ok ? 'repaired' : 'repairFailed'); save(); heroView(); }
// What a thing comes apart into (craften v3, crafting.js: scrap): a weapon or armour from the list, or about half of
// what its recipe needs.
function scrapOf(k) {
  k = String(k).split('~')[0];   // a rare sword comes apart like a sword
  const G = (CR().scrap || {}).gear || {}; if (G[k]) return Object.assign({}, G[k]);
  const r = Object.keys(CR().recipes).find(x => CR().recipes[x].makes === k); if (!r) return {};
  const out = {}, needs = CR().recipes[r].needs; Object.keys(needs).forEach((m, i) => { const n = Math.floor(needs[m] / 2) || (i === 0 ? 1 : 0); if (n) out[m] = n; });
  return out;
}
const canScrap = k => !itemNeed(k) && (Object.keys(scrapOf(k)).length > 0 || (CR().dismantle[k] && !knows(S, CR().dismantle[k])));
function takeApart(k) { tookApart(k, Math.random() < apartChance(S, 'works')); }
// The hidden odds of taking a thing apart (crafting.js: scrap): 'works' or 'learn', with Craft.
const apartChance = (S_, what) => { const P = CR().scrap; return Math.round(Math.min(P[what + 'Most'] ?? 1, (P[what] ?? 1) + (P.perCraft || 0) * Math.max(0, skill(S_, 'craft'))) * 100) / 100; };
H.apartChance = (S_, what) => apartChance(S_, what);
function tookApart(k, ok) {
  const r = CR().dismantle[k], all = scrapOf(k), got = {};
  // Random what you keep: if it comes apart well, each part with the chance keep (at least one); else one part.
  const parts = Object.keys(all).flatMap(m => Array(all[m]).fill(m)), keepP = CR().scrap.keep ?? 1;
  let kept = ok ? parts.filter(() => Math.random() < keepP) : []; if (!kept.length && parts.length) kept = [pickOne(parts)];
  const count = {}; kept.forEach(m => { count[m] = (count[m] || 0) + 1; });
  for (const m in count) { const g = giveMat(S, m, count[m]); if (g) got[m] = g; }
  // Not every thing you take apart shows you how it was made (crafting.js: scrap).
  const learnt = ok && r && !knows(S, r) && Math.random() < apartChance(S, 'learn');
  H.take(S, k); if (learnt) learnRecipe(S, r); else if (r && !knows(S, r)) hearOf(S, r, 'apart', k);   // what you saw stays a rumour
  const mats = listMats(Object.entries(got));
  PACKMSG = (learnt ? ui('learnedApart', { r: recipeName(r) }) : ok && r && !knows(S, r) ? ui('almostApart', { r: recipeName(r) }) : ok ? ui('tookApartOk', { i: iname(k) }) : ui('brokeIt', { i: iname(k) })) + (mats ? ' ' + ui('apartGot', { m: mats }) : '');
  SEL = null; save(); heroView();
}
// A blueprint: a Lore test to understand it. It stays in your Pack until you do.
function readBlueprint(k) { const B = CR().blueprint; showCheck({ k: B.skill, dc: B.dc, bonus: 0, label: iname(k), what: 'read', p: { k } }); }
function readDone(k, ok) {
  const r = (R.items[k] || {}).blueprint;
  if (ok && r) { learnRecipe(S, r); H.take(S, k); PACKMSG = ui('readBlueprint', { r: recipeName(r) }); } else PACKMSG = ui('readFailed');
  SEL = null; save(); heroView();
}
function packTab() {
  const inv = Object.keys(S.items).filter(k => S.items[k] > 0);
  const cat = k => { const kind = (R.items[k] || {}).kind; return kind === 'gear' || kind === 'tool' ? 'gear' : kind === 'use' ? 'use' : 'keep'; };
  const shown = inv.filter(k => packFilter === 'all' || cat(k) === packFilter);
  const used = inv.reduce((n, k) => n + S.items[k], 0), cap = packCap();
  const cells = Math.max(cap, Math.ceil(shown.length / 6) * 6);   // as many places as the Pack holds
  const grid = Array.from({ length: cells }, (_, i) => { const k = shown[i];
    if (!k) return `<span class="pcell empty" aria-hidden="true"></span>`;
    const key = 'pack:' + k, sel = SEL === key, c = itemColour(k);
    const img = (window.IMAGES || {})['item_' + baseOf(k)];
    return `<button class="pcell" data-sel="${key}" aria-expanded="${sel}" aria-label="${esc(iname(k))}${S.items[k] > 1 ? ' ×' + S.items[k] : ''}" style="border:1.5px solid ${c};box-shadow:inset 0 0 12px ${c}40${sel ? ';outline:2px solid #F3EBDA;outline-offset:2px' : ''}">${img ? `<img src="${esc(img)}" alt="" style="width:80%;height:80%;object-fit:contain">` : ico(itemIcon(k), 24, '#EDE3CC')}<span class="pgem" style="background:${c}"></span>${S.items[k] > 1 ? `<span class="pqty">${S.items[k]}</span>` : ''}</button>`; }).join('');
  let tip = '';
  if (SEL && SEL.startsWith('pack:')) { const k = SEL.slice(5), it = R.items[k] || {};
    const need = itemNeed(k), drop = `<button class="btn-dark" id="tipdrop" style="background:none;box-shadow:inset 0 0 0 1px #B9A47C;color:#8A5A1A">${DROPPING === k ? ui('dropSure') : ui('drop')}</button>`;
    const needLine = it.kind === 'key' ? `<span style="display:flex;align-items:center;gap:6px;font-size:13px;color:${need ? '#2E6566' : '#6A5440'}">${ico(need ? 'lock' : 'check', 14, need ? '#2E6566' : '#6A5440')}${ui(need === 'keep' ? 'needKeep' : need ? 'needQuest' : 'needNone')}</span>` : '';
    const usable = it.kind === 'use' && (it.heal || it.cond || it.cures) && !it.dmg && !it.escape, pointless = it.heal && !it.cond && !it.cures && S.hp >= maxhp(S);
    const parts = listMats(Object.entries(scrapOf(k))), bp = it.blueprint && !knows(S, it.blueprint);
    const apart = (canScrap(k) ? `<button class="btn-dark" id="tipapart" style="background:none;box-shadow:inset 0 0 0 1px #B9A47C;color:#8A5A1A">${esc((parts ? ui('takeApartFor', { m: parts }) : ui('takeApart')))}</button>` : '')
      + (bp ? `<button class="btn-dark" id="tipread">${ico('book', 14, '#F2C46E')} ${ui('readIt')}</button>` : '');
    const btn = (usable ? `<button class="btn-dark" id="tipact" data-act="use" ${pointless ? 'disabled style="opacity:0.5"' : ''}>${ui(it.food ? 'eat' : 'drink')}</button>` : '') + apart + (usable ? '' : it.kind === 'gear' && S.gear[it.slot] !== k ? `<button class="btn-dark" id="tipact" data-act="equip">${ui('equip')}</button>` : '');
    tip = tipCard(`${tipLab(`${itemKind(k)}${S.items[k] > 1 ? ' · ×' + S.items[k] : ''}`)}${tipName(esc(iname(k)))}${tipText(esc(idesc(k)))}${needLine}<div style="margin-top:4px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">${btn + (need ? '' : drop)}</div>`, iname(k)); }
  const filters = [['all', ui('all')], ['gear', ui('fGear')], ['use', ui('fUse')], ['keep', ui('fKeep')]];
  const msg = PACKMSG ? `<div class="mdeal">${ico('check', 16, '#A9D6D2')}<span>${esc(PACKMSG)}</span></div>` : ''; PACKMSG = '';
  return `${msg}<div class="filters">${filters.map(([id, l]) => `<button class="filt ${packFilter === id ? 'on' : ''}" aria-pressed="${packFilter === id}" data-pf="${id}">${l}</button>`).join('')}</div>
    <div style="display:flex;align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:5px;font-family:var(--sc);font-weight:700;font-size:12px;color:#A9D6D2">${ico('pack', 14, '#A9D6D2')}${ui('packCap', { a: used, b: cap })}</span><span class="bar" style="height:6px"><span style="width:${Math.min(100, used / cap * 100)}%;background:#5E9A9B"></span></span></div>
    <div style="position:relative"><div class="pgrid six">${grid}</div>${tip}</div>`;
}

// On the road: travelling, or in an event from a road deck (every deck but the city_ ones).
function onTheRoad() {
  if (S.scene === 'w_travel') return true;
  const D = chapter().decks || {};
  return Object.keys(D).some(k => !k.startsWith('city_') && D[k].includes(S.scene));
}
// ---------- vibration and sound (js/device.js), each with its own switch in the menu ----------
const feel = kind => { if (PREFS.vibrate) DEVICE.buzz(kind); };
const hear = name => { if (PREFS.sound) DEVICE.sound(name); };
// You are hit: with the red flash, not before it.
function buzz(dmg) { const hard = Math.min(3, Math.max(1, Math.ceil(dmg / 2))); setTimeout(() => { feel('hit' + hard); hear('hit'); }, 750); }
// Coins: whenever what you carry changes, wherever that happened. Loading another hero is not a payment.
let COINS = null;
function clink() { const now = S.slot + ':' + S.gold; if (COINS !== null && COINS !== now && COINS.split(':')[0] === String(S.slot)) hear('coin'); COINS = now; }
// ---------- quest journal ----------
// questFresh: the tasks that were new when you opened the journal; they keep their label until you leave it.
let questTab = 'quests', questOpen = 'main', questFresh = [];
function newQuests() { const Q = chapter().quests || {}; return (S.questNew || []).filter(k => Q[k] && (S.quests || {})[k] === 'active'); }
function questsView() {
  SCREEN = 'quests:' + questTab;
  VIEW = 'quests';
  const C = chapter(), Q = C.quests || {}, ids = Object.keys(S.quests || {}).filter(k => Q[k]);
  const active = ids.filter(k => S.quests[k] === 'active'), doneQ = ids.filter(k => S.quests[k] === 'done');
  if (!['quests', 'rep', 'achieve'].includes(questTab)) questTab = 'quests';
  if (questTab === 'quests' && (S.questNew || []).length) { S.questNew = []; save(); }
  const got = achievements().filter(a => a.tier > 0).length;
  const head = `<div style="display:flex;flex-direction:column;align-items:center;gap:6px"><h1 class="h1" style="font-size:30px;color:#F3EBDA">${ui('questJournal')}</h1>${divider(160, '#C99A4A')}</div>
    ${tabs([['quests', ui('quests'), active.length + 1], ['rep', ui('tabRep')], ['achieve', ui('tabAchieve'), got]], questTab, 'qtab')}`;
  let body = '';
  // Active quests on top, finished ones below them in the same list.
  if (questTab === 'quests') body = [mainCard(C), ...active.map(k => questCard(k, Q[k]))].join('')
    + (doneQ.length ? `<div style="display:flex;align-items:center;gap:10px;margin-top:6px"><span class="lab" style="color:#7D8C97">${ui('tabDone')} · ${doneQ.length}</span><span style="flex-grow:1;height:1px;background:#2A3440"></span></div>${doneQ.map(k => questCard(k, Q[k], true)).join('')}` : '');
  if (questTab === 'rep') body = `<div style="display:flex;flex-direction:column;gap:16px;padding:4px 2px">${metFactions().map(f => { const v = S.rep[f]; const lbl = repLabel(v); const col = v < 0 ? '#F0A592' : v < 2 ? '#B9C6CF' : '#A9D6D2'; const pos = Math.max(4, Math.min(96, 50 + v * 8));
    return `<div style="display:flex;flex-direction:column;gap:6px"><div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font-family:var(--fell);font-size:18px;color:#F3EBDA">${esc(L().ui.factions[f])}</span><span style="font-family:var(--sc);font-weight:800;font-size:12px;color:${col}">${lbl}</span></div><span style="position:relative;display:block;height:8px;border-radius:4px;background:linear-gradient(90deg,#8E3524 0%,#3A4856 50%,#3F7778 100%)"><span style="position:absolute;left:50%;top:-2px;width:1px;height:12px;background:#C9D6DE"></span><span style="position:absolute;left:calc(${pos}% - 7px);top:-4px;width:14px;height:14px;transform:rotate(45deg);background:#F3EBDA;border:2px solid #141A22;box-sizing:border-box"></span></span><span style="font-size:13.5px;color:#9FB0BC">${esc((L().ui.factionDesc || {})[f] || '')}</span>${shutMarket(f)}</div>`; }).join('')}</div>`;
  if (questTab === 'achieve') body = achieveTab();
  $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:14px">${head}${body}</main>${nav()}`, 'radial-gradient(ellipse at 50% 0%,#1E2A35 0%,#141A22 55%)');
  document.querySelectorAll('[data-qtab]').forEach(b => b.onclick = () => { questTab = b.dataset.qtab; questsView(); });
  document.querySelectorAll('[data-qopen]').forEach(b => b.onclick = () => { questOpen = questOpen === b.dataset.qopen ? null : b.dataset.qopen; questsView(); });
  document.querySelectorAll('[data-recap]').forEach(b => b.onclick = () => renderRecap(+b.dataset.recap));
  bindChrome();
}
// Under Reputation: which market is closed to you, and where you open it again (data/peace.js).
function shutMarket(f) {
  const place = S.world && window.TRADE && Object.keys(T().markets).find(p => T().markets[p].faction === f); if (!place || !tradeClosed(place)) return '';
  return `<span style="display:flex;align-items:center;gap:8px;font-size:14px;color:#F2C46E">${ico('peace', 18, '#9CCB9F', 1.8)}<span>${esc(ui('marketShut', { p: W().places[place].name }))}</span></span>`;
}
// A faction shows under Reputation once you have met it: your standing with it changed, or you have been
// to its home (rules: factionHome). The Watch you meet on your first night in Ysmund. Once met, always shown.
function metFactions() {
  S.met = S.met || {};
  const home = R.factionHome || {};
  R.factions.forEach(f => { if (S.met[f]) return;
    if (f === 'watch' || (S.rep[f] || 0) !== 0 || (home[f] && (S.visited || {})[home[f]] && S.world)) S.met[f] = 1; });
  return R.factions.filter(f => S.met[f]);
}
// Clues belong to a quest (chapter data: clueQuest); the rest belong to the chapter's main quest.
function cluesOf(id) { const C = chapter(); return (C.clues || []).filter(k => S.flags[k] && ((C.clueQuest || {})[k] || 'main') === id); }
// ---------- achievements ----------
const TIER = [['#5B6E7C', ''], ['#B07A4A', 'bronze'], ['#B9C6CF', 'silver'], ['#E0A040', 'gold']];
function achievements() { return (window.ACHIEVEMENTS || { list: [] }).list.map(a => { const n = a.n(S); const tier = a.at.filter(x => n >= x).length; return Object.assign({ cur: n, tier, next: a.at[tier] }, a); }); }
// When a chapter is over, its end page is kept, to look back at in the journal.
function snapChapter(n, title, outcome, stars) { takeSnap(n, title, outcome, stars); chapterBlessing(S); }
function takeSnap(n, title, outcome, stars) {
  S.chapters = S.chapters || []; if (S.chapters.some(c => c.n === n)) return;
  const st = S.stats || {};
  S.chapters.push({ n, title, outcome, stars: stars || 2, level: S.level, day: S.world ? S.time.day : (S.day || 1), tests: st.tests || 0, passed: st.passed || 0, fights: st.fights || 0,
    clues: (chapter().clues || []).filter(k => S.flags[k]).length, quests: Object.values(S.quests || {}).filter(v => v === 'done').length, rep: Object.fromEntries(metFactions().map(f => [f, S.rep[f] || 0])) });   // only the factions you had met
}
H.snapChapter = (S_, n, title, outcome, stars) => snapChapter(n, title, outcome, stars);
function achieveTab() {
  const list = achievements(), G = window.ACHIEVEMENTS.groups, A = L().achievements || {};
  const chapters = (S.chapters || []).map((c, i) => `<button class="qcard" data-recap="${i}" style="display:flex;align-items:center;gap:12px;text-align:left;width:100%">${medal(esc(String(c.outcome).replace(/^The /, '').charAt(0)))}<span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:3px"><span class="lab" style="font-size:11px;color:#C9A56A">${ui('chapterComplete', { n: roman(c.n) })}</span><span style="font-family:var(--fell);font-size:19px;color:#F3EBDA">${esc(c.title)}</span><span style="font-size:13px;color:#9FB0BC">${esc(c.outcome)}</span><span style="display:flex;gap:2px">${[1, 2, 3, 4].map(k => ico('star', 13, k <= c.stars ? '#E0A040' : '#3A4856')).join('')}</span></span>${ico('chev', 18, '#8FA3B0')}</button>`).join('');
  const rows = G.map(g => { const items = list.filter(a => a.group === g);
    return `<div style="display:flex;align-items:center;gap:10px;margin-top:4px"><span class="lab" style="color:#C9A56A">${esc(ui('achGroup_' + g))}</span><span style="flex-grow:1;height:1px;background:#2A3440"></span></div>` + items.map(a => { const [col] = TIER[a.tier], txt = A[a.id] || [a.id, ''];
      const pct = a.next == null ? 100 : Math.round(Math.min(1, a.cur / a.next) * 100);
      return `<div class="achrow ${a.tier ? 'got' : ''}"><span class="achmedal" style="border-color:${col};box-shadow:inset 0 0 10px ${col}55">${ico(a.icon, 20, a.tier ? col : '#5B6E7C')}</span><span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:3px"><span style="display:flex;justify-content:space-between;gap:8px"><span style="font-family:var(--fell);font-size:17px;color:${a.tier ? '#F3EBDA' : '#9FB0BC'}">${esc(txt[0])}</span><span style="display:flex;gap:3px">${[1, 2, 3].map(k => `<span class="achpip" style="background:${k <= a.tier ? TIER[k][0] : '#2C3A47'}"></span>`).join('')}</span></span><span style="font-size:13px;line-height:1.35;color:#9FB0BC">${esc(txt[1].replace('{n}', a.next != null ? a.next : a.at[2]))}</span><span class="crbar"><span style="width:${pct}%"></span></span><span style="font-size:11.5px;color:#7D8C97">${a.next == null ? esc(ui('achDone')) : `${a.cur} / ${a.next}`}</span></span></div>`; }).join(''); }).join('');
  return `${chapters ? `<div style="display:flex;flex-direction:column;gap:8px">${chapters}</div>` : `<p class="empty-note">${ui('noChapters')}</p>`}<div style="display:flex;flex-direction:column;gap:10px">${rows}</div>`;
}
// Look back at a finished chapter: its end page as it was, with a way back to the journal.
function renderRecap(i) {
  const c = (S.chapters || [])[i]; if (!c) return questsView();
  SCREEN = 'recap'; VIEW = 'quests';
  $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:14px;overflow-y:auto">
    <div style="display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center"><span class="lab" style="color:#F2C46E">${ui('chapterComplete', { n: roman(c.n) })}</span><h1 class="h1" style="font-size:32px;color:#F3EBDA">${esc(c.title)}</h1>${divider(170, '#C99A4A')}</div>
    <div style="display:flex;align-items:center;justify-content:center;gap:14px">${medal(esc(String(c.outcome).replace(/^The /, '').charAt(0)))}<div style="display:flex;flex-direction:column;gap:4px"><span class="lab" style="font-size:10px;color:#C9A56A">${ui('yourVerdict')}</span><span style="font-family:var(--fell);font-size:22px;line-height:1.05;color:#F3EBDA;max-width:170px">${esc(c.outcome)}</span><span style="display:flex;gap:3px">${[1, 2, 3, 4].map(k => ico('star', 18, k <= c.stars ? '#E0A040' : '#3A4856')).join('')}</span></div></div>
    ${parchment(`<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px">${[[ui('dayN', { n: c.day }), ui('days')], [ui('levelN', { n: c.level }), ui('lvW')], [`${c.passed}/${c.tests}`, ui('tests')], [c.clues, ui('cluesWord')]].map(([v, l]) => `<div style="display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 4px;border-radius:10px;background:rgba(214,196,158,0.45)"><span style="font-family:var(--fell);font-size:17px;line-height:1.1;color:#2B2118;text-align:center">${esc(String(v))}</span><span class="lab" style="font-size:10px;color:#8A5A1A">${l}</span></div>`).join('')}</div>
      <span class="lab" style="color:#8A5A1A">${ui('reputation')}</span><div style="display:flex;flex-wrap:wrap;gap:6px">${metFactions().filter(f => c.rep[f] != null).map(f => chip(`${L().ui.factions[f]}: ${repLabel(c.rep[f])}`, c.rep[f] < 0 ? 'bad' : c.rep[f] >= 2 ? 'good' : 'reward')).join('')}</div>`, 'padding:14px 16px')}
    <div style="margin-top:auto">${goldBtn(ui('backToJournal'), 'recapback', 'quests')}</div></main>${nav()}`);
  $('#recapback').onclick = () => { questTab = 'achieve'; questsView(); };
  bindChrome();
}
// The main quest card: the stage of the story you are in (chapter files add mainStages), or none while the
// chapter's own main quest is running (that card shows instead).
function mainCard(C) {
  if (S.passed) return '';
  const st = (C.mainStages || []).find(x => x.when(S));
  const q = st ? val(st.quest, S) : C.main;
  return q ? questCard('main', q) : '';
}
function questCard(id, q, isDone) {
  const open = questOpen === id;
  const steps = (q.steps || []).map(([t, f]) => [val(t, S), !!f(S)]);
  const shown = []; for (const st of steps) { shown.push(st); if (!st[1]) break; }
  const nDone = steps.filter(s => s[1]).length;
  const choices = (q.choices || []).filter(([w]) => w(S));
  const colour = q.colour || '#3F7778';
  const seal = `<span style="position:relative;flex-shrink:0;width:44px;height:44px;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 2px 3px rgba(0,0,0,0.35))"><svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true" style="position:absolute;inset:0"><path d="${SEAL_PATH}" fill="${isDone ? '#5B6E7C' : colour}"></path></svg><span style="position:relative;font-family:var(--fell);font-size:20px;color:#FFF4DE">${isDone ? '✓' : esc(q.glyph || q.title.charAt(0))}</span></span>`;
  const inner = `<button data-qopen="${id}" aria-expanded="${open}" style="position:relative;width:100%;display:flex;align-items:center;gap:12px;padding:0;background:none;border:0;text-align:left;min-height:52px">${seal}
      <span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span class="lab" style="font-size:11px;letter-spacing:0.12em;color:${open ? '#8A5A1A' : '#C9A56A'}">${esc(q.type || ui('sideQuest'))}${!isDone && questFresh.includes(id) ? `<span class="qnew">${esc(ui('newW'))}</span>` : ''}</span><span style="font-family:var(--fell);font-size:20px;line-height:1.1;color:${open ? '#231A12' : '#F3EBDA'}">${esc(q.title)}</span><span style="font-size:13.5px;color:${open ? '#5A4632' : '#9FB0BC'}">${esc(q.where || '')}${steps.length ? ` · ${nDone}/${steps.length}` : ''}</span></span>
      <span style="flex-shrink:0;display:flex;transform:rotate(${open ? 90 : 0}deg)">${ico('chev', 18, open ? '#8A5A1A' : '#8FA3B0')}</span></button>
    ${open ? `<div style="position:relative;display:flex;flex-direction:column;gap:12px;padding-top:12px">
      <p style="margin:0;font-size:15px;line-height:1.55;color:#3A2C1E">${esc(val(q.text, S))}</p>
      ${shown.length ? `<div style="display:flex;flex-direction:column;gap:8px">${shown.map(([t, d]) => `<div style="display:flex;gap:10px;align-items:flex-start;font-size:15px;line-height:1.4"><span style="flex-shrink:0;width:20px;height:20px;margin-top:1px;border-radius:5px;display:flex;align-items:center;justify-content:center;border:1.5px solid #8A5A1A;background:${d ? '#8A5A1A' : 'transparent'}">${d ? ico('check', 13, '#FFF4DE', 2.4) : ''}</span><span style="${d ? 'color:#7A6A58;text-decoration:line-through;text-decoration-color:rgba(138,90,26,0.6)' : 'color:#2B2118'}">${esc(t)}</span></div>`).join('')}</div>` : ''}
      <div style="display:flex;flex-direction:column;gap:6px;padding:10px 12px;border-radius:8px;background:rgba(214,196,158,0.45);border:1px dashed rgba(140,105,55,0.45)"><span class="lab" style="font-size:11px;letter-spacing:0.14em;color:#8A5A1A">${ui('shaped')}</span>${choices.length ? choices.map(([, t, e]) => `<span style="font-size:14px;line-height:1.4;color:#3A2C1E"><i>${esc(t)}</i> <span style="font-family:var(--sc);font-weight:800;font-size:12px;color:#8A5A1A">${esc(e)}</span></span>`).join('') : `<span style="font-size:14px;color:#6A5440"><i>${ui('noChoicesYet')}</i></span>`}</div>
      ${(() => { const cl = cluesOf(id); return cl.length ? `<div style="display:flex;flex-direction:column;gap:6px"><span class="lab" style="font-size:11px;letter-spacing:0.14em;color:#8A5A1A">${ui('tabClues')} · ${cl.length}</span>${cl.map(k => `<span style="display:flex;gap:8px;align-items:flex-start;font-size:14px;line-height:1.4;color:#3A2C1E">${ico('eye', 16, '#8A5A1A')}<span>${esc((L().clues || {})[k] || k)}</span></span>`).join('')}</div>` : ''; })()}
      ${q.reward ? `<span style="font-size:13.5px;line-height:1.35;color:#5A4632"><b class="lab" style="font-size:11px;letter-spacing:0.1em;color:#8A5A1A">${ui('reward')}</b><br>${esc(q.reward)}</span>` : ''}</div>` : ''}`;
  return open ? `<article class="qcard open">${grain()}${corners()}${inner}</article>` : `<article class="qcard">${inner}</article>`;
}

// ---------- skill tree ----------
// Your class in the middle, three paths outwards (design study, boards 08b). Every step of a path is a fork: choose
// one of two, and both lines meet again in the diamond before the next step. Your folk's own path runs straight down,
// with your origin skill at its end. Drag, pinch or use the buttons to move; tap a talent to see its fork from close
// by and choose. All measures are those of the design (a 390 × 655 board) and grow or shrink with the screen.
const TREE = { rad: [112, 214, 316, 424], joint: [0, 163, 265, 370], off: 52, ang: [-90, 45, 135].map(a => a * Math.PI / 180), folkY: i => 186 + i * 76, w: 390, h: 655, fit: { x: 195, y: 338, z: 0.53 }, min: 0.45, max: 1.5, near: 0.8 };
const CLASS_ICON = { fighter: 'swords', mage: 'flame', rogue: 'mask', ranger: 'target', alchemist: 'flask' };
const anA = w => (/^[AEIOU]/.test(w) ? 'an ' : 'a ') + w;
let TREEV = null, TREELAST = null, TREEFOR = null;      // where you look (null: the whole tree), where you looked before, and whose tree it is
const n1 = n => Math.round(n * 10) / 10;
const treeAt = (p, s, o) => { const a = TREE.ang[p], u = [Math.cos(a), Math.sin(a)], side = (o ? 1 : -1) * (p === 1 ? -1 : 1) * TREE.off; return [u[0] * TREE.rad[s] - u[1] * side, u[1] * TREE.rad[s] + u[0] * side]; };
const treeJoint = (p, s) => [Math.cos(TREE.ang[p]) * TREE.joint[s], Math.sin(TREE.ang[p]) * TREE.joint[s]];
const talentState = id => { if (S.perks.includes(id)) return 'own'; const c = canLearn(S, id); return c.ok ? 'can' : c.closed ? 'closed' : 'lock'; };
// Where a talent sits in the tree, to look at its fork from close by.
function treeSpot(id) {
  const src = perkSource(S, id), p = src && src.kind === 'class' ? R.classes[S.cls].branches.indexOf(src.branch) : -1;
  if (p >= 0) { const a = treeAt(p, src.tier - 1, 0), b = treeAt(p, src.tier - 1, 1); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
  const i = R.races[S.race].branch.indexOf(id); return [0, TREE.folkY(i < 0 ? R.races[S.race].branch.length : i)];
}
function treeBox() { const e = $('#treepan'), w = (e && e.clientWidth) || TREE.w, h = (e && e.clientHeight) || TREE.h; return { w, h, k: Math.min(w / TREE.w, h / TREE.h) }; }
function treeLook(x, y, z, sy) { const b = treeBox(), s = z * b.k; return { z: s, x: b.w / 2 - x * s, y: sy * b.h / TREE.h - y * s }; }
const treeFit = () => { const b = treeBox(), z = TREE.fit.z * b.k; return { z, x: b.w * TREE.fit.x / TREE.w, y: b.h * TREE.fit.y / TREE.h }; };
function treeShow(v, glide) {
  const w = $('#treeworld'), m = $('#treemain'); if (!w) return; const b = treeBox();
  w.style.transition = glide ? '' : 'none'; w.style.transform = `translate(${n1(v.x)}px, ${n1(v.y)}px) scale(${Math.round(v.z * 1000) / 1000})`;
  w.style.setProperty('--inv', Math.round(1000 * b.k / Math.max(v.z, TREE.min * b.k)) / 1000); m.classList.toggle('near', v.z >= TREE.near * b.k); TREELAST = v;
}
function treeView() {
  VIEW = 'skills';
  SCREEN = 'skills';
  const who = S.slot + S.cls + S.name; if (TREEFOR !== who) { TREEFOR = who; TREEV = TREELAST = null; }
  const paths = R.classes[S.cls].branches, folk = R.races[S.race].branch, originId = R.backgrounds[S.bg].perk;
  const sel = SEL && /^(perk|origin):/.test(SEL) ? SEL.split(':')[1] : null, selFork = sel && perkSource(S, sel) ? [sel, perkSource(S, sel).other] : [sel];
  const lines = { own: '', can: '', dim: '', off: '', folk: '', folkDim: '', gem: '', gemDim: '' };
  const seg = (A, B) => `M${n1(A[0])} ${n1(A[1])}L${n1(B[0])} ${n1(B[1])}`, dia = (x, y, r) => `M${n1(x)} ${n1(y - r)}L${n1(x + r)} ${n1(y)}L${n1(x)} ${n1(y + r)}L${n1(x - r)} ${n1(y)}Z`;
  const node = (id, at, w, state, tint, o = {}) => { const shift = o.shift || [0, 0], my = n1(at[1] + (shift[1] ? -1 : 1) * (w / 2 + (o.mastery ? 15 : 7)));
    const word = { own: ui('learned'), can: ui('canLearn'), lock: ui('lockedW'), closed: ui('closedW') }[state];
    return `<button class="tn ${state} ${o.mastery ? 'mastery' : ''} ${selFork.includes(id) ? 'sel' : ''}" data-sel="${o.icon ? 'origin' : 'perk'}:${id}" aria-label="${esc(pname(id))}, ${esc(word)}" style="left:${n1(at[0])}px;top:${n1(at[1])}px;width:${w}px;height:${w}px;margin:${-w / 2}px 0 0 ${-w / 2}px;--t:${tint}"><span class="tnb"></span>${ico(o.icon || perkIcon(id), o.mastery ? 27 : w > 45 ? 24 : 20, { own: '#141A22', can: '#F3EBDA', lock: '#8FA3B0', closed: '#4A5966' }[state], 1.7)}</button>
      <span class="tnl ${state}" style="left:${n1(at[0] + shift[0])}px;top:${my}px;transform:translateY(${shift[1] ? '-100%' : '0'})">${esc(pname(id))}</span>`; };
  const nodes = paths.map((b, p) => R.branches[b].map((fork, s) => {
    const pick = pickAt(S, b, s + 1), J = treeJoint(p, s), K = s < 3 ? treeJoint(p, s + 1) : null;
    if (s) lines[pickAt(S, b, s) ? 'gem' : 'gemDim'] += dia(J[0], J[1], 8);
    return fork.map((id, o) => { const N = treeAt(p, s, o), st = talentState(id), kind = st === 'own' ? 'own' : st === 'closed' ? 'off' : st === 'can' ? 'can' : 'dim';
      lines[kind] += seg(J, N); if (K) lines[kind === 'can' ? 'dim' : kind] += seg(N, K);
      // The name goes where no line runs: outwards on the upper path, above the outer talent of the lower ones.
      const shift = p === 0 ? [o ? 14 : -14, 0] : Math.abs(N[0]) > Math.abs(N[1]) ? [0, 1] : [s ? 0 : Math.sign(N[0]) * 8, 0];
      return node(id, N, s === 3 ? 50 : 52, st, '#E0A040', { mastery: s === 3, shift }); }).join('');
  }).join('')).join('')
    + folk.map((id, i) => { const y = TREE.folkY(i); lines[S.perks.includes(id) ? 'folk' : 'folkDim'] += `M0 ${i ? y - 55 : 48}V${y - 21}`; return node(id, [0, y], 42, talentState(id), '#5E9A9B'); }).join('')
    + node(originId, [0, TREE.folkY(folk.length)], 42, 'own', '#8C7BB8', { icon: 'map' });
  const line = (d, attrs) => d ? `<path d="${d}" fill="none" ${attrs}></path>` : '';
  const rings = TREE.rad.map((q, i) => { const x = 26 + Math.sqrt(q * q / 2 - 676); return `<span class="tring" style="left:${n1(x)}px;top:${n1(52 - x)}px">${ui('lv')} ${R.tiers[i + 1].level}</span>`; }).join('');
  const titles = paths.map((b, p) => `<button class="tpath ${p ? 'low' : ''}" data-path="${p}" style="left:${[0, 255, -255][p]}px"><span>${esc(L().branches[b])}</span><small>${esc(L().masteries[b])}</small></button>`).join('');
  const zbtn = (id, label, icon) => `<button class="tzoom" id="${id}" aria-label="${esc(label)}">${ico(icon, 20, '#F2C46E')}</button>`;
  const legend = [['deck', 'deck'], ['swords', 'attack'], ['shield', 'body'], ['compass', 'story']].map(([i, k]) => `<span>${ico(i, 14, '#C9A56A')}${esc(ui('kind_' + k))}</span>`).join('');
  $('#app').innerHTML = screen(`${hud('solid')}<main class="main treemain" id="treemain">
    <div class="treepan" id="treepan"><div class="treeworld" id="treeworld">
      <span class="tstars" aria-hidden="true" style="box-shadow:${treeStars(S.cls)}"></span>
      <svg aria-hidden="true" width="1200" height="1200" viewBox="-600 -600 1200 1200" class="tlines">
        <g fill="none" stroke="#C99A4A" stroke-opacity="0.2"><circle r="112" stroke-width="1.4"></circle><circle r="214" stroke-width="1.4"></circle><circle r="316" stroke-width="1.4"></circle><circle r="424" stroke-width="1.6"></circle><circle r="432" stroke-width="1" stroke-dasharray="2 9"></circle></g>
        ${line(lines.off, 'stroke="#2C3844" stroke-width="2"')}${line(lines.dim, 'stroke="#465666" stroke-width="2.5" stroke-dasharray="3 7" stroke-linecap="round"')}${line(lines.can, 'stroke="#C99A4A" stroke-width="3" stroke-linecap="round"')}${line(lines.own, 'stroke="#E0A040" stroke-opacity="0.28" stroke-width="13" stroke-linecap="round"')}${line(lines.own, 'stroke="#F2C46E" stroke-width="4.5" stroke-linecap="round"')}${line(lines.folkDim, 'stroke="#465666" stroke-width="2.5" stroke-dasharray="3 7" stroke-linecap="round"')}${line(lines.folk, 'stroke="#5E9A9B" stroke-width="4.5" stroke-linecap="round"')}
        ${lines.gemDim ? `<path d="${lines.gemDim}" fill="#141A22" stroke="#465666" stroke-width="2"></path>` : ''}${lines.gem ? `<path d="${lines.gem}" fill="#F2C46E" stroke="#7A4A10" stroke-width="1.5"></path>` : ''}</svg>
      ${rings}${treeCore()}${nodes}${titles}</div></div>
    <div class="tscrim" aria-hidden="true"></div>
    <div class="thead"><span>${ui('classTreeW')}</span><h1 class="h1">${esc(L().classes[S.cls].name)}</h1></div>
    <span class="ptspill treepts"><span></span>${S.talentPts === 1 ? ui('pointOne') : ui('pointsN', { n: S.talentPts })}</span>
    ${sel ? treeSheet(sel) : `<div class="tzooms">${zbtn('tzin', ui('zoomIn'), 'plus')}${zbtn('tzout', ui('zoomOut'), 'minus')}${zbtn('tzfit', ui('wholeTree'), 'fit')}</div>${S.treeNews ? `<section class="tsheet" id="treenews"><p>${esc(ui('treeNews', { n: S.talentPts }))}</p><button class="btn-dark" id="treeok">${ui('treeNewsOk')}</button></section>` : ''}<div class="tlegend">${legend}</div>`}</main>${nav()}`);
  bindTree(sel); bindChrome();
}
// The middle of the tree: the picture of your class on a dark stone; as long as it has none, its icon on a gold one.
// CORE_FIT: how wide each picture is (in % of the middle), so that it stays inside the stone with room around it.
// A round one can be larger than one that runs from corner to corner. Measured in tests/quest-start.test.js.
const CORE_FIT = { fighter: 57, mage: 77, ranger: 48, rogue: 53, alchemist: 71 };
function treeCore() {
  const src = (window.IMAGES || {})['class_' + S.cls];
  return `<div class="tcore ${src ? 'pic' : ''}"><span></span>${src ? picImg(src, CORE_FIT[S.cls]) : ico(CLASS_ICON[S.cls], 46, '#141A22', 1.6)}</div>`;
}
// The stars behind the tree: always the same ones for a class.
const TSTARS = {};
function treeStars(cls) {
  if (TSTARS[cls]) return TSTARS[cls]; let q = [...cls].reduce((n, c) => n * 31 + c.charCodeAt(0), 7) % 2147483647; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647;
  return TSTARS[cls] = Array.from({ length: 150 }, () => `${Math.round(rnd() * 1040 - 520)}px ${Math.round(rnd() * 1080 - 560)}px 0 ${rnd() > 0.67 ? 0.6 : 0}px rgba(231,236,239,${[0.18, 0.3, 0.5][Math.floor(rnd() * 3)]})`).join(',');
}
// The parchment at the bottom: the two talents of a fork side by side, or one of your folk or origin.
function treeSheet(id) {
  const src = perkSource(S, id), race = src && src.kind === 'race', cost = src ? perkCost(src) : 0, ptsW = cost === 1 ? ui('pointOne') : ui('pointsN', { n: cost });
  const kindW = { deck: 'deck', swords: 'attack', shield: 'body', compass: 'story', star: 'body' };
  const card = x => { const st = talentState(x), c = canLearn(S, x), icon = src ? perkIcon(x) : 'map';
    return `<div class="tcard ${st}" data-card="${x}"><span class="tkind">${ico(icon, 14, '#7A4A10', 1.8)}${esc(src ? ui('kind_' + (kindW[icon] || 'body')) : ui('origin'))}</span><span class="tname">${esc(pname(x))}</span><span class="ttext">${esc(pdesc(x))}</span><span style="flex-grow:1"></span>${st === 'can' ? `<button class="tlearn" ${x === id ? 'id="learn"' : ''} data-learn="${x}">${ui(cost === 1 ? 'learnCost' : 'learnCosts', { n: cost })}</button>` : `<span class="tstat">${st === 'own' ? ui('learned') : esc(c.why)}</span>`}</div>`; };
  const fork = src && src.kind === 'class' ? R.branches[src.branch][src.tier - 1] : [id], pick = fork.length > 1 && fork.some(x => S.perks.includes(x));
  const where = !src ? `${ui('origin')} · ${L().backgrounds[S.bg].name}` : race ? `${ui('race2')} · ${ptsW}` : `${L().branches[src.branch]} · ${src.tier === 4 ? ui('masteryW') : ui('stepN', { n: src.tier })} · ${ui('lv')} ${R.tiers[src.tier].level} · ${ptsW}`;
  const head = !src ? ui('originSkill') : race ? L().races[S.race].name.replace(' (Northfolk)', '') : src.tier === 4 ? ui('becomeA', { m: anA(L().masteries[src.branch]) }) : ui('chooseOne');
  const note = !src ? ui('originNote') : race ? ui('folkNote') : pick ? ui('madeChoice') : src.tier === 4 ? ui('oneMastery') : ui('otherCloses');
  return `<section class="tsheet" id="pop" aria-label="${esc(pname(id))}">${corners()}<div class="tshead"><div><span>${esc(where)}</span><b>${esc(head)}</b></div><button id="popclose" aria-label="${ui('close')}">${ico('close', 20, '#5A4632', 1.9)}</button></div>
    <div class="tcards">${fork.map(card).join('')}${fork.length > 1 ? `<span class="tor" aria-hidden="true">${ui('orW')}</span>` : ''}</div><p>${esc(note)}</p></section>`;
}
function bindTree(sel) {
  const pan = $('#treepan'), zmin = () => TREE.min * treeBox().k, zmax = () => TREE.max * treeBox().k;
  // Glide from where you looked to where you look now: the page was drawn again, so start from the old spot.
  const from = TREELAST, to = sel ? treeLook(...treeSpot(sel), 1.05, 178) : TREEV || treeFit();
  if (from && (from.x !== to.x || from.y !== to.y || from.z !== to.z)) { treeShow(from); void pan.offsetWidth; treeShow(to, true); } else treeShow(to);
  let v = to, moved = 0, pts = new Map(), last = null;
  const set = (nv, glide) => { v = nv; TREEV = nv; treeShow(nv, glide); };
  const zoom = (f, cx, cy, glide) => { const z = Math.max(zmin(), Math.min(zmax(), v.z * f)), q = z / v.z; set({ z, x: cx - (cx - v.x) * q, y: cy - (cy - v.y) * q }, glide); };
  const choose_ = key => { SEL = key; if (!key) TREEV = null; treeView(); };
  document.querySelectorAll('.tn').forEach(b => b.onclick = () => choose_(b.dataset.sel));
  document.querySelectorAll('[data-path]').forEach(b => b.onclick = () => { const a = TREE.ang[+b.dataset.path]; if (SEL) { SEL = null; TREEV = treeLook(Math.cos(a) * 240, Math.sin(a) * 240, 0.95, 320); return treeView(); } set(treeLook(Math.cos(a) * 240, Math.sin(a) * 240, 0.95, 320), true); });
  document.querySelectorAll('[data-learn]').forEach(b => b.onclick = () => { S.treeNews = false; learn(S, b.dataset.learn); treeView(); });
  const on = (id, f) => { const b = $(id); if (b) b.onclick = f; }, mid = f => () => { const b = treeBox(); zoom(f, b.w / 2, b.h / 2, true); };
  on('#popclose', () => choose_(null)); on('#tzin', mid(1.35)); on('#tzout', mid(1 / 1.35)); on('#tzfit', () => { set(treeFit(), true); TREEV = null; });
  on('#treeok', () => { S.treeNews = false; save(); treeView(); });
  const where = () => { const a = [...pts.values()], r = pan.getBoundingClientRect(), x = a.reduce((n, p) => n + p.x, 0) / a.length - r.left, y = a.reduce((n, p) => n + p.y, 0) / a.length - r.top; return { x, y, d: a.length > 1 ? Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) : 0 }; };
  pan.onpointerdown = e => { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) moved = 0; last = where(); };
  pan.onpointermove = e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); const now = where();
    moved += Math.hypot(now.x - last.x, now.y - last.y) + Math.abs(now.d - last.d); if (moved < 6) { last = now; return; }
    if (!pan.hasPointerCapture(e.pointerId)) try { pan.setPointerCapture(e.pointerId); } catch (err) { /* the pointer is gone */ }
    if (now.d && last.d) zoom(now.d / last.d, now.x, now.y);
    const b = treeBox(), lim = (n, a, c) => Math.max(a, Math.min(c, n)), far = 440 * v.z;      // the tree never leaves the screen
    set({ z: v.z, x: lim(v.x + now.x - last.x, -far + b.w * 0.2, far + b.w * 0.8), y: lim(v.y + now.y - last.y, -far + b.h * 0.2, far + b.h * 0.8) }); last = now;
  };
  const up = e => { pts.delete(e.pointerId); if (pts.size) last = where(); };
  pan.onpointerup = up; pan.onpointercancel = up;
  if (pan.__click) { pan.removeEventListener('click', pan.__click, true); pan.removeEventListener('wheel', pan.__wheel); }   // the page is reused
  pan.__click = e => { if (moved >= 6) { moved = 0; e.stopPropagation(); e.preventDefault(); } };
  pan.addEventListener('click', pan.__click, true);
  pan.__wheel = e => { e.preventDefault(); const r = pan.getBoundingClientRect(); zoom(Math.exp(-e.deltaY * 0.002), e.clientX - r.left, e.clientY - r.top); };
  pan.addEventListener('wheel', pan.__wheel, { passive: false });
}

// ---------- gathering, cooking and crafting (phase B3) ----------
// Materials, recipes and stations live in data/crafting.js. Materials have their own bag; what you make goes
// in your Pack. Recipes are learned in the story (bought, taught, tasted, found), by taking an item apart, or
// by experimenting at a station.
const CR = () => window.CRAFT;
// The craft quest (living-off-the-land.js in data/story, q_craft) finishes by itself when all its steps are done.
function craftQuestCheck(S_) {
  const q = ((window.CHAPTERS.world || {}).quests || {}).q_craft;
  if (!q || (S_.quests || {}).q_craft !== 'active' || !q.steps.every(st => st[1](S_))) return '';
  H.quest(S_, 'q_craft', 'done'); if (q.done) q.done(S_);
  // It ends while you cook, eat or gather, often on the Hero page: a page of its own when you are back in the story,
  // so you see it, as you see every other task that ends.
  if (q.doneText) { S_.notes = S_.notes || []; S_.notes.push(`<p><b>${esc(q.doneText)}</b></p>`); }
  return q.doneText || '';
}
const mname = m => (L().mats[m] || [m, ''])[0];
const mdesc = m => (L().mats[m] || ['', ''])[1];
function ensureCraft(S_) {
  S_.mats = S_.mats || {}; S_.condUntil = S_.condUntil || {};
  if (!S_.recipes) { S_.recipes = {}; [S_.cls, S_.bg].forEach(k => (CR().start[k] || []).forEach(r => { S_.recipes[r] = 1; })); }
  (CR().start.all || []).forEach(r => { if (!S_.recipes[r]) S_.recipes[r] = 1; });   // known: ['all'] (iron bar, tallow...): every crafter, old saves too
  return S_;
}
const bagSlots = S_ => Object.values(ensureCraft(S_).mats).reduce((n, v) => n + Math.ceil(v / CR().bag.stack), 0);
function giveMat(S_, m, n) {          // as many as fit in the bag; returns how many went in
  ensureCraft(S_); let got = 0;
  for (let i = 0; i < n; i++) { const have = S_.mats[m] || 0; if (have % CR().bag.stack === 0 && bagSlots(S_) >= supplyCap(S_)) break; S_.mats[m] = have + 1; got++; }
  return got;
}
function takeMat(S_, m, n) { ensureCraft(S_); S_.mats[m] = Math.max(0, (S_.mats[m] || 0) - n); if (!S_.mats[m]) delete S_.mats[m]; }
// Class work (recipes with cls): your own class knows it from the start, nobody else can learn it.
const knows = (S_, r) => { const c = (CR().recipes[r] || {}).cls; return c ? c === S_.cls : !!ensureCraft(S_).recipes[r]; };
// The ability you test a recipe with. In your class's own craft (crafting.js: home) that is your class's ability, when it is better.
const isHome = r => { const h = (CR().home || {})[S.cls]; return !!h && (h.recipes ? h.recipes.includes(r) : h.craft === CR().recipes[r].craft); };
const craftSkill = r => { const base = CR().crafts[CR().recipes[r].craft].skill, h = CR().home[S.cls]; return isHome(r) && skill(S, h.skill) >= skill(S, base) ? h.skill : base; };
const homeBonus = r => isHome(r) ? passive(S, 'homeCraft') || 0 : 0;
H.craftSkill = r => craftSkill(r);
function learnRecipe(S_, r) { ensureCraft(S_); if (S_.recipes[r] || !CR().recipes[r] || CR().recipes[r].cls) return false; S_.recipes[r] = 1; if ((S_.quests || {}).q_craft === 'active') S_.flags.craft_learned = true; craftQuestCheck(S_); return true; }
const madeOf = R_ => R_.makes ? 'item:' + R_.makes : R_.crate ? 'good:' + R_.crate : R_.mat ? 'mat:' + R_.mat : null;   // what a recipe gives, to tap on
const recipeName = r => { const R_ = CR().recipes[r]; return R_.makes ? iname(R_.makes) : R_.crate ? ui('crateOf', { g: gname(R_.crate) }) : R_.mat ? mname(R_.mat) : (L().ui['fx_' + R_.fx] || r); };
const listMats = got => got.map(([m, n]) => `${n} ${mname(m)}`).join(', ');
function addMats(S_, picks) { const got = {}; picks.forEach(m => { if (giveMat(S_, m, 1)) got[m] = (got[m] || 0) + 1; }); return Object.entries(got); }
H.giveMat = giveMat; H.takeMat = takeMat; H.mat = (S_, m) => (ensureCraft(S_).mats[m] || 0);
H.knows = knows; H.learn = learnRecipe; H.recipeName = r => recipeName(r);
// ---------- rumours (craften v3, docs/crafting-plan.md) ----------
// The Recipe Book does not tell you where to learn what you have never heard of. A recipe is unheard (only counted),
// a rumour (S.heard[r] = { way: what you heard }) or known. Each way you came across it gives one vague hint; the
// others stay hidden. Ways: story (a town's story teaches it: you hear talk there), apart (you hold a thing you could
// take apart), experiment (a try came close), level (the card you did not pick at a level up), and the recipe's own.
const heardOf = (S_, r) => (S_.heard || {})[r] || null;
function hearOf(S_, r, way, from) {
  const R_ = CR().recipes[r]; if (!R_ || R_.cls || knows(S_, r)) return false;
  S_.heard = S_.heard || {}; const h = S_.heard[r] = S_.heard[r] || {};
  if (h[way]) return false; h[way] = from || 1; return true;
}
// In a town whose story teaches a recipe, people talk about it: being there once is enough.
function hearTowns(S_) { const v = S_.visited || {}; for (const r in CR().recipes) { const w = CR().recipes[r].where; if (w && v[w]) hearOf(S_, r, 'story', w); } }
// What you heard, in words: vague, unless you know the place and are good enough to make it.
function rumourLines(r) {
  const R_ = CR().recipes[r], h = heardOf(S, r) || {}, hard = (R_.level || 1) > craftLevel(R_.craft), own = R_.rumour || {};
  const P = W().places, near = p => !hard && p && (S.visited || {})[p] && P[p];
  const item = Object.keys(CR().dismantle).find(k => CR().dismantle[k] === r);
  const say = {
    story: () => own.story || (near(R_.where) ? ui('rumStoryNear', { p: P[R_.where].name }) : R_.where ? ui('rumStoryFar', { w: ui('rumWhere_' + R_.where) }) : ui('rumStorySomeone')),
    apart: () => own.apart || ui('rumApart', { i: iname(item || R_.makes || '') }),
    experiment: () => ui('rumExperiment', { h: CR().hints[r] || '' }),
    taste: () => ui(P[h.taste] ? 'rumTasteAt' : 'rumTaste', { p: (P[h.taste] || {}).name || '', h: CR().hints[r] || '' }),
    level: () => ui('rumLevel', { c: ui('craft_' + R_.craft), n: h.level }),
    master: () => own.master || ui('rumStorySomeone'),
    blueprint: () => own.blueprint || ui('rumBlueprint')
  };
  return Object.keys(h).filter(w => say[w]).map(w => ({ way: w, text: say[w]() }));
}
H.hear = hearOf; H.heard = heardOf; H.rumourLines = r => rumourLines(r);
// A level up in a craft: two recipes of that craft you do not know yet, up to your level, that a level can teach
// (unlock: 'level'). You learn one; the other becomes a rumour. One left: that one.
function craftChoices(craft, lv) {
  const can = Object.keys(CR().recipes).filter(r => { const R_ = CR().recipes[r]; return R_.craft === craft && !R_.cls && !knows(S, r) && (R_.unlock || []).includes('level') && (R_.level || 1) <= lv; });
  const fresh = can.filter(r => !(heardOf(S, r) || {}).level);
  return shuffle((fresh.length >= 2 ? fresh : can).slice()).slice(0, 2);
}
H.unknownRecipe = (S_, list) => { const u = list.filter(r => !knows(S_, r)); return u.length ? pickOne(u) : null; };
// Gathering on purpose: ok gives three of the usual and a chance of something rare; a miss still gives one.
H.gather = (S_, place, ok) => {
  const G = CR().gather[place]; const picks = [];
  const n = ok ? 3 : 1; for (let i = 0; i < n; i++) picks.push(pickOne(G.common));
  if (ok && (S_.items.hunters_snare || 0) > 0) picks.push(pickOne(G.common));
  if (ok && (S_.crew || []).some(m => m.role === 'gatherer')) picks.push(pickOne(G.common));
  if (ok && S_.perks && passive(S_, 'forage')) picks.push(pickOne(G.common));
  // Tools in your Pack (craften v3): { gather: { hvitmark: 1 } } or { gather: { all: 1 } }, one more find each.
  for (const k in S_.items) { const g = S_.items[k] > 0 && ((R.items[k] || {}).kind === 'tool') && R.items[k].gather; if (ok && g) for (let i = 0; i < (g[place] || 0) + (g.all || 0); i++) picks.push(pickOne(G.common)); }
  if (ok && Math.random() < 0.3) picks.push(pickOne(G.rare));
  const got = addMats(S_, picks);
  if (got.length) S_.flags.craft_gathered = true;
  craftQuestCheck(S_);
  return got.length ? listMats(got) : ui('bagFull');
};
// On every road you find something: 1 or 2 things a leg, more with Survival 3 or a gatherer along.
function roadFinds(legs) {
  const picks = [], extra = skill(S, 'survival') >= 3 ? 1 : 0;
  legs.forEach(l => { const list = CR().roads[l.deck || (l.a === 'ruin' || l.b === 'ruin' ? 'ruin' : 'coast')]; const n = 1 + Math.floor(Math.random() * 2) + extra + (crewWith(S, 'gatherer') ? 1 : 0) + (passive(S, 'forage') || 0); for (let i = 0; i < n; i++) picks.push(pickOne(list)); });
  return listMats(addMats(S, picks));
}
// You fell (health 0). Wherever you wake up: patched up to full health, rid of what the fight did to you, with a
// Brush with Death that nothing cures, and less liked by the faction of that place (rules: death). Counted.
H.knockedOut = S_ => {
  const D = R.death; D.cures.forEach(c => { delete S_.conditions[c]; });
  H.addTimed(S_, 'near_death', D.days); S_.hp = maxhp(S_);
  const f = (S_.world && Object.keys(R.factionHome || {}).find(k => R.factionHome[k] === S_.place)) || 'watch';
  const was = S_.rep[f] || 0; S_.rep[f] = Math.min(was, Math.max(D.floor, was + D.rep)); S_.lastPatched = f;   // bad luck alone never costs more than the floor
  S_.stats = S_.stats || {}; S_.stats.deaths = (S_.stats.deaths || 0) + 1;
};
// Timed conditions (a good meal lasts a few days).
H.addTimed = (S_, c, days) => { if (immuneTo(S_, c)) return; ensureCraft(S_); S_.conditions[c] = true; S_.condUntil[c] = (S_.time ? S_.time.day : (S_.day || 1)) + days; reconcile(S_); };
// Eat, drink or use an item from the Pack outside a fight.
function useItem(k) {
  const it = R.items[k] || {}; H.take(S, k);
  if (it.heal) drinkUp(k);
  if (it.cures) [].concat(it.cures).forEach(c => { delete S.conditions[c]; });
  if (it.cond) { if (it.days) H.addTimed(S, it.cond, it.days); else H.addCondition(S, it.cond); }
  if (it.cures && it.cond === 'warm') delete S.conditions.frostbitten;
  if (it.food) { S.flags.craft_ate = true; if (S.crew) moodAll(CV().mood.meal + (it.crewMood || 0)); }
  else if (it.crewMood && S.crew && S.crew.length) moodAll(it.crewMood);   // a tonic you pass round (craften v3)
  reconcile(S);
  PACKMSG = craftQuestCheck(S) || PACKMSG;
}

// Selling what you made (data/crafting.js, sell). Every piece sold in a town lowers its price there for a while.
function soldHere(place) { S.sold = S.sold || {}; const st = S.sold[place] = S.sold[place] || { day: today(S), p: {} }; const SL = CR().sell;
  const days = today(S) - st.day; if (days > 0) { for (const k in st.p) { st.p[k] = Math.max(0, st.p[k] - days * SL.recover / SL.drop); if (!st.p[k]) delete st.p[k]; } st.day = today(S); }
  return st; }
// What a thing is worth to a buyer: its value in crafting.js (sell), or else what the cheapest shop asks for it
// (bought gear, for one), or its price in the rules. Keepsakes and key items have none and are not for sale.
function itemValue(k) {
  const v = CR().sell.value[k]; if (v) return v;
  if ((R.items[k] || {}).kind === 'key') return 0;
  let best = 0; for (const id in window.SHOPS || {}) { const p = (window.SHOPS[id].stock || {})[k]; if (p && (!best || p < best)) best = p; }
  return best || (R.items[k] || {}).price || 0;
}
function makePrice(place, k, extra = 0) { const SL = CR().sell, v = itemValue(k); if (!v) return 0;
  const liked = (SL.likes[place] || []).includes(k), p = (soldHere(place).p[k] || 0) + extra;
  // Never more than the cheapest shop asks you for it: buying something to sell it on is what the market is for.
  const asks = Object.values(window.SHOPS || {}).filter(sh => sh.chapter === 'world' && sh.stock[k] != null).map(sh => shopCost(sh, k));
  return Math.max(1, Math.min(Math.round(v * SL.share * (1 + (passive(S, 'haggle') || 0) + (passive(S, 'fence') || 0)) * (liked ? SL.liked : 1) * Math.max(SL.floor, 1 - SL.drop * p)), ...asks.map(n => n - 1))); }
H.iname = k => iname(k);
H.skill = (S_, k) => skill(S_, k);
// Shorter journeys (craften v3): what you made counts once, however many of these things you have. Talents still add.
H.roadLess = (S_, k) => { let perk = 0; perkFx(S_).forEach(fx => { if (fx.passive && typeof fx.passive[k] === 'number') perk += fx.passive[k]; });
  const made = gearFx(S_).some(([, p]) => p[k]) ? 1 : 0; return perk + made; };
H.passive = (S_, k) => passive(S_, k); H.doCheck = (S_, k, dc) => doCheck(S_, k, dc, 0);   // (for the tests)
H.coreFit = () => CORE_FIT;   // (for the tests)
H.kindNames = () => Object.assign({ '@back': 1 }, ACTION_BADGE, KIND_BADGE);
H.classTalentsOf = S_ => S_.perks.filter(id => classTalents(S_.cls).includes(id));
H.canRethink = S_ => S_.perks.some(id => classTalents(S_.cls).includes(id)); H.rethinkPrice = S_ => R.respecPrice * S_.level; H.rethink = S_ => forgetTalents(S_);
H.learnTalent = (S_, id) => learn(S_, id); H.canLearnTalent = (S_, id) => canLearn(S_, id); H.baseDeck = S_ => baseDeck(S_); H.attackDmg = (id, t) => attackDmg(Object.assign({ id }, R.actions[id]), t);
H.sellable = S_ => Object.keys(S_.items || {}).filter(k => S_.items[k] > 0 && itemValue(k)).sort((a, b) => makePrice(S_.place, b) - makePrice(S_.place, a));
H.makePrice = (S_, k) => makePrice(S_.place, k);
H.likedHere = (S_, k) => (CR().sell.likes[S_.place] || []).includes(k);
H.sellMade = (S_, k) => { if (!(S_.items[k] > 0)) return 0; const n = makePrice(S_.place, k); H.take(S_, k); S_.gold += n; const st = soldHere(S_.place); st.p[k] = (st.p[k] || 0) + 1;
  S_.stats = S_.stats || {}; S_.stats.madeSold = (S_.stats.madeSold || 0) + n; return n; };

// ---------- cook & craft screen ----------
// One place, three screens (docs: the design study, page "Craften v2"): the list of what you know at a station, the
// recipe card that slides up (the same card as in the Recipe Book), and making it: what you make, the ingredients into
// the pot, the Fate Deck test, the result. Experiment is a tab next to the stations, with the same three steps.
// CR_ST: the station, or 'exp'. CR_SHEET: the recipe whose card is open. CR_MAKE: the recipe being made.
// CR_RES: what came of the last try at CR_MAKE. CR_XSTEP: the step of an experiment (0 choose, 1 in the pot, 2 result).
let CR_TURN = false, CR_ST = null, CR_SHEET = null, CR_MAKE = null, CR_RES = null, CR_EXP = [], CR_XSTEP = 0, CR_XRES = null, CR_MSG = '', CR_FROM = 'craft', BOOK_OPEN = null;
const CR_TRIES = {};   // per place: what you tried at this fire, newest first (this visit only)
// At your cart (CR_CART, from the Caravan tab) you have a campfire and the workshop on your cart, wherever you are.
let CR_CART = false;
function stationsHere() {
  const list = CR_CART ? ['campfire'] : (CR().placeStations[S.place] || ['campfire']).filter(st => st !== 'runestone' || S.flags.spire_done || S.cls === 'mage');   // a Mage can read the old stones without the Spire
  if (S.cls === 'alchemist' && !list.includes('alchemy')) list.push('alchemy');
  const f = S.world && fitting(); if (f && !list.includes(CV().fittings[f].station)) list.push(CV().fittings[f].station);
  return list;
}
// The station that comes from your cart, not from the place.
const fromCart = st => { const f = S.world && fitting(); return !!f && CV().fittings[f].station === st && (CR_CART || !(CR().placeStations[S.place] || []).includes(st)); };
const stationOf = craft => Object.keys(CR().stations).find(st => CR().stations[st].craft === craft);
// ---------- craft levels ----------
function craftXp(craft) { S.craftXp = S.craftXp || {}; return S.craftXp[craft] || 0; }
function craftLevel(craft, xp) { const at = CR().levels.at; xp = xp != null ? xp : craftXp(craft); let l = 1; at.forEach((n, i) => { if (xp >= n) l = i + 1; }); return l; }
const craftBonusOf = craft => CR().levels.bonusAt.filter(l => craftLevel(craft) >= l).length;
// Tools in your Pack (craften v3): { craft: { smithing: 1 } } or { craft: { all: 1 } } helps with that craft's tests.
const toolsFor = craft => Object.keys(S.items).filter(k => S.items[k] > 0 && (R.items[k] || {}).kind === 'tool' && R.items[k].craft && (R.items[k].craft[craft] || R.items[k].craft.all));
const toolBonus = craft => toolsFor(craft).reduce((n, k) => n + (R.items[k].craft[craft] || 0) + (R.items[k].craft.all || 0), 0);
H.toolBonus = toolBonus;
const levelLocked = r => (CR().recipes[r].level || 0) > craftLevel(CR().recipes[r].craft);
H.craftLevel = (S_, c) => craftLevel(c, ((S_ || S).craftXp || {})[c] || 0); H.craftXp = (S_, c) => craftXp(c);
function missingFor(r) { const R_ = CR().recipes[r]; return Object.keys(R_.needs).filter(m => H.mat(S, m) < R_.needs[m]).map(m => [m, R_.needs[m] - H.mat(S, m)]); }
function whereToGet(m) {
  const P = W().places, out = [];
  for (const p in CR().gather) if (CR().gather[p].common.includes(m) || CR().gather[p].rare.includes(m)) out.push(ui('gatherAt', { p: P[p].name }));
  for (const p in CR().supplies) if (CR().supplies[p][m] != null) out.push(ui('buyAt', { p: P[p].name }));
  if (Object.values(CR().roads).some(l => l.includes(m))) out.push(ui('onTheRoad'));
  const t = out.slice(0, 2).join(ui('orWord'));
  return t.charAt(0).toUpperCase() + t.slice(1);
}
// The level bar of a craft: how far to the next level.
function levelPct(c) { const l = craftLevel(c), at = CR().levels.at, next = at[l]; return next == null ? 100 : Math.round((craftXp(c) - at[l - 1]) / (next - at[l - 1]) * 100); }
// Your skill in the test of a recipe, with everything that counts: the bonus after a miss, a cook in your crew,
// your craft level and your class's own work.
const craftBase = r => { const R_ = CR().recipes[r]; return skill(S, craftSkill(r)) + (S.craftBonus || 0) + cookHelp(R_) + craftBonusOf(R_.craft) + toolBonus(R_.craft) + homeBonus(r); };
// How often a test comes off, counted over your own Fate Deck.
function oddsText(base, dc) {
  const deck = baseDeck(S).concat(S.extra || []), n = deck.filter(c => { const t = cardTotal(c, base); return t !== null && t >= dc; }).length;
  const ten = Math.round(n / deck.length * 10);
  return ten >= 10 ? ui('oddsAll') : ten <= 0 ? ui('oddsNone') : ui('oddsN', { n: ten });
}
// Can you make it now? ready, missing (with what), level, fitted (a harness you have) or room (no room on the cart).
function recipeState(r) {
  const R_ = CR().recipes[r];
  if (R_.fx === 'harness' && S.cart && S.cart.harness) return { key: 'fitted', text: ui('alreadyFitted') };
  if (R_.cart && S.cart && (S.cart.works || {})[r]) return { key: 'fitted', text: ui('alreadyFitted') };
  if (levelLocked(r)) return { key: 'level', text: ui('craftLevelN', { c: ui('craft_' + R_.craft), n: R_.level }) };
  const miss = missingFor(r);
  if (miss.length) return { key: 'missing', text: ui('craftNeedShort', { g: miss.map(([m, n]) => `${n} ${mname(m)}`).join(', ') }), miss };
  return { key: 'ready', text: ui('craftReady') };
}
const STATE_INK = { ready: ['#A9D6D2', '#2E6566'], missing: ['#F0A592', '#8E3524'], level: ['#9FB0BC', '#7A6A55'], fitted: ['#9FB0BC', '#7A6A55'] };
const madePic = (R_, size) => R_.makes ? itemPic(R_.makes, size) : R_.crate ? goodPic(R_.crate, size) : R_.mat ? matPic(R_.mat, size) : ico('cart', size, '#EDE3CC');
const madeEffect = R_ => R_.makes ? idesc(R_.makes) : R_.crate ? ui('crateHelp', { g: gname(R_.crate) }) : R_.mat ? mdesc(R_.mat) + ' ' + ui('matHelp') : ui('fxd_' + R_.fx, { n: CR().harnessBonus });
const needsLine = R_ => Object.keys(R_.needs).map(m => `${R_.needs[m]} ${mname(m)}`).join(' · ');
// The top of every craft screen: where you are, the Recipe Book, the stations here and Experiment.
function craftTop(active) {
  const where = CR_CART ? ui('atYourCart') : S.place && W().places[S.place] ? W().places[S.place].name : '';
  const tabs = stationsHere().map(st => [st, CR().stations[st].icon, ui('st_' + st)]).concat([['exp', 'help', ui('experiment')]]);
  return `<div style="display:flex;align-items:flex-end;justify-content:space-between;gap:10px"><div style="display:flex;flex-direction:column;gap:2px"><span class="lab" style="font-size:11px;color:#C9A56A">${esc(where)}</span><h1 class="h1" style="font-size:28px;color:#F3EBDA">${ui('cookCraft')}</h1></div>
      <button class="btn-dark" id="crbook" style="display:flex;align-items:center;gap:6px;background:none;box-shadow:inset 0 0 0 1px #5B6E7C;color:#F3EBDA">${ico('book', 16, '#F2C46E')}${ui('recipeBook')}</button></div>
    <div class="ctabs" style="grid-template-columns:repeat(${tabs.length},minmax(0,1fr))">${tabs.map(([id, icon, label]) => { const on = id === active;
      return `<button class="ctab ${on ? 'on' : ''}" data-st="${id}" aria-pressed="${on}">${ico(icon, 20, on ? '#F2C46E' : '#9FB0BC')}<span>${esc(label)}</span>${id !== 'exp' && fromCart(id) ? `<i class="ccart">${ui('cartTag')}</i>` : ''}</button>`; }).join('')}</div>`;
}
const stepsBar = (labels, at) => `<div class="csteps">${labels.map((l, i) => `<span class="${i <= at ? 'on' : ''}"><i></i>${esc(l)}</span>`).join('')}</div>`;
// The recipe card that slides up, in the workshop and in the Recipe Book. mode: 'cook' (at the station: Cook it),
// 'go' (in the book, and a station is a choice away: Go to the campfire), 'away' (no station here).
function recipeSheet(r, mode) {
  const R_ = CR().recipes[r], st = recipeState(r), craft = R_.craft, sta = stationOf(craft), made = (S.made || {})[r] || 0;
  const value = R_.makes ? CR().sell.value[R_.makes] : 0, liked = R_.makes ? Object.keys(CR().sell.likes).filter(p => CR().sell.likes[p].includes(R_.makes)) : [];
  const box = m => { const have = H.mat(S, m), need = R_.needs[m], ok = have >= need;
    return `<button type="button" class="cbox" data-info="mat:${m}"><span class="cslot" style="border:${ok ? '1.5px solid #5E9A9B' : '1.5px dashed #B04A34'}">${matPic(m)}</span><span style="font-size:13px;line-height:1.2;text-align:center;color:#2B2118">${esc(mname(m))}</span><span style="font-family:var(--sc);font-weight:800;font-size:13px;color:${ok ? '#2E6566' : '#8E3524'}">${Math.min(have, need)} / ${need}</span></button>`; };
  const hint = st.key === 'missing' ? ui('youNeed', { g: st.miss.map(([m, n]) => `${n} ${mname(m)}`).join(', ') }) + ' ' + whereToGet(st.miss[0][0]) + '.'
    : st.key === 'level' ? ui('needsCraftLevel', { c: ui('craft_' + craft), n: R_.level, l: craftLevel(craft) }) : st.key === 'fitted' ? ui('alreadyFitted') + '.' : '';
  const facts = [[ui('factMakes'), R_.crate ? ui(R_.n > 1 ? 'nCrates' : 'nCrate', { n: R_.n }) : '×' + R_.n],
    [ui('factSells'), value ? (liked.length ? ui('sellsMore', { n: value, p: W().places[liked[0]] ? W().places[liked[0]].name : liked[0] }) : ui('sellsFor', { n: value })) : ui('atMarket')],
    [ui('factMade'), made ? ui(made > 1 ? 'madeTimes' : 'madeOnce', { n: made }) : ui('madeNever')]];
  const btn = mode === 'cook' ? (st.key === 'ready' ? `<button class="btn-gold" id="crmake">${ico(CR().stations[sta].icon, 18, '#1B1208')}${esc(ui('cookIt', { v: ui('verb_' + craft) }))}</button>` : `<button class="btn-gold" disabled style="opacity:0.55">${ico('lock', 18, '#1B1208')}${esc(st.key === 'level' ? st.text : st.key === 'fitted' ? ui('alreadyFitted') : ui('needsMore'))}</button>`)
    : mode === 'go' ? `<button class="btn-gold" id="crgoto">${ico(CR().stations[sta].icon, 18, '#1B1208')}${esc(ui('goToStation', { s: ui('st_' + sta).toLowerCase() }))}</button>` : '';
  const foot = (mode === 'away' ? ui('makeItAt', { w: ui('stationFor_' + craft) }) + ' ' : '') + ui('testOdds', { s: sname(craftSkill(r)), a: craftBase(r), d: R_.dc, o: oddsText(craftBase(r), R_.dc) });
  const ref = madeOf(R_);
  return `<div class="csheet" role="dialog" aria-label="${esc(recipeName(r))}"><button type="button" class="csheetbg" id="shclose" aria-label="${ui('close')}"></button>
    <div class="csheetin"><span class="cgrip"></span>
      <div style="display:flex;align-items:center;gap:12px"><${ref ? `button type="button" data-info="${ref}"` : 'span'} class="cslot cbig">${madePic(R_, 30)}</${ref ? 'button' : 'span'}>
        <span style="display:flex;flex-direction:column;gap:2px;min-width:0"><span class="lab" style="font-size:11px;color:#8A5A1A">${esc(ui('craft_' + craft) + ' · ' + ui('st_' + sta))}</span><span style="font-family:var(--fell);font-size:23px;line-height:1.1;color:#231A12">${esc(recipeName(r))}</span></span></div>
      <span style="font-size:15px;line-height:1.4;color:#3D2F22">${esc(madeEffect(R_))}</span>
      <div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap">${Object.keys(R_.needs).map(box).join('')}</div>
      ${hint ? `<span style="font-size:14px;line-height:1.35;color:#8E3524">${esc(hint)}</span>` : ''}
      <div class="cfacts">${facts.map(([k, v]) => `<span><b>${esc(k)}</b>${esc(v)}</span>`).join('')}</div>
      ${btn}<span style="text-align:center;font-size:13px;line-height:1.35;color:#6A5440">${esc(foot)}</span></div></div>`;
}
// The recipe card closes with a tap beside it, or by pulling it down by its grip or from the top of its content.
function bindSheet(close) {
  const bg = $('#shclose'); if (!bg) return; bg.onclick = close;
  const card = $('.csheetin'); let y0 = null, dy = 0;
  card.addEventListener('touchstart', e => { y0 = card.scrollTop <= 0 ? e.touches[0].clientY : null; dy = 0; card.style.transition = 'none'; }, { passive: true });
  card.addEventListener('touchmove', e => { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); if (dy > 0) { card.style.transform = `translateY(${dy}px)`; if (e.cancelable) e.preventDefault(); } }, { passive: false });
  card.addEventListener('touchend', () => { if (y0 === null) return; y0 = null; card.style.transition = 'transform 0.2s ease';
    if (dy > 90) { card.style.transform = 'translateY(100%)'; setTimeout(close, 180); } else card.style.transform = ''; });
}
// A craft level up with recipes a level can teach (craftChoices): pick one, the other becomes a rumour.
let CR_CHOSE = null;   // { r, other }: what you just picked, shown once
function choiceView() {
  SCREEN = 'craftchoice'; VIEW = 'craft';
  const c = S.craftChoice, done = CR_CHOSE, opts = c ? c.opts : [done.r].concat(done.other ? [done.other] : []), craft = CR().recipes[opts[0]].craft;
  const cards = opts.map(r => { const R_ = CR().recipes[r], on = done && done.r === r, off = done && done.r !== r;
    return `<div class="chcard ${on ? 'on' : ''} ${off ? 'off' : ''}"><div style="display:flex;align-items:center;gap:12px"><span class="cslot cbig">${madePic(R_, 26)}</span><span style="display:flex;flex-direction:column;gap:2px;min-width:0"><span class="lab" style="font-size:11px;color:#8A5A1A">${esc(ui('craft_' + craft))}</span><span style="font-family:var(--fell);font-size:22px;line-height:1.05;color:#231A12">${esc(recipeName(r))}</span><span style="font-size:13px;color:#5A4632">${esc(needsLine(R_))}</span></span></div>
      <span style="font-size:14.5px;line-height:1.4;color:#3D2F22">${esc(madeEffect(R_))}</span>
      ${done ? `<span class="lab chstate">${esc(on ? ui('chLearned') : ui('chRumour'))}</span>` : `<button type="button" class="btn-gold" data-pick="${r}" style="min-height:46px">${ico('book', 16, '#1B1208')}${ui('chLearn')}</button>`}</div>`; }).join('');
  $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:14px">
      <div style="display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center"><span class="lab" style="font-size:11px;color:#C9A56A">${esc(ui('craft_' + craft) + ' · ' + ui('levelN', { n: c ? c.lv : done.lv }))}</span><h1 class="h1" style="font-size:28px;color:#F3EBDA">${ui('chTitle')}</h1><span style="font-size:14px;line-height:1.4;color:#B9C6CF">${esc(ui(opts.length > 1 ? 'chSub' : 'chSubOne'))}</span></div>
      ${cards}
      ${done ? `<div class="mdeal">${ico('check', 16, '#A9D6D2')}<span>${esc(done.other ? ui('chDone', { r: recipeName(done.r), o: recipeName(done.other) }) : ui('chDoneOne', { r: recipeName(done.r) }))}</span></div>
        <button class="btn-dark" id="chback" style="width:100%;min-height:46px">${ico('goback', 16, '#B9C6CF')}${ui('backToRecipes')}</button>` : ''}</main>${nav()}`, 'radial-gradient(ellipse at 50% 20%,#1E2A35 0%,#141A22 60%)');
  document.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { const r = b.dataset.pick, other = c.opts.find(x => x !== r) || null;
    learnRecipe(S, r); if (other) hearOf(S, other, 'level', c.lv); delete S.craftChoice; CR_CHOSE = { r, other, lv: c.lv }; save(); choiceView(); });
  const bk = $('#chback'); if (bk) bk.onclick = () => { CR_CHOSE = null; craftView(); };
  bindChrome();
}
function craftView() {
  ensureCraft(S); SCREEN = 'craft'; VIEW = 'craft';
  const sts = stationsHere(); if (CR_ST !== 'exp' && !sts.includes(CR_ST)) CR_ST = sts[0];
  if (CR_ST === 'exp') return expView();
  const craft = CR().stations[CR_ST].craft;
  if (CR_MAKE && (CR().recipes[CR_MAKE] || {}).craft !== craft) CR_MAKE = null;
  if (CR_MAKE) return makeView(CR_MAKE);
  if (S.craftChoice || CR_CHOSE) return choiceView();
  const order = { ready: 0, missing: 1, fitted: 2, level: 3 };
  const known = Object.keys(CR().recipes).filter(r => CR().recipes[r].craft === craft && knows(S, r)).map(r => [r, recipeState(r)]).sort((a, b) => order[a[1].key] - order[b[1].key]);
  const ready = known.filter(([, s]) => s.key === 'ready').length;
  const rows = known.map(([r, s]) => { const R_ = CR().recipes[r];
    return `<button type="button" class="crow ${s.key}" data-rc="${r}"><span class="cslot">${madePic(R_, 22)}</span><span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:3px"><span style="font-family:var(--fell);font-size:17px;line-height:1.1;color:#F3EBDA">${esc(recipeName(r))}${R_.n > 1 ? ' ×' + R_.n : ''}</span><span style="font-size:13px;line-height:1.3;color:#B9C6CF">${esc(needsLine(R_))}</span><span class="lab" style="font-size:11px;letter-spacing:0.04em;color:${STATE_INK[s.key][0]}">${esc(s.text)}</span></span>${ico('chev', 18, '#7D8C97')}</button>`; }).join('');
  const l = craftLevel(craft), bonusNote = S.craftBonus ? `<div class="chint" style="color:#F2C46E">${ico('star', 16, '#F2C46E')}<span>${esc(ui('craftBonusNote', { n: S.craftBonus }))}</span></div>` : '';
  $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:12px">${coach('craft')}${craftTop(CR_ST)}
      <div class="crbox"><div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px"><span class="lab" style="font-size:12px;color:#F2C46E">${esc(ui('craftLevelN', { c: ui('craft_' + craft), n: l }))}</span><span style="font-size:13px;color:#B9C6CF">${esc(ui('testsSkill', { s: sname(CR().crafts[craft].skill) }))}</span></div><span class="crbar"><span style="width:${levelPct(craft)}%"></span></span></div>
      ${CR_MSG ? `<div class="mdeal">${ico('check', 16, '#A9D6D2')}<span>${CR_MSG}</span></div>` : ''}${bonusNote}
      <span class="lab" style="font-size:11px;color:#C9A56A">${esc(ui('craftKnowReady', { n: known.length, r: ready }))}</span>
      <div style="display:flex;flex-direction:column;gap:8px">${rows || `<p class="empty-note">${esc(ui('craftNoneKnown'))}</p>`}</div>
      <button class="btn-dark" id="crleave" style="width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;gap:8px">${ico('goback', 16, '#B9C6CF')}${ui('leaveCraft')}</button></main>
      ${CR_SHEET ? recipeSheet(CR_SHEET, 'cook') : ''}${nav()}`, 'radial-gradient(ellipse at 50% 20%,#1E2A35 0%,#141A22 60%)');
  bindCraftTop();
  document.querySelectorAll('[data-rc]').forEach(b => b.onclick = () => { CR_SHEET = b.dataset.rc; CR_MSG = ''; craftView(); });
  bindSheet(() => { CR_SHEET = null; craftView(); });
  const mk = $('#crmake'); if (mk) mk.onclick = () => { CR_MAKE = CR_SHEET; CR_SHEET = null; CR_RES = null; CR_MSG = ''; craftView(); };
  $('#crleave').onclick = () => { CR_MSG = ''; CR_EXP = []; CR_SHEET = null; CR_MAKE = null; if (CR_CART) { CR_CART = false; heroTab = 'caravan'; return openView('hero'); } VIEW = 'story'; render(); };
  bindChrome();
}
function bindCraftTop() {
  document.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { CR_ST = b.dataset.st; CR_SHEET = null; CR_MAKE = null; CR_RES = null; CR_MSG = ''; if (CR_ST === 'exp') { CR_EXP = []; CR_XSTEP = 0; CR_XRES = null; } craftView(); });
  $('#crbook').onclick = () => { CR_FROM = 'craft'; BOOK_OPEN = null; openView('recipes'); };
}
// Making one recipe: what you make, its ingredients into the pot, the test (the Fate Deck screen every test uses),
// and what came of it.
function makeView(r, t) {
  const R_ = CR().recipes[r], craft = R_.craft, st = recipeState(r), res = !t && CR_RES && CR_RES.r === r ? CR_RES : null, sk = craftSkill(r), base = craftBase(r);
  const made = (S.made || {})[r] || 0, it = R.items[R_.makes] || {}, value = R_.makes ? CR().sell.value[R_.makes] : 0;
  const tags = [it.heal ? [ui('tagHeals', { n: it.heal }), 'good'] : 0, it.cond ? [(L().conditions[it.cond] || [it.cond])[0] + (it.days ? ' · ' + ui('tagDays', { n: it.days }) : ''), 'good'] : 0,
    it.cures ? [ui('tagCures', { c: (L().conditions[it.cures] || [it.cures])[0] }), 'good'] : 0, it.food ? [ui('tagFood'), ''] : 0, value ? [ui('sellsFor', { n: value }), ''] : 0].filter(Boolean);
  const ref = madeOf(R_);
  const dish = res ? `<div style="display:flex;align-items:center;gap:12px"><span class="cslot" style="width:52px;height:52px">${madePic(R_, 24)}</span><span style="display:flex;flex-direction:column;gap:2px;min-width:0"><span style="font-family:var(--fell);font-size:22px;line-height:1.05;color:#F3EBDA">${esc(recipeName(r))}</span><span style="font-size:13px;color:#B9C6CF">${esc(ui('craft_' + craft))}</span></span></div>`
    : parchment(`<div style="display:flex;gap:12px"><${ref ? `button type="button" data-info="${ref}"` : 'span'} class="cslot cdish">${madePic(R_, 40)}</${ref ? 'button' : 'span'}>
        <div style="display:flex;flex-direction:column;gap:4px;min-width:0"><span class="lab" style="font-size:11px;color:#8A5A1A">${esc(ui('craft_' + craft) + ' · ' + (R_.crate ? ui(R_.n > 1 ? 'nCrates' : 'nCrate', { n: R_.n }) : ui('makesN', { n: R_.n })))}</span><h2 style="margin:0;font-family:var(--fell);font-weight:400;font-size:24px;line-height:1.05;color:#231A12">${esc(recipeName(r))}</h2><span style="font-size:14px;line-height:1.35;color:#3D2F22">${esc(madeEffect(R_))}</span></div></div>
      ${tags.length ? `<div style="display:flex;flex-wrap:wrap;gap:6px">${tags.map(([t, k]) => `<span class="ctag ${k}">${esc(t)}</span>`).join('')}</div>` : ''}
      <span style="font-size:13px;line-height:1.35;color:#6A5440;font-style:italic">${esc(made ? ui('madeSoFar', { n: made }) : ui('madeNotYet'))}</span>`, 'padding:12px');
  const slots = Object.keys(R_.needs).map(m => { const ok = H.mat(S, m) >= R_.needs[m];
    return `<button type="button" class="cpotslot" data-info="mat:${m}" style="border-color:${ok ? '#E0A040' : '#B04A34'};border-style:${ok ? 'solid' : 'dashed'}">${matPic(m, 26, 100)}<span class="cpotn">×${R_.needs[m]}</span><span class="cpotname">${esc(mname(m))}</span></button>`; }).join('<span class="cplus" aria-hidden="true">+</span>');
  const bonusNote = S.craftBonus ? `<div class="chint" style="color:#F2C46E">${ico('star', 16, '#F2C46E')}<span>${esc(ui('craftBonusNote', { n: S.craftBonus }))}</span></div>` : '';
  const homeNote = isHome(r) ? `<div class="chint" style="color:#A9D6D2">${ico('star', 16, '#A9D6D2')}<span>${esc(ui('homeCraftNote', { s: sname(sk) }) + (homeBonus(r) ? ' ' + ui('homeCraftPerk', { p: passiveFrom(S, 'homeCraft').join(', ') }) : ''))}</span></div>` : '';
  const hint = st.key === 'missing' ? ui('youNeed', { g: st.miss.map(([m, n]) => `${n} ${mname(m)}`).join(', ') }) + ' ' + whereToGet(st.miss[0][0]) + '.' : st.key === 'level' ? ui('needsCraftLevel', { c: ui('craft_' + craft), n: R_.level, l: craftLevel(craft) }) : '';
  const go = st.key === 'ready' ? `<button class="btn-gold" id="crgo">${ico(CR().stations[CR_ST].icon, 18, '#1B1208')}${esc(res ? ui('cookAgain', { v: ui('verb_' + craft) }) + ' · ' : ui('verb_' + craft) + ' · ')}${esc(sname(sk))} ${base} vs ${R_.dc}</button>`
    : `<button class="btn-gold" disabled style="opacity:0.55">${ico('lock', 18, '#1B1208')}${esc(st.key === 'level' ? st.text : st.key === 'fitted' ? ui('alreadyFitted') : res ? ui('notEnoughAgain') : ui('needsMore'))}</button>`;
  const ck = t ? { k: t.k, base: t.r.base, bonus: t.r.bonus, dc: t.dc } : res && res.check;
  const result = res ? parchment(`<div style="display:flex;align-items:center;justify-content:space-between"><span class="lab" style="color:#8A5A1A">${ui('result')}</span>${darkChip(res.ok ? (res.fine ? ui('fineWork') : ui('success')) : ui('failure'), '#FFFFFF', res.ok ? '#3F7778' : '#A8432F', res.ok ? '#3F7778' : '#A8432F', res.ok ? 'check' : 'minus')}</div>
      ${ck ? `<div style="display:flex;align-items:baseline;justify-content:center;gap:10px;font-family:var(--fell);color:#231A12"><span style="font-size:30px">${ck.total === null ? ui('missed') : `${ck.base} ${cardSign(ck.card)} = ${ck.total}`}</span><span style="font-size:20px;color:#6A5440">${ck.sure ? esc(ck.sure) : `${res.ok ? '≥' : '<'} ${ck.dc}`}</span></div>` : ''}
      <p style="margin:0;font-family:var(--fell);font-size:19px;line-height:1.25;color:#231A12;text-align:center">${res.msg}</p>
      ${ck ? `<p style="margin:0;font-size:14px;line-height:1.45;color:#5A4632;text-align:center">${ui(ck.card === 'miss' || ck.card === 'x2' ? 'reshuffle' : ck.card === 'blessing' || ck.card === 'curse' ? 'tempGone' : 'discardNote', { c: L().cards[ck.card] })}</p>` : ''}
      <div style="display:flex;flex-direction:column;gap:5px;padding-top:8px;border-top:1px solid #D9C9A3"><div style="display:flex;align-items:baseline;justify-content:space-between"><span class="lab" style="font-size:11px;color:#8A5A1A">${esc(ui('craftLevelN', { c: ui('craft_' + craft), n: craftLevel(craft) }))}</span><span style="font-size:13px;color:#5A4632">${esc(res.ok ? ui('xpGained', { n: res.xp }) : ui('xpNone'))}</span></div><span class="crbar" style="background:rgba(140,105,55,0.25)"><span style="width:${levelPct(craft)}%"></span></span></div>`, 'padding:14px 16px') : '';
  // Your skill, the card from your Fate Deck and the test, as on every test screen: here on the making screen.
  const testRow = ck ? (() => { const flipped = !t, card = t ? t.r.card : ck.card, turn = flipped && CR_TURN; CR_TURN = false;
    const face = `<span class="flipper"><span class="face"><span class="card" style="width:108px;height:156px;border-radius:13px;background:repeating-linear-gradient(45deg,#1B2530 0 6px,#22303C 6px 12px)">${cardEmblem(64)}</span></span><span class="face back">${cardFaceBig(card)}</span></span>`;
    return `<div style="display:flex;align-items:center;justify-content:center;gap:10px">
      <div style="display:flex;flex-direction:column;align-items:center;gap:6px"><span class="shield" style="width:54px;height:60px">${shieldBadge(54, 60, SKILL_STYLE[ck.k].badge)}<span class="shn">${ck.base}</span></span><span class="lab" style="font-size:10px;color:#C4B8E6">${ui('yourSkill', { s: sname(ck.k) })}</span>${ck.bonus ? `<span class="lab" style="font-size:10px;color:#F2C46E">${ui('inclBonus', { n: ck.bonus })}</span>` : ''}</div>
      <span style="font-family:var(--fell);font-size:30px;color:#C99A4A">+</span>
      ${t ? `<button id="flipcard" aria-label="${ui('drawCard')}" style="position:relative;width:108px;height:156px;padding:0;border:0;background:none;cursor:pointer;perspective:800px">${face}</button>` : `<span class="cshown ${turn ? 'cturning' : ''}" aria-label="${esc(L().cards[card] || card)}">${cardFaceBig(card)}</span>`}
      <span style="font-family:var(--fell);font-size:30px;color:#C99A4A">vs</span>
      <div style="display:flex;flex-direction:column;align-items:center;gap:6px"><span class="shield" style="width:54px;height:60px">${shieldBadge(54, 60, '#2B2118')}<span class="shn">${ck.dc}</span></span><span class="lab" style="font-size:10px;color:#9FB0BC">${ui('difficulty')}</span></div></div>`; })() : '';
  const small = `<div style="display:flex;align-items:center;gap:12px"><span class="cslot" style="width:52px;height:52px">${madePic(R_, 24)}</span><span style="display:flex;flex-direction:column;gap:2px;min-width:0"><span style="font-family:var(--fell);font-size:22px;line-height:1.05;color:#F3EBDA">${esc(recipeName(r))}</span><span style="font-size:13px;color:#B9C6CF">${esc(ui('craft_' + craft))}</span></span></div>`;
  const body = t ? `${small}${testRow}<p style="margin:0;text-align:center;font-size:15px;color:#B9C6CF">${ui('tapCard')}</p><p style="margin:0;text-align:center;font-size:13px;color:#7D8C97">${ui('inThePot')}</p>`
    : res ? `${ck ? testRow : small}${result}`
    : `${dish}<div class="cpot"><span class="lab" style="font-size:11px;color:#C9A56A">${ui('intoPot')}</span><div style="display:flex;align-items:center;justify-content:center;gap:10px">${slots}</div><span style="font-size:13px;color:#9FB0BC">${esc(ui('bagHas', { g: Object.keys(R_.needs).map(m => `${H.mat(S, m)} ${mname(m)}`).join(', ') }))}</span></div>`;
  $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:10px">${craftTop(CR_ST)}
      ${stepsBar([ui('stepIngredients'), ui('stepTest'), ui('stepResult')], t ? 1 : res ? 2 : 0)}
      ${body}
      ${!t && CR_MSG ? `<div class="mdeal">${ico('check', 16, '#A9D6D2')}<span>${CR_MSG}</span></div>` : ''}
      ${!t && hint ? `<div class="chint">${ico(st.key === 'level' ? 'lock' : 'eye', 16, '#F0A592')}<span>${esc(hint)}</span></div>` : ''}${t ? '' : homeNote + bonusNote}
      ${t ? '' : `<div style="margin-top:auto;display:flex;flex-direction:column;gap:8px">${go}<button class="btn-dark" id="crlist" style="width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;gap:8px">${ico('goback', 16, '#B9C6CF')}${ui('backToRecipes')}</button></div>`}</main>${nav()}`, 'radial-gradient(ellipse at 50% 20%,#1E2A35 0%,#141A22 60%)');
  if (t) {   // the card: turn it, and what came of it shows on this same screen
    $('#flipcard').onclick = () => { if (t.flipped) return; t.flipped = true; save(); feel('tap'); hear('flip'); setTimeout(() => hear(t.r.ok ? 'pass' : 'fail'), 420);
      CR_TURN = true; RESUME = null; testDone(t); };
    bindChrome(); return;
  }
  bindCraftTop();
  const g = $('#crgo'); if (g) g.onclick = () => makeRecipe(r);
  $('#crlist').onclick = () => { CR_MAKE = null; CR_RES = null; CR_MSG = ''; craftView(); };
  bindChrome();
}
// A craft test waiting for its card (also after closing the game): the making screen with the card face down.
function craftTest(t) {
  const r = t.p.r, st = stationOf(CR().recipes[r].craft); if (stationsHere().includes(st)) CR_ST = st;
  CR_MAKE = r; CR_SHEET = null; SCREEN = 'test'; VIEW = 'story'; RESUME = () => craftTest(t);
  if (t.flipped) { RESUME = null; return testDone(t); }
  makeView(r, t);
}
// Experiment: choose two or three materials, put them in the pot, taste. No test: it only takes time.
function expView() {
  const mine = Object.keys(S.mats).filter(m => S.mats[m] > 0), step = CR_XSTEP, x = CR_XRES;
  const slots = [0, 1, 2].map(i => { const m = CR_EXP[i];
    return m ? `<button type="button" class="cpotslot" ${step === 0 ? `data-xd="${m}" aria-label="${esc(ui('takeOut', { m: mname(m) }))}"` : `data-info="mat:${m}"`}>${matPic(m, 26, 100)}<span class="cpotname">${esc(mname(m))}</span></button>`
      : `<span class="cpotslot empty"><span class="cpotname">${i < 2 ? ui('pickBox') : ui('optionalBox')}</span></span>`; }).join('');
  const tries = (CR_TRIES[S.place] || []);
  const bag = mine.length ? `<span class="lab" style="font-size:11px;color:#C9A56A">${ui('materials')}</span><div class="pgrid six">${mine.map(m => { const on = CR_EXP.includes(m), col = CR().mats[m].rare ? '#8C7BB8' : '#A9894E';
      return `<button type="button" class="pcell" data-xm="${m}" aria-pressed="${on}" aria-label="${esc(mname(m))} ×${S.mats[m]}" style="border:${on ? '2px solid #E0A040' : `1.5px solid ${col}`};box-shadow:inset 0 0 12px ${col}40">${matPic(m, 24, 80)}<span class="pqty">${S.mats[m]}</span></button>`; }).join('')}</div>`
    : `<p class="empty-note">${ui('bagEmpty')}</p>`;
  let result = '';
  if (step === 2 && x) {
    if (x.kind === 'new') { const R_ = CR().recipes[x.r], ref = madeOf(R_);
      result = parchment(`<span class="lab" style="font-size:11px;color:#8A5A1A">${ui('expDiscoveredLab')}</span><div style="display:flex;gap:12px"><${ref ? `button type="button" data-info="${ref}"` : 'span'} class="cslot cdish">${madePic(R_, 40)}</${ref ? 'button' : 'span'}><div style="display:flex;flex-direction:column;gap:4px;min-width:0"><span style="font-family:var(--fell);font-size:23px;line-height:1.05;color:#231A12">${esc(recipeName(x.r))}</span><span style="font-size:14px;line-height:1.35;color:#3D2F22">${esc(madeEffect(R_))}</span></div></div>
        <span style="font-size:13px;line-height:1.35;color:#6A5440;font-style:italic">${esc(ui('discovered', { r: recipeName(x.r) }) + ' ' + ui('expInBook'))}</span>${x.q ? `<span style="font-size:13px;color:#2E6566">${x.q}</span>` : ''}`, 'padding:12px');
    } else { const look = { known: ['#C9D6DE', 'book'], close: ['#F2C46E', 'eye'], none: ['#9FB0BC', 'close'] }[x.kind];
      result = `<div class="cnote" style="color:${look[0]}">${ico(look[1], 18, look[0])}<span>${esc(x.text)}</span></div>`; }
  }
  const btn = step === 0 ? `<button class="btn-gold" id="crgo" ${CR_EXP.length >= 2 ? '' : 'disabled style="opacity:0.55"'}>${ico('flame', 18, '#1B1208')}${ui(CR_EXP.length >= 2 ? 'expPut' : 'expPickMore')}</button>`
    : step === 1 ? `<button class="btn-gold" id="crtaste">${ico('eye', 18, '#1B1208')}${ui('expTaste')}</button>` : `<button class="btn-gold" id="crgo">${ico('flame', 18, '#1B1208')}${ui('expAgain')}</button>`;
  $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:10px">${coach('craft')}${craftTop('exp')}
      ${stepsBar([ui('stepChoose'), ui('stepPot'), ui('stepResult')], step)}
      <div class="cpot"><span class="lab" style="font-size:11px;color:#C9A56A">${ui(step === 0 ? 'expPick' : step === 1 ? 'stepPot' : 'expWhatCame')}</span><div style="display:flex;align-items:center;justify-content:center;gap:8px;opacity:${step ? 0.65 : 1}">${slots}</div><span style="font-size:13px;line-height:1.35;color:#9FB0BC;text-align:center">${esc(step === 0 ? ui('expPickHelp') : step === 1 ? ui('expSimmer') : ui('expTried', { g: CR_EXP.map(mname).join(' + ') }))}</span></div>
      ${step === 0 ? bag : ''}${result}
      ${tries.length && step !== 1 ? `<span class="lab" style="font-size:11px;color:#C9A56A">${ui('expTriedHere')}</span><div style="display:flex;flex-direction:column;gap:6px">${tries.map(t => `<div class="ctry"><span>${esc(t.what)}</span><b style="color:${t.ink}">${esc(ui('tried_' + t.kind))}</b></div>`).join('')}</div>` : ''}
      <div style="margin-top:auto;display:flex;flex-direction:column;gap:6px">${btn}${step === 0 ? `<span style="text-align:center;font-size:13px;color:#9FB0BC">${ui('expNoTest')}</span>` : ''}</div></main>${nav()}`, 'radial-gradient(ellipse at 50% 20%,#1E2A35 0%,#141A22 60%)');
  bindCraftTop();
  document.querySelectorAll('[data-xm]').forEach(b => b.onclick = () => { const m = b.dataset.xm; CR_EXP = CR_EXP.includes(m) ? CR_EXP.filter(y => y !== m) : CR_EXP.concat(CR_EXP.length < 3 ? [m] : []); craftView(); });
  document.querySelectorAll('[data-xd]').forEach(b => b.onclick = () => { CR_EXP = CR_EXP.filter(y => y !== b.dataset.xd); craftView(); });
  const g = $('#crgo'); if (g) g.onclick = () => { if (step === 0) { if (CR_EXP.length < 2) return; CR_XSTEP = 1; } else { CR_XSTEP = 0; CR_EXP = []; CR_XRES = null; } craftView(); };
  const t = $('#crtaste'); if (t) t.onclick = () => experiment();
  bindChrome();
}
// A cook in your crew cooks with their own skill when it is better than yours.
function cookHelp(R_) { const m = R_.craft === 'cooking' && window.CARAVAN && crewWith(S, 'cook'); return m ? Math.max(0, crewSkill(m, 'survival') - skill(S, 'survival')) : 0; }
function makeRecipe(r) {
  const R_ = CR().recipes[r], sk = craftSkill(r);
  if (missingFor(r).length || levelLocked(r)) return;
  if (R_.crate && cartUsed() + R_.n > capNow()) { CR_MSG = esc(ui(R_.n > 1 ? 'noRoomCrates' : 'noRoomCrate', { n: R_.n })); return craftView(); }
  // A material you make (iron bar, cured leather) goes in your supplies: is there room once the ingredients are out?
  if (R_.mat) { const T_ = { mats: Object.assign({}, S.mats), world: S.world, cart: S.cart }; for (const m in R_.needs) takeMat(T_, m, R_.needs[m]);
    if (giveMat(T_, R_.mat, R_.n) < R_.n) { CR_MSG = esc(ui('noRoomSupplies')); return craftView(); } }
  S.made = S.made || {}; CR_MAKE = r; CR_RES = null; CR_MSG = '';
  // The ingredients go into the pot now: a burnt stew is gone, and leaving the screen does not bring them back.
  for (const m in R_.needs) takeMat(S, m, R_.needs[m]);
  if (S.world) passTime(S, 1);
  save();
  showCheck({ k: sk, dc: R_.dc, bonus: (S.craftBonus || 0) + cookHelp(R_) + craftBonusOf(R_.craft) + toolBonus(R_.craft) + homeBonus(r), practice: !!S.made[r], label: recipeName(r), what: 'craft', p: { r, lv: craftLevel(R_.craft) } });
}
function qualityOf(R_, res, lv) {
  const Q = CR().quality, margin = res ? res.total - R_.dc : 0, x2 = !!(res && res.card === 'x2');
  const rareMat = Object.keys(R_.needs).some(m => (CR().mats[m] || {}).rare || m === 'silver_blank');
  const rare = margin >= Q.rare.margin || (x2 && lv >= Q.rare.x2Level);
  if (rare && lv >= Q.epic.level && (rareMat || toolsFor(R_.craft).some(k => (R.items[k].epic || []).includes(R_.craft)))) return 'epic';   // a master's tool: epic without a rare material
  if (rare) return 'rare';
  if (margin >= Q.uncommon.margin || x2) return 'uncommon';
  return 'common';
}
H.qualityOf = (R_, res, lv) => qualityOf(R_, res, lv);
function cooked(r, lvBefore, ok, res) {
  const R_ = CR().recipes[r], xpBefore = craftXp(R_.craft);
  let msg, fine = false;
  if (ok) {
    S.craftBonus = 0;
    S.craftXp = S.craftXp || {}; S.craftXp[R_.craft] = craftXp(R_.craft) + (S.made[r] ? 1 : CR().levels.xpFirst);
    fine = !!(res && (res.card === 'x2' || res.total - R_.dc >= 3 - (passive(S, 'refine') || 0)) && (R_.makes || R_.mat));
    const skilled = !R_.quality && (R_.makes || R_.mat) && lvBefore >= CR().levels.extraFrom && Math.random() < CR().levels.extraChance;
    // Gear gets a quality instead of an extra piece (craften v3): how well the test went, your level, a rare material.
    const q = R_.quality ? qualityOf(R_, res, lvBefore) : null; if (q) fine = false;
    const n = R_.n + (fine ? 1 : 0) + (skilled ? 1 : 0) + (r === 'healing_draught' ? passive(S, 'brewMore') || 0 : 0);
    if (R_.makes) H.give(S, q && q !== 'common' ? R_.makes + '~' + q : R_.makes, n);
    if (R_.mat) giveMat(S, R_.mat, n);   // what does not fit is lost; makeRecipe checked the room for the plain count
    if (R_.crate) { const c = ensureTrade(S), had = c.goods[R_.crate] || 0, worth = T().goods[R_.crate].base * T().made;   // what it would have cost to buy
      c.cost[R_.crate] = Math.round(((c.cost[R_.crate] || 0) * had + worth * n) / (had + n) * 10) / 10; c.goods[R_.crate] = had + n; }
    if (R_.fx === 'harness') { ensureTrade(S); S.cart.cap += CR().harnessBonus; S.cart.harness = true; }
    if (R_.cart) { ensureTrade(S); S.cart.works = S.cart.works || {}; S.cart.works[r] = 1; }   // work on your cart (craften v3), for any cart you own
    S.stats.crafted = (S.stats.crafted || 0) + 1; if (!S.made[r]) addXp(S, 1); S.made[r] = (S.made[r] || 0) + 1; if (R_.craft === 'cooking') S.flags.craft_cooked = true;
    msg = esc(R_.crate ? ui(n > 1 ? 'madeCrates' : 'madeCrate', { n, g: gname(R_.crate) }) : fine ? ui('madeFine', { r: recipeName(r), n }) : q && q !== 'common' ? ui('madeQuality', { r: recipeName(r), q: ui('q_' + q) }) : R_.makes || R_.mat ? ui('madeIt', { r: recipeName(r), n }) : ui('fittedIt', { r: recipeName(r) }));
    if (skilled) msg += ' ' + esc(ui('skilledExtra'));
    const lvNow = craftLevel(R_.craft); if (lvNow > lvBefore) { msg += ' ' + esc(ui('craftLevelUp', { c: ui('craft_' + R_.craft), n: lvNow }));
      const opts = craftChoices(R_.craft, lvNow); if (opts.length) S.craftChoice = { craft: R_.craft, lv: lvNow, opts }; }
  } else { S.craftBonus = Math.min(3, (S.craftBonus || 0) + 1); msg = esc(ui('craftFailed', { n: S.craftBonus })); }
  const qd = craftQuestCheck(S); if (qd) msg += ' ' + qd;
  CR_MAKE = r; CR_RES = { r, ok, fine, msg, xp: craftXp(R_.craft) - xpBefore, check: res ? { k: craftSkill(r), base: res.base, bonus: res.bonus, card: res.card, total: res.total, dc: R_.dc, sure: res.sure } : null }; CR_MSG = ''; CR_SHEET = null;
  const st = stationOf(R_.craft); if (stationsHere().includes(st)) CR_ST = st;
  save(); levelGate(craftView);
}
// Tasting what is in the pot: a new recipe, one you know, a hint, or nothing. Every craft whose station is here counts.
function experiment() {
  const pick = CR_EXP.slice().sort().join(',');
  if (S.world) passTime(S, 1);
  const crafts = stationsHere().map(st => CR().stations[st].craft);
  const same = r => Object.keys(CR().recipes[r].needs).sort().join(',') === pick;
  const mine = Object.keys(CR().recipes).filter(r => crafts.includes(CR().recipes[r].craft));
  const unknown = mine.filter(r => !CR().recipes[r].cls && !knows(S, r));
  const hit = unknown.find(same), knownHit = mine.find(r => knows(S, r) && same(r));
  let x;
  if (hit) { learnRecipe(S, hit); addXp(S, 2); x = { kind: 'new', r: hit, q: craftQuestCheck(S) || '' }; }
  else if (knownHit) x = { kind: 'known', text: ui('expKnown', { r: recipeName(knownHit) }) };
  else { const close = unknown.find(r => Object.keys(CR().recipes[r].needs).some(m => pick.split(',').includes(m)));
    if (close) hearOf(S, close, 'experiment');
    x = close ? { kind: 'close', text: ui('almost', { h: CR().hints[close] }) } : { kind: 'none', text: ui('nothingCame') }; }
  const what = CR_EXP.map(mname).join(' + '), ink = { new: '#A9D6D2', known: '#B9C6CF', close: '#F2C46E', none: '#7D8C97' }[x.kind];
  CR_TRIES[S.place] = [{ what, kind: x.kind, ink }].concat((CR_TRIES[S.place] || []).filter(t => t.what !== what)).slice(0, 4);
  CR_XRES = x; CR_XSTEP = 2;
  save(); levelGate(craftView);
}
function openCraft(o) { CR_CART = !!(o && o.cart); if (S.scene === 'w_craft_intro') S.scene = hub(); CR_MSG = ''; CR_EXP = []; CR_SHEET = null; CR_MAKE = null; CR_RES = null; CR_XSTEP = 0; CR_XRES = null; if (CR_ST === 'exp') CR_ST = null; save(); craftView(); }
// You are at a place where "Cook and craft" is a choice in the story: the Recipe Book can take you there.
const craftAtHand = () => !!(S.world && S.flags.craft_open && !S.fight && S.scene === hub() && VIEW !== 'craft');

// ---------- recipe book ----------
// One section per craft that opens and closes, with your level, how many you know and how many are ready.
// A known recipe opens the same card as in the workshop.
// The card of a rumour: a vague picture, what you heard and from where, and that there may be other ways.
let CR_RUMOUR = null;
const RUM_ICON = { taste: 'mug', story: 'talk', apart: 'hammer', experiment: 'flask', level: 'star', master: 'eye', blueprint: 'scroll' };
function rumourSheet(r) {
  const R_ = CR().recipes[r], hard = (R_.level || 1) > craftLevel(R_.craft), lines = rumourLines(r);
  return `<div class="csheet" role="dialog" aria-label="${esc(recipeName(r))}"><button type="button" class="csheetbg" id="shclose" aria-label="${ui('close')}"></button>
    <div class="csheetin"><span class="cgrip"></span>
      <div style="display:flex;align-items:center;gap:12px"><span class="cslot cbig rumpic">${madePic(R_, 30)}</span><span style="display:flex;flex-direction:column;gap:2px;min-width:0"><span class="lab" style="font-size:11px;color:#8A5A1A">${esc(ui('rumourW') + ' · ' + ui('craft_' + R_.craft))}</span><span style="font-family:var(--fell);font-size:24px;line-height:1.05;color:#231A12">${esc(recipeName(r))}</span><span style="font-size:13px;color:#6A5440">${esc(ui('rumourSub'))}</span></span></div>
      ${hard ? `<span class="rumhard">${esc(ui('rumHardLong', { n: R_.level }))}</span>` : ''}
      <span class="lab" style="font-size:11px;color:#8A5A1A">${esc(ui(lines.length > 1 ? 'rumHeardN' : 'rumHeardOne', { n: lines.length }))}</span>
      ${lines.map(l => `<div class="rumway"><span class="rumico">${ico(RUM_ICON[l.way] || 'help', 16, '#F2C46E')}</span><span style="display:flex;flex-direction:column;gap:3px"><span class="lab" style="font-size:11px;color:#5A4632">${esc(ui('rumWay_' + l.way))}</span><span style="font-size:14.5px;line-height:1.35;color:#231A12">${esc(l.text)}</span></span></div>`).join('')}
      <span style="font-size:13px;line-height:1.35;color:#6A5440;font-style:italic">${esc(ui('rumOther'))}</span>
      <button type="button" class="btn-dark" id="rmclose" style="min-height:46px">${ui('close')}</button></div></div>`;
}
// Your path in a craft (craften v3): how far to the next level, and what there is up to your level.
function craftPath(cr, rs) {
  const l = craftLevel(cr), at = CR().levels.at, next = at[l], left = next == null ? 0 : next - craftXp(cr);
  const mine = rs.filter(r => !CR().recipes[r].cls && (CR().recipes[r].level || 1) <= l);
  const k = mine.filter(r => knows(S, r)).length, h = mine.filter(r => !knows(S, r) && heardOf(S, r)).length, u = mine.length - k - h;
  const bonus = craftBonusOf(cr), nextBonus = CR().levels.bonusAt.find(b => b > l);
  return `<div class="bpath"><span>${esc(next == null ? ui('pathTop', { n: l }) : ui(left === 1 ? 'pathNextOne' : 'pathNext', { n: left, l: l + 1 }))}</span>
    <span>${esc(ui('pathUpTo', { l, k, h, u }))}</span>${bonus || nextBonus ? `<span>${esc((bonus ? ui('pathBonus', { n: bonus }) : '') + (bonus && nextBonus ? ' · ' : '') + (nextBonus ? ui('pathBonusAt', { n: bonus + 1, l: nextBonus }) : ''))}</span>` : ''}</div>`;
}
function recipesView() {
  ensureCraft(S); hearTowns(S); SCREEN = 'recipes'; VIEW = 'recipes';
  const here = CR_FROM === 'craft' ? stationsHere() : [];
  if (!BOOK_OPEN) BOOK_OPEN = {};   // every craft closed at first, so you see them all; tap one to open it
  const all = Object.keys(CR().recipes).filter(r => !CR().recipes[r].cls || CR().recipes[r].cls === S.cls), learned = all.filter(r => knows(S, r)).length;
  const order = { ready: 0, missing: 1, fitted: 2, level: 3 };
  const groups = Object.keys(CR().crafts).map(cr => {
    const rs = Object.keys(CR().recipes).filter(r => CR().recipes[r].craft === cr), open = !!BOOK_OPEN[cr], sta = stationOf(cr);
    const known = rs.filter(r => knows(S, r)).map(r => [r, recipeState(r)]).sort((a, b) => order[a[1].key] - order[b[1].key]);
    const unheard = rs.filter(r => !knows(S, r) && !CR().recipes[r].cls && !heardOf(S, r)).length, rumours = rs.filter(r => !knows(S, r) && !CR().recipes[r].cls && heardOf(S, r)).length;
    const n = known.length, total = rs.filter(r => !CR().recipes[r].cls || CR().recipes[r].cls === S.cls).length, ready = known.filter(([, s]) => s.key === 'ready').length;
    const rows = known.map(([r, s]) => { const R_ = CR().recipes[r];
      return `<button type="button" class="brow" data-br="${r}"><span class="cslot sm">${madePic(R_, 20)}</span><span style="flex-grow:1;display:flex;flex-direction:column;gap:2px;min-width:0"><span style="font-family:var(--fell);font-size:17px;line-height:1.1;color:#231A12">${esc(recipeName(r))}${R_.n > 1 ? ' ×' + R_.n : ''}</span><span style="font-size:13px;line-height:1.35;color:#5A4632">${esc(needsLine(R_))}</span><span class="lab" style="font-size:11px;letter-spacing:0.04em;color:${STATE_INK[s.key][1]}">${esc(s.text)}</span></span>${ico('chev', 16, '#8A7F72')}</button>`; })
      // Rumours: the name, a vague picture and what you heard. Recipes you never heard of are only counted below.
      .concat(rs.filter(r => !knows(S, r) && !CR().recipes[r].cls && heardOf(S, r)).map(r => { const R_ = CR().recipes[r], hard = (R_.level || 1) > craftLevel(cr), lines = rumourLines(r);
        return `<button type="button" class="brow rumour" data-rm="${r}"><span class="cslot sm rumpic">${madePic(R_, 20)}</span><span style="flex-grow:1;display:flex;flex-direction:column;gap:2px;min-width:0"><span style="font-family:var(--fell);font-size:17px;line-height:1.1;color:#5A4632">${esc(recipeName(r))}</span><span style="font-size:13px;line-height:1.3;color:#5A4632;font-style:italic">${esc((lines[0] || {}).text || '')}</span><span class="lab" style="font-size:11px;letter-spacing:0.04em;color:${hard ? '#8E3524' : '#8A5A1A'}">${esc(hard ? ui('rumTooHard', { n: R_.level }) : lines.length > 1 ? ui('rumourWays', { n: lines.length }) : ui('rumourW'))}</span></span></button>`; }))
      .concat(rs.filter(r => !knows(S, r) && CR().recipes[r].cls).map(r => { const R_ = CR().recipes[r];
        return `<div class="brow unknown"><span class="cslot sm q">${ico('lock', 18, '#8A7F72')}</span><span style="display:flex;flex-direction:column;gap:2px"><span style="font-family:var(--fell);font-size:17px;color:#6A5440">${esc(recipeName(r))}</span><span style="font-size:13px;line-height:1.35;color:#6A5440;font-style:italic">${esc(ui('classWork', { c: (L().classes[R_.cls] || {}).name || R_.cls }))}</span></span></div>`; }))
      .concat(unheard ? [`<div class="brow unknown"><span class="cslot sm q">${ico('help', 18, '#B9A47C')}</span><span style="display:flex;flex-direction:column;gap:2px"><span style="font-size:14px;color:#6A5440;font-style:italic">${esc(ui(unheard > 1 ? 'unheardN' : 'unheardOne', { n: unheard }))}</span><span style="font-size:12.5px;color:#8A7F72">${esc(ui('unheardHow'))}</span></span></div>`] : []).join('');
    return `<div class="bsec ${open ? 'on' : ''}"><button type="button" class="bsechead" data-bk="${cr}" aria-expanded="${open}"><span class="bsecico">${ico(CR().stations[sta].icon, 20, '#F2C46E')}</span>
        <span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:5px"><span style="display:flex;align-items:baseline;justify-content:space-between;gap:8px"><span style="font-family:var(--fell);font-size:19px;line-height:1.1;color:#F3EBDA">${ui('craft_' + cr)}</span><span class="lab" style="font-size:11px;color:${ready ? '#A9D6D2' : '#7D8C97'}">${esc(ready ? ui('bookReady', { n: ready }) : n ? ui('bookNoneReady') : ui('bookNothing'))}</span></span>
        <span style="display:flex;align-items:center;gap:8px"><span class="lab" style="font-size:11px;color:#C9A56A;white-space:nowrap">${esc(ui('levelN', { n: craftLevel(cr) }))}</span><span class="crbar" style="height:5px"><span style="width:${levelPct(cr)}%"></span></span><span style="font-size:12px;color:#9FB0BC;white-space:nowrap">${esc(ui('bookKnown', { a: n, b: total }) + (rumours ? ' · ' + ui(rumours > 1 ? 'rumoursN' : 'rumourOne', { n: rumours }) : ''))}</span></span></span>${ico(open ? 'up' : 'down', 18, '#9FB0BC')}</button>
      ${open ? `<div class="bsecbody"><span style="font-size:13px;line-height:1.35;color:#B9C6CF">${esc(ui('stationFor_' + cr) + ' · ' + ui('testsSkill', { s: sname(CR().crafts[cr].skill) }))}</span>${craftPath(cr, rs)}${parchment(`<div style="position:relative;display:flex;flex-direction:column">${rows}</div>`, 'padding:2px 12px')}</div>` : ''}</div>`;
  }).join('');
  const sheet = CR_RUMOUR ? rumourSheet(CR_RUMOUR) : CR_SHEET && knows(S, CR_SHEET) ? (() => { const cr = CR().recipes[CR_SHEET].craft, sta = stationOf(cr);
    return recipeSheet(CR_SHEET, here.includes(sta) ? 'cook' : craftAtHand() && stationsHere().includes(sta) ? 'go' : 'away'); })() : '';
  $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:12px"><div style="display:flex;align-items:flex-end;justify-content:space-between;gap:10px"><div style="display:flex;flex-direction:column;gap:2px"><span class="lab" style="font-size:11px;color:#C9A56A">${esc(ui('bookLearned', { a: learned, b: all.length }))}</span><h1 class="h1" style="font-size:28px;color:#F3EBDA">${ui('recipeBook')}</h1></div><span class="crbar" style="max-width:110px;margin-bottom:8px"><span style="width:${Math.round(learned / Math.max(1, all.length) * 100)}%"></span></span></div>
      ${groups}<button class="btn-dark" id="bkback" style="width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;gap:8px">${ico('goback', 16, '#B9C6CF')}${ui(CR_FROM === 'craft' ? 'backToCraft' : S.world ? 'backToCaravan' : 'backToHero')}</button></main>${sheet}${nav()}`, 'radial-gradient(ellipse at 50% 30%,#22303C 0%,#141A22 60%)');
  document.querySelectorAll('[data-bk]').forEach(b => b.onclick = () => { BOOK_OPEN[b.dataset.bk] = !BOOK_OPEN[b.dataset.bk]; recipesView(); });
  document.querySelectorAll('[data-br]').forEach(b => b.onclick = () => { CR_SHEET = b.dataset.br; recipesView(); });
  document.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { CR_RUMOUR = b.dataset.rm; recipesView(); });
  bindSheet(() => { CR_SHEET = null; CR_RUMOUR = null; recipesView(); });
  const rc = $('#rmclose'); if (rc) rc.onclick = () => { CR_RUMOUR = null; recipesView(); };
  const mk = $('#crmake'); if (mk) mk.onclick = () => { const r = CR_SHEET; CR_SHEET = null; CR_ST = stationOf(CR().recipes[r].craft); CR_MAKE = r; CR_RES = null; CR_MSG = ''; VIEW = 'craft'; craftView(); };
  const gt = $('#crgoto'); if (gt) gt.onclick = () => { const r = CR_SHEET; CR_SHEET = null; CR_ST = stationOf(CR().recipes[r].craft); openCraft(); };
  $('#bkback').onclick = () => { CR_SHEET = null; if (CR_FROM === 'craft') { VIEW = 'craft'; craftView(); } else { heroTab = S.world ? 'caravan' : 'mats'; openView('hero'); } };
  bindChrome();
}

// ---------- hero: materials bag ----------
function matsTab() {
  ensureCraft(S);
  const cells = [];
  Object.keys(S.mats).forEach(m => { let left = S.mats[m]; while (left > 0) { const n = Math.min(left, CR().bag.stack); cells.push([m, n]); left -= n; } });
  const grid = Array.from({ length: Math.max(CR().bag.slots, cells.length) }, (_, i) => { const c = cells[i];
    if (!c) return `<span class="pcell empty" aria-hidden="true"></span>`;
    const [m, n] = c, key = 'mat:' + m, sel = SEL === key, col = CR().mats[m].rare ? '#8C7BB8' : '#A9894E';
    const src = (window.IMAGES || {})[CR().mats[m].img];
    return `<button class="pcell" data-sel="${key}" aria-expanded="${sel}" aria-label="${esc(mname(m))} ×${n}" style="border:1.5px solid ${col};box-shadow:inset 0 0 12px ${col}40${sel ? ';outline:2px solid #F3EBDA;outline-offset:2px' : ''}">${src ? `<img src="${esc(src)}" alt="" style="width:80%;height:80%;object-fit:contain">` : ico(CR().mats[m].icon, 24, '#EDE3CC')}${n > 1 ? `<span class="pqty">${n}</span>` : ''}</button>`; }).join('');
  let tip = '';
  if (SEL && SEL.startsWith('mat:')) { const m = SEL.slice(4);
    tip = tipCard(infoText('mat:' + m), mname(m)); }
  const used = bagSlots(S);
  return `<div style="display:flex;align-items:center;gap:10px"><span style="display:flex;align-items:center;gap:5px;font-family:var(--sc);font-weight:700;font-size:12px;color:#E0C48A">${ico('bag', 14, '#E0C48A')}${ui('bagCap', { a: used, b: CR().bag.slots })}</span><span class="bar" style="height:6px"><span style="width:${Math.min(100, used / CR().bag.slots * 100)}%;background:#A9894E"></span></span></div>
    <div style="position:relative"><div class="pgrid">${grid}</div>${tip}</div>
    ${Object.keys(S.mats).length ? '' : `<p class="empty-note">${ui('bagEmptyLong')}</p>`}
    <button class="btn-dark" id="openbook" style="width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;gap:8px">${ico('book', 16, '#F2C46E')}${ui('recipeBook')}</button>`;
}

// ---------- the caravan: carts and crew (phase C1) ----------
// Carts, roles, moods and life mottos live in data/caravan.js.
const CV = () => window.CARAVAN;
function ensureCaravan(S_) {
  const c = ensureTrade(S_);
  if (c.kind === 'cart') c.kind = 'mule_cart';        // the cart from B2 is a mule cart now, and keeps its space
  if (!c.cond) c.cond = 'intact';
  const T_ = toughOf(c); if (c.hp == null) c.hp = c.cond === 'damaged' ? 0 : T_; c.hp = Math.min(c.hp, T_);   // condition: from full (sound) to 0
  S_.crew = S_.crew || []; S_.hires = S_.hires || {}; S_.notes = S_.notes || [];
  // Saves from before goals counted from the day someone joined: count from now.
  S_.crew.forEach(m => { m.prog = m.prog || {}; if (m.prog.recipes0 == null) m.prog.recipes0 = Object.keys((S_.recipes) || {}).length; if (m.since == null) m.since = (S_.time || {}).day || 1; });
  return S_;
}
// ---------- wear on the cart (caravan.js: wear) ----------
const toughOf = c => (CV().carts[c.kind] || CV().carts.handcart).tough;
const breakRisk = (hp, tough) => { const W_ = CV().wear, p = hp / tough; return hp <= 0 ? 1 : p >= W_.risk ? 0 : (W_.risk - p) / W_.risk * W_.most; };
// What a journey does to the cart, before you go: how much it costs, what is left, and the risk (0 to 1) that it breaks down.
function cartRoad(S_, route, night) {
  const c = ensureCaravan(S_).cart, W_ = CV().wear, tough = toughOf(c), dmg = c.cond === 'damaged';
  if (dmg) return { dmg, cost: 0, hp: c.hp, left: c.hp, tough, risk: 0, heavy: false };
  const heavy = cartUsed() >= capNow(S_) * W_.heavyFrom;
  const cost = Math.ceil((route.days * W_.day[route.danger] + (night ? W_.night : 0)) * (heavy ? W_.heavy : 1) * (1 - H.cartSturdy(S_))), left = Math.max(0, c.hp - cost);
  return { dmg, cost, hp: c.hp, left, tough, risk: breakRisk(left, tough), heavy };
}
// You travel. Gives back { broke: true } when it breaks down on the way (story: wv_rd_breakdown), or what fell off a cart that was already damaged.
function rideCart(route, night) {
  const r = cartRoad(S, route, night), c = S.cart;
  if (r.dmg) { const D = CV().wear.drag, lost = (cartUsed() || matsHeld(S)) && Math.random() < D.chance ? (cartUsed() ? H.loseCargo(S, 1) : H.loseSupplies(S, D.supplies)) : ''; return { note: lost ? ui('cartDragged', { l: lost }) : '' }; }
  c.hp = r.left; if (r.risk && Math.random() < r.risk) return { broke: true };
  return { note: r.cost && breakRisk(c.hp, r.tough) ? ui('cartCreaks') : '' };
}
const matsHeld = S_ => Object.values(S_.mats || {}).reduce((a, b) => a + b, 0);
// Loose materials that fall off: a handful at a time, of whatever is there. Returns what was lost.
H.loseSupplies = (S_, n) => { const lost = {}; for (let i = 0; i < n; i++) { const l = Object.keys(S_.mats || {}).filter(m => S_.mats[m] > 0); if (!l.length) break; const m = lost.last && S_.mats[lost.last] ? lost.last : pickOne(l); lost.last = m; takeMat(S_, m, 1); lost[m] = (lost[m] || 0) + 1; }
  delete lost.last; return Object.keys(lost).map(m => `${lost[m]} ${mname(m)}`).join(', '); };
// The cart breaks down: it is damaged (and carries half), and so much falls off. {flag.lost_all} tells what.
H.crashCart = (S_, crates, supplies) => { const l = [crates && cartUsed() ? H.loseCargo(S_, crates) : '', supplies ? H.loseSupplies(S_, supplies) : '', H.damageCart(S_)].filter(Boolean); S_.flags.lost_all = l.join(', ') || ui('nothingLuckily'); };
H.cartWorn = S_ => { const c = ensureCaravan(S_).cart; return c.cond !== 'damaged' && c.hp < toughOf(c) * CV().wear.worn; };
H.patchCart = S_ => { const c = ensureCaravan(S_).cart; c.cond = 'intact'; c.hp = Math.max(c.hp, Math.round(toughOf(c) * CV().wear.patched)); };
H.cartRoad = (S_, route, night) => cartRoad(S_, route, night);
// Space you can use right now: a damaged cart carries half.
function capNow(S_ = S) { const c = ensureCaravan(S_).cart; return (c.cond === 'damaged' ? Math.floor(c.cap / 2) : c.cap) + (passive(S_, 'cartRoom') || 0) - (c.fit ? CV().fittings[c.fit].takes : 0); }
// ---------- cargo and supplies (Karavaan v2) ----------
// One cart, two holds: cargo (crates of trade goods, capNow) and supplies (loose materials, ten to a stack, supplyCap).
// Before the open world there is no cart: then the supplies are the bag of crafting.js (bag.slots).
function supplyCap(S_ = S) { if (!S_.world || !S_.cart) return CR().bag.slots; return (CV().carts[S_.cart.kind] || CV().carts.handcart).stacks || CR().bag.slots; }
const fitting = (S_ = S) => (S_.cart && S_.cart.fit) || null;
const goodOf = m => Object.keys(T().goods).find(g => T().goods[g].opens === m) || null;
// Room for n more of a material in the supplies, without losing any.
function suppliesRoom(S_, m, n) { const T_ = { mats: Object.assign({}, S_.mats || {}), world: S_.world, cart: S_.cart }; return giveMat(T_, m, n) === n; }
const canOpen = (S_, g) => { const m = T().goods[g].opens; return !!(m && (ensureTrade(S_).goods[g] || 0) > 0 && suppliesRoom(S_, m, CV().crate)); };
const canPack = (S_, m) => { const g = goodOf(m); return !!(g && H.mat(S_, m) >= CV().crate && cartUsed() < capNow(S_)); };
// Opening a crate: ten loose ones in your supplies. What you paid for the crate goes with it.
H.openCrate = (S_, g) => { if (!canOpen(S_, g)) return false; const c = ensureTrade(S_), m = T().goods[g].opens;
  c.goods[g]--; if (!c.goods[g]) { delete c.goods[g]; delete c.cost[g]; } giveMat(S_, m, CV().crate); return true; };
// Packing ten loose ones into a crate for the market. Bought or gathered: a crate is worth its fair price.
H.packCrate = (S_, m) => { if (!canPack(S_, m)) return false; const c = ensureTrade(S_), g = goodOf(m), had = c.goods[g] || 0;
  takeMat(S_, m, CV().crate); c.cost[g] = Math.round(((c.cost[g] || 0) * had + T().goods[g].base) / (had + 1) * 10) / 10; c.goods[g] = had + 1; return true; };
H.canOpen = canOpen; H.canPack = canPack; H.supplyCap = S_ => supplyCap(S_); H.fitting = S_ => fitting(S_);
// A workshop on your cart (caravan.js: fittings): only from a mule cart on, one at a time, and only if the crates fit.
H.fitCart = (S_, f) => { const c = ensureCaravan(S_).cart; if (f && !CV().fitFrom.includes(c.kind)) return false;
  const was = c.fit; c.fit = f || null; if (cartUsed() > capNow(S_)) { c.fit = was; return false; } return true; };
const seats = (S_ = S) => (CV().carts[ensureCaravan(S_).cart.kind] || CV().carts.handcart).seats;
const crewWith = (S_, role) => (ensureCaravan(S_).crew || []).find(m => m.role === role && !m.away) || null;
const crewSkill = (m, k) => m.skills && m.skills[k] != null ? m.skills[k] : m.lv + 1;
const moodKey = n => n >= 7 ? 'content' : n > CV().mood.leaves + 1 ? 'restless' : 'unhappy';
const roleName = r => ui('role_' + r);
const wages = () => S.crew.reduce((n, m) => n + m.wage, 0);
function moodAll(d, all) { if (d < -1 && passive(S, 'cheapCrew')) d += 1; S.crew.filter(m => all || !m.away).forEach(m => { m.mood = Math.max(0, Math.min(CV().mood.max, m.mood + d)); }); }
function joinCrew(m) {
  ensureCaravan(S); if (S.crew.length >= seats() || S.crew.some(x => x.id === m.id)) return false;
  if (!S.crew.length) S.wagesPaid = today(S);            // wages start counting today
  S.stats = S.stats || {}; S.stats.hired = (S.stats.hired || 0) + 1;
  S.crew.push(Object.assign({ mood: CV().mood.start, since: today(S), prog: { profit0: (S.stats || {}).tradeProfit || 0, recipes0: Object.keys(ensureCraft(S).recipes || {}).length, wins: 0, roadWins: 0, earned: 0, days: 0, places: {} } }, JSON.parse(JSON.stringify(m))));
  return true;
}
function leaveCrew(id) { S.crew = S.crew.filter(m => m.id !== id); }
H.roleName = r => roleName(r);
H.joinNamed = (S_, id) => joinCrew(Object.assign({ id, named: true }, CV().named[id]));
// Someone who left (unhappy or sent away) can be won back; not someone who said goodbye, or fell.
H.canRejoin = (S_, id) => !['farewell', 'fell'].includes((S_.flags.parted || {})[id]);
H.inCrew = (S_, id) => !!(ensureCaravan(S_).crew || []).find(m => m.id === id);
H.crewWith = (S_, role) => crewWith(S_, role);
H.crewName = (S_, role) => (crewWith(S_, role) || {}).name || '';
H.seatFree = S_ => ensureCaravan(S_).crew.length < seats(S_);
// A damaged cart carries half; crates that no longer fit fall off and are lost. Returns what was lost ('' if nothing).
H.damageCart = S_ => { const c = ensureCaravan(S_).cart; c.cond = 'damaged'; c.hp = 0; const over = cartUsed() - capNow(); return over > 0 ? H.loseCargo(S_, over) : ''; };
// One thing after another: 'crashed' takes the losses of a breakdown (caravan.js: wear.crash).
H.breakCart = S_ => H.crashCart(S_, CV().wear.crash.crates, CV().wear.crash.supplies);
// Iron-bound (craften v3): sturdy 0.5 = the cart wears half as fast on the road. The best one counts, they do not add up.
H.cartSturdy = S_ => Math.max(0, ...Object.keys(ensureCaravan(S_).cart.works || {}).map(r => +(((CR().recipes[r] || {}).cart || {}).sturdy || 0)));
H.repairCart = S_ => { const c = ensureCaravan(S_).cart; c.cond = 'intact'; c.hp = toughOf(c); };
H.cartDamaged = S_ => ensureCaravan(S_).cart.cond === 'damaged';
H.covered = S_ => !!(CV().carts[ensureCaravan(S_).cart.kind] || {}).covered;
H.buyCart = (S_, kind) => { const c = ensureCaravan(S_).cart, K = CV().carts[kind]; c.kind = kind; c.cap = K.cap + (c.harness ? CR().harnessBonus : 0); c.cond = 'intact'; c.hp = K.tough; if (c.fit && !CV().fitFrom.includes(kind)) delete c.fit; };
// People for hire at an inn: a new pair every few days.
function hiresAt(place) {
  ensureCaravan(S); const HI = CV().hire; let h = S.hires[place];
  if (!h || h.day + HI.refresh <= today(S)) {
    // Never sort with a random answer: how often sort asks differs per phone and per Node version.
    const names = shuffle(HI.names[place].slice());
    const mottos = shuffle(HI.mottos.slice()), roles = shuffle(HI.roles[place].slice());   // two different people
    h = S.hires[place] = { day: today(S), list: [0, 1].map(i => { const mt = mottos[i % mottos.length], lv = 1 + Math.floor(Math.random() * 3);
      return { id: `h_${place}_${today(S)}_${i}`, name: names[i], role: roles[i % roles.length], lv, wage: lv + 1, motto: mt.motto, goal: Object.assign({}, mt.goal), goalTxt: mt.goalTxt, reward: mt.reward, from: place }; }) }; save();   // the same two people when you open the game again
  }
  return h.list.filter(m => !S.crew.some(x => x.id === m.id) && !(S.flags.parted || {})[m.id]);
}
H.hires = (S_, place) => hiresAt(place);
H.hire = (S_, i) => { const m = hiresAt(S_.place)[i]; return m ? joinCrew(m) : false; };
// Life mottos: how far along, and done?
function goalProgress(m) {
  const g = m.goal, p = m.prog || {};
  if (g.type === 'profit') return [Math.max(0, ((S.stats || {}).tradeProfit || 0) - (p.profit0 || 0)), g.n];
  if (g.type === 'fights') return [p.wins || 0, g.n];
  if (g.type === 'roadFights') return [p.roadWins || 0, g.n];
  if (g.type === 'earned') return [p.earned || 0, g.n];
  if (g.type === 'searches') return [p.goodSearches || 0, g.n];
  if (g.type === 'places') return [Object.keys(p.places || {}).length, g.n];
  if (g.type === 'days') return [p.days || 0, g.n];
  if (g.type === 'recipes') return [Math.max(0, Object.keys(ensureCraft(S).recipes).length - (p.recipes0 || 0)), g.n];
  if (g.type === 'visit') return [S.place === g.place && (!g.needs || S.flags[g.needs]) ? 1 : 0, 1];
  if (g.type === 'site') return [(p.sites || {})[g.site] ? 1 : 0, 1];   // a good search there, with them in the party
  if (g.type === 'rep') return [(S.rep[g.faction] || 0) >= g.n && S.place === g.place ? 1 : 0, 1];
  return [0, 1];
}
const FAREWELL = {
  rurik: S_ => { S_.flags.rurik_harbourmaster = true; S_.rep.quay = (S_.rep.quay || 0) + 1; return ui('bye_rurik'); },
  lies: S_ => { S_.extraRoutes = (S_.extraRoutes || []).concat([{ a: 'ysmund', b: 'saltmere', days: 1, danger: 0, deck: null, sea: true }]); return ui('bye_lies'); },
  aslak: S_ => { learnRecipe(S_, 'smoked_whale'); S_.rep.rimeborn = (S_.rep.rimeborn || 0) + 1; return ui('bye_aslak'); }
};
// Check everyone's motto; those who reach it say goodbye (a note on the story screen) and leave a reward.
function checkGoals() {
  ensureCaravan(S); const out = [];
  S.crew.slice().forEach(m => { if (m.away || today(S) - (m.since || 0) < CV().minDays) return; const [a, b] = goalProgress(m); if (a < b) return;
    let gift;
    if (FAREWELL[m.id]) gift = FAREWELL[m.id](S);
    else if (m.reward === 'recipe') { const r = H.unknownRecipe(S, Object.keys(CR().recipes)); if (r) learnRecipe(S, r); gift = r ? ui('giftRecipe', { r: recipeName(r) }) : ui('giftGold', { n: 15 * m.lv }); if (!r) S.gold += 15 * m.lv; }
    else { S.gold += 15 * m.lv; gift = ui('giftGold', { n: 15 * m.lv }); }
    leaveCrew(m.id); S.flags.parted = S.flags.parted || {}; S.flags.parted[m.id] = 'farewell'; addXp(S, 3); S.stats = S.stats || {}; S.stats.farewells = (S.stats.farewells || 0) + 1;
    out.push(`<p><b>${esc(ui('farewellOf', { n: m.name }))}</b></p><p>${esc(ui('farewellTxt', { n: m.name, m: m.motto }))}</p><p>${gift}</p>`); });
  S.notes.push(...out);
  return out.length;
}
H.checkGoals = () => checkGoals();
// Called at the end of a journey: wages, moods, progress, who leaves.
// Wages are paid for every day that passes (on the road, at the inn, waiting in town), for the crew who are
// with you; a search party was paid when it left. Returns what to tell the player ('' when nothing was due).
function settleWages(where) {
  ensureCaravan(S); if (!S.crew.length) { S.wagesPaid = null; return ''; }
  if (S.wagesPaid == null) S.wagesPaid = today(S);
  const days = today(S) - S.wagesPaid; if (days <= 0) return '';
  S.wagesPaid = today(S);
  const here = present(), due = Math.ceil(here.reduce((n, m) => n + m.wage, 0) * days * (1 - (passive(S, 'cheapCrew') || 0))), out = [];
  if (!due) return '';
  if (S.gold >= due) { S.gold -= due; here.forEach(m => { m.prog.earned = (m.prog.earned || 0) + m.wage * days; }); moodAll(CV().mood.paid); out.push(ui('paidCrew', { n: due, d: days })); }
  else { const paid = S.gold; S.gold = 0; here.forEach(m => { m.prog.earned = (m.prog.earned || 0) + Math.floor(paid * m.wage / (due / days) / days); }); moodAll(CV().mood.unpaid); out.push(ui('unpaidCrew', { n: paid, d: due })); }
  S.crew.filter(m => m.mood <= CV().mood.leaves && !m.away).forEach(m => { leaveCrew(m.id); S.flags.parted = S.flags.parted || {}; S.flags.parted[m.id] = 'left'; out.push(ui('crewLeft', { n: m.name, p: W().places[where || S.place].name })); });
  return out.join(' ');
}
function crewTravel(days, to) {
  ensureCaravan(S); if (!S.crew.length) return '';
  S.crew.filter(m => !m.away).forEach(m => { m.prog.days = (m.prog.days || 0) + days; m.prog.places = m.prog.places || {}; m.prog.places[to] = 1; });
  const food = present().length ? crewRations(days) : '';
  return [food, settleWages(to)].filter(Boolean).join(' ');
}
// One raw food a day for the whole crew (caravan.js: rations). A hungry day costs mood; a cook makes it a feast.
function crewRations(days) {
  const RA = CV().rations, ate = {}; let hungry = 0;
  for (let d = 0; d < days; d++) { const m = RA.food.find(k => H.mat(S, k) > 0); if (m) { takeMat(S, m, 1); ate[m] = (ate[m] || 0) + 1; } else hungry++; }
  const out = [], cook = crewWith(S, 'cook'), list = Object.keys(ate).map(k => `${ate[k]} ${mname(k)}`).join(', ');
  if (list) out.push(ui(cook ? 'crewCooked' : 'crewAte', { c: cook ? cook.name : '', l: list }));
  if (cook && list) moodAll(RA.cookCheer);
  if (hungry) { moodAll(RA.hungry * hungry); out.push(ui('crewHungry', { n: hungry })); }
  return out.join(' ');
}
// Crew members do tests for you in some choices (choice.crew = role): the test uses their skill.
function choiceBonus(c) {
  if (c.crew && c.check) { const m = crewWith(S, c.crew); return m ? crewSkill(m, c.check[0]) - skill(S, c.check[0]) : 0; }
  return c.bonus ? c.bonus(S) : 0;
}

// ---------- hero: the caravan tab ----------
function caravanTab() {
  ensureCaravan(S);
  const c = S.cart, K = CV().carts[c.kind] || CV().carts.handcart, dmg = c.cond === 'damaged';
  const stat = (v, l) => `<div class="cvstat"><span style="font-family:var(--fell);font-size:22px;line-height:1;color:#F3EBDA">${v}</span><span class="lab" style="font-size:10px;color:#9FB0BC">${l}</span></div>`;
  const W_ = CV().wear, tough = toughOf(c), part = c.hp / tough, state = dmg ? 'damaged' : part < W_.risk ? 'rickety' : part < W_.worn ? 'worn' : 'sound', stCol = { damaged: '#F0A592', rickety: '#F0A592', worn: '#F2C46E', sound: '#A9D6D2' }[state], stLine = { damaged: '#B04A34', rickety: '#B04A34', worn: '#C99A4A', sound: '#3F7778' }[state];
  const greaseNeeds = W_.grease.needs, canGrease = Object.keys(greaseNeeds).every(m => H.mat(S, m) >= greaseNeeds[m]), listNeeds = n => Object.keys(n).map(m => `${n[m]} ${mname(m)}`).join(', ');
  const repairNeeds = CV().repair.self, canMats = Object.keys(repairNeeds).every(m => H.mat(S, m) >= repairNeeds[m]);
  const cartCard = `<div class="cvcard"><div style="display:flex;align-items:center;gap:12px"><span class="cvicon">${ico('cart', 28, '#EDE3CC')}</span>
      <div style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:3px"><span style="font-family:var(--fell);font-size:20px;color:#F3EBDA">${ui('cart_' + c.kind)}</span>
        <span style="font-size:13.5px;line-height:1.35;color:#B9C6CF">${esc(ui('cartDesc_' + c.kind))}${c.harness ? ' ' + esc(ui('withHarness')) : ''}${Object.keys(c.works || {}).map(r => ' ' + esc(recipeName(r)) + '.').join('')}</span></div>
      <span style="flex-shrink:0;white-space:nowrap">${darkChip(ui(dmg ? 'damaged' : 'cart_' + state), stCol, 'rgba(14,19,26,0.6)', stLine, state === 'sound' ? 'check' : 'bolt', 11)}</span></div>
    <div style="display:flex;align-items:center;gap:8px" role="img" aria-label="${esc(ui('cartCond', { a: c.hp, b: tough }))}">${ico('hammer', 13, stCol)}<span class="bar" style="height:7px"><span style="width:${part * 100}%;background:${stLine}"></span></span><span class="lab" style="font-size:12px;letter-spacing:0;color:${stCol}">${c.hp}/${tough}</span></div>
    ${dmg || state !== 'sound' ? `<div class="chint">${ico('bolt', 16, stCol)}<span>${esc(dmg ? ui('damagedHelp', { n: capNow(), m: c.cap }) : ui(state === 'rickety' ? 'ricketyHelp' : 'wornHelp'))}</span></div>` : ''}
    ${c.hp < tough ? `<div style="display:flex;gap:8px;flex-wrap:wrap">${dmg ? '' : `<button class="btn-dark" id="cvgrease" ${canGrease ? '' : 'disabled style="opacity:0.5"'}>${ico('drop', 16, '#F2C46E')} ${esc(ui('greaseCart', { m: listNeeds(greaseNeeds), n: W_.grease.gives }))}</button>`}<button class="btn-dark" id="cvrepair" ${canMats ? '' : 'disabled style="opacity:0.5"'}>${ico('hammer', 16, '#F2C46E')} ${esc(ui('repairSelf', { m: listNeeds(repairNeeds) }))}</button></div>` : ''}</div>`;
  const cards = S.crew.map(m => { const key = 'crew:' + m.id, sel = SEL === key, [a, b] = goalProgress(m), mk = moodKey(m.mood);
    const mc = { content: '#A9D6D2', restless: '#F2C46E', unhappy: '#F0A592' }[mk];
    return `<button class="cvcrew" data-sel="${key}" aria-expanded="${sel}" style="${sel ? 'outline:2px solid #F3EBDA;outline-offset:2px' : ''}">${crewFace(m)}
      <span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:3px;text-align:left"><span style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap"><span style="font-family:var(--fell);font-size:18px;color:#F3EBDA">${esc(m.name)}</span><span class="lab" style="font-size:10px;color:#9FB0BC">${ui('lv')} ${m.lv} · ${esc(roleName(m.role))}</span></span>
        <span style="font-size:13.5px;line-height:1.35;font-style:italic;color:#C9D6DE">${esc(m.motto)}</span>
        <span style="display:flex;align-items:center;gap:8px;font-size:12.5px;color:#9FB0BC">${ico('star', 12, '#C99A4A')}<span style="flex-grow:1">${esc(m.goalTxt)}</span>${b > 1 ? `<b style="color:#F2C46E">${Math.min(a, b)} / ${b}</b>` : ''}</span>${m.away ? `<span style="display:flex;align-items:center;gap:8px;font-size:12.5px;color:#A9D6D2">${ico('compass', 12, '#A9D6D2')}<span>${esc(ui('awayAt', { s: siteName(m.away.site), d: m.away.back, p: W().places[m.away.from].name }))}</span></span>` : ''}</span>
      <span style="flex-shrink:0">${darkChip(ui('mood_' + mk), mc, 'rgba(14,19,26,0.6)', mc + '88', null, 10)}</span></button>`; }).join('');
  // Cargo: one crate to a cell, six to a row, empty places dashed. Supplies: the loose materials, ten to a stack.
  const crates = []; Object.keys(c.goods).sort((a, b) => T().goods[b].base - T().goods[a].base).forEach(g => { for (let i = 0; i < c.goods[g]; i++) crates.push(g); });
  const hold = Array.from({ length: Math.max(capNow(), crates.length) }, (_, i) => { const g = crates[i];
    if (!g) return `<span class="pcell empty kcrate" aria-hidden="true"></span>`;
    const src = (window.IMAGES || {})[T().goods[g].img];
    return `<button class="pcell kcrate" data-sel="cargo:${g}" aria-label="${esc(ui('crateOf', { g: gname(g) }))}">${src ? picImg(src, 78) : ico(T().goods[g].icon, 24, '#EDE3CC')}<span class="kcratelab">${ui('crateW')}</span></button>`; }).join('');
  const orders = (c.orders || []).length ? `<p style="margin:0;font-size:13px;line-height:1.4;color:#9FB0BC">${ico('scroll', 12, '#C99A4A')} ${esc(ui('cargoOrders', { n: c.orders.length }))}</p>` : '';
  const cargo = `<div class="pgrid six">${hold}</div>${crates.length ? orders : `<p class="empty-note">${ui('cargoEmpty')}</p>`}`;
  const cells = []; Object.keys(S.mats || {}).forEach(m => { let left = S.mats[m]; while (left > 0) { const n = Math.min(left, CR().bag.stack); cells.push([m, n]); left -= n; } });
  const stock = Array.from({ length: Math.max(supplyCap(), cells.length) }, (_, i) => { const x = cells[i];
    if (!x) return `<span class="pcell empty" aria-hidden="true"></span>`;
    const [m, n] = x, col = CR().mats[m].rare ? '#8C7BB8' : '#A9894E';
    return `<button class="pcell" data-sel="mat:${m}" aria-label="${esc(mname(m))} ×${n}" style="border:1.5px solid ${col};box-shadow:inset 0 0 12px ${col}40">${matPic(m, 24, 80)}${n > 1 ? `<span class="pqty">${n}</span>` : ''}</button>`; }).join('');
  const supplies = `<div class="pgrid six">${stock}</div>${cells.length ? '' : `<p class="empty-note">${ui('bagEmptyLong')}</p>`}`;
  // The card of a crate or a stack: what it is, and opening a crate into supplies or packing ten into a crate.
  let sheet = '';
  if (SEL && SEL.startsWith('cargo:') && c.goods[SEL.slice(6)]) { const g = SEL.slice(6), G = T().goods[g], m = G.opens, src = (window.IMAGES || {})[G.img];
    const makers = Object.keys(T().markets).filter(p => T().markets[p].makes[g] != null).map(p => W().places[p].name);
    const wanters = Object.keys(T().markets).filter(p => T().markets[p].wants.includes(g)).map(p => W().places[p].name);
    const seen = Object.keys(S.seen || {}).map(p => [p, ((S.seen[p].p || {})[g] || {}).sell]).filter(x => x[1]).sort((a, b) => b[1] - a[1])[0];
    const can = m && canOpen(S, g);
    sheet = kvSheet(src ? picImg(src, 86) : ico(G.icon, 30, '#EDE3CC'), true, `${ui('cargoW')} · ×${c.goods[g]}`, ui('crateOf', { g: gname(g) }),
      gdesc(g) + ' ' + (m ? ui('opensInto', { n: CV().crate, m: mname(m).toLowerCase() }) : ui('opensNot')),
      [c.cost[g] ? ui('paidAbout', { n: Math.round(c.cost[g]) }) : '', seen ? ui('bestSeen', { n: seen[1], p: W().places[seen[0]].name, d: S.seen[seen[0]].day }) : '', `${ui('madeIn')}: ${makers.join(', ') || '—'}`, `${ui('wantedIn')}: ${wanters.join(', ') || '—'}`].filter(Boolean),
      m ? (can ? `<button class="btn-gold" id="kvopen">${ico('pack', 18, '#1B1208')}${esc(ui('openCrate', { n: CV().crate, m: mname(m).toLowerCase() }))}</button>` : `<button class="btn-gold" disabled style="opacity:0.55">${esc(ui('noRoomSupplies'))}</button>`) : '');
  } else if (SEL && SEL.startsWith('mat:') && H.mat(S, SEL.slice(4))) { const m = SEL.slice(4), n = H.mat(S, m), g = goodOf(m), food = CV().rations.food.includes(m);
    const used = Object.keys(CR().recipes).filter(r => CR().recipes[r].needs[m] && knows(S, r)).map(recipeName);
    const can = g && canPack(S, m);
    sheet = kvSheet(matPic(m, 30, 80), false, `${ui('suppliesW')} · ${food ? ui('crewFood') : ui('materialW')}`, `${mname(m)} ×${n}`, mdesc(m) + (food ? ' ' + ui('crewEats') : ''),
      [`${ui('foundW')}: ${whereToGet(m) || '—'}`, used.length ? `${ui('usedIn')}: ${used.join(', ')}` : ui('usedInNone')],
      g ? (can ? `<button class="btn-gold" id="kvpack">${ico('pack', 18, '#1B1208')}${esc(ui('packCrate', { n: CV().crate }))}</button>` : `<button class="btn-gold" disabled style="opacity:0.55">${esc(n < CV().crate ? ui('packNeeds', { n: CV().crate, h: n }) : ui('noRoomCrate'))}</button>`) : '');
  }
  let tip = '';
  if (SEL && SEL.startsWith('crew:')) { const m = S.crew.find(x => x.id === SEL.slice(5));
    if (m) tip = tipCard(`${tipLab(`${roleName(m.role)} · ${ui('lv')} ${m.lv}`)}${tipName(esc(m.name))}${tipText(esc(ui('roleHelp_' + m.role)))}${tipText(`${ui('wageW')}: ${m.wage} ${ui('perDay')} · ${ui('moodW')}: ${m.mood} / ${CV().mood.max}`)}${m.skills ? tipText(Object.keys(m.skills).map(k => `${sname(k)} ${m.skills[k]}`).join(' · ')) : ''}${m.away ? '' : `<div style="margin-top:4px"><button class="btn-dark" id="cvdismiss" style="background:none;box-shadow:inset 0 0 0 1px #B9A47C;color:#8A5A1A">${DISMISS === m.id ? ui('partSure') : ui('partWays')}</button></div>`}`, m.name); }
  const msg = PACKMSG ? `<div class="mdeal">${ico('check', 16, '#A9D6D2')}<span>${esc(PACKMSG)}</span></div>` : ''; PACKMSG = '';
  return `${msg}${slot(K.img, 'height:170px;border-radius:12px;background:#22303C;font-size:12px', ui('cartPh_' + c.kind))}
    <div style="display:flex;gap:8px">${stat(`${cartUsed()}/${capNow()}`, ui('cargoW'))}${stat(`${S.crew.length}/${K.seats}`, ui('crewW'))}${stat(wages(), ui('wagesDay'))}</div>
    ${section(ui('yourCart'), cartCard)}
    ${section(`${ui('cargoW')} · ${cartUsed()}/${capNow()}`, cargo, `<span style="font-size:12px;color:#9FB0BC">${ui('forMarket')}</span>`)}
    ${section(`${ui('suppliesW')} · ${bagSlots(S)}/${supplyCap()}`, supplies, `<span style="font-size:12px;color:#9FB0BC">${ui('forCrafting')}</span>`)}
    <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">${S.flags.craft_open ? `<button class="btn-gold" id="kvcraft" style="min-height:48px">${ico('flame', 16, '#1B1208')}${ui('cookCraft')}</button>` : ''}<button class="btn-dark" id="openbook" style="min-height:48px;display:flex;align-items:center;justify-content:center;gap:6px">${ico('book', 16, '#F2C46E')}${ui('recipeBook')}</button></div>
    <p style="margin:0;font-size:12.5px;line-height:1.4;color:#7D8C97;text-align:center">${esc(fitting() ? ui('fitNote', { f: ui('fit_' + fitting()), c: ui('craft_' + CR().stations[CV().fittings[fitting()].station].craft) }) : ui(CV().fitFrom.includes(c.kind) ? 'fitNoneYet' : 'fitNeedsCart'))}</p>
    ${section(ui('crewW'), `<div style="position:relative;display:flex;flex-direction:column;gap:8px">${cards || `<p class="empty-note">${ui('noCrew')}</p>`}${tip}</div>`)}
    ${S.crew.length ? `<p style="margin:0;font-size:13px;line-height:1.4;color:#7D8C97;font-style:italic">${ui('crewNote')}</p>` : ''}${(KVSHEET = sheet, '')}`;
}
let KVSHEET = '';   // the card of a crate or a stack: drawn over the whole screen, outside the scrolling page
// A crew member's face: their portrait when it exists (portrait_<id>), otherwise their initial.
function crewFace(m) { const src = (window.IMAGES || {})['portrait_' + m.id];
  return `<span style="flex-shrink:0;width:48px;height:48px;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#2C3A47;box-shadow:0 0 0 2px #0E131A,0 0 0 3px #C99A4A;font-family:var(--fell);font-size:22px;color:#C9D6DE">${src ? `<img src="${esc(src)}" alt="" style="width:100%;height:100%;object-fit:cover">` : esc(m.name.charAt(0))}</span>`; }
let DISMISS = null;
// ---------- the wainwright: carts and workshops (Karavaan v2) ----------
// Hallvard in Ysmund (story: go '@wright'). Pick a cart and, from a mule cart on, a workshop for its back; see what
// your caravan would be, and buy. What is on your cart moves over; a workshop that does not fit comes off.
let ST_CART = null, ST_FIT = undefined, ST_MSG = '';
function openStables() { ST_CART = null; ST_FIT = undefined; ST_MSG = ''; save(); stablesView(); }
function stablesView() {
  ensureCaravan(S); SCREEN = 'stables'; VIEW = 'stables';
  const c = S.cart, mine = c.kind, order = Object.keys(CV().carts);
  if (!ST_CART) ST_CART = order.indexOf(mine) < order.length - 1 ? order[order.indexOf(mine) + 1] : mine;
  if (ST_FIT === undefined) ST_FIT = c.fit || null;
  const fitOk = CV().fitFrom.includes(ST_CART); if (!fitOk) ST_FIT = null;
  const pic = (img, alt) => { const src = (window.IMAGES || {})[img]; return src ? `<img src="${esc(src)}" alt="${esc(alt)}">` : `<span class="stnopic">${ico('cart', 28, '#7D8C97')}</span>`; };
  const carts = order.map(k => { const K = CV().carts[k], on = ST_CART === k, yours = k === mine, lower = order.indexOf(k) < order.indexOf(mine);
    return `<button class="strow ${on ? 'on' : ''}" data-cart="${k}" aria-pressed="${on}" ${lower ? 'disabled' : ''}>${pic(K.img, ui('cart_' + k))}<span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:3px"><span style="display:flex;align-items:baseline;justify-content:space-between;gap:6px"><span style="font-family:var(--fell);font-size:18px;line-height:1.1;color:#F3EBDA">${ui('cart_' + k)}</span><span class="lab" style="font-size:11px;color:${yours ? '#A9D6D2' : '#F2C46E'};white-space:nowrap">${yours ? ui('yoursW') : ui('crownsN', { n: K.price })}</span></span><span style="font-size:12.5px;line-height:1.3;color:#B9C6CF">${esc(ui('cartLine_' + k))}</span><span class="lab" style="font-size:11px;letter-spacing:0.04em;color:#E0C48A">${esc(ui('cartStats', { a: K.cap, b: K.stacks, s: K.seats }))}</span></span></button>`; }).join('');
  const fits = [null].concat(Object.keys(CV().fittings)).map(f => { const F = f ? CV().fittings[f] : null, on = ST_FIT === f, locked = !!f && !fitOk;
    return `<button class="stfit ${on ? 'on' : ''}" data-fit="${f || 'none'}" aria-pressed="${on}" ${locked ? 'disabled' : ''}><span class="stfitpic">${f ? pic(F.img, ui('fit_' + f)) : ico('cart', 26, '#7D8C97')}</span><span style="font-family:var(--fell);font-size:16px;line-height:1.1;color:#F3EBDA">${f ? ui('fit_' + f) : ui('fitNone')}</span><span style="font-size:12px;line-height:1.3;color:#B9C6CF">${esc(locked ? ui('fitNeedsMule') : f ? ui('fitDesc_' + f) : ui('fitNoneDesc'))}</span><span class="lab" style="font-size:11px;color:#E0C48A">${esc(f ? ui('fitStats', { n: F.price, t: F.takes }) : ui('freeW'))}</span></button>`; }).join('');
  const K = CV().carts[ST_CART], F = ST_FIT ? CV().fittings[ST_FIT] : null;
  const cost = (ST_CART !== mine ? K.price : 0) + (ST_FIT && ST_FIT !== c.fit ? F.price : 0), change = ST_CART !== mine || (ST_FIT || null) !== (c.fit || null);
  const crates = (ST_CART === mine ? capNow() + (c.fit ? CV().fittings[c.fit].takes : 0) : K.cap + (c.harness ? CR().harnessBonus : 0) + (passive(S, 'cartRoom') || 0)) - (F ? F.takes : 0), fitsLoad = cartUsed() <= crates;
  const crafts = [ui('craft_cooking')].concat(F ? [ui('craft_' + CR().stations[F.station].craft)] : []).join(', ');
  const summary = parchment(`<span class="lab" style="font-size:11px;color:#8A5A1A">${ui('caravanWouldBe')}</span><span style="font-family:var(--fell);font-size:20px;line-height:1.15;color:#231A12">${esc(ui('cart_' + ST_CART) + (F ? ' · ' + ui('fit_' + ST_FIT) : ''))}</span>
      <div class="cfacts"><span><b>${ui('cargoW')}</b>${ui('nCrates', { n: crates })}</span><span><b>${ui('suppliesW')}</b>${ui('nStacks', { n: K.stacks })}</span><span><b>${ui('onTheRoadW')}</b>${esc(crafts)}</span></div>
      <span style="font-size:13px;line-height:1.35;color:#5A4632">${esc((F ? ui('fitTakesNote', { f: ui('fit_' + ST_FIT).toLowerCase(), t: F.takes }) + ' ' : '') + ui('goodsMoveOver'))}</span>`, 'padding:12px 14px');
  const can = change && cost <= S.gold && fitsLoad;
  $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:12px">
      <div style="display:flex;flex-direction:column;gap:2px"><span class="lab" style="font-size:11px;color:#C9A56A">${esc(ui('wrightPlace'))}</span><h1 class="h1" style="font-size:28px;color:#F3EBDA">${ui('cartsTitle')}</h1></div>
      ${ST_MSG ? `<div class="mdeal">${ico('check', 16, '#A9D6D2')}<span>${esc(ST_MSG)}</span></div>` : ''}
      <span class="lab" style="font-size:11px;color:#C9A56A">${ui('stepCart')}</span>${carts}
      <span class="lab" style="font-size:11px;color:#C9A56A">${ui('stepFit')}</span><div class="stfits">${fits}</div>
      ${summary}
      <button class="btn-gold" id="stbuy" ${can ? '' : 'disabled style="opacity:0.55"'}>${ico('coin', 18, '#1B1208')}${esc(!change ? ui('thisYouHave') : !fitsLoad ? ui('loadTooBig') : cost > S.gold ? ui('notEnoughGold', { n: cost }) : cost ? ui('buyForN', { n: cost }) : ui('fitFree'))}</button>
      <button class="btn-dark" id="stleave" style="width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;gap:8px">${ico('goback', 16, '#B9C6CF')}${ui('backToWright')}</button></main>${nav()}`, 'radial-gradient(ellipse at 50% 20%,#1E2A35 0%,#141A22 60%)');
  document.querySelectorAll('[data-cart]').forEach(b => b.onclick = () => { ST_CART = b.dataset.cart; ST_MSG = ''; stablesView(); });
  document.querySelectorAll('[data-fit]').forEach(b => b.onclick = () => { ST_FIT = b.dataset.fit === 'none' ? null : b.dataset.fit; ST_MSG = ''; stablesView(); });
  const by = $('#stbuy'); if (by) by.onclick = () => { if (!can) return; S.gold -= cost; if (ST_CART !== mine) H.buyCart(S, ST_CART); H.fitCart(S, ST_FIT);
    ST_MSG = ui('boughtCaravan', { c: ui('cart_' + ST_CART) + (ST_FIT ? ' · ' + ui('fit_' + ST_FIT) : '') }); ST_CART = null; ST_FIT = undefined; save(); stablesView(); };
  $('#stleave').onclick = () => { ST_MSG = ''; VIEW = 'story'; save(); render(); };
  bindChrome();
}
// The card that slides up from the Caravan tab, built like the recipe card of Cook & Craft.
function kvSheet(pic, crate, label, name, text, lines, btn) {
  return `<div class="csheet" role="dialog" aria-label="${esc(name)}"><button type="button" class="csheetbg" id="shclose" aria-label="${ui('close')}"></button>
    <div class="csheetin"><span class="cgrip"></span>
      <div style="display:flex;align-items:center;gap:12px"><span class="cslot cbig ${crate ? 'kcrate' : ''}">${pic}</span><span style="display:flex;flex-direction:column;gap:2px;min-width:0"><span class="lab" style="font-size:11px;color:#8A5A1A">${esc(label)}</span><span style="font-family:var(--fell);font-size:23px;line-height:1.1;color:#231A12">${esc(name)}</span></span></div>
      <span style="font-size:15px;line-height:1.4;color:#3D2F22">${esc(text)}</span>
      ${lines.map(l => `<span style="font-size:13.5px;line-height:1.35;color:#5A4632">${esc(l)}</span>`).join('')}${btn}</div></div>`;
}
function bindCaravan() {
  bindSheet(() => { SEL = null; heroView(); });
  const op = $('#kvopen'); if (op) op.onclick = () => { const g = SEL.slice(6), m = T().goods[g].opens; if (H.openCrate(S, g)) PACKMSG = ui('openedCrate', { n: CV().crate, m: mname(m).toLowerCase() }); SEL = null; save(); heroView(); };
  const pk = $('#kvpack'); if (pk) pk.onclick = () => { const m = SEL.slice(4); if (H.packCrate(S, m)) PACKMSG = ui('packedCrate', { n: CV().crate, m: mname(m).toLowerCase() }); SEL = null; save(); heroView(); };
  const cc = $('#kvcraft'); if (cc) cc.onclick = () => openCraft({ cart: true });
  const gr = $('#cvgrease'); if (gr) gr.onclick = () => { const G = CV().wear.grease, c = S.cart; for (const m in G.needs) takeMat(S, m, G.needs[m]); c.hp = Math.min(toughOf(c), c.hp + G.gives); PACKMSG = ui('greased'); save(); heroView(); };
  const r = $('#cvrepair'); if (r) r.onclick = () => showCheck({ k: 'craft', dc: CV().repair.dc, bonus: 0, practice: true, label: ui('repairCart'), what: 'repair', p: {} });
  const d = $('#cvdismiss'); if (d) d.onclick = () => { const id = SEL.slice(5); if (DISMISS === id) { leaveCrew(id); S.flags.parted = S.flags.parted || {}; S.flags.parted[id] = 'dismissed'; DISMISS = null; SEL = null; save(); } else DISMISS = id; heroView(); };
}

// ---------- search parties (phase C2) ----------
// Crew can be sent from a town to a nearby ruin, wreck or mine (data/expeditions.js). While they are
// away (m.away) they do not help on the road and do not count for roles, but they are still paid.
// They report back when you are in that town again after their return day.
const EX = () => window.EXPED;
const siteName = id => (L().sites[id] || [id, ''])[0];
const siteDesc = id => (L().sites[id] || ['', ''])[1];
const present = (S_ = S) => (ensureCaravan(S_).crew || []).filter(m => !m.away);
function siteState(id) {
  S.exped = S.exped || {}; const s = S.exped[id] = S.exped[id] || { n: 0, until: 0, unique: false };
  if (s.n >= EX().finds && today(S) >= s.until) s.n = 0;        // it has grown back
  return s;
}
const pickedClean = id => siteState(id).n >= EX().finds;
const sitesFrom = place => Object.keys(EX().sites).filter(id => EX().sites[id].from === place && EX().sites[id].known(S));
const partyAt = id => (ensureCaravan(S).crew || []).filter(m => m.away && m.away.site === id);
// How good a party is: its best member's skill, a hand for every extra member, and a bonus for a suitable role.
function partyScore(id, party) {
  const X = EX(), site = X.sites[id]; if (!party.length) return 0;
  return Math.max(...party.map(m => crewSkill(m, site.skill))) + X.extraHand * (party.length - 1) + (party.some(m => site.roles.includes(m.role)) ? X.roleBonus : 0);
}
// The search adds 0 to 3 (luck) to the score. The chance in percent that it reaches the difficulty.
const partyChance = (id, party) => { const need = EX().sites[id].dc - partyScore(id, party); return Math.round(100 * Math.max(0, Math.min(4, 4 - need)) / 4); };
// They are paid up front for the days they are away.
const partyCost = (id, ids) => Math.ceil(present().filter(m => ids.includes(m.id)).reduce((n, m) => n + m.wage, 0) * EX().sites[id].days * (1 - (passive(S, 'cheapCrew') || 0)));
function sendParty(id, ids) {
  const site = EX().sites[id]; if (!site || pickedClean(id) || partyAt(id).length) return false;
  const party = present().filter(m => ids.includes(m.id)); if (!party.length) return false;
  const cost = partyCost(id, ids); if (S.gold < cost) return false;
  S.gold -= cost;
  party.forEach(m => { m.away = { site: id, back: today(S) + site.days, from: site.from }; });
  return true;
}
const FIND = {
  skerry_point: party => { H.give(S, 'wreckers_ledger'); S.flags.wreckers = true; return party.some(m => m.id === 'rurik') ? ui('find_skerry_point_rurik') : ui('find_skerry_point'); },
  seventh_shaft: () => { H.give(S, 'blue_shard'); S.flags.shaft_clue = true; return ui('find_seventh_shaft'); },
  ice_barrows: party => { learnRecipe(S, 'rune_of_light'); if (party.some(m => m.id === 'aslak')) { S.rep.rimeborn = (S.rep.rimeborn || 0) + 1; return ui('find_ice_barrows_aslak'); } return ui('find_ice_barrows'); },
  salt_shoals: () => { S.gold += 30; giveMat(S, 'spices', 2); return ui('find_salt_shoals'); }
};
// Parties that are back report now, as notes on the story screen.
function returnParties() {
  ensureCaravan(S); const X = EX();
  Object.keys(X.sites).forEach(id => {
    const party = partyAt(id), site = X.sites[id];
    if (!party.length || S.place !== site.from || today(S) < party[0].away.back) return;
    const roll = Math.floor(Math.random() * 4), score = partyScore(id, party) + roll;
    const res = score >= site.dc + X.great ? 'great' : score >= site.dc ? 'ok' : 'failed';
    const st = siteState(id), picks = [], names = party.map(m => m.name).join(` ${ui('and')} `);
    const n = res === 'great' ? 4 : res === 'ok' ? 3 : 1;
    for (let i = 0; i < n; i++) picks.push(pickOne(site.common));
    if (res === 'great') picks.push(pickOne(site.rare));
    const got = listMats(addMats(S, picks)) || ui('bagFull');
    const [lo, hi] = site.gold, gold = res === 'failed' ? 0 : res === 'great' ? hi : Math.round((lo + hi) / 2);
    S.gold += gold;
    let extra = '';
    if (res !== 'failed') {
      st.n += 1; if (st.n >= X.finds) st.until = today(S) + X.regrow;
      if (!st.unique) { st.unique = true; extra = FIND[site.unique] ? FIND[site.unique](party) : ''; }
      // A great search can turn up a blueprint of a recipe you do not know yet (craften v3).
      const bps = Object.keys(CR().recipes).map(r => CR().recipes[r].blueprint).filter(b => b && !knows(S, R.items[b].blueprint) && !S.items[b]);
      if (res === 'great' && bps.length) { const b = pickOne(bps); H.give(S, b); extra += (extra ? ' ' : '') + esc(ui('partyBlueprint', { i: iname(b) })); }
    }
    if (res !== 'failed') party.forEach(m => { m.prog.sites = m.prog.sites || {}; m.prog.sites[id] = 1; m.prog.goodSearches = (m.prog.goodSearches || 0) + 1; });
    party.forEach(m => { delete m.away; m.mood = Math.max(0, Math.min(CV().mood.max, m.mood + (res === 'failed' ? X.mood.failed : X.mood.back))); m.prog.searches = (m.prog.searches || 0) + 1; });
    S.stats = S.stats || {}; S.stats.searches = (S.stats.searches || 0) + 1;
    addXp(S, res === 'failed' ? 1 : 2);
    S.notes.push(`<p><b>${esc(ui('partyBack', { s: siteName(id) }))}</b></p><p>${esc(ui('party_' + res, { n: names }))}</p><p>${ui('partyFound', { g: got })}${gold ? ' ' + ui('partyGold', { n: gold }) : ''}</p>${extra ? `<p>${extra}</p>` : ''}${st.n >= X.finds ? `<p>${esc(ui('pickedCleanNow', { d: st.until }))}</p>` : ''}`);
  });
  checkGoals();
}
H.sitesFrom = (S_, place) => sitesFrom(place);
H.siteName = id => siteName(id);
H.siteDesc = id => siteDesc(id);
H.present = S_ => present(S_);
H.partyAt = (S_, id) => partyAt(id);
H.partyChance = (S_, id, ids) => partyChance(id, present().filter(m => ids.includes(m.id)));
H.sendParty = (S_, id, ids) => sendParty(id, ids);
H.partyCost = (S_, id, ids) => partyCost(id, ids);
H.pickedClean = (S_, id) => pickedClean(id);
H.cleanUntil = (S_, id) => siteState(id).until;
H.awayFrom = (S_, place) => (ensureCaravan(S_).crew || []).filter(m => m.away && m.away.from === place);
H.returnParties = () => returnParties();
H.waitForParty = (S_, place) => { const a = H.awayFrom(S_, place); if (!a.length) return 0; const back = Math.min(...a.map(m => m.away.back)), d = back - today(S_);
  if (d > 0) { S_.time.day = back; S_.time.phase = 0; H.rest(S_); } return d; };

// ---------- fate deck ----------
function deckView() {
  SCREEN = 'deck';
  VIEW = 'deck';
  const counts = {}; S.pile.forEach(c => counts[c] = (counts[c] || 0) + 1);
  const total = baseDeck(S).length + (S.extra || []).length; const discarded = Math.max(0, total - S.pile.length);
  const order = [...R.classCards, '0', '+1', '+2', '-1', '-2', 'x2', 'miss', 'blessing', 'curse'];
  const cardPerks = [...classTalents(S.cls), ...R.races[S.race].branch].filter(id => (R.perks[id] || {}).type === 'card');
  const back = `<span class="card" style="width:38px;height:54px;border-radius:6px;background:repeating-linear-gradient(45deg,#1B2530 0 6px,#22303C 6px 12px)">${cardEmblem(22)}</span>`;
  const cards = order.filter(c => counts[c]).map(c => `<button class="dcard" data-sel="card:${c}" aria-expanded="${SEL === 'card:' + c}" aria-label="${esc(L().cards[c] || c)} ×${counts[c]}" style="${SEL === 'card:' + c ? 'outline:2px solid #F3EBDA;outline-offset:3px;border-radius:8px' : ''}"><span style="position:relative">${cardFaceSmall(c)}<span class="cnt">×${counts[c]}</span></span></button>`).join('');
  const tip = SEL && SEL.startsWith('card:') ? (c => tipCard(`${tipLab(ui('card'))}${tipName(esc(L().cards[c] || c))}${tipText(isClassCard(c) ? esc(ui('cardTip_c', { d: (pdesc(classTalents(S.cls).find(p => (((R.perks[p].fx || {}).deck || {}).swap || [])[1] === c)).split(': ')[1] || '') })) : ui('cardTip_' + c))}${tipText(ui('inDeck', { n: counts[c] || 0 }))}`, L().cards[c]))(SEL.slice(5)) : '';
  $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:14px">${coach('deck')}
    <div style="display:flex;align-items:flex-end;justify-content:space-between"><div style="display:flex;flex-direction:column;gap:2px"><span class="lab" style="color:#C9A56A">${ui('yourFate')}</span><h1 class="h1" style="font-size:30px;color:#F3EBDA">${ui('deck')}</h1></div>
      <div style="display:flex;align-items:center;gap:6px"><span style="position:relative;width:44px;height:60px"><span style="position:absolute;left:6px;top:0">${back}</span><span style="position:absolute;left:0;top:4px">${back}</span></span><span style="display:flex;flex-direction:column"><span style="font-family:var(--fell);font-size:22px;line-height:1;color:#F3EBDA">${S.pile.length}</span><span class="lab" style="font-size:9px;color:#9FB0BC">${ui('toDraw')}</span></span><span style="width:1px;height:34px;background:#2A3440;margin:0 4px"></span><span style="display:flex;flex-direction:column"><span style="font-family:var(--fell);font-size:22px;line-height:1;color:#9FB0BC">${discarded}</span><span class="lab" style="font-size:9px;color:#7D8C97">${ui('discarded')}</span></span></div></div>
    <div style="position:relative"><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px 6px;justify-items:center;padding:14px 8px;border-radius:14px;background:rgba(14,19,26,0.55);border:1px solid #2A3440">${cards}</div>${tip}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">${darkChip('★ ' + ui('blessHelp'), '#F2C46E', 'rgba(224,160,64,0.1)', 'rgba(224,160,64,0.35)', null, 11)}${darkChip(ui('shuffleHelp'), '#C9D6DE', 'rgba(14,19,26,0.6)', '#3A4856', null, 11)}</div>
    ${parchment(`<span style="font-size:14.5px;line-height:1.45;color:#5A4632">${ui('deckHelp')}</span>${S.needShuffle ? `<span style="font-size:13.5px;color:#8E3524;font-style:italic">${ui('reshuffle')}</span>` : ''}`, 'padding:14px 16px')}
    ${parchment(`<div style="display:flex;justify-content:space-between"><span class="lab" style="color:#8A5A1A">${ui('cardTalents')}</span><span class="lab" style="font-size:10px;color:#6A5440">${ui('fromTree')}</span></div>
      ${cardPerks.length ? cardPerks.map(id => { const own = S.perks.includes(id); return `<div style="display:flex;align-items:center;gap:10px;font-size:14.5px;line-height:1.35"><span style="flex-shrink:0;width:20px;height:20px;border-radius:5px;border:1.5px solid #8A5A1A;box-sizing:border-box;display:flex;align-items:center;justify-content:center;background:${own ? '#8A5A1A' : 'transparent'}">${own ? ico('check', 13, '#FFF4DE', 2.4) : ''}</span><span style="${own ? 'color:#7A6A58;text-decoration:line-through' : 'color:#2B2118'}">${esc(pname(id))}: ${esc(pdesc(id))}</span></div>`; }).join('') : `<span style="font-size:14.5px;color:#5A4632">${ui('none')}</span>`}`, 'padding:14px 16px')}
    </main>${nav()}`);
  bindSel(deckView); bindChrome();
}

// ---------- title ----------
// ---------- what's new ----------
// Once after an update, players who already have a journal see what changed since they last played.
const NEWS_KEY = 'ysmund_news';
const newsLabel = n => (n.version ? esc(ui('newsVersion', { v: n.version })) + ' · ' : '') + esc(n.date);
function unseenNews(hasSaves) {
  const N = window.NEWS || []; if (!N.length) return [];
  let seen = null; try { seen = DEVICE.store.get(NEWS_KEY); } catch (e) {}
  if (seen == null) return hasSaves ? N.slice(0, 1) : [];          // first time with this page: only the latest
  const i = N.findIndex(n => n.v === seen); return i < 0 ? [] : N.slice(0, i);
}
function markNewsSeen() { try { if ((window.NEWS || []).length) DEVICE.store.set(NEWS_KEY, window.NEWS[0].v); } catch (e) {} }
function renderNews(list) {
  SCREEN = 'news';
  $('#app').innerHTML = screen(`<main class="main" style="gap:14px;overflow-y:auto;padding-top:calc(var(--top) + 18px)">
    <div style="display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center"><span class="lab" style="color:#F2C46E">${ui('newsSince')}</span><h1 class="h1" style="font-size:30px;color:#F3EBDA">${ui('newsTitle')}</h1>${divider(150, '#C99A4A')}</div>
    ${list.map(n => parchment(`<span class="lab" style="color:#8A5A1A">${newsLabel(n)}</span><span style="font-family:var(--fell);font-size:20px;color:#2B2118">${esc(n.title)}</span>${n.items.map(t => `<span style="font-size:14.5px;line-height:1.45"><span style="color:#8A5A1A">◆</span> ${esc(t)}</span>`).join('')}`, 'padding:14px 16px')).join('')}
    <div style="margin-top:auto;display:flex;flex-direction:column;gap:10px">${goldBtn(ui('newsGo'), 'newsgo')}</div></main>`);
  $('#newsgo').onclick = () => { markNewsSeen(); title(); };
}
function title(quiet) {
  SCREEN = 'title'; numberHeroes();
  S = null; CH = null; VIEW = 'story'; RESUME = null;
  const newer = new Set();   // journals made by a newer version: this one cannot open them, and must not throw them away
  const slots = []; for (let i = 0; i < JOURNALS; i++) { const s = load(i); if (s && !(s.v >= 3)) wipe(i); if (s && s.v > SAVE_V) newer.add(i); slots.push(ours(s) ? s : null); }
  const news = unseenNews(slots.some(Boolean));
  if (news.length) return renderNews(news);
  markNewsSeen();
  slots.forEach((s, i) => { if (!s) return; s.slot = i;
    // Saves from before heroes were kept: their last scene is an ending without a next chapter.
    const c = !s.passed && window.CHAPTERS[s.world ? 'world' : s.chapter], sc = c && c.scenes[s.scene];
    if (sc && sc.end && !val(sc.next, s)) s.passed = Object.assign({ title: String(sc.title).replace(/^Ending: /, ''), chapter: sc.chapterNo || s.chapter, day: s.world ? s.time.day : (s.day || 1) }, sc.passed);
    if (s.passed && layToRest(s) !== i) slots[i] = null; });
  const gone = []; for (let i = PASSED_FROM; i < PASSED_FROM + PASSED_MAX; i++) { const s = load(i); if (ours(s)) gone.push(s); }
  slots.forEach((s, i) => { if (s && s.passed) { gone.push(s); } });
  const isFree = (s, i) => !s && !newer.has(i), nFree = placesFree(), free = nFree ? slots.findIndex(isFree) : -1;
  const ph = n => faceSlot(n.race, 52, 9, n.name.split(' ')[0], true);
  const hours = s => { const m = Math.round((s.played || 0) / 60000); return m < 60 ? ui('minPlayed', { n: m }) : ui('hPlayed', { n: Math.round(m / 60) }); };
  const list = slots.map((s, i) => s && !s.passed ? `<div style="position:relative"><button class="jslot ${i === slots.findIndex(x => x) ? 'first' : ''}" data-load="${i}">${ph(s)}<span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:2px;text-align:left"><span style="font-family:var(--fell);font-size:19px;line-height:1.1;color:#F3EBDA">${esc(s.name)}</span><span class="lab" style="font-size:10px;color:#C9A56A">${ui('lv')} ${s.level} · ${esc(L().classes[s.cls].name)} · ${esc(L().races[s.race].name.replace(' (Northfolk)', ''))}</span><span style="font-size:13.5px;color:#9FB0BC">${ui('chapterShort', { n: roman(s.chapter) })} · ${esc(window.CHAPTERS[s.chapter].place)}</span></span><span style="flex-shrink:0;display:flex;flex-direction:column;align-items:flex-end;gap:4px"><span class="lab" style="font-size:10px;color:#7D8C97">${hours(s)}</span>${ico('chev', 18, i === slots.findIndex(x => x) ? '#C99A4A' : '#5B6E7C')}</span></button><button class="jdel" data-del="${i}" aria-label="${ui('delete')} ${esc(s.name)}">✕</button></div>` : '').join('');
  const goneList = gone.map(s => `<div style="position:relative"><button class="jslot gone" data-gone="${s.slot}"><span class="greyface">${ph(s)}</span><span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:2px;text-align:left"><span style="font-family:var(--fell);font-size:18px;line-height:1.1;color:#AEB8BF">${esc(s.name)}</span><span class="lab" style="font-size:10px;color:#8C98A1">${esc(s.passed.how || ui('passedAway'))} · ${esc(s.passed.title)}</span><span style="font-size:13px;color:#8C98A1">${ui('lv')} ${s.level} · ${esc(L().classes[s.cls].name)}${s.world ? ' · ' + ui('roaming') : ''}</span></span>${ico('chev', 18, '#5B6E7C')}</button><button class="jdel" data-del="${s.slot}" aria-label="${ui('delete')} ${esc(s.name)}">✕</button></div>`).join('');
  $('#app').innerHTML = `<div class="screen" style="background:#0E131A">${slot('title', 'position:absolute;inset:0;background:#1B2530;align-items:flex-start;padding-top:380px')}
    <div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 22%,rgba(224,160,64,0.16) 0%,rgba(20,26,34,0) 45%),linear-gradient(180deg,rgba(14,19,26,0.2) 0%,rgba(14,19,26,0.1) 40%,rgba(14,19,26,0.92) 70%);pointer-events:none"></div>
    <div style="position:absolute;left:0;right:0;top:150px;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center"><span class="lab" style="color:#FFE2A6;text-shadow:0 1px 6px rgba(0,0,0,0.9)">${ui('taleOf')}</span><h1 class="h1" style="font-size:76px;line-height:0.9;color:#F3EBDA;text-shadow:0 4px 24px rgba(0,0,0,0.6),0 0 40px rgba(224,160,64,0.25)">${ui('title')}</h1>${divider(200, '#C99A4A')}<div style="font-family:var(--fell);font-style:italic;font-size:24px;color:#E9D9B6">${ui('subtitle')}</div></div>
    <div class="journals">${list ? `<span class="lab" style="color:#C9A56A;text-align:center">${ui('chooseJournal')}</span>${list}` : ''}
      ${free > -1 ? `<button class="newj" data-new="${free}">${ico('plus', 20, '#F2C46E')}${ui('beginNew')}</button>` : NET.on() && !NET.user ? `<button class="newj" id="moreplaces" style="font-size:17px">${ico('hero', 18, '#F2C46E')}${ui('morePlaces')}</button>` : ''}
      ${goneList ? `<span class="lab" style="color:#8C98A1;text-align:center;margin-top:4px">${ui('talesEnded')}</span>${goneList}` : ''}
      ${newer.size ? `<p style="margin:0;text-align:center;font-size:13.5px;line-height:1.4;color:#E9D9B6">${ui('newerJournal')}</p>` : ''}
      ${NET.on() ? `<button class="btn-line" id="titleacc" style="align-self:center;max-width:100%;background:rgba(14,19,26,0.6)">${ico('hero', 16, '#C9A56A')}<span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(NET.user ? accLine() : ui('account'))}</span></button>` : ''}
      ${canFile() ? `<button class="btn-line" id="fromfile" style="align-self:center;background:rgba(14,19,26,0.6)">${ico('book', 16, '#C9A56A')}${ui('fromFile')}</button><input type="file" id="heroin" accept=".json,application/json" hidden>` : ''}
      <div style="text-align:center;font-family:var(--sc);font-weight:700;font-size:11px;color:#7D8C97">${ui('versionLine', { v: versionName(), n: nFree })}</div></div></div>`;
  if (!quiet) { SYNC.question(true); SYNC.push(); SYNC.sync(); TALLY.send(); tell(); NET.checkAdmin().then(yes => { if (yes && SCREEN === 'title' && !$('#overlay').classList.contains('on')) title(true); }); }
  document.querySelectorAll('[data-load]').forEach(b => b.onclick = () => openJournal(+b.dataset.load));
  if ($('#moreplaces')) $('#moreplaces').onclick = () => openAccount('title');
  const acc = $('#titleacc'); if (acc) acc.onclick = () => openAccount('title');
  if (canFile()) $('#fromfile').onclick = () => $('#heroin').click();
  if (canFile()) $('#heroin').onchange = e => { const f = e.target.files && e.target.files[0]; if (!f) return; if (f.size > 4e6) return notice(ui('fileT_notours'), ui('file_notours')); f.text().then(bringBack, () => notice(ui('fileT_broken'), ui('file_broken'))); e.target.value = ''; };
  document.querySelectorAll('[data-gone]').forEach(b => b.onclick = () => passedView(+b.dataset.gone));
  document.querySelectorAll('[data-new]').forEach(b => b.onclick = () => intro(+b.dataset.new, 0));
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { const i = +b.dataset.del; const ov = $('#overlay');
    ov.innerHTML = `<div class="dialog">${parchment(`<span style="font-family:var(--fell);font-size:20px;color:#231A12">${ui('confirmDelete')}</span>${NET.user ? `<p style="margin:0;font-size:15px;line-height:1.5">${ui('confirmDeleteOnline')}</p><button class="btn-paper" id="doff" style="display:flex;flex-direction:column;gap:2px;align-items:flex-start;text-align:left;padding:10px 14px">${ui('takeOff')}<span style="font-family:var(--body);font-weight:400;letter-spacing:0;text-transform:none;font-size:14px;line-height:1.35;opacity:0.85">${ui('takeOffSub')}</span></button>` : ''}<div style="display:flex;gap:8px;margin-top:6px"><button class="btn-paper" id="dy">${ui('yes')}</button><button class="btn-dark" id="dn" style="flex:1">${ui('no')}</button></div>`, 'padding:16px')}</div>`; ov.classList.add('on');
    $('#dn').onclick = () => { ov.classList.remove('on'); ov.innerHTML = ''; };
    if ($('#doff')) $('#doff').onclick = async () => { const h = load(i); $('#doff').disabled = true; const ok = await SYNC.takeOff(h.uid); ov.classList.remove('on'); ov.innerHTML = ''; if (SCREEN === 'title') title(true); if (!ok) notice(ui('takeOffNoT'), ui('takeOffNo', { h: h.name })); }; $('#dy').onclick = () => { const h = load(i); wipe(i); SYNC.forget(h); TALLY.lost(h); ov.classList.remove('on'); ov.innerHTML = ''; title(); }; });
}

function openJournal(i) { askToKeep(); S = fixup(load(i)); S.slot = i; S.sessionStart = Date.now(); if (!S.pile || !S.pile.length) reshuffle(S); resume(); }
// A hero whose story has ended: who they were, how it ended, and the open world to walk through, without the main story.
function passedView(i) {
  SCREEN = 'passed:' + i; const s = load(i); if (!s) return title(); const p = s.passed;
  const row = (l, v) => `<div style="display:flex;justify-content:space-between;gap:12px;font-size:15px;line-height:1.5"><span style="color:#6A5A44">${l}</span><span style="text-align:right">${esc(v)}</span></div>`;
  $('#app').innerHTML = `<div class="screen" style="background:#0E131A"><main class="main" style="padding:calc(var(--top) + 18px) 22px 18px;gap:16px;overflow-y:auto">
    <div style="display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center"><span class="greyface">${faceSlot(s.race, 96, 12, s.name.split(' ')[0], true)}</span><span class="lab" style="color:#8C98A1">${esc(p.how || ui('passedAway'))}</span><h1 class="h1" style="font-size:32px;color:#D5DADD">${esc(s.name)}</h1>${divider(160, '#5B6E7C')}</div>
    ${parchment(`<span class="lab" style="color:#8A5A1A">${ui('howItEnded')}</span><span style="font-family:var(--fell);font-size:21px;line-height:1.1">${esc(p.title)}</span><p style="margin:0;font-size:15.5px;line-height:1.5">${esc(p.why || '')}</p>
      ${row(ui('heroW'), `${L().races[s.race].name.replace(' (Northfolk)', '')} · ${L().classes[s.cls].name} · ${ui('lv')} ${s.level}`)}${row(ui('storyW'), `${ui('chapterShort', { n: roman(p.chapter) })} · ${ui('dayN', { n: p.day })}`)}`, 'padding:14px 16px')}
    <p style="margin:0;text-align:center;font-size:14px;line-height:1.5;color:#9FB0BC;font-style:italic">${ui('roamHint')}</p>
    <div style="margin-top:auto;display:flex;flex-direction:column;gap:10px">${goldBtn(ui('roamW'), 'roam', 'map')}<button class="btn-line" id="pback">${ui('back')}</button></div></main></div>`;
  $('#pback').onclick = title; $('#roam').onclick = () => roam(i);
}
function roam(i) {
  if (load(i).world && load(i).roams) return openJournal(i);
  S = fixup(load(i)); S.slot = i; S.sessionStart = Date.now(); S.fight = null; S.inter = null; S.tests = []; S.step = null; S.notes = []; S.roams = true; reshuffle(S);
  if (S.flags.outcome1) S.flags.outcome = S.flags.outcome1;   // the towns remember chapter 1 as it was
  H.rest(S); const note = `<p>${ui('roamStart', { n: esc(S.name) })}</p>`;
  if (!S.world) { S.arrival = note; return enterWorld(); }
  S.arrival = note; RESUME = null; VIEW = 'story'; save(); go(window.WORLD.places[S.place].hub);
}

// ---------- story intro ----------
// A few screens about the world before you create your hero. Skip goes straight to creation.
function intro(slotN, page) {
  SCREEN = 'intro:' + page;
  const pages = L().intro || []; const p = pages[page];
  if (!p) return create(slotN);
  const last = page === pages.length - 1;
  $('#app').innerHTML = `<div class="screen" style="background:#0E131A">
    <div style="position:relative;flex-shrink:0;height:42%">${slot(p.art, 'position:absolute;inset:0;background:#1B2530;align-items:center')}<div style="position:absolute;left:0;right:0;bottom:0;height:90px;background:linear-gradient(180deg,rgba(14,19,26,0) 0%,#0E131A 100%)"></div>
      <button id="iskip" class="btn-line sm" style="position:absolute;right:16px;top:calc(var(--top) + 2px);flex:none;background:rgba(14,19,26,0.7)">${ui('intro_skip')}</button></div>
    <main class="main" style="padding:4px 22px 18px;gap:14px">
      <div style="display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center"><span class="lab" style="color:#C9A56A">${esc(p.eyebrow)}</span><h1 class="h1" style="font-size:34px;color:#F3EBDA">${esc(p.title)}</h1>${divider(160, '#C99A4A')}</div>
      ${p.text.map(t => `<p style="margin:0;font-size:17px;line-height:1.6;color:#D7DEE3">${esc(t)}</p>`).join('')}
      <div style="margin-top:auto;display:flex;flex-direction:column;gap:14px;padding-top:8px"><div class="dots" aria-label="${ui('stepOf', { a: page + 1, b: pages.length })}">${pages.map((_, i) => `<span class="${i === page ? 'on' : ''}"></span>`).join('')}</div>
        ${goldBtn(last ? ui('intro_begin') : ui('intro_next'), 'inext', last ? 'hero' : 'arrow')}</div></main></div>`;
  $('#inext').onclick = () => intro(slotN, page + 1);
  $('#iskip').onclick = () => create(slotN);
}

// ---------- character creation: folk, origin, class, then name and points ----------
const NAME_POOL = { human: ['Ylva Snowdaughter', 'Hakon Grey', 'Brenna Holt'], rimeborn: ['Ilvi Frostmere', 'Saevar Pale', 'Siv Hollow'], frogfolk: ['Boorum Reedwater', 'Ooma Glub', 'Mossgullet'], felari: ['Sarisha Velo', 'Mirren Quill', 'Velo Ashtail'], drakkin: ['Korrath Ember', 'Vashka Draeg', 'Draeg Ironscale'] };
// ---------- name filter ----------
// A name may not contain a bad word (data/namefilter.js), also not with tricks: c4p1t4ls, s.p.a.c.e.s, diacritics,
// or letters said twice. Long words count anywhere in the name; short ones (4 letters or fewer) only as a whole
// word, so Cassandra and Dickens stay fine. Hate words count anywhere, whatever their length.
const LEET = { 0: 'o', 1: 'i', 2: 'z', 3: 'e', 4: 'a', 5: 's', 6: 'g', 7: 't', 8: 'b', 9: 'g', '@': 'a', $: 's', '!': 'i', '|': 'l', '€': 'e' };
const flat = t => String(t).toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[0-9@$!|€]/g, ch => LEET[ch] || ch);
const squash = t => flat(t).replace(/[^a-z]/g, '');
const single = t => t.replace(/(.)\1+/g, '$1');
let BAD = null;
function badWords() {
  if (BAD) return BAD; const N = window.NAMEFILTER || { words: [], extra: [], strict: [] };
  const all = [...N.words, ...N.extra].map(squash).filter(w => w.length >= 3);
  BAD = { long: all.filter(w => w.length >= 5), short: new Set(all.filter(w => w.length < 5)), strict: [...N.strict, ...(N.anywhere || [])].map(squash), allow: new Set((N.allow || []).map(squash)) }; return BAD;
}
function badName(n) {
  const B = badWords(), whole = squash(n), forms = [whole, single(whole)];
  if (B.allow.has(whole)) return false;
  const tokens = flat(n).split(/[^a-z]+/).filter(Boolean); tokens.push(whole);
  if (B.strict.some(w => forms.some(f => f.includes(w) || f.includes(single(w))))) return true;
  if (B.long.some(w => forms.some(f => f.includes(w) || f.includes(single(w))))) return true;
  return tokens.some(t => !B.allow.has(t) && (B.short.has(t) || B.short.has(single(t))));
}
const validName = n => n.trim().length >= 2 && !badName(n);
H.badName = n => badName(n);
function bonusChips(sk, hp, gold) {
  const out = Object.entries(sk || {}).map(([k, v]) => chip(`${sname(k)} +${v}`, 'skill:' + k));
  if (hp) out.push(chip(`${ui('health')} ${hp > 10 ? hp : '+' + hp}`, 'bad', 'heart'));
  if (gold) out.push(chip(`${gold} ${ui('crownsW').toLowerCase()}`, 'cost', 'coin'));
  return out.join('');
}
function create(slotN) {
  const st = { step: 1, name: '', race: 'human', bg: 'sailor', cls: 'fighter', extra: {}, nameErr: '' };
  const free = () => R.freePoints + (R.races[st.race].freePoints || 0);
  const used = () => Object.values(st.extra).reduce((a, b) => a + b, 0);
  const titles = [ui('chooseFolk'), ui('chooseOrigin'), ui('chooseClass'), ui('nameYou')];
  const detail = (lang, chipsHtml, extraLine, figure) => parchment(`
      <div class="lorebox">${figure ? `<img class="folkfig" src="${esc(figure)}" alt="">` : ''}<span class="lab" style="color:#8A5A1A">${ui('lore')}</span><p style="margin:0;font-size:15px;line-height:1.5;color:#2B2118">${esc(lang.lore)}</p>
      <span class="lab" style="color:#8A5A1A">${ui('howPlays')}</span><p style="margin:0;font-size:15px;line-height:1.5;color:#2B2118">${esc(lang.play)}</p></div>
      <span class="lab" style="color:#8A5A1A">${ui('bonuses')}</span><div style="display:flex;flex-wrap:wrap;gap:6px">${chipsHtml}</div>${extraLine || ''}
      <span class="lab" style="color:#8A5A1A">${ui('inStory')}</span><p style="margin:0;font-size:15px;line-height:1.5;color:#5A4632;font-style:italic">${esc(lang.story)}</p>`, 'padding:14px 16px');
  const card = (attr, id, label, short, on, art) => `<button class="pickcard ${on ? 'on' : ''}" data-${attr}="${id}" aria-pressed="${on}">${attr === 'r' ? faceSlot(id, 52, 9, label) : (window.IMAGES || {})[art] ? `<span class="pickemblem"><img src="${esc(window.IMAGES[art])}" alt=""></span>` : slot(art, 'width:52px;height:52px;border-radius:50%;background:#2C3A47;font-size:9px;padding:4px;align-items:center;flex-shrink:0', label)}<span style="display:flex;flex-direction:column;gap:2px;min-width:0;text-align:left"><span style="font-family:var(--fell);font-size:18px;line-height:1.1;color:${on ? '#231A12' : '#F3EBDA'}">${esc(label)}</span><span style="font-size:13px;line-height:1.3;color:${on ? '#5A4632' : '#9FB0BC'}">${esc(short)}</span></span>${on ? `<span style="margin-left:auto;flex-shrink:0">${ico('check', 20, '#2E6566', 2.4)}</span>` : ''}</button>`;
  const paint = () => {
    SCREEN = 'create:' + st.step;
    while (used() > free()) { const k = Object.keys(st.extra)[0]; st.extra[k]--; if (!st.extra[k]) delete st.extra[k]; }
    let body = '';
    if (st.step === 1) { const r = R.races[st.race], l = L().races[st.race];
      body = `<div class="picklist">${Object.keys(R.races).map(id => card('r', id, L().races[id].name.replace(' (Northfolk)', ''), L().races[id].desc, id === st.race, 'race_' + id)).join('')}</div>
        ${detail(l, bonusChips(r.skills, r.hp) + (r.freePoints ? chip(ui('extraPoint'), 'gold', 'star') : '') + (r.treePoints ? chip(ui('extraTalent'), 'gold', 'star') : ''), `<span class="lab" style="color:#8A5A1A">${ui('racialBranch')}</span><p style="margin:0;font-size:14px;line-height:1.45;color:#3A2C1E">${r.branch.map(id => `<b>${esc(pname(id))}</b>: ${esc(pdesc(id))}`).join('<br>')}</p>`, (window.IMAGES || {})['race_' + st.race])}`; }
    if (st.step === 2) { const b = R.backgrounds[st.bg], l = L().backgrounds[st.bg];
      body = `<div class="picklist">${Object.keys(R.backgrounds).map(id => card('b', id, L().backgrounds[id].name, L().backgrounds[id].desc, id === st.bg, 'origin_' + id)).join('')}</div>
        ${detail(l, bonusChips(b.skills, 0, b.gold) + Object.keys(b.items || {}).map(k => chip(iname(k), 'reward', itemIcon(k), 'item:' + k)).join(''), `<span class="lab" style="color:#8A5A1A">${ui('originSkill')}</span><p style="margin:0;font-size:14px;line-height:1.45;color:#3A2C1E"><b>${esc(pname(b.perk))}</b>: ${esc(pdesc(b.perk))}</p>`)}`; }
    if (st.step === 3) { const c = R.classes[st.cls], l = L().classes[st.cls];
      body = `<div class="picklist">${Object.keys(R.classes).map(id => card('c', id, L().classes[id].name, L().classes[id].desc, id === st.cls, 'class_' + id)).join('')}</div>
        ${detail(l, bonusChips(c.skills, c.hp) + [...Object.values(c.gear), ...Object.keys(c.items)].map(k => chip(iname(k), 'reward', itemIcon(k), 'item:' + k)).join(''), `<span class="lab" style="color:#8A5A1A">${ui('branches')}</span><p style="margin:0;font-size:14px;line-height:1.45;color:#3A2C1E">${c.branches.map(b => `<b>${esc(L().branches[b])}</b>: ${R.branches[b].map(st => esc([].concat(st).map(pname).join(' / '))).join(' → ')}`).join('<br>')}</p>`)}`; }
    if (st.step === 4) {
      const sk = {}; R.skills.forEach(k => sk[k] = (R.classes[st.cls].skills[k] || 0) + (R.races[st.race].skills[k] || 0) + (R.backgrounds[st.bg].skills[k] || 0) + (st.extra[k] || 0));
      const rowAb = k => { const v = sk[k]; return `<div style="display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid #D9C9A3"><span style="flex-grow:1;display:flex;flex-direction:column;min-width:0"><span style="font-size:16px;color:#231A12">${esc(sname(k))}</span><span style="font-size:12px;color:#6A5440">${esc((L().skillDesc || {})[k] || '')}</span></span><span style="display:flex;gap:6px;padding:0 4px">${Array.from({ length: R.createMax }, (_, i) => `<span style="width:10px;height:10px;transform:rotate(45deg);${i < v ? 'background:#8A5A1A' : 'border:1.5px solid #B9A47C;box-sizing:border-box'}"></span>`).join('')}</span><button data-m="${k}" aria-label="${ui('lower')} ${esc(sname(k))}" ${!st.extra[k] ? 'disabled' : ''} class="pmbtn" style="background:transparent;border:1px solid #B9A47C">${ico('minus', 16, '#8A5A1A')}</button><button data-p="${k}" aria-label="${ui('raiseL')} ${esc(sname(k))}" ${used() >= free() || v >= R.createMax ? 'disabled' : ''} class="pmbtn" style="background:#2B2118;border:0">${ico('plus', 16, '#F2C46E')}</button></div>`; };
      body = `<div style="display:flex;gap:14px;align-items:center"><div style="position:relative;flex-shrink:0;width:120px;height:150px;padding:4px;border-radius:60px 60px 10px 10px;background:linear-gradient(180deg,#C99A4A,#7A5A2A)">${figureSlot(st.race, 'width:100%;height:100%;border-radius:56px 56px 7px 7px;background:#2C3A47;font-size:11px;padding:8px;align-items:center', 6, 'Portrait')}</div>
          <div style="flex-grow:1;display:flex;flex-direction:column;gap:8px;min-width:0"><label for="nm" class="lab" style="color:#C9A56A">${ui('name')}</label><input id="nm" value="${esc(st.name)}" placeholder="${ui('namePh')}" autocomplete="off" maxlength="30" aria-invalid="${!!st.nameErr}" aria-describedby="nmerr" style="min-height:46px;padding:0 12px;border-radius:10px;border:1px solid ${st.nameErr ? '#E0806A' : '#C99A4A'};background:#0E131A;color:#F3EBDA;font-family:var(--fell);font-size:20px;width:100%">
            <span id="nmerr" role="alert" style="font-size:13px;color:#F0A592;min-height:16px">${esc(st.nameErr)}</span>
            <button class="btn-line sm" id="rname" style="flex:none">${ico('star', 18, '#C9D6DE')}${ui('random')}</button></div></div>
        <div style="display:flex;flex-wrap:wrap;gap:6px">${darkChip(L().races[st.race].name.replace(' (Northfolk)', ''), '#A9D6D2', 'rgba(94,154,155,0.12)', '#5E9A9B66', null, 12)}${darkChip(L().backgrounds[st.bg].name, '#C4B8E6', 'rgba(140,123,184,0.12)', '#8C7BB866', null, 12)}${darkChip(L().classes[st.cls].name, '#F2C46E', 'rgba(224,160,64,0.12)', 'rgba(224,160,64,0.4)', null, 12)}</div>
        ${parchment(`<div style="display:flex;justify-content:space-between;align-items:center"><span class="lab" style="color:#8A5A1A">${ui('abilityPoints')}</span>${darkChip(ui('nLeft', { n: free() - used() }), '#1B1208', '#E0A040', '#E0A040')}</div>${R.skills.map(rowAb).join('')}`, 'padding:14px 16px')}`;
    }
    const ready = st.step < 4 || validName(st.name);
    $('#app').innerHTML = `<div class="screen">
      <header style="position:relative;flex-shrink:0;z-index:3;padding:calc(var(--top) + 2px) 16px 12px;display:flex;align-items:center;gap:12px;background:#0E131A;border-bottom:1px solid #2A2418"><button id="cback" aria-label="${ui('back')}" style="width:44px;height:44px;display:flex;align-items:center;justify-content:center;border-radius:50%;border:1px solid #3A4856;background:none">${ico('back', 20, '#C9D6DE')}</button><div style="flex-grow:1;display:flex;flex-direction:column;gap:4px"><h1 class="h1" style="font-size:22px;color:#F3EBDA">${titles[st.step - 1]}</h1><div style="display:flex;gap:6px">${[1, 2, 3, 4].map(i => `<span style="flex:1 1 0;height:3px;border-radius:2px;background:${i <= st.step ? '#E0A040' : '#3A4856'}"></span>`).join('')}</div></div><span class="lab" style="color:#9FB0BC">${st.step} / 4</span></header>
      <main class="main" style="padding:16px;gap:14px">${body}</main>
      <div style="position:relative;flex-shrink:0;padding:12px 16px 28px;background:#0C1117;border-top:1px solid #3A2E1C">${st.step < 4 ? goldBtn(ui('continueTo', { t: titles[st.step] }), 'cnext') : `<button class="btn-gold" id="go" aria-disabled="${!ready}" style="${ready ? '' : 'opacity:0.55'}">${ico('arrow', 18, '#1B1208')}${ui('beginJourney')}</button>`}</div></div>`;
    document.querySelectorAll('[data-r]').forEach(x => x.onclick = () => { st.race = x.dataset.r; paint(); });
    document.querySelectorAll('[data-b]').forEach(x => x.onclick = () => { st.bg = x.dataset.b; paint(); });
    document.querySelectorAll('[data-c]').forEach(x => x.onclick = () => { st.cls = x.dataset.c; paint(); });
    document.querySelectorAll('[data-p]').forEach(x => x.onclick = () => { st.extra[x.dataset.p] = (st.extra[x.dataset.p] || 0) + 1; paint(); });
    document.querySelectorAll('[data-m]').forEach(x => x.onclick = () => { st.extra[x.dataset.m]--; if (!st.extra[x.dataset.m]) delete st.extra[x.dataset.m]; paint(); });
    $('#cback').onclick = () => { if (st.step > 1) { st.step--; paint(); } else title(); };
    const nx = $('#cnext'); if (nx) nx.onclick = () => { st.step++; paint(); };
    const nm = $('#nm');
    if (nm) nm.oninput = () => { st.name = nm.value; const ok = validName(st.name); const g = $('#go'); g.setAttribute('aria-disabled', !ok); g.style.opacity = ok ? '' : '0.55'; if (ok && st.nameErr) { st.nameErr = ''; $('#nmerr').textContent = ''; nm.style.borderColor = '#C99A4A'; nm.setAttribute('aria-invalid', 'false'); } };
    const rn = $('#rname'); if (rn) rn.onclick = () => { const p = NAME_POOL[st.race]; st.name = p[Math.floor(Math.random() * p.length)]; st.nameErr = ''; paint(); };
    const g = $('#go'); if (g) g.onclick = () => {
      if (!validName(st.name)) { st.nameErr = !st.name.trim() ? ui('needName') : badName(st.name) ? ui('nameBad') : ui('nameShort'); paint(); $('#nm').focus(); return; }
      S = newHero(slotN, st.name.trim(), st.race, st.bg, st.cls, st.extra); S.stats = { tests: 0, passed: 0, goldStart: S.gold }; S.sessionStart = Date.now(); go(chapter().start); if (!$('#overlay').classList.contains('on')) tellNumbers();
    };
  };
  paint();
}

// ---------- the parts in files of their own (js/fights.js, js/trade.js, js/map.js) ----------
// PART: what they may use of the engine. Afterwards each part adds what it brings, so that the next one can use it too.
const PART = {
  get S() { return S; }, get SCREEN() { return SCREEN; }, set SCREEN(v) { SCREEN = v; },
  get VIEW() { return VIEW; }, set VIEW(v) { VIEW = v; },
  get SEL() { return SEL; }, set SEL(v) { SEL = v; },
  get RESUME() { return RESUME; }, set RESUME(v) { RESUME = v; },
  R, addXp, chapter, ui, passive, crewWith, foeName, save, levelGate, render, skill, iname, pname, L, sname, maxhp,
  passiveFrom, edge, H, clamp, showCheck, isClassCard, checkGoals, val, W, parchment, esc, chip, goldBtn, $, go,
  screen, hud, nav, bindChrome, moodAll, CV, tryAgain, backToStep, ename, darkChip, slot, itemIcon, refPic, coach,
  buzz, makePrice, itemValue, itemColour, CR, tipCard, tipLab, itemKind, tipName, tipText, idesc, capNow, giveMat,
  mname, matPic, section, repLabel, metFactions, tabs, takeMat, bindSel, ensureCraft, deadlyRoad, condLossAhead,
  renderInter, passTime, ensureCaravan, drawEvent, roadFinds, PHASES, crewTravel, rideCart, cartRoad, meetEvent, openView
};
const { startFight, landed, learnInFight, renderFight, renderReport, talentDmg, hpCostOf, actionLabel, ACTION_ICON,
  threat, drinkUp, damage, attackDmg } = Object.assign(PART, window.PARTS.fights(PART));
const { T, openMarket, marketView, today, shopPanel, bindShop, matSalePrice, gname, gdesc, packCap, tradeClosed,
  ensureTrade, pickOne, shopCost, goodPic, cartUsed } = Object.assign(PART, window.PARTS.trade(PART));
const { mapView, enterWorld, findRoute } = Object.assign(PART, window.PARTS.map(PART));
H.shopCost = shopCost; H.startFight = k => startFight(k); H.hitEnemy = (i, d) => damage(S.fight.enemies[i], d);   // for tests and tools

keepScrollOnRedraw($('#app'));
// keep the game across page updates
try { window.claude && window.claude.hot && window.claude.hot.snapshot(() => ({ slot: S ? S.slot : null })); } catch (e) {}
const boot = d => { numberHeroes(); if (d && d.slot != null) { const s = load(d.slot); if (ours(s)) { S = fixup(s); S.sessionStart = Date.now(); CH = chapter(); if (!S.pile || !S.pile.length) reshuffle(S); return resume(); } } title(); };
const begin = () => { try { if (window.claude && window.claude.hot && window.claude.hot.ready) window.claude.hot.ready(boot); else boot((window.claude && window.claude.hot && window.claude.hot.data) || {}); } catch (e) { title(); } };
if (DEVICE.native) DEVICE.ready().then(() => { PREFS = readPrefs(); begin(); }); else begin();
// Pictures that are still missing: after the start, and as soon as there is a connection again.
setTimeout(fetchPics, 4000); window.addEventListener('online', () => { if (PICS === 'part') fetchPics(); });
// The first touch lets the phone make sound. Leaving the game sets the reminder, coming back takes it away.
document.addEventListener('pointerdown', () => { if (PREFS.sound) try { DEVICE.openSound(); } catch (e) {} }, { passive: true });
document.addEventListener('visibilitychange', () => { if (!PREFS.remind) return; if (document.hidden) { if (S && !S.passed) DEVICE.remind({ title: ui('title'), body: ui('remindBody', { h: S.name }) }); } else DEVICE.forget(); });
// Leaving the game: what is new goes online at once. Coming back: did another phone play on?
document.addEventListener('visibilitychange', () => { if (document.hidden) { SYNC.push({ keepalive: true }); TALLY.send({ keepalive: true }); } else SYNC.sync(); });
window.addEventListener('online', () => { SYNC.push(); SYNC.sync(true); TALLY.send(); });
DEVICE.listenBack(() => { const b = ['#nok', '#dn', '#sureno', '#synlater', '#numok', '#accback', '#helpback', '#howback', '#menuback', '#newsback', '#pback', '#cback', '#iskip', '#mktleave', '#crleave'].map(q => $(q)).find(Boolean); if (b) b.click(); return !!b; });
if (PREFS.vibrate) DEVICE.readyToBuzz();
window.__ysmund = { get S() { return S; }, visibleChoices, part: PART };   // for the tests
}
