// Ysmund game engine. Content lives in data/*.js; this file only knows rules and screens.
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
    const later = () => { warm(IM['class_' + S.cls]); foes.forEach(e => warm(IM['enemy_' + e])); go.forEach(id => { const n = C.scenes[id]; if (!n) return; let a; try { a = val(n.art, S); } catch (e) { return; } warm(IM[a]); }); };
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
  if (s.world && s.decks && s.evV !== 1) { s.evV = 1; const D = window.CHAPTERS.world.decks; for (const [d, id] of [['city_ysmund', 'wv_ct_strongbox'], ['city_greyhold', 'wv_ct_strongbox'], ['city_saltmere', 'wv_ct_strongbox'], ['road', 'wv_rd_sledge']]) if (s.decks[d] && D[d].includes(id) && !s.decks[d].includes(id)) s.decks[d].push(id); }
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
// The names of the skills that give a passive, to show what gave you the edge.
function passiveFrom(S, k) { return S.perks.filter(p => (((R.perks[p] || {}).fx || {}).passive || {})[k] != null).map(pname); }
// Remember in this fight which of your edges did something (shown in the battle report).
function edge(name) { if (S.fight) { S.fight.perks = S.fight.perks || {}; S.fight.perks[name] = 1; } }
function passive(S, k) {
  let v = 0, any = false;
  perkFx(S).forEach(fx => { if (fx.passive && fx.passive[k] != null) { any = true; v = typeof fx.passive[k] === 'number' ? v + fx.passive[k] : true; } });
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
  const card = draw(S); if (card === 'miss' && passive(S, 'markedCards')) S.marked = true; const total = cardTotal(card, base); const ok = total !== null && total >= dc;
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
  give(S, item, n = 1) { S.items[item] = (S.items[item] || 0) + n; },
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
  const s = { v: SAVE_V, memV: 3, treeV: 2, evV: 1, uid: window.SAVEFILE.newId(), slot, name, race, bg, cls, chapter: 1, scene: null, skills: sk, baseHp: hp, hp, gold: R.backgrounds[bg].gold,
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
function chapter() { return S && S.world ? window.CHAPTERS.world : window.CHAPTERS[S.chapter]; }

// ---------- time of day (the open world, between chapters) ----------
// A day has four parts. Things you do take parts of the day; travel takes whole days.
const PHASES = ['morning', 'afternoon', 'evening', 'night'];
function passTime(S_, parts) { S_.time = S_.time || { day: 1, phase: 0 }; const p = S_.time.phase + parts; S_.time.day += Math.floor(p / 4); S_.time.phase = p % 4; }
const isNight = (S_ = S) => !!(S_ && S_.world && S_.time && S_.time.phase === 3);
H.written = n => !!(window.CHAPTERS || {})[n] || !!(((window.CHAPTERS || {}).world || {}).written || {})[n]; /* chapters that live in the open world mark themselves (written) */ H.passTime = passTime; H.isNight = S_ => isNight(S_); H.condLossAhead = (S_, d) => condLossAhead(d);
H.untilMorning = S_ => { if (S_.time.phase > 0) { S_.time.day += 1; S_.time.phase = 0; } };
// A night (or a whole day) in bed: you always wake up on a new morning, also when you lie down in the morning, like
// after a night of drinking. bedTime: the words on the button; stillUnwell: why your head still hurts, and until when.
H.sleep = S_ => { H.rest(S_); S_.time.day += 1; S_.time.phase = 0; };
H.bedTime = S_ => S_.time.phase === 0 ? 'until tomorrow morning' : 'until morning';
H.stillUnwell = S_ => { const c = ['drunk', 'hungover'].find(k => S_.conditions[k] && (S_.condUntil || {})[k] >= S_.time.day); if (!c) return '';
  const last = S_.condUntil[c] <= S_.time.day; return ` <b>${c === 'drunk' ? 'You are still a little drunk' : 'Your head still hurts'}: −1 on every check ${last ? 'today. Tomorrow it is over' : `until the end of day ${S_.condUntil[c]}`}.</b>`; };
const timeLabel = () => `${ui('dayN', { n: S.time.day })} · ${ui('ph_' + PHASES[S.time.phase])}`;
function go(id) {
  CH = chapter(); const sc = CH.scenes[id];
  if (!sc) { console.error('Unknown scene', id); return; }
  if (sc.redirect) { const r = sc.redirect(S); if (r) return go(r); }
  if (S.via && S.via.dest === id && S.via.scene !== id) { S.mem = S.mem || {}; S.mem['reach|' + S.via.scene + '|' + id] = 1; }
  if (S.via && S.via.scene !== id) S.via = null;
  S.scene = id; S.fight = null; S.report = null; S.inter = null; S.lastTry = null; S.tests = []; S.step = null;
  if (sc.enter) sc.enter(S);
  clamp(); save(); levelGate(render);
}
// Opening a journal: on from where you closed it. Nothing happens twice (you do not arrive again) and nothing is skipped: a test
// you were in the middle of (S.tests) and an outcome you had not left yet (S.step) are in the save (tests/closing.test.js).
function resume() {
  CH = chapter();
  if (!S.step && S.scene === 'w_travel' || !CH.scenes[S.scene]) return go(hub());   // journals from before S.step could end up nowhere
  const sc = CH.scenes[S.scene]; if (sc.open) sc.open(S);
  save(); if ((S.tests || []).length || S.step || S.fight) render(); else levelGate(render);
}
// ---------- story memory ----------
// The world remembers what you did, for every choice in every scene (S.mem):
// 1. A choice that does something (a test, a conversation, a reward) is taken once.
//    It is not offered again, success or failure. Mark a choice repeat: true to allow it again (shops, rest, gambling).
// 2. Choices that are different ways to reach the same place (charm, threaten, sneak, fight...) are approaches.
//    Once you got there, the approaches disappear and a plain way back takes their place.
//    Give a choice again: 'Go inside' to set the text of that way back.
// What the story remembers about a choice is keyed by its name (id: 'ask-rurik'), so you can change its text or add
// a choice before it. A name never changes: saves know it. Every choice that is remembered has one (tests/choice-names.test.js).
const memKey = (scene, c, i) => scene + '#' + (c.id || (typeof c.t === 'string' ? c.t : i));
function successDest(c) {
  const d = c.check ? val(c.ok && c.ok.go, S) : c.fight ? val(chapter().encounters[c.fight].win, S) : val(c.go, S);
  return d && d !== '@after' ? d : null;
}
//    stay: true keeps a choice that also does something else (driving off the wolves you slipped past before).
const isApproach = c => !c.stay && !c.repeat && !c.cooldown && !c.cost && !c.event && !!(c.check || c.fight || c.need || c.txt);
const remembers = c => !c.repeat && !c.cooldown && !c.fight && !!(c.check || c.txt);
function visibleChoices(sc) {
  S.mem = S.mem || {};
  const id = S.scene, out = [], back = {};
  (sc.choices || []).forEach((c, i) => {
    if (S.passed && c.badge === '@chapter') return;   // the main story is over for this hero
    if (c.show && !c.show(S)) return;
    if (c.crew && !(window.CARAVAN && crewWith(S, c.crew))) return;
    if (c.once && S.flags[c.once]) return;
    if (remembers(c) && S.mem[memKey(id, c, i)]) return;
    if (isApproach(c)) { const d = successDest(c); if (d && d !== id && S.mem['reach|' + id + '|' + d]) { if (!back[d]) back[d] = c.again || null; return; } }
    out.push(Object.assign({ _i: i }, c));
  });
  Object.keys(back).forEach(d => {
    if (out.some(c => !isApproach(c) && successDest(c) === d)) return;
    const title = (chapter().scenes[d] || {}).title || d;
    const leave = out.findIndex(c => /^(Leave|Back)\b/.test(typeof c.t === 'string' ? c.t : ''));
    const way = { t: back[d] || ui('returnTo', { t: title }), go: d, _back: true };
    if (leave > -1) out.splice(leave, 0, way); else out.push(way);
  });
  // The start of a new chapter comes first, in its own colour: that is where the story goes on.
  // Craft, trade and travel open other screens: always at the bottom, in that order.
  // The way back always stands last, below everything else.
  const wayBack = c => !c._back && isBack(c) && !c.txt && !c.fx;
  const rank = c => wayBack(c) ? 4 : ({ '@chapter': -1, '@craft': 1, '@market': 2, '@peace': 2, '@map': 3 })[c.badge || c.go] || 0;
  out.sort((a, b) => rank(a) - rank(b));
  return out;
}
// A choice marked day: true is closed at night (shops, offices, the abbey).
const meets = c => (!c.need || c.need(S)) && !(c.day && isNight()) && !cooling(c);
// Choices with a cooldown can be taken `limit` times (default 1); then they rest for `cooldown` days.
// The days count from the first try. Keeps gold farms out (arm-wrestling, dice). A choice with an id is
// counted by its id, so its text can change (a rising stake).
const nowDay = () => S.time ? S.time.day : (S.day || 1);
const coolKey = c => memKey(S.scene, c, c._i);
function coolState(key) {
  const v = (S.cool || {})[key]; if (v == null) return { n: 0, until: 0 };
  const st = typeof v === 'number' ? { n: 99, until: v } : v;     // older saves stored only the day
  return st.until <= nowDay() ? { n: 0, until: 0 } : st;
}
const cooling = c => !!(c.cooldown && coolState(coolKey(c)).n >= (c.limit || 1));
// How many times a choice was taken in its current period (for stakes that rise each try).
H.tries = (S_, scene, id) => coolState(scene + '#' + id).n;
function snapshot() { return { gold: S.gold, hp: S.hp, rep: Object.assign({}, S.rep), items: Object.assign({}, S.items), flags: Object.assign({}, S.flags), quests: Object.assign({}, S.quests || {}), conds: Object.assign({}, S.conditions), extra: (S.extra || []).slice() }; }
function changes(a) {
  const out = [];
  if (S.gold !== a.gold) out.push([S.gold > a.gold ? 'good' : 'bad', `${S.gold > a.gold ? '+' : '−'}${Math.abs(S.gold - a.gold)} ${ui('gold').toLowerCase()}`]);
  if (S.hp < a.hp) out.push(['bad', `−${a.hp - S.hp} ${ui('hp').toLowerCase()}`]);
  if (S.hp > a.hp) out.push(['good', `+${S.hp - a.hp} ${ui('hp').toLowerCase()}`]);
  R.factions.forEach(f => { const d = S.rep[f] - a.rep[f]; if (d) out.push([d > 0 ? 'good' : 'bad', `${d > 0 ? '+' : '−'} ${L().ui.factions[f]}`]); });
  Object.keys(S.items).forEach(k => { const d = (S.items[k] || 0) - (a.items[k] || 0); if (d > 0) out.push(['gain', `${ui('gained')}: ${iname(k)}`, 'item:' + k]); });
  Object.keys(a.items).forEach(k => { if ((S.items[k] || 0) < a.items[k]) out.push(['bad', `${ui('lost')}: ${iname(k)}`, 'item:' + k]); });
  (chapter().clues || []).forEach(k => { if (S.flags[k] && !a.flags[k]) out.push(['clue', `${ui('newClue')}: ${L().clues[k] || k}`]); });
  Object.keys(S.quests || {}).forEach(k => { if (S.quests[k] !== a.quests[k]) out.push(['clue', `${S.quests[k] === 'done' ? ui('questDone') : ui('questNew')}: ${(chapter().quests[k] || {}).title || k}`]); });
  Object.keys(S.conditions).forEach(k => { if (!a.conds[k]) out.push([k === 'inspired' ? 'good' : 'bad', (L().conditions[k] || [k])[0]]); });
  const nb = (S.extra || []).length - a.extra.length; if (nb > 0) { const c = S.extra[S.extra.length - 1]; out.push([c === 'blessing' ? 'good' : 'bad', `+ ${L().cards[c]} ${ui('card')}`]); }
  return out;
}
function choose(i) {
  const sc = chapter().scenes[S.scene]; const c = visibleChoices(sc)[i]; if (!c || !meets(c)) return;
  const before = snapshot();
  if (c.once) S.flags[c.once] = true;
  if (c.cooldown) S.pendingCool = { key: coolKey(c), days: c.cooldown };   // counted once the outcome is in
  S.mem = S.mem || {};
  S.lastTry = null;
  if (c._i != null && remembers(c)) { const k = memKey(S.scene, c, c._i); S.mem[k] = 1; if (!c.once) S.lastTry = k; }
  S.via = c._i != null && isApproach(c) ? { scene: S.scene, dest: successDest(c) } : null;
  if (c.cost) { S.day = (S.day || 1) + c.cost; if (S.act === 2) S.nights += c.cost; S.pendingCity = true; }
  if (c.time && S.world) passTime(S, c.time);
  // Tests you can repeat (repeat or cooldown) are practice: they give no test experience. New things do.
  if (c.check) showCheck({ k: c.check[0], dc: storyDc(c), bonus: choiceBonus(c), practice: !!(c.repeat || c.cooldown || (S.tried || {})[S.lastTry]), what: 'choice', p: { at: placeOf(c), before } });
  else { S.lastCheck = null; resolve(c, '', before); }
}
// A choice in a save: its place in the scene, and its text to be sure that an update did not put another one there.
const placeOf = c => c._i == null ? null : { i: c._i, key: memKey(S.scene, c, c._i) };
function choiceAt(at) { const c = at && ((chapter().scenes[S.scene] || {}).choices || [])[at.i]; return c && memKey(S.scene, c, at.i) === at.key ? Object.assign({ _i: at.i }, c) : null; }
function hub() { const c = chapter(); return c.hub ? c.hub(S) : 'square'; }
// An empty deck is shuffled again from the chapter's own list (chapter.decks), so the road never goes quiet.
// The event you saw last comes back last, and a deck of one event skips a turn.
// In a town, events are few: never more than two for as long as you stay (rules: cityEventsPerStay). A stay ends when you
// travel on; in chapter 1, where every trip leads back to Ysmund, it lasts until the story moves on (act 1, 2, 3).
const cityStay = () => { const k = S.world ? `${S.place}#${(S.stats || {}).journeys || 0}` : `act${S.act}`; if (!S.cityEv || S.cityEv.k !== k) S.cityEv = { k, n: 0 }; return S.cityEv; };
function drawEvent(deck, after) {
  const stay = /^city/.test(deck) ? cityStay() : null; if (stay && stay.n >= R.cityEventsPerStay) return null;
  S.decks = S.decks || {};
  const base = (chapter().decks || {})[deck];
  if ((!S.decks[deck] || !S.decks[deck].length) && base && base.length) {
    const last = (S.lastEv || {})[deck];
    S.decks[deck] = [...(base.length > 1 && base.includes(last) ? [last] : []), ...shuffle(base.filter(id => id !== last))];
    if (!S.decks[deck].length) { S.lastEv[deck] = null; return null; }  // a deck of one: not twice in a row
  }
  const d = S.decks[deck]; if (!d || !d.length) return null;
  const sc = chapter().scenes;
  // The last event of a stay is one that starts a quest, if the deck still has one: few events must not cost you a story.
  if (stay && stay.n === R.cityEventsPerStay - 1) { const at = d.findIndex(id => (sc[id] || {}).starts && (!sc[id].req || sc[id].req(S))); if (at > -1) d.push(d.splice(at, 1)[0]); }
  for (let i = d.length - 1; i >= 0; i--) {
    const id = d[i], ev = sc[id];
    if (!ev || (ev.req && !ev.req(S))) continue;
    d.splice(i, 1); for (const m in S.mem || {}) if (m.startsWith(id + '#')) delete S.mem[m];   // a new meeting: every choice is open again
    for (const k in S.tried || {}) if (k.startsWith(id + '#')) delete S.tried[k]; for (const k in S.lessons || {}) if (k.startsWith(id + '|')) delete S.lessons[k];   // and there is something to learn again
    if (stay) stay.n++;
    S.after = after; S.seenEvents = (S.seenEvents || 0) + 1; (S.lastEv = S.lastEv || {})[deck] = id; return id;
  }
  return null;
}
H.drawEvent = (S_, deck, after) => drawEvent(deck, after);
H.deckAdd = (S_, deck, id) => { S_.decks = S_.decks || {}; S_.decks[deck] = S_.decks[deck] || []; if (!S_.decks[deck].includes(id)) { S_.decks[deck].push(id); shuffle(S_.decks[deck]); } };
// A new task is counted on the Quests tab (questNew) until you look at it there.
H.quest = (S_, id, state) => { S_.quests = S_.quests || {}; const fresh = (S_.questNew || []).filter(k => k !== id); if (state === 'active' && S_.quests[id] !== 'active') fresh.push(id); S_.questNew = fresh; S_.quests[id] = state; };
// An attempt that ended with you running away or being knocked out did not settle anything: that choice is
// offered again, so a story or a task never gets stuck on it. The second time it gives no test experience.
function tryAgain() { const k = S.lastTry; if (k && S.mem) { delete S.mem[k]; (S.tried = S.tried || {})[k] = 1; } S.lastTry = null; }
// What a choice brings. part: 'ok' or 'fail' after a test, '' for the choice itself. S.step remembers it until you have gone on.
function resolve(c, part, before) {
  const o = part ? c[part] : c; S.step = c._i == null ? null : { at: placeOf(c), part };
  S.blessFull = false; if (o.fx) o.fx(S);
  if (S.pendingCool) { const { key, days } = S.pendingCool, st = coolState(key); S.cool = S.cool || {}; S.cool[key] = { n: st.n + 1, until: st.until || nowDay() + days }; S.pendingCool = null; } if (o.xp) addXp(S, o.xp); clamp();
  S.inter = o.txt ? val(o.txt, S) + (S.blessFull ? ' ' + ui('blessFull', { n: R.maxBlessings }) : '') : null; S.interChanges = o.txt && before ? changes(before) : [];
  save(); showStep(o);
}
// The outcome on the page (if there is a text), a new level, and then on.
function showStep(o) { const on = () => goOn(o); if (S.inter) levelGate(() => renderInter(on)); else levelGate(on); }
function goOn(o) {
  S.step = null; if (o.home) return go(hub());
  if (S.hp <= 0 && !o.fight) { tryAgain(); return go('ko'); }
  if (o.fight) return startFight(o.fight);
  let dest = val(o.go, S) || S.scene;
  if (dest === '@after') dest = S.after || hub();
  if (dest === '@map') { save(); return openView('map'); }
  if (dest === '@market') return openMarket();
  if (dest === '@craft') return openCraft();
  if (o.event) { const ev = drawEvent(o.event, dest); if (ev) dest = ev; }
  go(dest);
}
// Back on the page of an outcome after closing the game. Away from a fight or on the road, you go on to where you were going.
function backToStep() {
  const st = S.step, c = st.home ? st : choiceAt(st.at), o = c && (st.part ? c[st.part] : c);
  if (!o) { S.step = null; return render(); }
  showStep(o);
}
// ---------- fights ----------
// What a test in a fight teaches you: 2 xp when it works, 1 when it does not, as everywhere. But the same lesson pays once,
// as it does outside a fight (t.practice), so standing still or running in circles is no way to grow (tests/fight-xp.test.js).
//   - An attack always counts: it brings the end of the fight closer. Any other move (guard, rally, scare, mend, run)
//     counts the first time in this fight.
//   - Did you run from this meeting, or fall in it? Then what you learned is kept (S.lessons), and the next try pays only for
//     what goes beyond it. Winning closes the meeting, and an event that comes round again is a new one (drawEvent).
const lessonKey = () => (S.fight.scene || S.scene) + '|' + S.fight.key;
function learnInFight(id, ok) {
  const F = S.fight, a = R.actions[id] || {};
  if (!a.dmg && !a.execute) { F.taught = F.taught || {}; if (F.taught[id]) return; F.taught[id] = 1; }
  const was = F.learned || 0, known = (S.lessons || {})[lessonKey()] || 0;
  F.learned = was + (ok ? 2 : 1); addXp(S, Math.max(0, F.learned - Math.max(was, known)));
}
function keepLessons() { const k = lessonKey(), n = S.fight.learned || 0; if (n > ((S.lessons || {})[k] || 0)) (S.lessons = S.lessons || {})[k] = n; }
function startFight(key) {
  const enc = chapter().encounters[key];
  const lv = threat(key), seen = {};
  S.fight = { key, lv, scene: S.scene, enemies: enc.enemies.map((id, i) => { const E = R.enemies[id], hp = Math.round(E.hp * (1 + R.scale.hp * (lv - 1)) * (1 + R.scale.gearHp * gearExtra()));   // and a little tougher for every point of your gear
      // A crowd (rules: combat.crowd): three or more at once are each a little weaker, so a pack is hard, not hopeless.
      const crowd = enc.enemies.length >= R.combat.crowd.from && !E.boss ? R.combat.crowd : null;
      const hpC = crowd ? Math.max(2, Math.round(hp * crowd.hp)) : hp;
      const e = { id, n: i, hp: hpC, max: hpC, dmg: Math.max(1, E.dmg + Math.floor((lv - 1) / R.scale.dmgEvery) + (crowd ? crowd.dmg : 0)), dc: E.dc + Math.floor((lv - 1) / R.scale.dcEvery), stun: false };
      return withVariant(e, enc.enemies.slice(0, i), seen); }), log: [{ r: 1, t: ui('fightStart'), k: '' }], round: 1, uses: {}, guard: !!passive(S, 'shieldWall'), lastStand: false, hp0: S.hp, perks: {} };
  if (enc.start) { const r = enc.start(S); const b = S.fight.enemies[0]; b.hp -= Math.min(r.dmg, Math.floor(b.max * R.scale.allyCap)); /* allies weaken a boss, never most of it */ S.fight.log = r.log.map(t => ({ r: 1, t, k: 'good' })).concat(S.fight.log); }
  if (lv > 1) S.fight.log.unshift({ r: 1, t: ui('foesLevel', { n: lv }), k: 'bad' });
  const g = window.CARAVAN && S.crew && crewWith(S, 'guard'); if (g) { const b = S.fight.enemies[0]; b.hp -= g.lv; S.fight.log.unshift({ r: 1, t: ui('guardStrikes', { n: g.name, d: g.lv }), k: 'good' }); }
  const F = S.fight; rollInitiative(F);
  F.log.unshift({ r: 1, t: ui('initLine', { n: F.init, l: byInit(F.enemies).map(e => `${foeName(e)} ${e.init}`).join(', ') }), k: '' });
  enemyTurns(living().filter(quicker)); if (S.hp < 1) S.hp = 1;      // a first strike can hurt, not fell you
  S.inter = null; S.step = null; save(); levelGate(render);
}
const living = () => S.fight.enemies.filter(e => e.hp > 0);
// Gives an ordinary enemy a random variant of its type (rules: variants), different from the others of its kind.
function withVariant(e, _before, seen) {
  const E = R.enemies[e.id]; if (E.boss || (R.unique || []).includes(e.id)) return e;
  const all = (R.variants || {})[E.type]; if (!all || Math.random() >= (R.variantChance || 0)) return e;
  const taken = seen[e.id] = seen[e.id] || [];
  const pool = Object.keys(all).filter(v => !taken.includes(v) && !(all[v].rare && Math.random() < 0.6));
  if (!pool.length) return e;
  const v = pool[Math.floor(Math.random() * pool.length)], V = all[v]; taken.push(v);
  e.v = v; e.hp = e.max = Math.max(2, Math.round(e.max * (1 + (V.hp || 0))));
  e.dmg = Math.max(1, e.dmg + (V.dmg || 0)); e.dc = Math.max(1, e.dc + (V.dc || 0));
  return e;
}
// How strong the enemies of a fight are: the place you are in (data/rules.js, scale.places; chapter 1 is 1,
// chapter 2 under Greyhold is 4), or your level when that is higher. Gear better than your start adds a
// level for every few points (gearEdge): it makes you stronger, and your enemies a little too.
function threat(key, place) {
  const T_ = R.scale, area = (/^c3_/.test(key) ? T_.chapter3 : /^c2_/.test(key) ? T_.chapter2 : S.world ? (T_.places[place || S.place] || 1) : 1) + (/^th_/.test(key) ? ((chapter().encounters[key] || {}).edge ?? T_.threatEdge) : 0);
  return Math.max(area, S.level + gearEdge());
}
// How much better your gear is than what your class starts with: weapon damage, armour and skill damage added
// up. Enemies grow with a part of it (rules: scale.gearEvery), so better gear still pays, but never makes it easy.
// Only what helps you counts: armour, and the damage of the attack your class fights with. A mage with a sword does not
// make enemies stronger.
function gearScore(gear) {
  const sk = (R.classes[S.cls] || {}).strike || 'arms', own = R.actions['attack_' + S.cls] || R.actions.attack; let n = 0;
  for (const slot in gear || {}) { const it = R.items[gear[slot]] || {}; n += (own.weapon ? it.weaponDmg || 0 : 0) + (it.armour || 0) + ((it.skillDmg || {})[sk] || 0); }
  return n;
}
const gearExtra = () => Math.max(0, gearScore(S.gear) - gearScore((R.classes[S.cls] || {}).gear));
function gearEdge() { return Math.floor(gearExtra() / R.scale.gearEvery); }
const eDmg = e => e.dmg != null ? e.dmg : R.enemies[e.id].dmg;
const eDc = e => e.dc != null ? e.dc : R.enemies[e.id].dc;
function isBoss() { return !!chapter().encounters[S.fight.key].boss; }
function fightActions() {
  const F = S.fight, acts = [];
  const add = (id, extra) => acts.push(Object.assign({ id }, R.actions[id] || {}, extra || {}));
  // Your basic attack: with Arms, or with the skill your class fights with (rules: classes.strike) when that is
  // better. A Rogue cuts from the shadows with Stealth, a Mage casts with Arcana, an Alchemist throws a vial.
  const own = (R.classes[S.cls] || {}).strike;
  add(own && R.actions['attack_' + S.cls] && skill(S, own, true) > skill(S, 'arms', true) ? 'attack_' + S.cls : 'attack');
  S.perks.forEach(p => { const a = ((R.perks[p] || {}).fx || {}).action; if (a && R.actions[a]) add(a, { perk: p }); });
  if (isBoss()) { const best = R.actions.climb.best.reduce((a, b) => skill(S, b, true) > skill(S, a, true) ? b : a); add('climb', { skill: best }); }
  const allSilence = living().every(e => R.enemies[e.id].type === 'silence');
  if (!isBoss() && !allSilence) add('intimidate');
  if (!isBoss()) add('flee', { auto: !!passive(S, 'fleeAuto'), skill: fleeSkill() });
  // Anything in your Pack that heals, hurts or gets you out, but not food.
  Object.keys(S.items).filter(k => S.items[k] > 0).forEach(k => { const it = R.items[k] || {};
    if (it.kind !== 'use' || it.food || !(it.heal || it.dmg || it.escape || it.stun) || (it.escape && isBoss())) return;
    acts.push({ id: 'item_' + k, item: k, auto: true }); });
  return acts.filter(a => {
    if (a.needs === 'bow' && !(R.items[S.gear.main] || {}).bow) return false;
    if (a.uses && (F.uses[a.id] || 0) >= a.uses) return false;
    if (a.firstRound && F.round > 1) return false;
    if ((a.escape) && isBoss()) return false;
    if (a.crew && !(S.crew || []).some(m => !m.away)) return false;
    if (a.pay && S.gold < a.pay) return false;
    if (a.leaves) { const t = aimed(); if (!t || R.enemies[t.id].type !== 'human' || R.enemies[t.id].boss) return false; }
    return true;
  });
}
function actionLabel(a) {
  if (a.item) return iname(a.item);
  if (a.perk) return pname(a.perk);
  // Each boss has its own way past: "climb" is worded per encounter (actions.climb_<encounter>).
  if (a.id === 'climb' && S.fight) return L().actions['climb_' + S.fight.key] || L().actions.climb_any;
  return L().actions[a.id] || a.id;
}
function actionSub(a) {
  const F = S.fight;
  if (a.item) return `${ui('item')} ×${S.items[a.item]}`;
  if (a.id === 'flee' && a.auto) return ui('always');
  const d = a.item ? 0 : attackDmg(a, aimed());
  if (a.auto) return [a.pay ? ui('payN', { n: a.pay }) : '', a.uses ? ui('usesLeft', { n: a.uses - (F.uses[a.id] || 0) }) : '', d ? ui('atkDmg', { n: d }) : ''].filter(Boolean).join(' · ');
  let s = `${sname(a.skill)} ${skill(S, a.skill, true)} vs ${actionDc(a)}`;
  if (d) s += ` · ${ui(a.aoe ? 'atkDmgEach' : 'atkDmg', { n: d })}`;
  const hc = hpCostOf(a); if (hc) s += ` · −${hc}♥`;
  if (a.uses) s += ` · ${a.uses - (F.uses[a.id] || 0)}×`;
  return s;
}
// The damage an attack does before the card: its own, the weapon's, gear that sharpens its skill, and against the
// Silence fire and silver. A good card adds up to 2 on top (see act).
function attackDmg(a, t) {
  if (a.execute || a.heal || a.guard || a.inspire || a.flee || a.escape || a.leaves || !a.dmg) return 0;
  let d = a.dmg || 0;
  if (a.weapon) d += ((R.items[(S.gear || {}).main] || {}).weaponDmg || 0) + (passive(S, 'weaponDmg') || 0);
  if (a.skill) for (const sl in S.gear || {}) d += ((R.items[S.gear[sl]] || {}).skillDmg || {})[a.skill] || 0;
  if (t && R.enemies[t.id].type === 'silence') { if (a.fire) d += 2; if (a.weapon) d += (R.items[S.gear.main] || {}).silenceDmg || 0; }
  return d + talentDmg(a, t).reduce((n, x) => n + x[1], 0);
}
const isSpell = a => a.skill === 'arcana' && !!a.dmg;             // Fuel the Fire, Wildfire and the like
const isVial = a => a.skill === 'craft' && !!a.dmg;               // vials and bombs
const hpCostOf = a => (a.hpCost || 0) + (isSpell(a) && passive(S, 'fuelFire') ? 1 : 0);
// What your talents add to an attack right now: [passive, damage] for each that counts. Without a fight (the
// Gear page) only what always counts.
function talentDmg(a, t) {
  const F = S.fight, out = [], add = (k, on) => { const v = passive(S, k); if (v && on) out.push([k, v]); };
  const silence = t && R.enemies[t.id].type === 'silence';
  add('firstRoundDmg', F && F.round === 1); add('duelist', F && living().length === 1); add('killRage', F && F.rage);
  if (isSpell(a)) { add('fuelFire', true); add('spellDmg', true); add('spellSilence', silence); }
  if (isVial(a)) { add('vialDmg', true); add('shortFuse', F && F.round === 1); add('vialSilence', silence); }
  if (a.id === 'shatter' && t && t.stun) out.push(['', 2]);
  return out;
}
// Running uses your best of Stealth and Survival, as initiative does.
const fleeSkill = () => R.combat.you.reduce((b, k) => skill(S, k, true) > skill(S, b, true) ? k : b, R.combat.you[0]);
// No test in a fight is out of reach: the best card gives your skill +2, so the difficulty never goes above that,
// and hitting an ordinary enemy is never harder than your skill +1 (rules: combat.hitReach).
// (rules: combat.reach, which story tests use too: storyDc). Running is easier still: never above your skill +1, and every try that fails makes the next one 1 easier.
function actionDc(a) {
  const F = S.fight, t = aimed(), sk = a.skill ? skill(S, a.skill, true) : 0;
  let dc = t ? eDc(t) : 3;
  if (a.id === 'intimidate') dc = Math.max(...living().map(eDc)) + 2;
  else if (a.id === 'flee') return Math.max(0, Math.min(Math.max(...living().map(eDc)) - 1, sk + R.combat.fleeReach) - (F.fleeTries || 0));
  else if (a.guard || a.inspire || a.heal) dc = a.dc != null && a.dc > 0 ? a.dc : 2;
  return a.skill ? Math.min(dc, sk + ((a.dmg || a.execute) && !isBoss() ? R.combat.hitReach : R.combat.reach)) : dc;
}
function log(t, k) { S.fight.log.unshift({ r: S.fight.round, t, k: k || '' }); }
function damage(e, d) {
  if (passive(S, 'mark') && e === aimed()) d += passive(S, 'mark');      // Hunter's Mark
  e.hp -= d; const fx = S.fight.fx = S.fight.fx || { foes: {} }; fx.foes[e.n] = (fx.foes[e.n] || 0) + d;
  log(ui('youHit', { e: foeName(e), n: d }), 'good');
  if (e.hp <= 0) { log(ui('defeated', { e: foeName(e) }), 'good'); if (passive(S, 'killRage')) S.fight.rage = true; const ph = passive(S, 'healOnKill'); if (ph) { S.hp = Math.min(maxhp(S), S.hp + ph); log(ui('healed', { n: ph }), 'good'); passiveFrom(S, 'healOnKill').forEach(edge); } }
  bossPhase(e);
}
// A boss with a second phase (rules: phase) gathers itself once, at a part of its health: it heals and hits harder.
function bossPhase(e) {
  const P = R.enemies[e.id].phase; if (!P || e.phased || e.hp <= 0 || e.hp > e.max * P.at) return;
  e.phased = true; e.hp += P.heal; e.dmg = eDmg(e) + P.dmg; log(ui('phase_' + e.id), 'bad');
}
// ---------- turns ----------
// Everybody rolls once for initiative at the start, as in Gloomhaven: the LOWEST number goes first. You roll a die
// and take off your best of Stealth and Survival; an enemy takes off what its kind brings (rules: combat).
// Never below 1. Every round everybody gets one turn, lowest first; on a tie you go first. So enemies that are
// quicker than you strike before your first move; after that every living enemy acts between your moves.
const die = () => 1 + Math.floor(Math.random() * R.combat.die);
function rollInitiative(F) {
  F.init = passive(S, 'actFirst') ? 1 : Math.max(1, die() - Math.max(...R.combat.you.map(k => skill(S, k, true))) - (passive(S, 'quick') || 0));
  F.enemies.forEach(e => { const E = R.enemies[e.id]; e.init = Math.max(1, die() - (R.combat.quick[E.type] || 0) - (E.boss ? R.combat.bossQuick : 0)); });
}
const byInit = l => l.slice().sort((a, b) => a.init - b.init || a.n - b.n);
const quicker = e => e.init < S.fight.init;
// Who you attack: the enemy you picked, as long as it stands, or else the first one.
function aimed() { const l = living(); return l.find(e => e.n === S.fight.target) || l[0]; }
// A stunned enemy loses its next turn. Right after that it is on its guard, so nobody can be held for ever.
function stunFoe(e) { if (e.wary) { log(ui('shakesOff', { e: foeName(e) })); return; } e.stun = true; log(ui('stunned', { e: foeName(e) }));
  const dc = passive(S, 'deepCold'); if (dc) { passiveFrom(S, 'deepCold').forEach(edge); damage(e, dc); } }
function enemyTurns(list, safe) {
  const F = S.fight;
  byInit(list).forEach(e => {
    if (e.hp <= 0 || S.hp <= 0) return;
    if (e.stun) { e.stun = false; e.wary = true; log(ui('losesTurn', { e: foeName(e) })); return; }
    e.wary = false;
    // Talents of the first round: Snow Ghost (nobody finds you), Calm the Wild (beasts hold back).
    const hush = F.round === 1 && (passive(S, 'snowGhost') ? 'snowGhost' : passive(S, 'calmBeasts') && R.enemies[e.id].type === 'beast' ? 'calmBeasts' : '');
    if (hush) { passiveFrom(S, hush).forEach(edge); log(ui('missesYou', { e: foeName(e) })); return; }
    if (die() <= R.combat.defence + (passive(S, 'evasion') || 0) + (safe ? R.combat.safe : 0)) { log(ui('missesYou', { e: foeName(e) })); return; }
    if (passive(S, 'leapClear') && !F.leapt) { F.leapt = true; passiveFrom(S, 'leapClear').forEach(edge); log(ui('leapt', { e: foeName(e) }), 'good'); return; }
    if (passive(S, 'ward') && !F.warded) { F.warded = true; passiveFrom(S, 'ward').forEach(edge); log(ui('warded', { e: foeName(e) }), 'good'); return; }
    let d = eDmg(e), red = passive(S, 'dmgReduce') || 0; if (red) passiveFrom(S, 'dmgReduce').forEach(edge);
    for (const slot in S.gear) { const ar = (R.items[S.gear[slot]] || {}).armour || 0; if (ar) { red += ar; edge(iname(S.gear[slot])); } }
    if (passive(S, 'stubborn') && S.hp < maxhp(S) / 2) { red += 1; passiveFrom(S, 'stubborn').forEach(edge); }
    if (passive(S, 'lowReduce') && S.hp < maxhp(S) / 2) { red += passive(S, 'lowReduce'); passiveFrom(S, 'lowReduce').forEach(edge); }
    if (passive(S, 'silenceReduce') && R.enemies[e.id].type === 'silence') { red += passive(S, 'silenceReduce'); passiveFrom(S, 'silenceReduce').forEach(edge); }
    if (F.shell) { red += passive(S, 'rimeShell') || 0; F.shell = false; passiveFrom(S, 'rimeShell').forEach(edge); }
    // Armour takes off its points, but never more than half a blow (rules: combat.armourCap): it pays, it does not make you untouchable.
    d = Math.max(1, Math.ceil(d * (1 - R.combat.armourCap)), d - red); if (F.guard) d = Math.max(1, Math.floor(d / 2));
    S.hp -= d; log(ui('hitsYou', { e: foeName(e), n: d }), 'bad');
    const fx = F.fx = F.fx || { foes: {} }; fx.hit = (fx.hit || 0) + d; (fx.by = fx.by || []).push(e.n);
    const hit = R.enemies[e.id].hit; if (hit) H.addCondition(S, hit);
    const rip = passive(S, 'riposte'); if (rip && !F.riposted) { F.riposted = true; passiveFrom(S, 'riposte').forEach(edge); damage(e, rip); }
  });
}
const beastBite = () => { const d = passive(S, 'companion'); if (d && aimed()) damage(aimed(), d); };   // your beast bites whenever you hit
const leaves = t => { log(ui('flees', { e: foeName(t) }), 'good'); t.hp = 0; };   // an enemy walks away
function fightAct(i) {
  const a = fightActions()[i]; if (!a) return; const F = S.fight;
  if (!living().length) return;
  const end = () => endMove(a);
  if (a.uses) F.uses[a.id] = (F.uses[a.id] || 0) + 1;
  (a.cures || []).forEach(c => { if (S.conditions[c]) { delete S.conditions[c]; log(ui('cured', { c: (L().conditions[c] || [c])[0] }), 'good'); } });
  if (a.item) {
    H.take(S, a.item); const it = R.items[a.item];
    if (it.heal) { log(ui('healed', { n: drinkUp(a.item) }), 'good'); if (passive(S, 'quickSip') && !F.sip) { F.sip = true; passiveFrom(S, 'quickSip').forEach(edge); clamp(); save(); return render(); } }
    if (it.escape) return flee();
    if (it.dmg) living().forEach(e => damage(e, it.dmg + (it.fire && R.enemies[e.id].type === 'silence' ? 2 : 0)));
    if (it.stun) living().forEach(e => { if (!R.enemies[e.id].boss && e.hp > 0) stunFoe(e); });   // a flash: every ordinary enemy loses a turn
    return end();
  }
  if (a.id === 'flee' && a.auto) return flee();
  if (a.escape) return flee();
  if (a.pay) S.gold -= a.pay;
  if (a.auto) { const t = aimed(); if (a.leaves && t) leaves(t); else if (a.dmg && t) {
      damage(t, a.weapon ? attackDmg(a, t) : a.dmg);
      if (a.weapon) { talentDmg(a, t).forEach(x => passiveFrom(S, x[0]).forEach(edge)); beastBite(); }     // Heartseeker is an attack like any other: bow, talents and beast count
    }
    return end(); }
  swing(a);
}
// One swing: the test, and what your attack, the card and your talents do (landed). `free` is an extra blow from a ×2.
function swing(a, free) {
  const F = S.fight;
  if (a.hpCost) S.hp -= a.hpCost;
  if (hpCostOf(a) > (a.hpCost || 0) && S.hp > 1) { S.hp -= 1; }
  const dc = actionDc(a), attack = !!(a.dmg || a.execute), sure = attack && !F.struck && !!passive(S, 'unseen');
  if (attack) F.struck = true;
  showCheck({ k: a.skill, dc, bonus: 0, inFight: true, sure, what: 'move', p: { a, free: !!free } });
}
function landed(a, free, ok, r, dc) {
  const F = S.fight, attack = !!(a.dmg || a.execute), end = () => endMove(a);
  if (r.card === 'c_refresh') { const h = Math.min(2, maxhp(S) - S.hp); S.hp += h; log(ui('healed', { n: h }), 'good'); }
  if (r.card === 'c_drums') { S.conditions.inspired = true; log(ui('inspiredMsg'), 'good'); }
  if (a.id === 'flee') { if (ok) return flee(); F.fleeTries = (F.fleeTries || 0) + 1; log(ui('stumbled'), 'bad'); return end(); }
  if (a.id === 'intimidate') { if (ok) { living().forEach(leaves); return end(); } log(ui('laughed'), 'bad'); return end(); }
  if (!ok) { log(ui('youMiss'), 'bad'); (F.fx = F.fx || { foes: {} }).miss = aimed().n; return end(); }
  if (a.guard) { F.guard = true; log(ui('guard'), 'good'); return end(); }
  if (a.inspire) { S.conditions.inspired = true; log(ui('inspiredMsg'), 'good'); return end(); }
  if (a.heal) { S.hp = Math.min(maxhp(S), S.hp + a.heal); log(ui('healed', { n: a.heal }), 'good'); return end(); }
  if (a.leaves) { leaves(aimed()); return end(); }
  const extra = Math.min(2, Math.max(0, (r.total || 0) - dc)), first = aimed(), twice = r.card === 'x2' || r.card === 'blessing';   // a Blessing is a ×2 too
  // A ×2 can turn one arrow or one spell into a storm.
  const storm = twice && !a.aoe && (passive(S, 'arrowStorm') && a.skill === 'arms' && (R.items[S.gear.main] || {}).bow && a.dmg ? 'arrowStorm' : passive(S, 'wildfire') && isSpell(a) ? 'wildfire' : '');
  if (storm) passiveFrom(S, storm).forEach(edge);
  const used = [], raged = F.rage;
  let dealt = 0;
  (a.aoe || storm ? living() : [first]).forEach(t => {
    if (!t) return;
    if (a.execute) { damage(t, t.hp <= a.execute ? t.hp : 2); return; }
    if (a.dmg) {
      const d = attackDmg(a, t) + extra; talentDmg(a, t).forEach(x => used.push(x[0]));
      if (a.weapon && passive(S, 'weaponDmg')) used.push('weaponDmg');
      for (const slot in S.gear) { const it = R.items[S.gear[slot]] || {}; if ((it.skillDmg || {})[a.skill]) edge(iname(S.gear[slot])); }
      if (t === first) dealt = d;
      damage(t, d);
      if (F.round === 1 && passive(S, 'twinBlades') && t.hp > 0) { used.push('twinBlades'); damage(t, passive(S, 'twinBlades')); }
      if (isVial(a) && passive(S, 'shrapnel') && t.hp > 0) { used.push('shrapnel'); t.dot = passive(S, 'shrapnel'); }
    }
    if ((a.stun || (twice && isSpell(a) && passive(S, 'deepCold'))) && t.hp > 0) stunFoe(t);
  });
  if (raged) F.rage = living().length < F.enemies.length && first.hp <= 0;   // spent, unless this blow felled another
  if (isSpell(a) && passive(S, 'rimeShell')) F.shell = true;
  [...new Set(used)].filter(Boolean).forEach(k => passiveFrom(S, k).forEach(edge));
  if (attack) cardEffect(r.card, first, dealt);
  if (attack) beastBite();
  // Perfect Strike and Chain Reaction: a ×2 gives your basic attack once more, at once. Never more than one.
  if (twice && !free && living().length && ((passive(S, 'perfectStrike') && attack) || (passive(S, 'chainReaction') && isVial(a)))) {
    [...passiveFrom(S, 'perfectStrike'), ...passiveFrom(S, 'chainReaction')].forEach(edge); log(ui('onceMore'), 'good');
    return swing(fightActions()[0], true);
  }
  end();
}
// Your move is done: the slower enemies act, a new round begins, and the quicker ones act before you do again.
function endMove(a) {
  const F = S.fight;
  // Between your move and theirs: bleeding and burning, and a beast with a turn of its own.
  living().forEach(e => { if (e.dot) { e.dot--; log(ui('dotTick', { e: foeName(e) })); damage(e, 1); } });
  if (passive(S, 'alpha') && living().length) { passiveFrom(S, 'alpha').forEach(edge); damage(aimed(), passive(S, 'alpha')); }
  if (living().length) {
    const l = living(), slow = l.filter(e => !quicker(e)), fast = l.filter(quicker);
    F.riposted = false; enemyTurns(slow, a.safe); F.round++; enemyTurns(fast, a.safe); F.guard = false;
  }
  if (S.conditions.poisoned) { S.hp -= 1; }
  if (S.hp <= 0 && passive(S, 'secondWind') && !F.wind) { const k = Object.keys(S.items).find(x => S.items[x] > 0 && (R.items[x] || {}).heal && !R.items[x].food);
    if (k) { F.wind = true; H.take(S, k); S.hp = Math.max(0, S.hp); log(ui('healed', { n: drinkUp(k) }), 'good'); passiveFrom(S, 'secondWind').forEach(edge); } }
  if (S.hp <= 0 && passive(S, 'lastStand') && !F.lastStand) { F.lastStand = true; S.hp = 1; log(ui('lastStand'), 'bad'); passiveFrom(S, 'lastStand').forEach(edge); }
  clamp(); save();
  if (S.hp <= 0) return lose();
  if (!living().length) return win();
  render();
}
// What a class card does when it lands with an attack (rules: classCards). t: who you hit, d: how hard.
function cardEffect(card, t, d) {
  if (!isClassCard(card)) return;
  const others = () => living().filter(e => e !== t);
  if (card !== 'c_refresh' && card !== 'c_drums') edge(L().cards[card]);
  if (card === 'c_cleave' && t.hp < 0 && others()[0]) damage(others()[0], -t.hp);
  if (card === 'c_split' && others()[0] && d) damage(others()[0], Math.ceil(d / 2));
  if (card === 'c_splash') others().forEach(e => damage(e, 1));
  if (t.hp <= 0) return;
  if (card === 'c_slam' || card === 'c_chill') stunFoe(t);
  if (card === 'c_smoulder' || card === 'c_cut') { t.dot = 2; log(ui(card === 'c_cut' ? 'bleeds' : 'burns', { e: foeName(t) }), 'good'); }
  if (card === 'c_bite') damage(t, 2);
}
// Drinking something that heals: how much, and what your talents add. Returns the health it gives.
function drinkUp(k) {
  const it = R.items[k], h = it.heal + (!it.food && passive(S, 'potentBrews') ? Math.round(it.heal / 2) : 0) + (!it.food && passive(S, 'drinkMore') || 0); S.hp = Math.min(maxhp(S), S.hp + h);
  if (!it.food && passive(S, 'panacea')) { for (const c in S.conditions) if (!(R.conditions[c] || {}).lasting && c !== 'inspired' && c !== 'well_fed' && c !== 'warm') delete S.conditions[c]; S.extra = (S.extra || []).filter(c => c !== 'curse'); S.pile = S.pile.filter(c => c !== 'curse'); }
  return h;
}
function win() { if (S.fight.over) return; if (S.lessons) delete S.lessons[lessonKey()]; const enc = chapter().encounters[S.fight.key]; if (enc.winFx) enc.winFx(S); { const road = /^wv_/.test(S.scene || ''); (S.crew || []).filter(m => !m.away).forEach(m => { m.prog.wins = (m.prog.wins || 0) + 1; if (road) m.prog.roadWins = (m.prog.roadWins || 0) + 1; }); } if (S.crew) checkGoals(); addXp(S, 3); S.stats = S.stats || {}; S.stats.fights = (S.stats.fights || 0) + 1; if (enc.boss) S.stats.bosses = (S.stats.bosses || 0) + 1;
  // A battle report before the story goes on: who fell, what it cost, what you earned.
  const F = S.fight, dest = val(enc.win, S);
  S.report = { foes: F.enemies.map(e => e.id), rounds: F.round, lost: Math.max(0, (F.hp0 != null ? F.hp0 : S.hp) - S.hp), xp: 3, boss: !!enc.boss,
    perks: Object.keys(F.perks || {}), crew: (S.crew || []).filter(m => !m.away).map(m => m.name), dest };
  // The fight stays on screen: the fallen, the whole log, and the victory where your moves were.
  F.over = true; save(); render(); }
// ---------- battle report ----------
// Shown after every won fight, on the page of the fight itself: then the story goes on.
function reportBlock() {
  const r = S.report, place = S.world && W().places[S.place];
  const into = place && r.dest === place.hub ? ui('reportTown', { p: place.name }) : /^wv_|^w_travel/.test(S.scene || '') ? ui('reportRoad') : ui('reportOn');
  const tile = (v, l) => `<div style="display:flex;align-items:baseline;justify-content:center;gap:6px;padding:6px 4px;border-radius:9px;background:rgba(214,196,158,0.45)"><span style="font-family:var(--fell);font-size:20px;line-height:1;color:#2B2118">${v}</span><span class="lab" style="font-size:10px;color:#8A5A1A">${l}</span></div>`;
  // Compact, so the way on is on screen at once. Who fell is still to be seen above it.
  return `<div id="victory" class="victory" style="display:flex;flex-direction:column;gap:10px">
    ${parchment(`<div style="display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center"><span class="lab" style="font-size:10px;color:#8A5A1A">${ui(r.boss ? 'reportBoss' : 'reportW')}</span><h1 class="h1" style="font-size:25px;color:#231A12">${ui('victory')}</h1></div>
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">${tile('+' + r.xp, ui('xpW'))}${tile(r.rounds, ui('roundsW'))}${tile(r.lost ? '−' + r.lost : '0', ui('healthW'))}</div>
      ${r.perks.length ? `<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center" aria-label="${esc(ui('edgesW'))}">${r.perks.map(p => chip(p, 'reward', 'star')).join('')}</div>` : ''}
      ${r.crew.length ? `<span style="font-size:14px;line-height:1.35;text-align:center">${ui('foughtW')}: ${esc(r.crew.join(', '))}</span>` : ''}`, 'padding:10px 14px 12px')}
    ${goldBtn(into, 'repgo', place && r.dest === place.hub ? 'map' : 'arrow')}</div>`;
}
function bindReport() { const b = $('#repgo'); if (b) b.onclick = () => { const d = S.report.dest; S.report = null; S.fight = null; save(); levelGate(() => go(d)); }; }
function renderReport() {      // a victory saved before the fight stayed on screen
  SCREEN = 'report';
  $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:14px;overflow-y:auto">${reportBlock()}</main>${nav()}`);
  bindReport(); bindChrome();
}
function lose() { keepLessons(); const enc = chapter().encounters[S.fight.key]; if (S.crew) moodAll(CV().mood.lostFight); tryAgain(); S.fight = null; S.via = null; go(val(enc.lose, S) || 'ko'); }
function flee() { keepLessons(); tryAgain(); S.fight = null; S.via = null; S.inter = ui('escaped'); S.interChanges = []; S.lastCheck = null; S.step = { home: true }; save(); backToStep(); }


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
const COND_STYLE = { tipsy: ['#E9C46A', 'mug'], drunk: ['#F0A04B', 'mug'], hungover: ['#C9A55A', 'drop'], near_death: ['#B9A6D6', 'moon'], well_fed: ['#8FB56A', 'leaf'], warm: ['#E0A040', 'flame'], wounded: ['#E0806A', 'heart'], frostbitten: ['#5E9A9B', 'drop'], poisoned: ['#8FB56A', 'leaf'], exhausted: ['#B9A6D6', 'moon'], inspired: ['#F2C46E', 'star'] };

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
  apart: (p, ok) => tookApart(p.k, ok),
  repair: (p, ok) => repaired(ok)
};
function testDone(t) {
  S.tests.pop(); const ok = t.r.ok; if (t.inFight) learnInFight(t.p.a.id, ok); else if (!t.practice) addXp(S, ok ? 2 : 1);
  AFTER_TEST[t.what](t.p, ok, t.r, t.dc);
}
function showTest() {
  const t = S.tests[S.tests.length - 1], { k, dc, inFight, label, r } = t;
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
// A scene marked dark (you blacked out) fades to black.
function hazeRim(n) {
  const clear = 80 - n * 6, a = 0.16 + n * 0.055, px = (0.8 + n * 0.8).toFixed(1), mask = `radial-gradient(ellipse at center,transparent ${clear}%,#000 ${Math.min(130, clear + 45)}%)`;
  return `<div class="drunkrim" data-haze="${n}" aria-hidden="true"><i style="-webkit-mask-image:${mask};mask-image:${mask};-webkit-backdrop-filter:blur(${px}px);backdrop-filter:blur(${px}px)"></i><b style="background:radial-gradient(ellipse at center,rgba(226,176,96,0) ${clear}%,rgba(226,176,96,${(a * 0.6).toFixed(2)}) ${clear + 22}%,rgba(150,92,34,${a.toFixed(2)}) ${clear + 50}%);box-shadow:inset 0 0 ${14 + n * 7}px ${2 + n * 2}px rgba(236,190,110,${(0.2 + n * 0.05).toFixed(2)})"></b></div>`;
}
function screen(inner, bg) { const fx = S && S.conditions ? Object.keys(S.conditions).map(c => COND_FX[c]).filter(Boolean).join(' ') : '';
  const n = window.TAVERN && S && S.scene ? window.TAVERN.haze(S) : 0, sc = S && S.scene && chapter() ? chapter().scenes[S.scene] : null, dark = sc && sc.dark && VIEW === 'story';
  const drunk = n ? hazeRim(n) : '', black = dark ? `<div class="blackout"><button class="choice plain" id="wake">${ui('wakeUp')}</button></div>` : '';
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
const accLine = () => NET.user ? ui('accountIn', { e: NET.email }) : ui('accountSub');
// A question on top of the screen. The safe answer comes last, as everywhere.
function askSure(head, text, yes, no, then) {
  const ov = $('#overlay'), close = () => { ov.classList.remove('on'); ov.innerHTML = ''; };
  ov.innerHTML = `<div class="dialog" role="alertdialog" aria-label="${esc(head)}">${parchment(`<span style="font-family:var(--fell);font-size:21px;line-height:1.15;color:#231A12">${esc(head)}</span><p style="margin:0;font-size:15px;line-height:1.5">${esc(text)}</p><div style="display:flex;gap:8px;margin-top:6px"><button class="btn-paper" id="sureyes">${esc(yes)}</button><button class="btn-dark" id="sureno" style="flex:1">${esc(no)}</button></div>`, 'padding:16px')}</div>`;
  ov.classList.add('on'); $('#sureno').onclick = close; $('#sureyes').onclick = () => { close(); then(); };
}
function openAccount(from) { ACC = { from, step: NET.user ? 'in' : 'email', email: NET.email, agree: false, busy: false, err: '' }; renderAccount(); }
// Does something online and shows how it went; the player may have left the page in the meantime.
async function accDo(work, then) {
  const a = ACC; if (a.busy) return; a.busy = true; a.err = ''; renderAccount();
  try { await work(); a.busy = false; then(a); } catch (e) { a.busy = false; a.err = e.kind || 'other'; if (a.err === 'ended') a.step = 'email'; }
  if (ACC === a && SCREEN === 'account') renderAccount();
}
function renderAccount() {
  SCREEN = 'account'; const a = ACC, leave = () => { ACC = null; if (a.from !== 'menu' || !S) return title(); if (a.reopen == null) return renderMenu(); const h = load(a.reopen); h && (!h.passed || h.roams) ? openJournal(a.reopen) : title(); };
  const back = a.step === 'keep' || a.step === 'earlier' ? () => { a.step = NET.user ? 'in' : 'email'; renderAccount(); } : leave;
  const err = a.err ? `<p role="alert" style="margin:0;font-size:14.5px;line-height:1.45;color:#F0A592">${ui('accErr_' + a.err)}</p>` : '', para = t => `<p style="margin:0;font-size:15.5px;line-height:1.5;color:#D7DEE3">${t}</p>`, go = (label, id) => goldBtn(a.busy ? ui('accBusy') : label, id);
  const body = {
    email: () => `${NET.ended ? para(ui('accEnded')) : ''}${parchment(`<span style="font-size:15.5px;line-height:1.5">${ui('accWhy')}</span>`, 'padding:14px 16px')}
      <label class="lab" for="accmail" style="color:#C9A56A">${ui('accEmail')}</label><input class="field" id="accmail" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="254" value="${esc(a.email)}">
      <button class="menurow" id="accagree" role="switch" aria-checked="${a.agree}"><span style="flex-grow:1;display:flex;flex-direction:column;gap:2px;text-align:left"><span>${ui('accAgree')}</span><span style="font-size:12px;color:#7D8C97">${ui('accAgreeSub')}</span></span><span class="toggle ${a.agree ? 'on' : ''}"><span></span></span></button>
      ${accRow('acckeep', 'scroll', ui('accKeep'))}${err}${go(ui('accSend'), 'accsend')}<p style="margin:0;font-size:13.5px;line-height:1.45;color:#9FB0BC">${ui('accYoung')}</p>`,
    code: () => `${para(ui('accCodeSent', { e: esc(a.email) }))}<label class="lab" for="acccode" style="color:#C9A56A">${ui('accCode')}</label><input class="field" id="acccode" inputmode="numeric" autocomplete="one-time-code" maxlength="12" style="font-size:24px;letter-spacing:6px;text-align:center">
      ${err}${go(ui('accGo'), 'accenter')}<button class="btn-line" id="accagain">${ui('accAgain')}</button><button class="btn-line" id="accother">${ui('accOther')}</button>`,
    in: () => `${para(ui('accountIn', { e: `<b>${esc(NET.email)}</b>` }))}${parchment(`<span role="status" style="font-size:15px;line-height:1.45">${esc(syncLine())}</span>`, 'padding:12px 16px')}${err}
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
  const send = () => { if (!a.agree) { a.err = 'agree'; return renderAccount(); } accDo(() => NET.sendCode(a.email), () => { a.step = 'code'; }); };
  const mail = $('#accmail'); if (mail) { mail.oninput = () => { a.email = mail.value.trim(); }; mail.onkeydown = e => { if (e.key === 'Enter') send(); }; }
  press('accagree', () => { a.agree = !a.agree; if (a.err === 'agree') a.err = ''; renderAccount(); });
  press('accsend', send); press('accagain', send);
  const code = $('#acccode'), enter = () => { const c = code.value; accDo(() => NET.enter(a.email, c, a.agree), () => { a.step = 'in'; SYNC.sync(true).then(() => TALLY.send()); }); };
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
  press('accdel', () => askSure(ui('accDeleteT'), ui('accDeleteText'), ui('accDeleteYes'), ui('no'), () => accDo(() => NET.remove(), () => { a.step = 'email'; a.email = ''; a.agree = false; notice(ui('accGoneT'), ui('accGone')); })));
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
  return `<nav class="nav">${items.map(([id, icon, label]) => { const on = VIEW === id || (id === 'story' && (VIEW === 'market' || VIEW === 'craft')) || (id === 'hero' && VIEW === 'recipes'); const col = on ? '#F2C46E' : '#9FB0BC';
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
  VIEW = v; ({ craft: craftView, recipes: recipesView, market: marketView, map: mapView, quests: questsView, hero: heroView, skills: treeView, deck: deckView })[v]();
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
  if (S.notes && S.notes.length) return showNote();
  reconcile(S);                       // timed conditions run out
  const hurt = condTicks(); if (hurt) { S.notes = S.notes || []; S.notes.push(hurt); }
  if (S.notes && S.notes.length) return showNote();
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
function isBack(c) {
  if (c.check || c.fight) return false;
  if (c._back) return true;
  const t = typeof c.t === 'string' ? c.t : '';
  if (/^(Leave|Back|Return|Go back|Head back)\b/.test(t)) return true;
  const hubScene = chapter().hub && chapter().hub(S);
  return !!hubScene && hubScene !== S.scene && successDest(c) === hubScene && !c.txt && !c.cost;
}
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
function renderFight() {
  SCREEN = 'fight:' + S.fight.key;
  const F = S.fight;
  if (!living().length && !F.over) return win();
  if (F.init == null) rollInitiative(F);          // a fight saved before there were turns
  const enc = chapter().encounters[F.key];
  const title = enc.title || (isBoss() ? ename(F.enemies[0].id) : F.enemies.length > 1 ? `${ename(F.enemies[0].id)} ×${F.enemies.length}` : ename(F.enemies[0].id));
  // What happened in the last round plays out on screen: your blows on the enemy cards, then (a moment later)
  // the enemy that hits you lunges, the screen flashes red and the damage shows. The buttons wait until then.
  const fx = F.fx; F.fx = null;
  const many = F.enemies.length, artH = many > 2 ? 150 : many === 2 ? 190 : 210;
  const foes = F.enemies.map(e => { const E = R.enemies[e.id]; const tag = e.hp <= 0 ? darkChip(ui('down'), '#9FB0BC', 'rgba(14,19,26,0.85)', '#3A4856', null, 11) : e.stun ? darkChip(ui('frozen'), '#A9D6D2', 'rgba(14,19,26,0.85)', '#5E9A9B88', 'drop', 11) : darkChip(`${(L().attacks || {})[e.id] || ui('attack')} · ${eDmg(e)}`, '#F0A592', 'rgba(14,19,26,0.85)', '#B04A3488', 'swords', 11);
    const took = fx && fx.foes[e.n], missed = fx && fx.miss === e.n && !took, lunge = fx && fx.hit && fx.by.includes(e.n);
    // You pick a target when the fight began with more than one enemy, also when one is left standing.
    const aim = !F.over && many > 1 && e.hp > 0 && aimed() === e;
    const flip = F.enemies.slice(0, e.n).some(o => o.id === e.id) && e.n % 2 === 1;   // a second one of the same kind faces the other way
    return `<div class="foe ${lunge ? 'lunge' : ''} ${took ? 'struck' : ''} ${took && e.hp <= 0 ? 'falls' : ''} ${aim ? 'aim' : ''}" ${!F.over && e.hp > 0 && many > 1 ? `role="button" tabindex="0" aria-pressed="${aim}" data-aim="${e.n}" aria-label="${esc(ui('aimAt', { e: foeName(e) }))}"` : ''} ${lunge || took || missed ? 'data-fresh' : ''} data-foe="${e.n}" style="${e.hp <= 0 ? 'opacity:0.45' : ''}"><div class="foeart ${flip ? 'flip' : ''}" style="height:${artH}px">${slot('enemy_' + e.id, 'width:100%;height:100%;border-radius:8px;font-size:11px;padding:36px 8px 8px', ui('enemyArt', { e: foeName(e) }))}<span style="position:absolute;left:6px;top:6px">${tag}</span><span class="aimtag">${ico('eye', 12, '#1B1208')}${ui('target')}</span>${took ? `<span class="hitring" aria-hidden="true"></span><span class="dmgpop onfoe">−${took}</span>` : missed ? `<span class="dmgpop onfoe miss">${esc(ui('missPop'))}</span>` : ''}</div>
      <span style="display:flex;flex-direction:column;gap:1px"><span class="lab" style="font-size:10px;min-height:13px;color:${e.v && (R.variants[E.type][e.v] || {}).hp < 0 ? '#9FB0BC' : '#F0A592'}">${e.v ? esc(L().variants[e.v] || e.v) : '&nbsp;'}</span><span style="font-family:var(--fell);font-size:17px;line-height:1.1;color:#F3EBDA">${esc(ename(e.id))}</span></span>
      <div style="display:flex;align-items:center;gap:6px">${ico('heart', 13, '#F0A592')}<span class="bar" style="height:7px"><span style="width:${Math.max(0, e.hp) / e.max * 100}%;background:#B04A34"></span></span><span class="lab" style="font-size:12px;letter-spacing:0;color:#F0A592">${Math.max(0, e.hp)}/${e.max}</span></div></div>`; }).join('');
  const rounds = []; F.log.slice(0, F.over ? 200 : 8).forEach(l => { if (!rounds.length || rounds[rounds.length - 1].r !== l.r) rounds.push({ r: l.r, items: [] }); rounds[rounds.length - 1].items.push(l); });
  const logHtml = rounds.map(g => `<span class="lab" style="font-size:12px;letter-spacing:0.1em;color:#C9A56A">${ui('roundN', { n: g.r })}</span>${g.items.map(l => `<span style="font-size:14px;line-height:1.35;color:${l.k === 'bad' ? '#F0A592' : l.k === 'good' ? '#A9D6D2' : '#B9C6CF'}">${esc(l.t)}</span>`).join('')}`).join('');
  // Your own talents (from the skill tree or your folk) look different from the basic moves and from items.
  // Who acts when: everybody with their initiative, lowest first (you first on a tie). One line at the top.
  const order = [{ you: 1, init: F.init, n: -1 }, ...F.enemies].sort((a, b) => a.init - b.init || a.n - b.n);
  const turnRow = `<div class="turns" aria-label="${esc(ui('turnOrder'))}"><span class="lab" style="color:#7D8C97;font-size:10px">${ui('turnOrder')}</span>${order.map(o => `<span class="turn ${o.you ? 'you' : o.hp <= 0 ? 'out' : ''}"><b>${o.init}</b>${esc(o.you ? ui('youW') : o.v ? L().variants[o.v] || o.v : ename(o.id))}</span>`).join('')}</div>`;
  const acts = F.over ? '' : fightActions().map((a, i) => { const primary = i === 0; const icon = a.item ? itemIcon(a.item) : ACTION_ICON[a.id] || 'bolt';
    const folk = a.perk && ((R.races[S.race] || {}).branch || []).includes(a.perk);
    const kind = primary ? '' : a.perk ? 'talent' : a.item ? 'useitem' : '';
    const tagTxt = a.perk ? ui(folk ? 'actFolk' : 'actTalent') : '';
    return `<button class="act ${kind}" data-f="${i}" style="${primary ? 'background:#E0A040;color:#1B1208;border:0;box-shadow:inset 0 0 0 1px rgba(255,240,200,0.55),inset 0 0 0 4px #E0A040,inset 0 0 0 5px rgba(122,74,16,0.45)' : kind ? '' : 'background:#18212A;color:#E7ECEF;border:1px solid #3A4856'}">${tagTxt ? `<span class="acttag">${esc(tagTxt)}</span>` : ''}${a.item && refPic('item:' + a.item) ? `<img class="actpic" src="${esc(refPic('item:' + a.item))}" alt="">` : ico(icon, 20, primary ? '#1B1208' : a.perk ? '#E9DDFB' : '#F2C46E')}<span style="font-family:var(--sc);font-weight:800;font-size:13px;letter-spacing:0.05em;line-height:1.1">${esc(actionLabel(a))}</span><span style="font-size:11.5px;opacity:0.85;line-height:1.2">${esc(actionSub(a))}</span></button>`; }).join('');
  $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="overflow-y:auto">
    ${F.over ? '' : coach('fight') + turnRow}<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h1 class="h1" style="font-size:22px;color:#F3EBDA">${esc(title)}</h1>${darkChip(ui('roundN', { n: F.round }), '#F2C46E', 'rgba(224,160,64,0.14)', 'rgba(224,160,64,0.45)')}</div>
<div style="display:flex;gap:10px">${foes}</div>
    <div style="position:relative;border-radius:12px;padding:12px 14px;background:#18212A;border:1px solid #2A3440;box-shadow:inset 0 1px 0 rgba(201,154,74,0.12);max-height:${F.over ? 124 : 104}px;overflow-y:auto;flex-shrink:0"><div style="display:flex;justify-content:space-between"><span class="lab" style="color:#C9A56A">${ui('battleLog')}</span><span class="lab" style="font-size:10px;color:#7D8C97">${ui('deckLeft', { n: S.pile.length })}</span></div><div style="display:flex;flex-direction:column;gap:4px;margin-top:6px">${logHtml}</div></div>
    ${F.over ? reportBlock() : `<div class="acts ${fx && fx.hit ? 'busy' : ''}" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">${acts}</div>`}</main>${nav()}
    ${fx && fx.hit ? `<div class="hitflash" data-fresh aria-hidden="true"></div><div class="dmgpop you" data-fresh role="status" aria-label="${esc(ui('hitsYou', { e: fx.by.map(n => foeName(F.enemies[n])).join(', '), n: fx.hit }))}">${esc(ui('youTake', { n: fx.hit }))}</div>` : ''}`);
  document.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { if ($('.acts.busy')) return; fightAct(+b.dataset.f); });
  if (fx && fx.hit) { buzz(fx.hit); const h = document.querySelector('.hud'); if (h) { h.classList.remove('hudhit'); void h.offsetWidth; h.classList.add('hudhit'); } setTimeout(() => { const a = $('.acts'); if (a) a.classList.remove('busy'); }, 1200); }
  document.querySelectorAll('[data-aim]').forEach(b => { b.onclick = () => aimAt(+b.dataset.aim); b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); aimAt(+b.dataset.aim); } }; });
  bindReport(); bindChrome();
}
// Pick who you attack. While a blow still plays out only the marks move, so the animation is not cut off.
function aimAt(n) {
  if (!S.fight || S.fight.over) return; S.fight.target = n; save();
  if (!$('.acts.busy')) return render();
  document.querySelectorAll('.foe').forEach(f => { const on = +f.dataset.foe === n; f.classList.toggle('aim', on); if (f.hasAttribute('data-aim')) f.setAttribute('aria-pressed', on); });
}
const ACTION_ICON = { attack: 'swords', attack_rogue: 'sword', attack_mage: 'bolt', attack_alchemist: 'flame', whirlwind: 'swords', brace: 'shield', rally: 'bolt', firebolt: 'flame', firestorm: 'flame', ember_breath: 'flame', frostbind: 'frost', shatter: 'frost', winters_grasp: 'frost', frost_flask: 'frost', backstab: 'sword', assassins_mark: 'sword', smoke_and_mirrors: 'run', aimed_shot: 'eye', volley: 'eye', heartseeker: 'eye', firepot_toss: 'flame', grand_detonation: 'flame', minor_mending: 'heart', intimidate: 'mask', flee: 'run', climb: 'shield', crew_strike: 'party', distract: 'mask', turncoat: 'mask', golden_handshake: 'coin', pinning_shot: 'eye' };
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
      <span class="lab" style="color:#8A5A1A">${ui('rewards')}</span><div style="display:flex;flex-wrap:wrap;gap:6px">${chip(ui('levelN', { n: S.level }), 'reward', 'star')}${chip(ui('tasksDone', { n: done }), 'reward', 'scroll')}${S.flags.rurik_friend ? chip(L().items.brass_compass[0], 'reward', 'compass', 'item:brass_compass') : ''}${S.items.watch_badge ? chip(iname('watch_badge'), 'reward', 'shield') : ''}</div>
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
function itemIcon(k) { const it = R.items[k] || {}; return ITEM_ICON[k] || (it.kind === 'use' ? (k === 'smokebomb' ? 'run' : k === 'firepot' ? 'flame' : 'flask') : it.kind === 'gear' ? ({ body: 'armour', head: 'hood', hands: 'glove', feet: 'boot', off: 'shield', neck: 'amulet', trinket: 'gem' }[it.slot] || (it.bow ? 'eye' : 'sword')) : 'scroll'); }
// The picture of an item, a material or a trade good; as long as it has none, its icon. Every screen uses these.
const refPic = ref => { const [t, k] = ref.split(':'); return (window.IMAGES || {})[t === 'item' ? 'item_' + k : t === 'mat' ? (CR().mats[k] || {}).img : (T().goods[k] || {}).img]; };
const picImg = (src, pct) => `<img src="${esc(src)}" alt="" style="width:${pct || 80}%;height:${pct || 80}%;object-fit:contain;display:block">`;
const itemPic = (k, size, col, pct) => { const src = refPic('item:' + k); return src ? picImg(src, pct) : ico(itemIcon(k), size || 24, col || '#EDE3CC'); };
const matPic = (m, size, pct) => { const src = refPic('mat:' + m); return src ? picImg(src, pct || 86) : ico(CR().mats[m].icon, size || 26, '#EDE3CC'); };
function itemColour(k) { const it = R.items[k] || {}; return it.kind === 'use' ? '#5E9A9B' : it.kind === 'gear' ? '#7D8C97' : '#8C7BB8'; }
const itemKind = k => ui('kind_' + ((R.items[k] || {}).kind || 'key'));
function heroView() {
  SCREEN = 'hero:' + heroTab;
  VIEW = 'hero';
  const head = tabs([['gear', ui('gear'), null, 'armour'], ['pack', ui('pack'), null, 'pack'], ['mats', ui('materials'), null, 'bag'], ...(S.world ? [['caravan', ui('caravanW'), null, 'cart']] : [])], heroTab, 'htab');
  const body = heroTab === 'gear' ? gearTab() : heroTab === 'mats' ? matsTab() : heroTab === 'caravan' ? caravanTab() : packTab();
  $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:12px">${head}${heroTab === 'caravan' ? coach('caravan') : heroTab === 'gear' ? coach('gear') : ''}${body}</main>${nav()}`, 'radial-gradient(ellipse at 50% 30%,#22303C 0%,#141A22 60%)');
  document.querySelectorAll('[data-htab]').forEach(b => b.onclick = () => { heroTab = b.dataset.htab; SEL = null; heroView(); });
  document.querySelectorAll('[data-pf]').forEach(b => b.onclick = () => { packFilter = b.dataset.pf; SEL = null; heroView(); });
  const act = $('#tipact'); if (act) act.onclick = () => itemAction(act.dataset.act);
  const dr = $('#tipdrop'); if (dr) dr.onclick = () => itemAction('drop');
  const ap = $('#tipapart'); if (ap) ap.onclick = () => takeApart(SEL.slice(5));
  bindCaravan();
  const ob = $('#openbook'); if (ob) ob.onclick = () => { CR_FROM = 'hero'; openView('recipes'); };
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
function takeApart(k) {
  showCheck({ k: 'craft', dc: 3, bonus: 0, label: iname(k), what: 'apart', p: { k } });
}
function tookApart(k, ok) {
  const r = CR().dismantle[k]; H.take(S, k); if (ok && r) learnRecipe(S, r); PACKMSG = ok && r ? ui('learnedApart', { r: recipeName(r) }) : ui('brokeIt', { i: iname(k) }); SEL = null; save(); heroView();
}
function packTab() {
  const inv = Object.keys(S.items).filter(k => S.items[k] > 0);
  const cat = k => { const kind = (R.items[k] || {}).kind; return kind === 'gear' ? 'gear' : kind === 'use' ? 'use' : 'keep'; };
  const shown = inv.filter(k => packFilter === 'all' || cat(k) === packFilter);
  const used = inv.reduce((n, k) => n + S.items[k], 0), cap = packCap();
  const cells = Math.max(cap, Math.ceil(shown.length / 6) * 6);   // as many places as the Pack holds
  const grid = Array.from({ length: cells }, (_, i) => { const k = shown[i];
    if (!k) return `<span class="pcell empty" aria-hidden="true"></span>`;
    const key = 'pack:' + k, sel = SEL === key, c = itemColour(k);
    const img = (window.IMAGES || {})['item_' + k];
    return `<button class="pcell" data-sel="${key}" aria-expanded="${sel}" aria-label="${esc(iname(k))}${S.items[k] > 1 ? ' ×' + S.items[k] : ''}" style="border:1.5px solid ${c};box-shadow:inset 0 0 12px ${c}40${sel ? ';outline:2px solid #F3EBDA;outline-offset:2px' : ''}">${img ? `<img src="${esc(img)}" alt="" style="width:80%;height:80%;object-fit:contain">` : ico(itemIcon(k), 24, '#EDE3CC')}<span class="pgem" style="background:${c}"></span>${S.items[k] > 1 ? `<span class="pqty">${S.items[k]}</span>` : ''}</button>`; }).join('');
  let tip = '';
  if (SEL && SEL.startsWith('pack:')) { const k = SEL.slice(5), it = R.items[k] || {};
    const need = itemNeed(k), drop = `<button class="btn-dark" id="tipdrop" style="background:none;box-shadow:inset 0 0 0 1px #B9A47C;color:#8A5A1A">${DROPPING === k ? ui('dropSure') : ui('drop')}</button>`;
    const needLine = it.kind === 'key' ? `<span style="display:flex;align-items:center;gap:6px;font-size:13px;color:${need ? '#2E6566' : '#6A5440'}">${ico(need ? 'lock' : 'check', 14, need ? '#2E6566' : '#6A5440')}${ui(need === 'keep' ? 'needKeep' : need ? 'needQuest' : 'needNone')}</span>` : '';
    const usable = it.kind === 'use' && (it.heal || it.cond || it.cures) && !it.dmg && !it.escape, pointless = it.heal && !it.cond && !it.cures && S.hp >= maxhp(S);
    const apart = CR().dismantle[k] && !knows(S, CR().dismantle[k]) ? `<button class="btn-dark" id="tipapart" style="background:none;box-shadow:inset 0 0 0 1px #B9A47C;color:#8A5A1A">${ui('takeApart')}</button>` : '';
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
// ---------- shops: buy and sell at a counter (scene.shop, data/shops.js) ----------
// A shop lives in the story, not in your Pack: Buy (light, the keeper's goods) above, Sell (dark, your Pack) below.
// Tap an item for its card, choose how many with − and +, then buy or sell. Bought things go into your Pack.
let SHOPSEL = null, SHOPQ = 1, SHOPMSG = '', SHOPAT = null;
const shopOf = sc => (window.SHOPS || {})[sc.shop];
const shopPlace = sh => S.world ? S.place : sh.place || 'ysmund';
const packUsed = () => Object.values(S.items).reduce((n, v) => n + (v > 0 ? v : 0), 0);
const packCap = () => R.packSize || 24;
function sellTotal(place, k, n) { let t = 0; for (let i = 0; i < n; i++) t += makePrice(place, k, i); return t; }
function shopMax(sh, side, k) {
  if (side === 'buy') return Math.max(0, Math.min(Math.floor(S.gold / shopCost(sh, k)), packCap() - packUsed()));
  return sh.buys && itemValue(k) ? S.items[k] || 0 : 0;
}
function shopCell(sh, side, k) {
  const key = side + ':' + k, sel = SHOPSEL === key, c = itemColour(k), img = (window.IMAGES || {})['item_' + k];
  const price = side === 'buy' ? shopCost(sh, k) : sh.buys && itemValue(k) ? makePrice(shopPlace(sh), k) : 0;
  const n = side === 'sell' ? S.items[k] : 0;
  return `<button class="pcell ${side === 'buy' ? 'scell' : ''} ${side === 'sell' && !price ? 'nosale' : ''}" data-shop="${key}" aria-expanded="${sel}" aria-label="${esc(iname(k))}${n > 1 ? ' ×' + n : ''}${price ? ' · ' + price : ''}" style="border:1.5px solid ${c};box-shadow:inset 0 0 12px ${c}40${sel ? ';outline:2px solid ' + (side === 'buy' ? '#2B2118' : '#F3EBDA') + ';outline-offset:2px' : ''}">${img ? `<img src="${esc(img)}" alt="" style="width:80%;height:80%;object-fit:contain">` : ico(itemIcon(k), 24, '#EDE3CC')}<span class="pgem" style="background:${c}"></span>${n > 1 ? `<span class="pqty">${n}</span>` : ''}${price ? `<span class="ptag">${price}</span>` : ''}</button>`;
}
// What something costs you in a shop: Haggler takes off 15%, Bog Remedy a quarter of anything that heals (the better of the two counts).
const shopCost = (sh, k) => { const v = sh.stock[k], off = Math.max(passive(S, 'haggle') || 0, !(R.items[k] || {}).food && (R.items[k] || {}).heal ? passive(S, 'cheapDrinks') || 0 : 0); return v == null ? v : off ? Math.max(1, Math.ceil(v * (1 - off))) : v; };
function shopTip(sh, side, k) {
  const max = shopMax(sh, side, k), q = Math.max(1, Math.min(SHOPQ, max || 1)), place = shopPlace(sh);
  const total = side === 'buy' ? shopCost(sh, k) * q : sellTotal(place, k, q);
  const step = max > 1 ? `<span class="mstep"><button id="shopless" aria-label="${ui('less')}" ${q > 1 ? '' : 'disabled'}>${ico('minus', 14, '#8A5A1A')}</button><span class="mqty">${q}</span><button class="mplus" id="shopmore" aria-label="${ui('more')}" ${q < max ? '' : 'disabled'}>${ico('plus', 14, '#F2C46E')}</button></span>` : '';
  const why = side === 'buy' ? (S.gold < shopCost(sh, k) ? ui('needsN', { n: shopCost(sh, k) }) : ui('packFull')) : ui('innNoBuy');
  const act = max ? `<button class="btn-gold" id="shopdeal" style="padding:8px 14px">${ico('coin', 16, '#1B1208')}${esc(ui(side === 'buy' ? 'buyNFor' : 'sellNFor', { q, n: total }))}</button>` : `<span style="font-size:13px;color:#6A5440">${esc(why)}</span>`;
  const liked = side === 'sell' && max && (CR().sell.likes[place] || []).includes(k) ? `<span style="font-size:12.5px;color:#2E6566">${esc(ui('shopWanted'))}</span>` : '';
  const own = side === 'buy' && S.items[k] ? `<span style="font-size:12.5px;color:#6A5440">${esc(ui('youHaveN', { n: S.items[k] }))}</span>` : '';
  return tipCard(`${tipLab(`${itemKind(k)}${side === 'sell' && S.items[k] > 1 ? ' · ×' + S.items[k] : ''}`)}${tipName(esc(iname(k)))}${tipText(esc(idesc(k)))}<div style="margin-top:4px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">${step}${act}</div>${liked}${own}`, iname(k));
}
function shopPanel(sc) {
  const sh = shopOf(sc); if (!sh) return '';
  if (SHOPAT !== S.scene) { SHOPAT = S.scene; SHOPSEL = null; SHOPQ = 1; }
  const [side, k] = SHOPSEL ? SHOPSEL.split(':') : [];
  const goods = Object.keys(sh.stock);
  const buyTip = side === 'buy' && sh.stock[k] ? shopTip(sh, 'buy', k) : '';
  const buy = `<div class="shopbuy"><div class="shophead"><span class="lab" style="font-size:11px;color:#8A5A1A">${ico('coin', 13, '#8A5A1A')}${esc(ui('shopBuy'))}</span><span class="lab" style="font-size:11px;color:#5A4632">${ui('yourCrowns', { n: S.gold })}</span></div>
    <div style="position:relative"><div class="pgrid">${goods.map(g => shopCell(sh, 'buy', g)).join('')}</div>${buyTip}</div></div>`;
  let sell = '';
  if (sh.buys) {
    const inv = Object.keys(S.items).filter(x => S.items[x] > 0).sort((a, b) => (itemValue(b) ? 1 : 0) - (itemValue(a) ? 1 : 0));
    const cells = Math.max(5, Math.ceil(inv.length / 5) * 5);
    const grid = Array.from({ length: cells }, (_, i) => inv[i] ? shopCell(sh, 'sell', inv[i]) : `<span class="pcell empty" aria-hidden="true"></span>`).join('');
    const sellTip = side === 'sell' && S.items[k] > 0 ? shopTip(sh, 'sell', k) : '';
    sell = `<div class="shopsell"><div class="shophead"><span style="display:flex;align-items:center;gap:5px;font-family:var(--sc);font-weight:700;font-size:12px;color:#A9D6D2">${ico('pack', 14, '#A9D6D2')}${ui('shopSell')} · ${ui('packCap', { a: packUsed(), b: packCap() })}</span><span class="bar" style="height:6px;flex-grow:1;max-width:120px"><span style="width:${Math.min(100, packUsed() / packCap() * 100)}%;background:#5E9A9B"></span></span></div>
      ${inv.some(x => itemValue(x)) ? '' : `<span style="font-size:13px;color:#9FB0BC">${esc(ui('shopNothing'))}</span>`}
      <div style="position:relative"><div class="pgrid">${grid}</div>${sellTip}</div></div>`;
  }
  return `<div class="shop">${buy}${sell}</div>`;
}
function bindShop(sc) {
  const sh = shopOf(sc); if (!sh) return;
  const redraw = () => { const y = $('#scroll') ? $('#scroll').scrollTop : 0; render(); if ($('#scroll')) $('#scroll').scrollTop = y; placeShopPop(); };
  document.querySelectorAll('[data-shop]').forEach(b => b.onclick = () => { SHOPSEL = SHOPSEL === b.dataset.shop ? null : b.dataset.shop; SHOPQ = 1; redraw(); });
  const c = $('#popclose'); if (c) c.onclick = () => { SHOPSEL = null; redraw(); };
  const less = $('#shopless'); if (less) less.onclick = () => { SHOPQ = Math.max(1, SHOPQ - 1); redraw(); };
  const more = $('#shopmore'); if (more) more.onclick = () => { SHOPQ++; redraw(); };
  const deal = $('#shopdeal'); if (deal) deal.onclick = () => {
    const [side, k] = SHOPSEL.split(':'), q = Math.max(1, Math.min(SHOPQ, shopMax(sh, side, k)));
    if (side === 'buy') { S.gold -= shopCost(sh, k) * q; H.give(S, k, q); SHOPMSG = ui('boughtN', { q, i: iname(k), n: shopCost(sh, k) * q }); }
    else { const place = S.place; if (!S.world) S.place = shopPlace(sh); let n = 0; for (let i = 0; i < q; i++) n += H.sellMade(S, k); if (!S.world) S.place = place; SHOPMSG = ui('soldN', { q, i: iname(k), n }); if (!(S.items[k] > 0)) SHOPSEL = null; }
    SHOPQ = 1; save(); redraw(); shopToast();
  };
  placeShopPop();
}
function placeShopPop() {
  // The card floats under the item it belongs to, over what follows, like the cards in your Pack.
  // Nothing moves: the page only gets room at the bottom when the card would hang past the end.
  const shop = $('.shop'); if (shop) shop.style.paddingBottom = '';
  const pop = $('#pop'); if (!pop || !SHOPSEL) return;
  const anchor = document.querySelector(`[data-shop="${SHOPSEL}"]`); if (!anchor) return;
  const box = pop.parentElement.getBoundingClientRect(), t = anchor.getBoundingClientRect();
  pop.style.top = (t.bottom - box.top + 10) + 'px';
  $('#poparrow').style.left = Math.max(10, Math.min(box.width - 26, t.left - box.left + t.width / 2 - 8)) + 'px';
  const sc = $('#scroll'); if (!sc || !shop) return;
  const over = pop.getBoundingClientRect().bottom + 24 - (sc.getBoundingClientRect().top + sc.scrollHeight - sc.scrollTop);
  if (over > 0) shop.style.paddingBottom = over + 'px';
}
function shopToast() {
  if (!SHOPMSG) return;
  document.querySelectorAll('.shoptoast').forEach(t => t.remove());
  const el = document.createElement('div'); el.className = 'shoptoast'; el.setAttribute('role', 'status');
  el.innerHTML = `${ico('check', 16, '#A9D6D2')}<span>${esc(SHOPMSG)}</span>`; SHOPMSG = '';
  (document.querySelector('.screen') || document.body).appendChild(el); el.addEventListener('animationend', () => el.remove());
}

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

// ---------- the open world: map and travel ----------
// Between chapters you travel the Rimewild. Places and roads live in data/world.js.
// Chapter 1 ends with "Set out for Greyhold", so that is where you arrive, two days later (WORLD.start). A hero whose
// story has ended (S.passed) starts in Ysmund, where it happened.
function enterWorld() {
  const start = S.passed ? { place: 'ysmund', day: 1 } : window.WORLD.start;
  // The days are counted anew here: what still ailed you goes on for as long as it had left.
  for (const c in S.condUntil || {}) S.condUntil[c] += 1 - (S.day || 1);
  S.world = true; S.act = 4; S.time = { day: start.day, phase: 0 }; S.place = start.place;
  S.known = Object.assign({}, window.WORLD.startKnown);
  window.CHAPTERS.world.init(S);
  ensureTrade(S); ensureCraft(S);
  if (start.text) S.arrival = `<p>${start.text}</p>`;
  RESUME = null; VIEW = 'story'; save();
  go(window.WORLD.places[S.place].hub);
}
const W = () => window.WORLD;
function knownRoutes() { return W().routes.concat(S.extraRoutes || []).filter(r => S.known[r.a] && S.known[r.b]); }
// Shortest way by days over roads you know.
function findRoute(from, to) {
  const dist = { [from]: 0 }, prev = {}, todo = new Set(Object.keys(S.known));
  while (todo.size) {
    let u = null; todo.forEach(p => { if (dist[p] != null && (u === null || dist[p] < dist[u])) u = p; });
    if (u === null) break; todo.delete(u); if (u === to) break;
    knownRoutes().filter(r => r.a === u || r.b === u).forEach(r => { const v = r.a === u ? r.b : r.a; const d = dist[u] + r.days; if (dist[v] == null || d < dist[v]) { dist[v] = d; prev[v] = { from: u, r }; } });
  }
  if (dist[to] == null) return null;
  const legs = []; for (let p = to; p !== from; p = prev[p].from) legs.unshift(prev[p].r);
  // Pathfinder: a day less, never less than one. Secret Roads: one step safer.
  const coast = legs.some(l => l.days > 1 && [l.a, l.b].includes('ysmund') && [l.a, l.b].includes('saltmere'));   // Sea Legs: the road along the sea
  return { days: Math.max(1, dist[to] - (S.perks ? (passive(S, 'fastRoad') || 0) + (coast ? passive(S, 'coastRoad') || 0 : 0) : 0)), legs, danger: Math.max(0, Math.max(...legs.map(l => l.danger)) - (passive(S, 'safeRoad') || 0)) };
}
const DANGER = ['low', 'moderate', 'high'];
function travel(to) {
  const route = findRoute(S.place, to); if (!route) return;
  if (deadlyRoad(route.days)) { S.inter = `<p><b>${esc(ui('noTravelDeath'))}</b></p><p>${esc(ui('noTravelHow', { n: condLossAhead(route.days), h: S.hp }))}</p>`; S.interChanges = []; VIEW = 'story'; return renderInter(() => { VIEW = 'map'; mapView(); }); }
  const night = S.time.phase >= 2;
  const from = S.place;
  passTime(S, route.days * 4);
  S.place = to; S.pendingCity = true; S.known[to] = 1;
  S.stats = S.stats || {}; S.stats.journeys = (S.stats.journeys || 0) + 1; S.stats.roadDays = (S.stats.roadDays || 0) + route.days;
  ensureCaravan(S);
  const less = Object.keys(CV().eventLess).reduce((n, r) => n + (crewWith(S, r) ? CV().eventLess[r] : 0), 0);
  const chance = [0.35, 0.6, 0.85][route.danger] + (night && !crewWith(S, 'scout') && !passive(S, 'nightRoad') ? 0.25 : 0) - less - (passive(S, 'roadSafe') || 0);
  const decks = [...(night ? ['night'] : []), ...route.legs.map(l => l.deck).filter(Boolean), 'road'];
  let ev = null;
  if (Math.random() < chance) for (const d of decks) { ev = drawEvent(d, W().places[to].hub); if (ev) break; }
  VIEW = 'story'; SEL = null;
  S.scene = 'w_travel'; S.lastCheck = null; S.interChanges = [];
  const found = S.flags.craft_open ? roadFinds(route.legs) : '';
  S.inter = ui(night ? 'travelNight' : 'travelDay', { a: W().places[from].name, b: W().places[to].name, n: route.days, d: route.days === 1 ? ui('dayWord') : ui('daysWord'), p: ui('ph_' + PHASES[S.time.phase]).toLowerCase() });
  if (found) S.inter += ' ' + ui('foundOnRoad', { g: found });
  const crewNews = crewTravel(route.days, to); if (crewNews) S.inter += ' ' + crewNews;
  checkGoals();
  // A road event happens on the road, so it comes first; the travel log waits until you arrive (render: S.arrival).
  if (ev) { S.arrival = `<p>${S.inter}</p>`; S.inter = null; save(); return go(ev); }
  S.step = { home: true }; save(); backToStep();
}
// What you know about a place's market: the prices you saw there last, and deliveries due there.
function mapTrade(id, sp) {
  const desc = `<p style="position:relative;margin:0;font-size:15px;line-height:1.5;color:#3A2C1E">${esc(sp.desc)}</p>`;
  const chipS = 'padding:5px 9px;border-radius:8px;background:rgba(214,196,158,0.5);border:1px solid rgba(140,105,55,0.28);font-size:14px;color:#2B2118';
  const lab = t => `<span class="lab" style="font-size:11px;color:#8A5A1A">${t}</span>`;
  const M = window.TRADE && T().markets[id];
  if (!M) return desc + (sp.goods && sp.goods.length ? `<div style="position:relative;display:flex;flex-direction:column;gap:6px">${lab(ui('knownFor'))}<div style="display:flex;gap:6px;flex-wrap:wrap">${sp.goods.map(g => `<span style="${chipS}">${esc(g)}</span>`).join('')}</div></div>` : '');
  ensureTrade(S);
  const seen = S.seen[id], jobs = S.cart.orders.filter(o => o.to === id);
  const line = (label, items) => `<div style="position:relative;display:flex;gap:8px;align-items:baseline"><span style="flex-shrink:0;width:92px;white-space:nowrap">${lab(label)}</span><span style="font-size:14.5px;line-height:1.35;color:#2B2118">${items}</span></div>`;
  const coin = n => `<span style="white-space:nowrap">${icoIn('coin', 13, '#8A5A1A')}<b>${n}</b></span>`;
  const jobsHtml = jobs.length ? line(ui('ordersHere'), jobs.map(o => `${esc(ui('jobShort', { n: o.qty, g: gname(o.good), d: o.due }))} · ${coin(o.pay)}`).join('<br>')) : '';
  // Before you have traded here: the description and what the place is known for. After: the prices you saw.
  if (!seen) return desc + line(ui('knownFor'), esc(Object.keys(M.makes).map(gname).join(' · '))) + jobsHtml;
  const pr = (g, v) => `<span style="white-space:nowrap">${esc(gname(g))} ${coin(v)}</span>`;
  const pays = Object.keys(seen.p).filter(g => M.makes[g] == null).sort((a, b) => seen.p[b].sell - seen.p[a].sell).slice(0, 3);
  return `<span class="lab" style="position:relative;font-size:11px;color:#6A5440">${icoIn('coin', 12, '#6A5440')}${ui('pricesFrom', { n: seen.day })}</span>`
    + line(ui('theySell'), Object.keys(M.makes).map(g => pr(g, seen.p[g].buy)).join(' · ')) + line(ui('theyPay'), pays.map(g => pr(g, seen.p[g].sell)).join(' · ')) + jobsHtml;
}
// A spot on the map in CSS: the place on the 390 × 520 sheet times the zoom (--s), and then dx, dy real pixels aside.
const onMap = (x, y, dx, dy) => `left:calc(var(--s,1)*${Math.round(x * 10) / 10}px + ${dx || 0}px);top:calc(var(--s,1)*${Math.round(y * 10) / 10}px + ${dy || 0}px)`;
function mapView() {
  SCREEN = 'map';
  VIEW = 'map';
  const P = W().places;
  const ids = Object.keys(P).filter(id => S.known[id] || P[id].rumour && P[id].rumour(S));
  const TH = chapter().threats || {}, thIds = Object.keys(TH).filter(id => S.known[TH[id].near]);
  const thSel = SEL && SEL.startsWith('threat:') && thIds.includes(SEL.slice(7)) ? SEL.slice(7) : null;
  if (!thSel && (!SEL || !SEL.startsWith('place:'))) SEL = 'place:' + S.place;
  const selId = thSel ? '' : SEL.slice(6), sp = P[selId] || P[S.place];
  const days = [];
  const lines = knownRoutes().map(r => { const a = P[r.a], b = P[r.b], on = r.a === S.place || r.b === S.place;
    const mx = (a.x + b.x) / 2 + (a.y - b.y) * 0.12, my = (a.y + b.y) / 2 + (b.x - a.x) * 0.12;
    days.push(`<span class="mday ${on ? 'on' : ''}" style="${onMap(0.25 * a.x + 0.5 * mx + 0.25 * b.x, 0.25 * a.y + 0.5 * my + 0.25 * b.y)}">${icoIn(r.sea ? 'compass' : 'clock', 11, on ? '#1B1208' : '#C9D6DE')}${r.days === 1 ? ui('oneDayW') : ui('daysN', { n: r.days })}</span>`);
    return `<path d="M${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}" stroke="${on ? '#E0A040' : '#C9D6DE'}" stroke-opacity="${on ? 1 : 0.45}" stroke-width="${on ? 4 : 3}" stroke-dasharray="1 9" stroke-linecap="round" fill="none"></path>`; }).join('');
  // Crew on a search party come back to the place they left from, and wait for you there.
  ensureCaravan(S);
  const out = S.crew.filter(m => m.away), partyHome = {};
  out.forEach(m => { partyHome[m.away.from] = true; });
  const pins = ids.map(id => { const p = P[id], sel = id === selId, here = id === S.place, known = !!S.known[id], left = p.x > 250;
    const vig = known ? `<span class="mvig">${slot('place_' + id, 'position:absolute;inset:0;border-radius:50%;padding:4px;font-size:8.5px;line-height:1.15', p.name)}</span>` : '';
    return `<button class="mpin" data-sel="place:${id}" aria-pressed="${sel}" aria-label="${esc(p.name)}" style="${onMap(p.x, p.y, left ? -138 : -22, -22)};flex-direction:${left ? 'row-reverse' : 'row'};transform-origin:${left ? 138 : 22}px 22px"><span class="mring" style="${sel ? 'background:radial-gradient(circle,rgba(242,196,110,0.55) 0%,rgba(242,196,110,0) 70%)' : ''}">${vig}${partyHome[id] ? `<span class="mparty" title="${esc(ui('partyPin'))}">${ico('party', 12, '#EAF6F5', 2)}</span>` : ''}<span class="mdot" style="width:${sel ? 24 : 20}px;height:${sel ? 24 : 20}px;background:${known ? p.colour : 'rgba(12,17,23,0.6)'};border:${known ? '3px solid #0E131A' : '2px dashed #E7ECEF'};box-shadow:${sel ? '0 0 0 2px #F3EBDA' : '0 0 0 1px rgba(201,154,74,0.6),0 2px 6px rgba(0,0,0,0.6)'}"></span></span><span class="mlabel" style="${sel ? 'color:#1B1208;background:#F2C46E' : ''}">${esc(p.name)}${here ? `<span class="mherepin" title="${esc(ui('youAreHere'))}">${ico('pin', 14, '#1B1208', 2.2)}</span>` : ''}</span></button>`; }).join('');
  const allPins = pins + threatPins(thIds, thSel);
  const route = selId !== S.place && S.known[selId] ? findRoute(S.place, selId) : null;
  const travelTxt = selId === S.place ? ui('youAreHere') : route ? (route.days === 1 ? ui('oneDayW') : ui('daysN', { n: route.days })) : ui('unknownW');
  const dangerTxt = selId === S.place ? '—' : route ? ui('danger_' + DANGER[route.danger]) : '?';
  let via = '';
  if (route && route.legs.length > 1) { let cur = S.place; const stops = []; route.legs.slice(0, -1).forEach(l => { cur = l.a === cur ? l.b : l.a; stops.push(P[cur].name); }); via = `<span style="position:relative;font-size:13px;color:#6A5440;font-style:italic">${ui('via', { p: stops.join(', ') })}</span>`; }
  const deadly = route && deadlyRoad(route.days);
  const cta = selId === S.place ? goldBtn(ui('enterX', { p: sp.name }), 'mapgo', 'arrow') : deadly ? `<span class="deathnote">${icoIn('drop', 14, '#8E3524')}${esc(ui('noTravelHow', { n: condLossAhead(route.days), h: S.hp }))}</span><button class="btn-gold" id="mapgo" disabled style="opacity:0.55">${esc(ui('noTravelShort'))}</button>` : route ? goldBtn(ui('travelN', { n: route.days, d: route.days === 1 ? ui('dayWord') : ui('daysWord') }), 'mapgo', 'map') : `<button class="btn-gold" disabled style="opacity:0.55">${ui('askAround')}</button>`;
  const back = Math.min(...out.map(m => m.away.back));
  const partyNote = !out.length ? '' : `<span class="partynote" style="position:relative;display:flex;gap:7px;align-items:flex-start;padding:8px 10px;border-radius:8px;background:rgba(127,192,193,0.18);border:1px solid rgba(46,101,102,0.35);font-size:13.5px;line-height:1.4;color:#1F4A4D">${icoIn('party', 15, '#2E6566')}<span>${ui(out.length > 1 ? 'partyAwayN' : 'partyAway1', { n: out.map(m => m.name).join(` ${ui('and')} `), p: P[out[0].away.from].name, d: back })}${route && selId !== out[0].away.from ? ' ' + ui('partyLeave', { p: P[out[0].away.from].name }) : ''}</span></span>`;
  const nightNote = route && S.time.phase >= 2 && !passive(S, 'nightRoad') && !crewWith(S, 'scout') ? `<span style="position:relative;font-size:13px;color:#8E3524">${icoIn('moon', 13, '#8E3524')}${ui('nightRoad')}</span>` : '';
  const placeSheet = thSel ? '' : `<div style="position:relative;display:flex;justify-content:space-between;align-items:flex-end;gap:12px"><div style="display:flex;flex-direction:column;gap:3px;min-width:0"><span class="lab" style="font-size:11px;color:#8A5A1A">${esc(sp.kind)}</span><h1 class="h1" style="font-size:26px;color:#231A12">${esc(sp.name)}</h1></div>
          <div style="flex-shrink:0;display:flex;flex-direction:column;align-items:flex-end;gap:4px;font-family:var(--sc);font-weight:700;font-size:12px;color:#5A4632"><span style="display:flex;align-items:center;gap:4px">${ico('clock', 14, '#8A5A1A')}${travelTxt}</span><span style="display:flex;align-items:center;gap:4px">${ico('swords', 14, '#8A5A1A')}${dangerTxt}</span></div></div>
        ${mapTrade(selId, sp)}${via}${nightNote}${partyNote}
        <div style="position:relative">${cta}</div>`;
  const th = thSel ? threatSheet(thSel) : null;
  $('#app').innerHTML = screen(`${hud('solid')}${coach('map') ? `<div style="padding:8px 16px 0">${coach('map')}</div>` : ''}<div class="mapwrap">
      <div class="mlayer" id="mlayer"><div id="mterrain" class="mterrain"></div>${window.MAP_ART ? MAP_ART.overlay(S.known) : ''}
        <svg class="mover" viewBox="0 0 390 520" aria-hidden="true">${lines.replace(/stroke-width="(\d)"/g, 'stroke-width="$1" vector-effect="non-scaling-stroke"')}</svg>
        <div class="mpins">${days.join('')}${allPins}</div></div>
      <div style="position:absolute;inset:0;box-shadow:inset 0 0 120px rgba(8,11,15,0.75);pointer-events:none"></div>
      <div class="mzoom"><button id="mzin" class="mzbtn" aria-label="${ui('zoomIn')}">${ico('plus', 20, '#F3EBDA')}</button>
        <div class="mzlvls" role="group" aria-label="${ui('zoomLevel')}">${['detail', 'roads', 'world'].map(l => `<button class="mzlvl" data-zl="${l}" aria-pressed="false">${ui('zoom_' + l)}</button>`).join('')}</div>
        <button id="mzout" class="mzbtn" aria-label="${ui('zoomOut')}">${ico('minus', 20, '#F3EBDA')}</button>
        <button id="mzhome" class="mzbtn mzhome" aria-label="${ui('zoomHome')}">${ico('pin', 20, '#F2C46E')}</button></div></div>
    <section class="mapsheet"><div style="filter:drop-shadow(0 -10px 18px rgba(0,0,0,0.5))">${TORN}</div>
      <div style="position:relative;background:#EFE6D2;color:#2B2118;padding:4px 20px 16px;box-shadow:inset 0 0 50px rgba(150,110,50,0.25);display:flex;flex-direction:column;gap:9px">${grain()}
        ${thSel ? th.html : placeSheet}</div></section>${nav()}`);
  const g = $('#mapgo'); if (g) g.onclick = () => { if (S.fight) return openView('story');   /* no walking out of a fight */ if (selId === S.place) { VIEW = 'story'; SEL = null; go(sp.hub); } else travel(selId); };
  if (window.MAP_ART) MAP_ART.mount($('#mterrain'));
  if (th) th.bind();
  bindSel(mapView); bindChrome(); bindMapGestures(thSel ? chapter().threats[thSel] : W().places[selId]);
}

// ---------- threats on the map: dens and camps to fight on purpose (data/threats.js) ----------
const threatState = id => (S.threats || {})[id] || { n: 0, until: 0 };
const threatQuiet = id => today(S) < threatState(id).until;
function threatPins(ids, selTh) {
  return ids.map(id => { const t = chapter().threats[id], quiet = threatQuiet(id), sel = id === selTh, left = t.x > 250;
    return `<button class="mpin mthreat ${quiet ? 'quiet' : ''}" data-sel="threat:${id}" aria-pressed="${sel}" aria-label="${esc(t.name)}" style="${left ? onMap(t.x, t.y, 0, -18).replace(/^left:[^;]*/, `right:calc(var(--s,1)*${390 - t.x}px - 18px)`) : onMap(t.x, t.y, -18, -18)};flex-direction:${left ? 'row-reverse' : 'row'};transform-origin:${left ? 'calc(100% - 18px)' : '18px'} 18px"><span class="mthring ${sel ? 'on' : ''}">${ico(quiet ? 'check' : 'swords', 15, quiet ? '#9FB0BC' : '#FFE1D6', 2)}</span>${sel ? `<span class="mlabel" style="color:#1B1208;background:#F0A592">${esc(t.name)}</span>` : ''}</button>`; }).join('');
}
function threatSheet(id) {
  const P = W().places, C = chapter(), t = C.threats[id], st = threatState(id), quiet = threatQuiet(id), here = S.place === t.near;
  const night = S.time.phase >= 2, wrongTime = t.night && !night;
  const foes = {}; t.enemies.forEach(e => foes[e] = (foes[e] || 0) + 1);
  const r = t.reward, rew = [r.gold ? `${r.gold} ${ui('crownsW').toLowerCase()}` : '', ...Object.keys(r.mats || {}).map(m => `${r.mats[m]} ${mname(m)}`), ...Object.keys(r.rep || {}).map(f => `+${r.rep[f]} ${L().ui.factions[f]}`)].filter(Boolean).join(' · ');
  const line = (label, v) => `<div style="position:relative;display:flex;gap:8px;align-items:baseline"><span class="lab" style="flex-shrink:0;width:92px;font-size:11px;color:#8A5A1A">${label}</span><span style="font-size:14.5px;line-height:1.35;color:#2B2118">${v}</span></div>`;
  const lvl = threat('th_' + id, t.near);      // the level you will really meet there
  const route = !here && S.known[t.near] ? findRoute(S.place, t.near) : null;
  const cta = quiet ? `<button class="btn-gold" disabled style="opacity:0.55">${esc(ui('threatQuiet', { d: st.until }))}</button>`
    : !here ? (route ? goldBtn(ui('threatTravel', { p: P[t.near].name, n: route.days, d: route.days === 1 ? ui('dayWord') : ui('daysWord') }), 'thgo', 'map') : `<button class="btn-gold" disabled style="opacity:0.55">${ui('askAround')}</button>`)
    : wrongTime ? `<button class="btn-gold" disabled style="opacity:0.55">${esc(ui('threatNight'))}</button>`
    : goldBtn(ui(t.time === 1 ? 'threatGo1' : 'threatGo', { n: t.time }), 'thgo', 'swords');
  const sheet = `<div style="position:relative;display:flex;justify-content:space-between;align-items:flex-end;gap:12px"><div style="display:flex;flex-direction:column;gap:3px;min-width:0"><span class="lab" style="font-size:11px;color:#8E3524">${esc(t.kind)} · ${esc(ui('nearX', { p: P[t.near].name }))}</span><h1 class="h1" style="font-size:24px;color:#231A12">${esc(t.name)}</h1></div>
      <div style="flex-shrink:0;display:flex;flex-direction:column;align-items:flex-end;gap:4px;font-family:var(--sc);font-weight:700;font-size:12px;color:#5A4632"><span style="display:flex;align-items:center;gap:4px">${ico('swords', 14, '#8E3524')}${esc(ui('lvW'))} ${lvl}</span>${st.n ? `<span style="display:flex;align-items:center;gap:4px">${ico('check', 14, '#2E6566')}${esc(ui('threatWins', { n: st.n }))}</span>` : ''}</div></div>
    <p style="position:relative;margin:0;font-size:15px;line-height:1.5;color:#3A2C1E">${esc(t.desc)}</p>
    ${line(ui('threatFoes'), esc(Object.keys(foes).map(e => `${foes[e] > 1 ? foes[e] + ' × ' : ''}${ename(e)}`).join(', ')))}
    ${line(ui('threatReward'), esc(rew))}
    ${t.night ? `<span style="position:relative;font-size:13px;color:#8E3524">${icoIn('moon', 13, '#8E3524')}${esc(ui('threatOnlyNight'))}</span>` : ''}
    <div style="position:relative">${cta}</div>`;
  return { html: sheet, bind: () => { const g = $('#thgo'); if (g) g.onclick = () => { if (here) { VIEW = 'story'; SEL = null; go('w_th_' + id); } else travel(t.near); }; } };
}

// ---------- map: move with your fingers ----------
// The map is a 390 × 520 sheet you can drag and pinch (1× to 3.5×, see data/mapterrain.js). Double-tap to put it back.
// Names and pins keep their size while you zoom. From 'roads' the town pictures and travel days show, from 'detail' the drawings on the land.
// The part under the place card counts as hidden, so you can always pull a place into view.
let MAPT = { x: 0, y: 0, s: 1 }, MAP_DRAGGED = false, MAP_HOME = false;
const ZM = () => (window.MAPART || {}).zoom || { min: 1, max: 2.5, roads: 1.5, detail: 2.2 };
const mapLevel = () => MAPT.s >= ZM().detail ? 'detail' : MAPT.s >= ZM().roads ? 'roads' : 'world';
function mapBox() {
  const wrap = $('.mapwrap'), sheet = $('.mapsheet'), r = wrap.getBoundingClientRect();
  const top = sheet ? sheet.getBoundingClientRect().top - r.top + 14 : r.height;
  return { r, w: r.width, vis: Math.max(120, Math.min(r.height, top || r.height)), base: r.width / 2 - 195 };
}
function clampMap(b) {
  const w = 390 * MAPT.s, h = 520 * MAPT.s, m = 40;
  const L = Math.max(Math.min(0, b.w - w) - m, Math.min(Math.max(0, b.w - w) + m, b.base + MAPT.x));
  MAPT.x = L - b.base;
  MAPT.y = Math.max(Math.min(0, b.vis - h) - m, Math.min(Math.max(0, b.vis - h) + m, MAPT.y));
}
function bindMapGestures(selId) {
  const wrap = $('.mapwrap'), layer = $('#mlayer'); if (!wrap || !layer) return;
  // At rest the map has its real size (--s), so it is drawn sharp. While your fingers move it, that would be slow: then the
  // drawn map is scaled (live) and drawn again when you let go.
  let drawn = 1; const dot = n => { const r = window.devicePixelRatio || 1; return Math.round(n * r) / r; };
  const apply = live => { clampMap(mapBox());
    if (live) { const k = MAPT.s / drawn; layer.style.transform = `translate(${MAPT.x}px,${MAPT.y}px) scale(${k})`; layer.style.setProperty('--inv', String(1 / k)); }
    else { drawn = MAPT.s; layer.style.setProperty('--s', String(drawn)); layer.style.transform = `translate(${dot(MAPT.x)}px,${dot(MAPT.y)}px)`; }
    layer.classList.toggle('live', !!live);
    const lv = mapLevel(); wrap.classList.toggle('z-roads', lv !== 'world'); wrap.classList.toggle('z-detail', lv === 'detail');
    document.querySelectorAll('.mzlvl').forEach(b => { const on = b.dataset.zl === lv; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); };
  const zbtn = (id, f) => { const b = $(id); if (b) b.onclick = e => { e.stopPropagation(); const bx = mapBox(); start = { c: { x: bx.r.left + bx.w / 2, y: bx.r.top + bx.vis / 2 }, t: Object.assign({}, MAPT) }; zoomTo(Math.max(ZM().min, Math.min(ZM().max, MAPT.s * f)), start.c.x, start.c.y, start.c); apply(); }; };
  // Bring the chosen place into view when it is under the place card or off the edge.
  const p = typeof selId === 'string' ? W().places[selId] : selId, b = mapBox();
  if (p && b.w) {
    const py = p.y * MAPT.s + MAPT.y, px = b.base + p.x * MAPT.s + MAPT.x;
    if (py > b.vis - 50 || py < 40) MAPT.y = Math.round(b.vis / 2 - p.y * MAPT.s);
    if (px > b.w - 60 || px < 30) MAPT.x = Math.round(b.w / 2 - b.base - p.x * MAPT.s);
  }
  apply();
  const pts = new Map(); let start = null, moved = 0;
  const centre = () => { const a = [...pts.values()]; return a.length > 1 ? { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) } : { x: a[0].x, y: a[0].y, d: 0 }; };
  const begin = () => { start = { c: centre(), t: Object.assign({}, MAPT) }; };
  const zoomTo = (s, fx, fy, from, c) => {           // keep the spot under the fingers under the fingers
    const bx = mapBox(); const ox = from.x - bx.r.left - bx.base, oy = from.y - bx.r.top;
    const cx = (ox - start.t.x) / start.t.s, cy = (oy - start.t.y) / start.t.s;
    MAPT.s = s; MAPT.x = fx - bx.r.left - bx.base - cx * s; MAPT.y = fy - bx.r.top - cy * s;
  };
  zbtn('#mzin', 1.5); zbtn('#mzout', 1 / 1.5);
  // Tap a level to jump to it; the pin takes you back to where you are, at the 'roads' level.
  const zoomCentre = (s, x, y) => { const bx = mapBox(); MAPT.s = s; MAPT.x = bx.w / 2 - bx.base - x * s; MAPT.y = bx.vis / 2 - y * s; apply(); };
  document.querySelectorAll('.mzlvl').forEach(b => { b.onclick = e => { e.stopPropagation(); const bx = mapBox(); const cx = (bx.w / 2 - bx.base - MAPT.x) / MAPT.s, cy = (bx.vis / 2 - MAPT.y) / MAPT.s;
    zoomCentre({ world: ZM().min, roads: ZM().roads, detail: ZM().detail }[b.dataset.zl], cx, cy); }; });
  const home = $('#mzhome'); if (home) home.onclick = e => { e.stopPropagation(); const p = W().places[S.place]; MAPT = { x: 0, y: 0, s: ZM().roads };
    if (SEL !== 'place:' + S.place) { SEL = 'place:' + S.place; MAP_HOME = true; return mapView(); } zoomCentre(MAPT.s, p.x, p.y); };
  if (MAP_HOME) { MAP_HOME = false; const p = W().places[S.place]; zoomCentre(MAPT.s, p.x, p.y); }
  wrap.onpointerdown = e => { if (e.target.closest('.mzoom')) return; MAP_DRAGGED = false; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) moved = 0; begin(); };
  wrap.onpointermove = e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const now = centre();
    const s = pts.size > 1 && start.c.d ? Math.max(ZM().min, Math.min(ZM().max, start.t.s * now.d / start.c.d)) : start.t.s;
    zoomTo(s, now.x, now.y, start.c);
    moved = Math.max(moved, Math.hypot(now.x - start.c.x, now.y - start.c.y));
    if (moved > 6 && !wrap.hasPointerCapture(e.pointerId)) try { wrap.setPointerCapture(e.pointerId); } catch (err) {}
    apply(true);
  };
  const up = e => { if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); if (moved > 6) MAP_DRAGGED = true; if (pts.size) begin(); else apply(); };
  wrap.onpointerup = up; wrap.onpointercancel = up;
  if (wrap.__click) { wrap.removeEventListener('click', wrap.__click, true); wrap.removeEventListener('wheel', wrap.__wheel); }   // the page is reused
  wrap.__click = e => { if (MAP_DRAGGED) { MAP_DRAGGED = false; e.stopPropagation(); e.preventDefault(); } };
  wrap.addEventListener('click', wrap.__click, true);
  let rest = null;
  wrap.__wheel = e => { e.preventDefault(); clearTimeout(rest); rest = setTimeout(() => apply(), 150); start = { c: { x: e.clientX, y: e.clientY }, t: Object.assign({}, MAPT) };
    zoomTo(Math.max(ZM().min, Math.min(ZM().max, MAPT.s * Math.exp(-e.deltaY * 0.002))), e.clientX, e.clientY, start.c); apply(true); };
  wrap.addEventListener('wheel', wrap.__wheel, { passive: false });
  wrap.ondblclick = e => { if (e.target.closest('.mzoom')) return; MAPT = { x: 0, y: 0, s: 1 }; apply(); };
}
// ---------- trade (phase B2) ----------
// Goods, markets and prices live in data/trade.js. A market's prices follow its "pressure" per good:
// +1 for every crate bought there, −1 for every crate sold. Pressure fades a little each day, stock grows back,
// and now and then a market has news that makes one good cheap or dear.
const T = () => window.TRADE;
const gname = g => (L().goods[g] || [g, ''])[0];
const gdesc = g => (L().goods[g] || ['', ''])[1];
const pickOne = a => a[Math.floor(Math.random() * a.length)];
const today = S_ => S_.time ? S_.time.day : (S_.day || 1);
function ensureTrade(S_) {
  if (!S_.cart) S_.cart = { kind: 'handcart', cap: CV().carts.handcart.cap, goods: {}, cost: {}, orders: [] };   // carts and their upgrades: data/caravan.js
  const c = S_.cart; c.goods = c.goods || {}; c.cost = c.cost || {}; c.orders = c.orders || [];   // older or damaged saves
  S_.markets = S_.markets || {}; S_.seen = S_.seen || {}; S_.offers = S_.offers || {}; S_.stats = S_.stats || {};
  R.factions.forEach(f => { if (S_.rep[f] == null) S_.rep[f] = 0; });
  return S_.cart;
}
function market(place) {
  const M = T().markets[place]; if (!M) return null;
  ensureTrade(S);
  let m = S.markets[place]; const was = m && m.day;
  if (!m) m = S.markets[place] = { day: today(S), p: {}, stock: Object.assign({}, M.makes), ev: null, vol: 0 };
  while (m.day < today(S)) {          // catch up on the days since the last visit
    m.day++;
    for (const g in m.p) { const d = Math.max(1, Math.round(Math.abs(m.p[g]) * 0.25)); m.p[g] = m.p[g] > 0 ? Math.max(0, m.p[g] - d) : Math.min(0, m.p[g] + d); if (!m.p[g]) delete m.p[g]; }
    for (const g in M.makes) m.stock[g] = Math.min(Math.max(M.makes[g], m.stock[g] || 0), (m.stock[g] || 0) + Math.max(1, Math.ceil(M.makes[g] / 4)));
    if (m.ev && m.ev.until <= m.day) m.ev = null;
    const list = T().events[place] || [];
    const can = list.filter(e => !e.req || e.req(S));   // some news only happens while a story runs (req)
    if (!m.ev && can.length && Math.random() < T().eventChance) { const e = pickOne(can); m.ev = { id: e.id, until: m.day + e.days }; }
  }
  if (m.day !== was) save();   // kept at once: opening the game again does not bring other news
  return m;
}
function evOf(place) { const m = market(place); return m && m.ev ? (T().events[place] || []).find(e => e.id === m.ev.id) || null : null; }
function goodFactor(place, g) { const M = T().markets[place]; return M.makes[g] != null ? T().made : M.wants.includes(g) ? T().wanted : 1; }
function midPrice(place, g, extra) {
  const m = market(place), e = evOf(place);
  const mult = Math.max(T().floor, Math.min(T().ceiling, 1 + T().step * ((m.p[g] || 0) + (extra || 0))));
  return T().goods[g].base * goodFactor(place, g) * mult * (e && e.good === g ? e.factor : 1) * modFactor(place, g);
}
// Standing changes in a market that the story makes (TRADE.mods: place, good, factor, when(S), text).
const modsOf = place => (T().mods || []).filter(x => x.place === place && (!x.when || x.when(S)));
const modFactor = (place, g) => modsOf(place).filter(x => x.good === g).reduce((f, x) => f * x.factor, 1);
function repOf(place) { const f = T().markets[place].faction; return f ? (S.rep[f] || 0) : 0; }
function repAdj(place, side) { const r = Math.max(-2, Math.min(4, repOf(place))); const t = (S.crew || []).some(m => m.role === 'trader') || (place === 'ysmund' && S.flags.rurik_harbourmaster) ? CV().traderBonus : 0;
  const t2 = t + (passive(S, 'haggle') || 0) + (T().markets[place].faction === 'merchants' ? passive(S, 'houseHaggle') || 0 : 0) + (side === 'sell' ? passive(S, 'tradeSell') || 0 : 0);
  return side === 'buy' ? (1 - 0.04 * r) * (1 - t2) : (1 + 0.03 * r) * (1 + t2); }
// One crate, after n crates already in the same deal.
function unitPrice(place, g, side, n) {
  const x = midPrice(place, g, side === 'buy' ? (n || 0) : -(n || 0)) * repAdj(place, side);
  if (side === 'buy') return Math.max(1, Math.ceil(x * (1 + T().spread)));
  let sell = Math.max(1, Math.floor(x * (1 - T().spread)));
  // Where a good is made, the market never pays more for a crate than it asked for the crate before it,
  // so buying and selling back in the same place can never make money.
  if (T().markets[place].makes[g] != null) sell = Math.min(sell, unitPrice(place, g, 'buy', -(n || 0) - 1) - 1);
  return Math.max(1, sell);
}
function dealTotal(place, g, side, qty) { let t = 0; for (let i = 0; i < qty; i++) t += unitPrice(place, g, side, i); return t; }
function cartUsed() { const c = ensureTrade(S); return Object.values(c.goods).reduce((a, b) => a + b, 0) + c.orders.reduce((a, o) => a + o.qty, 0); }
const tradeClosed = place => !T().markets[place] || repOf(place) <= T().hostile;
const goodAllowed = (place, g) => { const n = (T().markets[place].need || {})[g]; return !n || n(S); };
function remember(place) {
  const M = T().markets[place], p = {};
  for (const g in T().goods) p[g] = { buy: M.makes[g] != null ? unitPrice(place, g, 'buy', 0) : null, sell: unitPrice(place, g, 'sell', 0) };
  const e = evOf(place);
  S.seen[place] = { day: today(S), p, ev: e ? e.id : null };
}
function bestElsewhere(g, side, here) {
  let best = null;
  for (const p in S.seen || {}) {
    if (p === here) continue; const v = (S.seen[p].p[g] || {})[side]; if (v == null) continue;
    if (!best || (side === 'sell' ? v > best.v : v < best.v)) best = { p, v, day: S.seen[p].day };
  }
  return best;
}
function buyGoods(place, g, qty) {
  const m = market(place), c = ensureTrade(S);
  qty = Math.min(qty, m.stock[g] || 0, capNow() - cartUsed());
  if (qty <= 0 || !goodAllowed(place, g) || tradeClosed(place)) return 0;
  const total = dealTotal(place, g, 'buy', qty); if (total > S.gold) return 0;
  S.gold -= total;
  const had = c.goods[g] || 0;
  c.cost[g] = Math.round(((c.cost[g] || 0) * had + total) / (had + qty) * 10) / 10;
  c.goods[g] = had + qty; m.stock[g] -= qty; m.p[g] = (m.p[g] || 0) + qty;
  S.stats = S.stats || {}; S.stats.deals = (S.stats.deals || 0) + 1;
  remember(place); return total;
}
// Winning a friend: +1 with a faction (up to Friendly), and its rival trusts you a little less.
let REPNOTE = [];
function befriend(f) {
  if (!f || (S.rep[f] || 0) >= 2) return;
  S.rep[f] = (S.rep[f] || 0) + 1; REPNOTE.push([f, 1]);
  const r = passive(S, 'noRival') ? null : T().rivals[f];
  if (r && (S.rep[r] || 0) > T().rivalFloor) { S.rep[r] = (S.rep[r] || 0) - 1; REPNOTE.push([r, -1]); }
}
const repNoteText = () => REPNOTE.map(([f, d]) => `${d > 0 ? '+' : '−'}1 ${L().ui.factions[f].replace(/^The /, '')}`).join(', ');
function sellGoods(place, g, qty) {
  const m = market(place), c = ensureTrade(S);
  qty = Math.min(qty, c.goods[g] || 0); if (qty <= 0 || tradeClosed(place)) return 0;
  const total = dealTotal(place, g, 'sell', qty);
  const profit = total - Math.round((c.cost[g] || 0) * qty);
  S.gold += total;
  c.goods[g] -= qty; if (!c.goods[g]) { delete c.goods[g]; delete c.cost[g]; }
  m.p[g] = (m.p[g] || 0) - qty; if (m.stock[g] != null) m.stock[g] += qty;
  S.stats.tradeProfit = (S.stats.tradeProfit || 0) + profit; S.stats.deals = (S.stats.deals || 0) + 1;
  if (profit > 0) { S.tradeXp = (S.tradeXp || 0) + profit; const n = Math.floor(S.tradeXp / T().xpPerProfit); if (n) { S.tradeXp -= n * T().xpPerProfit; addXp(S, n); } }
  const f = T().markets[place].faction;            // steady trade makes friends, up to Friendly
  m.vol = (m.vol || 0) + total;
  while (f && m.vol >= 80) { m.vol -= 80; befriend(f); }
  if (S.crew && S.crew.length) checkGoals();
  remember(place); return total;
}
// Delivery jobs: someone gives you crates to carry to another market and pays when they arrive.
function offerAt(place) {
  ensureTrade(S); const O = T().orders; let o = S.offers[place];
  if (o && (o.until < today(S) || (o.taken && o.day < today(S)))) o = null;
  if (o && o.taken) return o;                  // one job per market per day
  if (!o) {
    const makes = Object.keys(T().markets[place].makes).filter(g => goodAllowed(place, g));
    const dests = Object.keys(T().markets).filter(p => p !== place && S.known && S.known[p] && findRoute(place, p));
    if (!makes.length || !dests.length) return null;
    const pairs = []; makes.forEach(g => dests.forEach(p => { if (T().markets[p].wants.includes(g)) pairs.push([g, p]); }));
    const [g, to] = pairs.length ? pickOne(pairs) : [pickOne(makes), pickOne(dests)];
    const days = findRoute(place, to).days, qty = 2 + Math.floor(Math.random() * 3);
    o = S.offers[place] = { id: place + today(S) + Math.floor(Math.random() * 1e4), day: today(S), from: place, to, good: g, qty, days,
      pay: days * O.perDay + qty * O.perCrate, due: today(S) + days * 2 + 2, until: today(S) + 2, who: pickOne(O.who[place]) }; save();
  }
  return o;
}
function takeOrder(place) {
  const o = offerAt(place); if (!o || o.taken || o.qty > capNow() - cartUsed()) return false;
  o.taken = true; S.cart.orders.push(Object.assign({}, o, { taken: undefined })); remember(place); return true;
}
function deliverOrder(i) {
  const o = S.cart.orders[i]; if (!o || o.to !== S.place) return 0;
  const late = today(S) > o.due, pay = late ? Math.floor(o.pay / 2) : o.pay, f = T().markets[o.from].faction;
  S.gold += pay; S.cart.orders.splice(i, 1);
  if (late) { if (f) S.rep[f] = (S.rep[f] || 0) + T().orders.lateRep; }
  else { befriend(f); addXp(S, T().orders.xp); }
  S.stats.orders = (S.stats.orders || 0) + 1; return pay;
}
// For story files: losing crates on the road, a bigger cart.
H.cargo = S_ => { const c = ensureTrade(S_); return Object.values(c.goods).reduce((a, b) => a + b, 0); };
H.loseCargo = (S_, n) => { const c = ensureTrade(S_), lost = [];
  for (let i = 0; i < n; i++) { const gs = Object.keys(c.goods); if (!gs.length) break; const g = pickOne(gs); c.goods[g]--; if (!c.goods[g]) { delete c.goods[g]; delete c.cost[g]; } lost.push(gname(g)); }
  return lost.join(', ') || ui('nothing'); };
H.tradeClosed = (S_, place) => tradeClosed(place);
H.trade = { market, unitPrice, dealTotal, buy: buyGoods, sell: sellGoods, cartUsed, offerAt, takeOrder, deliver: deliverOrder, remember, evOf, ensure: () => ensureTrade(S) };

// ---------- market screen ----------
let mktTab = 'buy', BASKET = {}, DEAL = '', SUPSIDE = 'buy';
// What a loose material fetches at a market (crafting.js: matSale).
const matSalePrice = m => { const MS = CR().matSale; let v = MS.rare[m] || 0; if (!v) for (const p in CR().supplies) v = Math.max(v, CR().supplies[p][m] || 0); return Math.max(1, Math.floor((v || MS.other) * MS.share * (1 + (passive(S, 'matSale') || 0)))); };
function goodPic(g, size) { const src = (window.IMAGES || {})[T().goods[g].img]; return src ? `<img src="${esc(src)}" alt="" style="width:86%;height:86%;object-fit:contain">` : ico(T().goods[g].icon, size || 22, '#EDE3CC'); }
function marketView() {
  if (passive(S, 'contacts')) Object.keys(T().markets).filter(p => S.known[p]).forEach(remember);   // word from every town
  const place = S.place, M = T().markets[place];
  if (!M) { VIEW = 'story'; return render(); }
  SCREEN = 'market:' + mktTab; VIEW = 'market';
  const m = market(place), c = ensureTrade(S); remember(place);
  const side = mktTab === 'sell' ? 'sell' : 'buy', used = cartUsed();
  const goods = mktTab === 'buy' ? Object.keys(M.makes) : mktTab === 'sell' ? Object.keys(c.goods) : [];
  const basketN = Object.values(BASKET).reduce((a, b) => a + b, 0);
  const SUP = (window.CRAFT && S.flags.craft_open && CR().supplies[place]) || {};
  const total = mktTab === 'supplies' ? Object.keys(BASKET).reduce((t, m) => t + (SUPSIDE === 'sell' ? matSalePrice(m) : SUP[m]) * BASKET[m], 0) : Object.keys(BASKET).reduce((t, g) => t + dealTotal(place, g, side, BASKET[g]), 0);
  const coinI = (size, col) => ico('coin', size, col || '#8A5A1A');
  const fac = M.faction, rep = repOf(place);
  const row = g => {
    const q = BASKET[g] || 0, price = unitPrice(place, g, side, q), allowed = side === 'sell' || goodAllowed(place, g);
    const free = capNow() - used - basketN;
    const canMore = side === 'buy' ? allowed && q < (m.stock[g] || 0) && free > 0 && S.gold >= total + price : q < (c.goods[g] || 0);
    let line, col = '#6A5440', arrow = '';
    if (!allowed) { line = ui('friendsOnly'); col = '#8E3524'; }
    else if (side === 'buy') { const b = bestElsewhere(g, 'sell', place);
      if (b && b.v > price) { line = ui('fetchesIn', { n: b.v, p: W().places[b.p].name }); col = '#2E6566'; arrow = 'down'; }
      else if (b) line = ui('fetchesIn', { n: b.v, p: W().places[b.p].name });
      else line = ui('noBuyerKnown'); }
    else { const cost = c.cost[g]; if (cost) { const d = price - Math.round(cost); line = ui('boughtFor', { n: Math.round(cost), d: (d >= 0 ? '+' : '−') + Math.abs(d) }); col = d >= 0 ? '#2E6566' : '#8E3524'; arrow = d >= 0 ? 'up' : 'down'; } else line = ui('noCostKnown'); }
    const ev = evOf(place), hot = ev && ev.good === g;
    const sub = side === 'buy' ? ((m.stock[g] || 0) ? ui('inStock', { n: m.stock[g] }) : ui('soldOut')) : ui('inCart', { n: c.goods[g] });
    const tags = [M.wants.includes(g) && side === 'sell' ? `<span class="mtag">${ui('wantedHere')}</span>` : '', hot ? `<span class="mtag hot">${ui('inTheNews')}</span>` : ''].join('');
    return `<div class="mrow"><button class="mgood" data-sel="good:${g}" aria-label="${esc(gname(g))}" style="border-color:${M.wants.includes(g) ? '#E0A040' : '#5E9A9B'}${SEL === 'good:' + g ? ';outline:2px solid #231A12;outline-offset:2px' : ''}">${goodPic(g)}</button>
      <span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:1px"><span style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><span style="font-family:var(--fell);font-size:17px;line-height:1.1;color:#231A12">${esc(gname(g))}</span>${tags}</span>
        <span style="display:flex;align-items:center;gap:4px;font-size:12.5px;color:${col}">${arrow ? ico(arrow, 14, col, 2) : ''}${esc(line)}</span><span style="font-size:12px;color:#6A5440">${esc(sub)}</span></span>
      <span style="flex-shrink:0;display:flex;flex-direction:column;align-items:flex-end;gap:4px"><span class="mprice">${coinI(14)}${price}</span>
        <span class="mstep"><button data-mq="${g}" data-d="-1" aria-label="${ui('less')} ${esc(gname(g))}" ${q ? '' : 'disabled'}>${ico('minus', 14, '#8A5A1A')}</button><span class="mqty">${q}</span><button class="mplus" data-mq="${g}" data-d="1" aria-label="${ui('more')} ${esc(gname(g))}" ${canMore ? '' : 'disabled'}>${ico('plus', 14, '#F2C46E')}</button></span></span></div>`;
  };
  let tip = '';
  if (SEL && SEL.startsWith('good:')) { const g = SEL.slice(5);
    const makers = Object.keys(T().markets).filter(p => T().markets[p].makes[g] != null).map(p => W().places[p].name);
    const wanters = Object.keys(T().markets).filter(p => T().markets[p].wants.includes(g)).map(p => W().places[p].name);
    tip = tipCard(`${tipLab(ui('goodsW'))}${tipName(esc(gname(g)))}${tipText(esc(gdesc(g)))}${tipText(`${ui('madeIn')}: ${esc(makers.join(', ') || '—')}<br>${ui('wantedIn')}: ${esc(wanters.join(', ') || '—')}`)}`, gname(g)); }
  let body;
  const supRow = m => { const q = BASKET[m] || 0, room = (() => { const T_ = JSON.parse(JSON.stringify({ mats: S.mats || {}, condUntil: {}, recipes: {} })); for (const k in BASKET) giveMat(T_, k, BASKET[k]); return giveMat(T_, m, 1); })();
    const canMore = room && S.gold >= total + SUP[m];
    return `<div class="mrow"><button type="button" class="mgood" data-info="mat:${m}" aria-label="${esc(mname(m))}" style="border-color:#A9894E">${matPic(m, 22)}</button>
      <span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:1px"><span style="font-family:var(--fell);font-size:17px;line-height:1.1;color:#231A12">${esc(mname(m))}</span><span style="font-size:12.5px;color:#6A5440">${esc(ui('inBag', { n: H.mat(S, m) }))}</span></span>
      <span style="flex-shrink:0;display:flex;flex-direction:column;align-items:flex-end;gap:4px"><span class="mprice">${coinI(14)}${SUP[m]}</span>
        <span class="mstep"><button data-mq="${m}" data-d="-1" aria-label="${ui('less')} ${esc(mname(m))}" ${q ? '' : 'disabled'}>${ico('minus', 14, '#8A5A1A')}</button><span class="mqty">${q}</span><button class="mplus" data-mq="${m}" data-d="1" aria-label="${ui('more')} ${esc(mname(m))}" ${canMore ? '' : 'disabled'}>${ico('plus', 14, '#F2C46E')}</button></span></span></div>`; };
  // Selling loose materials: everything in your bag, at half what it is worth (matSalePrice).
  const sellRow = m => { const q = BASKET[m] || 0, have = H.mat(S, m);
    return `<div class="mrow"><button type="button" class="mgood" data-info="mat:${m}" aria-label="${esc(mname(m))}" style="border-color:#A9894E">${matPic(m, 22)}</button>
      <span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:1px"><span style="font-family:var(--fell);font-size:17px;line-height:1.1;color:#231A12">${esc(mname(m))}</span><span style="font-size:12.5px;color:#6A5440">${esc(ui('inBag', { n: have }))}</span></span>
      <span style="flex-shrink:0;display:flex;flex-direction:column;align-items:flex-end;gap:4px"><span class="mprice">${coinI(14)}${matSalePrice(m)}</span>
        <span class="mstep"><button data-mq="${m}" data-d="-1" aria-label="${ui('less')} ${esc(mname(m))}" ${q ? '' : 'disabled'}>${ico('minus', 14, '#8A5A1A')}</button><span class="mqty">${q}</span><button class="mplus" data-mq="${m}" data-d="1" aria-label="${ui('more')} ${esc(mname(m))}" ${q < have ? '' : 'disabled'}>${ico('plus', 14, '#F2C46E')}</button></span></span></div>`; };
  if (mktTab === 'supplies' && SUPSIDE === 'sell') {
    const ms = Object.keys(CR().mats).filter(m => H.mat(S, m) > 0);
    body = `${parchment(`<div style="position:relative;display:flex;flex-direction:column"><div class="supside" style="display:flex;gap:6px;padding-top:10px"><button data-supside="buy" class="btn-dark" style="flex:1;min-height:34px">${ui('buy')}</button><button data-supside="sell" class="btn-gold" style="flex:1;min-height:34px">${ui('sell')}</button></div><span style="padding-top:10px;font-size:13.5px;line-height:1.4;color:#5A4632;font-style:italic">${ui('suppliesSellHelp')}</span>${ms.map(sellRow).join('') || `<p class="mempty" style="color:#5A4632">${ui('bagEmpty')}</p>`}
        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:10px"><span class="lab" style="font-size:11px;color:#8A5A1A">${ui('totalPieces', { n: basketN })}</span><span style="display:flex;align-items:center;gap:4px;font-family:var(--fell);font-size:22px;color:#231A12">${coinI(18)}${total}</span></div></div>`, 'padding:4px 14px 12px')}
      <button class="btn-gold" id="mktok" ${basketN ? '' : 'disabled style="opacity:0.55"'}>${ico('coin', 18, '#1B1208')}${basketN ? ui('sellFor', { n: total }) : ui('pickToSell')}</button>`;
  } else if (mktTab === 'supplies') {
    const ms = Object.keys(SUP);
    body = `${parchment(`<div style="position:relative;display:flex;flex-direction:column"><div class="supside" style="display:flex;gap:6px;padding-top:10px"><button data-supside="buy" class="btn-gold" style="flex:1;min-height:34px">${ui('buy')}</button><button data-supside="sell" class="btn-dark" style="flex:1;min-height:34px">${ui('sell')}</button></div><span style="padding-top:10px;font-size:13.5px;line-height:1.4;color:#5A4632;font-style:italic">${ui('suppliesHelp')}</span>${ms.map(supRow).join('')}
        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:10px"><span class="lab" style="font-size:11px;color:#8A5A1A">${ui('totalPieces', { n: basketN })}</span><span style="display:flex;align-items:center;gap:4px;font-family:var(--fell);font-size:22px;color:#231A12">${coinI(18)}${total}</span></div></div>`, 'padding:4px 14px 12px')}
      <button class="btn-gold" id="mktok" ${basketN && total <= S.gold ? '' : 'disabled style="opacity:0.55"'}>${ico('coin', 18, '#1B1208')}${basketN ? ui('buyFor', { n: total }) : ui('pickToBuy')}</button>`;
  } else if (mktTab === 'orders') {
    const o = offerAt(place), mine = c.orders;
    const offerCard = o && !o.taken ? parchment(`<div style="position:relative;display:flex;flex-direction:column;gap:6px">${tipLab(ui('jobOffer'))}
        <span style="font-family:var(--fell);font-size:19px;line-height:1.15;color:#231A12">${esc(ui('carryX', { n: o.qty, g: gname(o.good), p: W().places[o.to].name }))}</span>
        <span style="font-size:14px;line-height:1.4;color:#5A4632">${esc(ui('jobFrom', { w: o.who, n: o.pay, d: o.due, t: o.days === 1 ? ui('oneDayW') : ui('daysN', { n: o.days }) }))}</span>
        <div style="margin-top:4px"><button class="btn-dark" id="takejob" ${o.qty > capNow() - used ? 'disabled style="opacity:0.5"' : ''}>${o.qty > capNow() - used ? ui('noRoom') : ui('takeJob')}</button></div></div>`, 'padding:12px 14px')
      : `<p class="mempty">${ui('noJobs')}</p>`;
    const mineHtml = mine.length ? mine.map((x, i) => { const here = x.to === place, late = today(S) > x.due;
      return `<div class="mjob"><span style="flex-grow:1;display:flex;flex-direction:column;gap:2px"><span style="font-family:var(--fell);font-size:16px;color:#F3EBDA">${esc(ui('carryX', { n: x.qty, g: gname(x.good), p: W().places[x.to].name }))}</span><span style="font-size:13px;color:${late ? '#F0A592' : '#9FB0BC'}">${esc(late ? ui('jobLate', { n: Math.floor(x.pay / 2) }) : ui('jobDue', { d: x.due, n: x.pay }))}</span></span>${here ? `<button class="btn-gold" style="min-height:40px;width:auto;padding:0 14px" data-deliver="${i}">${ico('check', 16, '#1B1208')}${ui('deliver')}</button>` : ''}</div>`; }).join('') : `<p class="mempty" style="color:#7D8C97">${ui('noOrders')}</p>`;
    body = `${offerCard}${section(ui('yourOrders'), mineHtml)}`;
  } else {
    const empty = mktTab === 'sell' && !goods.length ? `<p class="mempty" style="color:#5A4632">${esc(ui('cartEmpty', { g: M.wants.map(gname).join(', ') }))}</p>` : '';
    // Many crates of one good: every crate moves the price (trade.js: step). Say so, once it starts to bite.
    const many = Object.keys(BASKET).some(g => BASKET[g] >= 4);
    const mix = many ? `<p class="mempty" style="color:#5A4632;font-style:italic">${esc(ui(side === 'buy' ? 'mixBuy' : 'mixSell', { n: Math.round(T().step * 100) }))}</p>` : '';
    body = `<div style="position:relative">${parchment(`<div style="position:relative;display:flex;flex-direction:column">${goods.map(row).join('')}${empty}${mix}
        ${goods.length ? `<div style="display:flex;justify-content:space-between;align-items:center;padding-top:10px"><span class="lab" style="font-size:11px;color:#8A5A1A">${ui(basketN === 1 ? 'totalOne' : 'totalN', { n: basketN })}</span><span style="display:flex;align-items:center;gap:4px;font-family:var(--fell);font-size:22px;color:#231A12">${coinI(18)}${total}</span></div>` : ''}</div>`, 'padding:4px 14px 12px')}${tip}</div>
      ${goods.length ? `<button class="btn-gold" id="mktok" ${basketN && (side === 'sell' || total <= S.gold) ? '' : 'disabled style="opacity:0.55"'}>${ico('coin', 18, '#1B1208')}${basketN ? ui(side === 'buy' ? 'buyFor' : 'sellFor', { n: total }) : ui(side === 'buy' ? 'pickToBuy' : 'pickToSell')}</button>` : ''}`;
  }
  const ev = evOf(place);
  const standing = modsOf(place).filter(x => x.text).map(x => `<div class="mnews">${ico('flag', 18, '#A9D6D2')}<span style="display:flex;flex-direction:column;gap:2px"><span class="lab" style="font-size:10px;color:#A9D6D2">${ui('marketStanding')}</span><span style="font-size:14px;line-height:1.35;color:#E7ECEF">${esc(x.text)}</span></span></div>`).join('');
  const news = standing + (ev ? `<div class="mnews">${ico('flag', 18, '#F2C46E')}<span style="display:flex;flex-direction:column;gap:2px"><span class="lab" style="font-size:10px;color:#F2C46E">${ui('marketNews')}</span><span style="font-size:14px;line-height:1.35;color:#E7ECEF">${esc(ev.text)}</span></span></div>` : '');
  const pend = side === 'buy' && mktTab === 'buy' ? basketN : 0;
  $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:10px">${coach('market')}
      <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:10px"><div style="display:flex;flex-direction:column;gap:2px;min-width:0"><span class="lab" style="font-size:11px;color:#C9A56A">${esc(W().places[place].name)}</span><h1 class="h1" style="font-size:28px;color:#F3EBDA">${esc(M.name)}</h1></div>
        ${fac ? darkChip(`${ui('repShort', { f: L().ui.factions[fac].replace(/^The /, ''), r: repLabel(rep) })}`, '#B9C6CF', 'rgba(14,19,26,0.6)', '#3A4856', 'talk', 11) : ''}</div>
      ${fac && T().rivals[fac] && metFactions().includes(T().rivals[fac]) ? `<span style="margin-top:-4px;font-size:13px;line-height:1.35;color:#9FB0BC;font-style:italic">${esc(ui('rivalNote', { f: L().ui.factions[T().rivals[fac]] }))}</span>` : ''}
      ${DEAL ? `<div class="mdeal">${ico('check', 16, '#A9D6D2')}<span>${esc(DEAL)}</span></div>` : ''}${news}
      ${tabs([['buy', ui('buy')], ['sell', ui('sell'), Object.keys(c.goods).length || null], ['orders', ui('orders'), c.orders.length || null], ...(Object.keys(SUP).length ? [['supplies', ui('supplies')]] : [])], mktTab, 'mtab')}
      <div style="display:flex;align-items:center;gap:8px">${ico('cart', 16, '#A9D6D2')}<span class="lab" style="font-size:11px;color:#A9D6D2">${ui('cargoN', { a: used, p: pend ? ' + ' + pend : '', b: capNow(), k: ui('cart_' + c.kind) + (c.cond === 'damaged' ? ' (' + ui('damaged').toLowerCase() + ')' : '') })}</span><span style="flex-grow:1;height:8px;border-radius:4px;background:#26313B;overflow:hidden;display:flex"><span style="width:${used / capNow() * 100}%;background:#5E9A9B"></span><span style="width:${pend / capNow() * 100}%;background:repeating-linear-gradient(45deg,#E0A040 0 3px,#B8752A 3px 6px)"></span></span></div>
      ${body}
      <button class="btn-dark" id="mktleave" style="width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;gap:8px">${ico('goback', 16, '#B9C6CF')}${ui('leaveMarket')}</button></main>${nav()}`, 'radial-gradient(ellipse at 50% 20%,#1E2A35 0%,#141A22 60%)');
  document.querySelectorAll('[data-mtab]').forEach(b => b.onclick = () => { mktTab = b.dataset.mtab; BASKET = {}; SEL = null; DEAL = ''; marketView(); });
  document.querySelectorAll('[data-supside]').forEach(b => b.onclick = () => { SUPSIDE = b.dataset.supside; BASKET = {}; DEAL = ''; marketView(); });
  document.querySelectorAll('[data-mq]').forEach(b => b.onclick = () => { const g = b.dataset.mq; BASKET[g] = Math.max(0, (BASKET[g] || 0) + Number(b.dataset.d)); if (!BASKET[g]) delete BASKET[g]; DEAL = ''; marketView(); });
  const ok = $('#mktok'); if (ok) ok.onclick = () => {
    let n = 0, sum = 0; const names = []; REPNOTE = [];
    if (mktTab === 'supplies' && SUPSIDE === 'sell') { for (const m in BASKET) { const q = Math.min(BASKET[m], H.mat(S, m)); if (q) { takeMat(S, m, q); const t = matSalePrice(m) * q; S.gold += t; n += q; sum += t; names.push(`${q} ${mname(m)}`); } }
      BASKET = {}; DEAL = n ? ui('soldDeal', { g: names.join(', '), n: sum }) : ''; save(); return marketView(); }
    if (mktTab === 'supplies') { for (const m in BASKET) { const got = giveMat(S, m, BASKET[m]); if (got) { S.gold -= SUP[m] * got; n += got; sum += SUP[m] * got; names.push(`${got} ${mname(m)}`); } }
      BASKET = {}; DEAL = n ? ui('boughtDeal', { g: names.join(', '), n: sum }) : ''; save(); return marketView(); }
    for (const g in BASKET) { const q = BASKET[g], t = side === 'buy' ? buyGoods(place, g, q) : sellGoods(place, g, q); if (t) { n += q; sum += t; names.push(`${q} ${gname(g)}`); } }
    BASKET = {}; DEAL = n ? ui(side === 'buy' ? 'boughtDeal' : 'soldDeal', { g: names.join(', '), n: sum }) + (REPNOTE.length ? ' ' + repNoteText() + '.' : '') : '';
    save(); levelGate(marketView);
  };
  const tj = $('#takejob'); if (tj) tj.onclick = () => { if (takeOrder(place)) DEAL = ui('jobTaken'); save(); marketView(); };
  document.querySelectorAll('[data-deliver]').forEach(b => b.onclick = () => { REPNOTE = []; const pay = deliverOrder(Number(b.dataset.deliver)); if (pay) DEAL = ui('delivered', { n: pay }) + (REPNOTE.length ? ' ' + repNoteText() + '.' : ''); save(); levelGate(marketView); });
  $('#mktleave').onclick = () => { BASKET = {}; DEAL = ''; SEL = null; VIEW = 'story'; render(); };
  bindSel(marketView); bindChrome();
}
function openMarket() { mktTab = 'buy'; BASKET = {}; DEAL = ''; SEL = null; marketView(); save(); }

// ---------- gathering, cooking and crafting (phase B3) ----------
// Materials, recipes and stations live in data/crafting.js. Materials have their own bag; what you make goes
// in your Pack. Recipes are learned in the story (bought, taught, tasted, found), by taking an item apart, or
// by experimenting at a station.
const CR = () => window.CRAFT;
// The craft quest (data/story/living-off-the-land.js, q_craft) finishes by itself when all its steps are done.
function craftQuestCheck(S_) {
  const q = ((window.CHAPTERS.world || {}).quests || {}).q_craft;
  if (!q || (S_.quests || {}).q_craft !== 'active' || !q.steps.every(st => st[1](S_))) return '';
  H.quest(S_, 'q_craft', 'done'); if (q.done) q.done(S_);
  return q.doneText || '';
}
const mname = m => (L().mats[m] || [m, ''])[0];
const mdesc = m => (L().mats[m] || ['', ''])[1];
function ensureCraft(S_) {
  S_.mats = S_.mats || {}; S_.condUntil = S_.condUntil || {};
  if (!S_.recipes) { S_.recipes = {}; [S_.cls, S_.bg].forEach(k => (CR().start[k] || []).forEach(r => { S_.recipes[r] = 1; })); }
  return S_;
}
const bagSlots = S_ => Object.values(ensureCraft(S_).mats).reduce((n, v) => n + Math.ceil(v / CR().bag.stack), 0);
function giveMat(S_, m, n) {          // as many as fit in the bag; returns how many went in
  ensureCraft(S_); let got = 0;
  for (let i = 0; i < n; i++) { const have = S_.mats[m] || 0; if (have % CR().bag.stack === 0 && bagSlots(S_) >= CR().bag.slots) break; S_.mats[m] = have + 1; got++; }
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
const madeOf = R_ => R_.makes ? 'item:' + R_.makes : R_.crate ? 'good:' + R_.crate : null;   // what a recipe gives, to tap on
const recipeName = r => { const R_ = CR().recipes[r]; return R_.makes ? iname(R_.makes) : R_.crate ? ui('crateOf', { g: gname(R_.crate) }) : (L().ui['fx_' + R_.fx] || r); };
const listMats = got => got.map(([m, n]) => `${n} ${mname(m)}`).join(', ');
function addMats(S_, picks) { const got = {}; picks.forEach(m => { if (giveMat(S_, m, 1)) got[m] = (got[m] || 0) + 1; }); return Object.entries(got); }
H.giveMat = giveMat; H.takeMat = takeMat; H.mat = (S_, m) => (ensureCraft(S_).mats[m] || 0);
H.knows = knows; H.learn = learnRecipe; H.recipeName = r => recipeName(r);
H.unknownRecipe = (S_, list) => { const u = list.filter(r => !knows(S_, r)); return u.length ? pickOne(u) : null; };
// Gathering on purpose: ok gives three of the usual and a chance of something rare; a miss still gives one.
H.gather = (S_, place, ok) => {
  const G = CR().gather[place]; const picks = [];
  const n = ok ? 3 : 1; for (let i = 0; i < n; i++) picks.push(pickOne(G.common));
  if (ok && (S_.items.hunters_snare || 0) > 0) picks.push(pickOne(G.common));
  if (ok && (S_.crew || []).some(m => m.role === 'gatherer')) picks.push(pickOne(G.common));
  if (ok && S_.perks && passive(S_, 'forage')) picks.push(pickOne(G.common));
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
  if (it.cures) delete S.conditions[it.cures];
  if (it.cond) { if (it.days) H.addTimed(S, it.cond, it.days); else H.addCondition(S, it.cond); }
  if (it.cures && it.cond === 'warm') delete S.conditions.frostbitten;
  if (it.food) { S.flags.craft_ate = true; if (S.crew) moodAll(CV().mood.meal + (it.crewMood || 0)); }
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
H.shopCost = shopCost; H.startFight = k => startFight(k); H.hitEnemy = (i, d) => damage(S.fight.enemies[i], d);   // for tests and tools
H.skill = (S_, k) => skill(S_, k);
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
let CR_ST = null, CR_SEL = null, CR_EXP = [], CR_MSG = '', CR_FROM = 'craft';
function stationsHere() {
  const list = (CR().placeStations[S.place] || ['campfire']).filter(st => st !== 'runestone' || S.flags.spire_done || S.cls === 'mage');   // a Mage can read the old stones without the Spire
  if (S.cls === 'alchemist' && !list.includes('alchemy')) list.push('alchemy');
  return list;
}
// ---------- craft levels ----------
function craftXp(craft) { S.craftXp = S.craftXp || {}; return S.craftXp[craft] || 0; }
function craftLevel(craft, xp) { const at = CR().levels.at; xp = xp != null ? xp : craftXp(craft); let l = 1; at.forEach((n, i) => { if (xp >= n) l = i + 1; }); return l; }
const craftBonusOf = craft => CR().levels.bonusAt.filter(l => craftLevel(craft) >= l).length;
const levelLocked = r => (CR().recipes[r].level || 0) > craftLevel(CR().recipes[r].craft);
H.craftLevel = (S_, c) => craftLevel(c); H.craftXp = (S_, c) => craftXp(c);
function missingFor(r) { const R_ = CR().recipes[r]; return Object.keys(R_.needs).filter(m => H.mat(S, m) < R_.needs[m]).map(m => [m, R_.needs[m] - H.mat(S, m)]); }
function whereToGet(m) {
  const P = W().places, out = [];
  for (const p in CR().gather) if (CR().gather[p].common.includes(m) || CR().gather[p].rare.includes(m)) out.push(ui('gatherAt', { p: P[p].name }));
  for (const p in CR().supplies) if (CR().supplies[p][m] != null) out.push(ui('buyAt', { p: P[p].name }));
  if (Object.values(CR().roads).some(l => l.includes(m))) out.push(ui('onTheRoad'));
  const t = out.slice(0, 2).join(ui('orWord'));
  return t.charAt(0).toUpperCase() + t.slice(1);
}
function craftView() {
  ensureCraft(S); SCREEN = 'craft'; VIEW = 'craft';
  const sts = stationsHere(); if (!sts.includes(CR_ST)) CR_ST = sts[0];
  const craft = CR().stations[CR_ST].craft;
  const known = Object.keys(CR().recipes).filter(r => CR().recipes[r].craft === craft && knows(S, r));
  if (CR_SEL !== 'exp' && !known.includes(CR_SEL)) CR_SEL = known[0] || 'exp';
  const box = (icon, short, label, sub, col, ref) => `<button type="button" class="cbox" data-info="${ref}"><span class="cslot" style="${short ? 'border:1.5px dashed #B04A34' : ''}">${icon}</span><span style="font-size:13px;line-height:1.2;text-align:center;color:#E7ECEF">${esc(label)}</span>${sub ? `<span style="font-family:var(--sc);font-weight:800;font-size:12px;color:${col}">${sub}</span>` : ''}</button>`;
  const matIco = matPic;
  const stTabs = `<div style="display:flex;gap:8px">${sts.map(st => { const on = st === CR_ST; return `<button class="cstation ${on ? 'on' : ''}" data-st="${st}" aria-pressed="${on}">${ico(CR().stations[st].icon, 22, on ? '#F2C46E' : '#9FB0BC')}<span>${ui('st_' + st)}</span></button>`; }).join('')}</div>`;
  const chips = `<div style="display:flex;gap:6px;flex-wrap:wrap">${known.map(r => `<button class="filt ${CR_SEL === r ? 'on' : ''}" data-rc="${r}">${esc(recipeName(r))}</button>`).join('')}<button class="filt ${CR_SEL === 'exp' ? 'on' : ''}" data-rc="exp">${ico('eye', 14, CR_SEL === 'exp' ? '#1B1208' : '#B9C6CF')} ${ui('experiment')}</button></div>`;
  let card, hint = '', btn;
  const bonusNote = S.craftBonus && CR_SEL !== 'exp' ? `<div class="chint" style="color:#F2C46E">${ico('star', 16, '#F2C46E')}<span>${esc(ui('craftBonusNote', { n: S.craftBonus }))}</span></div>` : '';
  const homeNote = CR_SEL !== 'exp' && isHome(CR_SEL) ? `<div class="chint" style="color:#A9D6D2">${ico('star', 16, '#A9D6D2')}<span>${esc(ui('homeCraftNote', { s: sname(craftSkill(CR_SEL)) }) + (homeBonus(CR_SEL) ? ' ' + ui('homeCraftPerk', { p: passiveFrom(S, 'homeCraft').join(', ') }) : ''))}</span></div>` : '';
  if (CR_SEL === 'exp') {
    const mine = Object.keys(S.mats).filter(m => S.mats[m] > 0);
    card = `<div class="ccard"><span class="lab" style="font-size:11px;color:#C9A56A">${ui('experimentAt', { s: ui('st_' + CR_ST) })}</span>
      <span style="font-size:14px;line-height:1.4;color:#B9C6CF;text-align:center">${ui('experimentHelp')}</span>
      <div style="display:flex;justify-content:center;gap:4px;min-height:60px">${CR_EXP.length ? CR_EXP.map(m => box(matIco(m), false, mname(m), '', '', 'mat:' + m)).join('') : `<span style="align-self:center;font-size:14px;font-style:italic;color:#7D8C97">${ui('pickMats')}</span>`}</div>
      ${mine.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center">${mine.map(m => `<button class="filt ${CR_EXP.includes(m) ? 'on' : ''}" data-xm="${m}">${esc(mname(m))} ×${S.mats[m]}</button>`).join('')}</div>` : `<span style="font-size:14px;color:#7D8C97;text-align:center">${ui('bagEmpty')}</span>`}</div>`;
    btn = `<button class="btn-gold" id="crgo" ${CR_EXP.length >= 2 ? '' : 'disabled style="opacity:0.55"'}>${ico('eye', 18, '#1B1208')}${ui('tryIt')}</button>`;
  } else {
    const R_ = CR().recipes[CR_SEL], miss = missingFor(CR_SEL), done_ = R_.fx === 'harness' && S.cart && S.cart.harness;
    const ings = Object.keys(R_.needs).map(m => { const have = H.mat(S, m), need = R_.needs[m]; return box(matIco(m), have < need, mname(m), `${Math.min(have, need)} / ${need}`, have < need ? '#F0A592' : '#A9D6D2', 'mat:' + m); }).join('');
    const madeRef = madeOf(R_), resultIco = R_.makes ? itemPic(R_.makes, 26) : R_.crate ? goodPic(R_.crate, 26) : ico('cart', 26, '#EDE3CC');
    const effect = R_.makes ? idesc(R_.makes) : R_.crate ? ui('crateHelp', { g: gname(R_.crate) }) : ui('fxd_' + R_.fx, { n: CR().harnessBonus });
    card = `<div class="ccard"><span class="lab" style="font-size:11px;color:#C9A56A">${ui('recipeX', { r: esc(recipeName(CR_SEL)) })}</span>
      <div style="display:flex;justify-content:center;gap:4px;flex-wrap:wrap">${ings}</div>
      <span style="display:flex;align-items:center;gap:8px"><span style="width:60px;height:1px;background:#C99A4A"></span>${ico('down', 20, '#E0A040', 2)}<span style="width:60px;height:1px;background:#C99A4A"></span></span>
      <div class="cresult"><${madeRef ? `button type="button" data-info="${madeRef}" aria-label="${esc(recipeName(CR_SEL))}"` : 'span'} class="cslot" style="width:54px;height:54px;padding:0;border-color:#5E9A9B">${resultIco}</${madeRef ? 'button' : 'span'}><span style="display:flex;flex-direction:column;gap:2px;min-width:0"><span style="font-family:var(--fell);font-size:19px;color:#231A12">${esc(recipeName(CR_SEL))}${R_.n > 1 ? ' ×' + R_.n : ''}</span><span style="font-size:13px;line-height:1.35;color:#5A4632">${esc(effect)}</span></span></div></div>`;
    if (miss.length) hint = `<div class="chint">${ico('eye', 16, '#F0A592')}<span>${esc(ui('youNeed', { g: miss.map(([m, n]) => `${n} ${mname(m)}`).join(', ') }))} ${esc(whereToGet(miss[0][0]))}.</span></div>`;
    const sk = craftSkill(CR_SEL), dc = R_.dc, bonus = S.craftBonus || 0;
    const lvNeed = R_.level || 0, lockedLv = lvNeed > craftLevel(craft);
    if (lockedLv) hint = `<div class="chint">${ico('lock', 16, '#F0A592')}<span>${esc(ui('needsCraftLevel', { c: ui('craft_' + craft), n: lvNeed, l: craftLevel(craft) }))}</span></div>`;
    btn = done_ ? `<button class="btn-gold" disabled style="opacity:0.55">${ui('alreadyFitted')}</button>`
      : lockedLv ? `<button class="btn-gold" disabled style="opacity:0.55">${ico('lock', 18, '#1B1208')}${ui('craftLevelN', { c: ui('craft_' + craft), n: lvNeed })}</button>`
      : miss.length ? `<button class="btn-gold" disabled style="opacity:0.55">${ico('lock', 18, '#1B1208')}${ui('needsMore')}</button>`
      : `<button class="btn-gold" id="crgo">${ico(CR().stations[CR_ST].icon, 18, '#1B1208')}${ui('verb_' + craft)} · ${esc(sname(sk))} ${skill(S, sk) + bonus + cookHelp(R_) + craftBonusOf(craft) + homeBonus(CR_SEL)} vs ${dc}</button>`;
  }
  const where = S.place && W().places[S.place] ? W().places[S.place].name : '';
  $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:12px">${coach('craft')}
      <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:10px"><div style="display:flex;flex-direction:column;gap:2px"><span class="lab" style="font-size:11px;color:#C9A56A">${esc(where)}</span><h1 class="h1" style="font-size:28px;color:#F3EBDA">${ui('cookCraft')}</h1></div>
        <button class="btn-dark" id="crbook" style="display:flex;align-items:center;gap:6px;background:none;box-shadow:inset 0 0 0 1px #5B6E7C;color:#F3EBDA">${ico('book', 16, '#F2C46E')}${ui('recipesW')}</button></div>
      ${stTabs}${chips}
      ${(() => { const c = CR().stations[CR_ST].craft, l = craftLevel(c), at = CR().levels.at, next = at[l]; return `<div class="crlevel"><span class="lab" style="font-size:11px;color:#C9A56A">${esc(ui('craftLevelN', { c: ui('craft_' + c), n: l }))}</span><span class="crbar"><span style="width:${next == null ? 100 : Math.round((craftXp(c) - at[l - 1]) / (next - at[l - 1]) * 100)}%"></span></span><span style="font-size:12px;color:#9FB0BC">${next == null ? esc(ui('craftMax')) : esc(ui('craftNext', { n: next - craftXp(c) }))}</span></div>`; })()}
      ${CR_MSG ? `<div class="mdeal">${ico('check', 16, '#A9D6D2')}<span>${CR_MSG}</span></div>` : ''}
      ${card}${hint}${homeNote}${bonusNote}
      <div style="display:flex;flex-direction:column;gap:8px">${btn}<button class="btn-dark" id="crleave" style="width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;gap:8px">${ico('goback', 16, '#B9C6CF')}${ui('leaveCraft')}</button></div></main>${nav()}`, 'radial-gradient(ellipse at 50% 20%,#1E2A35 0%,#141A22 60%)');
  document.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { CR_ST = b.dataset.st; CR_SEL = null; CR_EXP = []; CR_MSG = ''; craftView(); });
  document.querySelectorAll('[data-rc]').forEach(b => b.onclick = () => { CR_SEL = b.dataset.rc; CR_EXP = []; CR_MSG = ''; craftView(); });
  document.querySelectorAll('[data-xm]').forEach(b => b.onclick = () => { const m = b.dataset.xm; CR_EXP = CR_EXP.includes(m) ? CR_EXP.filter(x => x !== m) : CR_EXP.concat(CR_EXP.length < 3 ? [m] : []); CR_MSG = ''; craftView(); });
  $('#crbook').onclick = () => { CR_FROM = 'craft'; openView('recipes'); };
  $('#crleave').onclick = () => { CR_MSG = ''; CR_EXP = []; VIEW = 'story'; render(); };
  const go_ = $('#crgo'); if (go_) go_.onclick = () => CR_SEL === 'exp' ? experiment(craft) : makeRecipe(CR_SEL);
  bindChrome();
}
// A cook in your crew cooks with their own skill when it is better than yours.
function cookHelp(R_) { const m = R_.craft === 'cooking' && window.CARAVAN && crewWith(S, 'cook'); return m ? Math.max(0, crewSkill(m, 'survival') - skill(S, 'survival')) : 0; }
function makeRecipe(r) {
  const R_ = CR().recipes[r], sk = craftSkill(r);
  if (missingFor(r).length || levelLocked(r)) return;
  if (R_.crate && cartUsed() + R_.n > capNow()) { CR_MSG = esc(ui(R_.n > 1 ? 'noRoomCrates' : 'noRoomCrate', { n: R_.n })); return craftView(); }
  S.made = S.made || {};
  // The ingredients go into the pot now: a burnt stew is gone, and leaving the screen does not bring them back.
  for (const m in R_.needs) takeMat(S, m, R_.needs[m]);
  if (S.world) passTime(S, 1);
  save();
  showCheck({ k: sk, dc: R_.dc, bonus: (S.craftBonus || 0) + cookHelp(R_) + craftBonusOf(R_.craft) + homeBonus(r), practice: !!S.made[r], label: recipeName(r), what: 'craft', p: { r, lv: craftLevel(R_.craft) } });
}
function cooked(r, lvBefore, ok, res) {
  const R_ = CR().recipes[r];
  if (ok) {
    S.craftBonus = 0;
    S.craftXp = S.craftXp || {}; S.craftXp[R_.craft] = craftXp(R_.craft) + (S.made[r] ? 1 : CR().levels.xpFirst);
    const fine = res && (res.card === 'x2' || res.total - R_.dc >= 3 - (passive(S, 'refine') || 0)) && R_.makes;
    const skilled = R_.makes && lvBefore >= CR().levels.extraFrom && Math.random() < CR().levels.extraChance;
    const n = R_.n + (fine ? 1 : 0) + (skilled ? 1 : 0) + (r === 'healing_draught' ? passive(S, 'brewMore') || 0 : 0);
    if (R_.makes) H.give(S, R_.makes, n);
    if (R_.crate) { const c = ensureTrade(S), had = c.goods[R_.crate] || 0, worth = T().goods[R_.crate].base * T().made;   // what it would have cost to buy
      c.cost[R_.crate] = Math.round(((c.cost[R_.crate] || 0) * had + worth * n) / (had + n) * 10) / 10; c.goods[R_.crate] = had + n; }
    if (R_.fx === 'harness') { ensureTrade(S); S.cart.cap += CR().harnessBonus; S.cart.harness = true; }
    S.stats.crafted = (S.stats.crafted || 0) + 1; if (!S.made[r]) addXp(S, 1); S.made[r] = (S.made[r] || 0) + 1; if (R_.craft === 'cooking') S.flags.craft_cooked = true;
    CR_MSG = esc(R_.crate ? ui(n > 1 ? 'madeCrates' : 'madeCrate', { n, g: gname(R_.crate) }) : fine ? ui('madeFine', { r: recipeName(r), n }) : R_.makes ? ui('madeIt', { r: recipeName(r), n }) : ui('fittedIt', { r: recipeName(r) }));
    if (skilled) CR_MSG += ' ' + esc(ui('skilledExtra'));
    const lvNow = craftLevel(R_.craft); if (lvNow > lvBefore) CR_MSG += ' ' + esc(ui('craftLevelUp', { c: ui('craft_' + R_.craft), n: lvNow }));
  } else { S.craftBonus = Math.min(3, (S.craftBonus || 0) + 1); CR_MSG = esc(ui('craftFailed', { n: S.craftBonus })); }
  const qd = craftQuestCheck(S); if (qd) CR_MSG += ' ' + qd;
  save(); levelGate(craftView);
}
function experiment(craft) {
  const pick = CR_EXP.slice().sort().join(','); CR_EXP = [];
  if (S.world) passTime(S, 1);
  const unknown = Object.keys(CR().recipes).filter(r => CR().recipes[r].craft === craft && !CR().recipes[r].cls && !knows(S, r));
  const hit = unknown.find(r => Object.keys(CR().recipes[r].needs).sort().join(',') === pick);
  if (hit) { learnRecipe(S, hit); CR_SEL = hit; addXp(S, 2); CR_MSG = esc(ui('discovered', { r: recipeName(hit) })); const qd = craftQuestCheck(S); if (qd) CR_MSG += ' ' + qd; }
  else { const close = unknown.find(r => Object.keys(CR().recipes[r].needs).some(m => pick.split(',').includes(m)));
    CR_MSG = esc(close ? ui('almost', { h: CR().hints[close] }) : ui('nothingCame')); }
  save(); levelGate(craftView);
}
function openCraft() { if (S.scene === 'w_craft_intro') S.scene = hub(); CR_MSG = ''; CR_EXP = []; CR_SEL = null; save(); craftView(); }

// ---------- recipe book ----------
function recipesView() {
  ensureCraft(S); SCREEN = 'recipes'; VIEW = 'recipes';
  const groups = Object.keys(CR().crafts).map(cr => {
    const rs = Object.keys(CR().recipes).filter(r => CR().recipes[r].craft === cr);
    const n = rs.filter(r => knows(S, r)).length, all = rs.filter(r => !CR().recipes[r].cls || CR().recipes[r].cls === S.cls).length;
    const rows = rs.map(r => { const R_ = CR().recipes[r];
      if (!knows(S, r)) return `<div class="brow unknown">${ico('lock', 18, '#6B6257')}<span style="display:flex;flex-direction:column;gap:2px"><span style="font-family:var(--fell);font-size:17px;color:#6A5440">${R_.cls ? esc(recipeName(r)) : ui('unknownRecipe')}</span><span style="font-size:13px;line-height:1.35;color:#6A5440;font-style:italic">${esc(R_.cls ? ui('classWork', { c: (L().classes[R_.cls] || {}).name || R_.cls }) : R_.how)}</span></span></div>`;
      return `<div class="brow">${madeOf(R_) ? `<button type="button" class="mgood sm" data-info="${madeOf(R_)}" aria-label="${esc(recipeName(r))}">${R_.makes ? itemPic(R_.makes, 20) : goodPic(R_.crate, 20)}</button>` : ico('cart', 18, '#8A5A1A')}<span style="display:flex;flex-direction:column;gap:2px;min-width:0"><span style="font-family:var(--fell);font-size:17px;color:#231A12">${esc(recipeName(r))}${R_.n > 1 ? ' ×' + R_.n : ''}</span><span style="font-size:13px;line-height:1.35;color:#5A4632">${esc(Object.keys(R_.needs).map(m => `${R_.needs[m]} ${mname(m)}`).join(' · '))}</span><span style="font-size:12.5px;line-height:1.35;color:#2E6566">${esc(R_.makes ? idesc(R_.makes) : (R_.crate ? ui('crateHelp', { g: gname(R_.crate) }) : ui('fxd_' + R_.fx, { n: CR().harnessBonus })))}</span>${levelLocked(r) ? `<span style="font-size:12.5px;color:#A8432F">${ico('lock', 12, '#A8432F')} ${esc(ui('craftLevelN', { c: ui('craft_' + cr), n: R_.level }))}</span>` : ''}</span></div>`; }).join('');
    return section(`${ui('craft_' + cr)} · ${esc(ui('lvShort', { n: craftLevel(cr) }))} · ${n} / ${all}`, parchment(`<div style="position:relative;display:flex;flex-direction:column">${rows}</div>`, 'padding:4px 14px'), `<span class="lab" style="font-size:10px;color:#7D8C97">${ui('stationFor_' + cr)}</span>`);
  }).join('');
  $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:14px"><div style="display:flex;flex-direction:column;align-items:center;gap:6px"><h1 class="h1" style="font-size:30px;color:#F3EBDA">${ui('recipeBook')}</h1>${divider(160, '#C99A4A')}</div>
      ${groups}<button class="btn-dark" id="bkback" style="width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;gap:8px">${ico('goback', 16, '#B9C6CF')}${ui(CR_FROM === 'craft' ? 'backToCraft' : 'backToHero')}</button></main>${nav()}`, 'radial-gradient(ellipse at 50% 30%,#22303C 0%,#141A22 60%)');
  $('#bkback').onclick = () => { if (CR_FROM === 'craft') { VIEW = 'craft'; craftView(); } else { heroTab = 'mats'; openView('hero'); } };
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
  S_.crew = S_.crew || []; S_.hires = S_.hires || {}; S_.notes = S_.notes || [];
  // Saves from before goals counted from the day someone joined: count from now.
  S_.crew.forEach(m => { m.prog = m.prog || {}; if (m.prog.recipes0 == null) m.prog.recipes0 = Object.keys((S_.recipes) || {}).length; if (m.since == null) m.since = (S_.time || {}).day || 1; });
  return S_;
}
// Space you can use right now: a damaged cart carries half.
function capNow(S_ = S) { const c = ensureCaravan(S_).cart; return (c.cond === 'damaged' ? Math.floor(c.cap / 2) : c.cap) + (passive(S_, 'cartRoom') || 0); }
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
H.damageCart = S_ => { ensureCaravan(S_).cart.cond = 'damaged'; const over = cartUsed() - capNow(); return over > 0 ? H.loseCargo(S_, over) : ''; };
H.repairCart = S_ => { ensureCaravan(S_).cart.cond = 'intact'; };
H.cartDamaged = S_ => ensureCaravan(S_).cart.cond === 'damaged';
H.covered = S_ => !!(CV().carts[ensureCaravan(S_).cart.kind] || {}).covered;
H.buyCart = (S_, kind) => { const c = ensureCaravan(S_).cart, K = CV().carts[kind]; c.kind = kind; c.cap = K.cap + (c.harness ? CR().harnessBonus : 0); c.cond = 'intact'; };
// People for hire at an inn: a new pair every few days.
function hiresAt(place) {
  ensureCaravan(S); const HI = CV().hire; let h = S.hires[place];
  if (!h || h.day + HI.refresh <= today(S)) {
    const names = HI.names[place].slice().sort(() => Math.random() - 0.5);
    const mottos = HI.mottos.slice().sort(() => Math.random() - 0.5), roles = HI.roles[place].slice().sort(() => Math.random() - 0.5);   // two different people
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
  const repairNeeds = CV().repair.self, canMats = Object.keys(repairNeeds).every(m => H.mat(S, m) >= repairNeeds[m]);
  const cartCard = `<div class="cvcard"><div style="display:flex;align-items:center;gap:12px"><span class="cvicon">${ico('cart', 28, '#EDE3CC')}</span>
      <div style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:3px"><span style="font-family:var(--fell);font-size:20px;color:#F3EBDA">${ui('cart_' + c.kind)}</span>
        <span style="font-size:13.5px;line-height:1.35;color:#B9C6CF">${esc(ui('cartDesc_' + c.kind))}${c.harness ? ' ' + esc(ui('withHarness')) : ''}</span></div>
      <span style="flex-shrink:0;white-space:nowrap">${darkChip(ui(dmg ? 'damaged' : 'intact'), dmg ? '#F0A592' : '#A9D6D2', 'rgba(14,19,26,0.6)', dmg ? '#B04A34' : '#3F7778', dmg ? 'bolt' : 'check', 11)}</span></div>
    ${dmg ? `<div class="chint">${ico('bolt', 16, '#F0A592')}<span>${esc(ui('damagedHelp', { n: capNow(), m: c.cap }))}</span></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn-dark" id="cvrepair" ${canMats ? '' : 'disabled style="opacity:0.5"'}>${ico('hammer', 16, '#F2C46E')} ${esc(ui('repairSelf', { m: Object.keys(repairNeeds).map(m => `${repairNeeds[m]} ${mname(m)}`).join(', ') }))}</button></div>` : ''}</div>`;
  const cards = S.crew.map(m => { const key = 'crew:' + m.id, sel = SEL === key, [a, b] = goalProgress(m), mk = moodKey(m.mood);
    const mc = { content: '#A9D6D2', restless: '#F2C46E', unhappy: '#F0A592' }[mk];
    return `<button class="cvcrew" data-sel="${key}" aria-expanded="${sel}" style="${sel ? 'outline:2px solid #F3EBDA;outline-offset:2px' : ''}">${crewFace(m)}
      <span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:3px;text-align:left"><span style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap"><span style="font-family:var(--fell);font-size:18px;color:#F3EBDA">${esc(m.name)}</span><span class="lab" style="font-size:10px;color:#9FB0BC">${ui('lv')} ${m.lv} · ${esc(roleName(m.role))}</span></span>
        <span style="font-size:13.5px;line-height:1.35;font-style:italic;color:#C9D6DE">${esc(m.motto)}</span>
        <span style="display:flex;align-items:center;gap:8px;font-size:12.5px;color:#9FB0BC">${ico('star', 12, '#C99A4A')}<span style="flex-grow:1">${esc(m.goalTxt)}</span>${b > 1 ? `<b style="color:#F2C46E">${Math.min(a, b)} / ${b}</b>` : ''}</span>${m.away ? `<span style="display:flex;align-items:center;gap:8px;font-size:12.5px;color:#A9D6D2">${ico('compass', 12, '#A9D6D2')}<span>${esc(ui('awayAt', { s: siteName(m.away.site), d: m.away.back, p: W().places[m.away.from].name }))}</span></span>` : ''}</span>
      <span style="flex-shrink:0">${darkChip(ui('mood_' + mk), mc, 'rgba(14,19,26,0.6)', mc + '88', null, 10)}</span></button>`; }).join('');
  // Cargo: one cell per crate, like the bag of materials; free crates stay empty.
  const crates = []; Object.keys(c.goods).sort((a, b) => T().goods[b].base - T().goods[a].base).forEach(g => { for (let i = 0; i < c.goods[g]; i++) crates.push(g); });
  const hold = Array.from({ length: Math.max(capNow(), crates.length) }, (_, i) => { const g = crates[i];
    if (!g) return `<span class="pcell empty" aria-hidden="true"></span>`;
    const key = 'cargo:' + g, sel = SEL === key, src = (window.IMAGES || {})[T().goods[g].img];
    return `<button class="pcell" data-sel="${key}" aria-expanded="${sel}" aria-label="${esc(gname(g))} ×${c.goods[g]}" style="border:1.5px solid #A9894E;box-shadow:inset 0 0 12px #A9894E40${sel ? ';outline:2px solid #F3EBDA;outline-offset:2px' : ''}">${src ? `<img src="${esc(src)}" alt="" style="width:80%;height:80%;object-fit:contain">` : ico(T().goods[g].icon, 24, '#EDE3CC')}</button>`; }).join('');
  let cargoTip = '';
  if (SEL && SEL.startsWith('cargo:')) { const g = SEL.slice(6);
    if (c.goods[g]) {
      const makers = Object.keys(T().markets).filter(p => T().markets[p].makes[g] != null).map(p => W().places[p].name);
      const wanters = Object.keys(T().markets).filter(p => T().markets[p].wants.includes(g)).map(p => W().places[p].name);
      const seen = Object.keys(S.seen || {}).map(p => [p, ((S.seen[p].p || {})[g] || {}).sell]).filter(x => x[1]).sort((a, b) => b[1] - a[1])[0];
      cargoTip = tipCard(`${tipLab(`${ui('cargoW')} · ×${c.goods[g]}`)}${tipName(esc(gname(g)))}${tipText(esc(gdesc(g)))}${c.cost[g] ? tipText(esc(ui('paidAbout', { n: Math.round(c.cost[g]) }))) : ''}${seen ? tipText(esc(ui('bestSeen', { n: seen[1], p: W().places[seen[0]].name, d: S.seen[seen[0]].day }))) : ''}${tipText(`${ui('madeIn')}: ${esc(makers.join(', ') || '—')}<br>${ui('wantedIn')}: ${esc(wanters.join(', ') || '—')}`)}`, gname(g));
    } }
  const orders = (c.orders || []).length ? `<p style="margin:0;font-size:13px;line-height:1.4;color:#9FB0BC">${ico('scroll', 12, '#C99A4A')} ${esc(ui('cargoOrders', { n: c.orders.length }))}</p>` : '';
  const cargo = `<div style="position:relative"><div class="pgrid">${hold}</div>${cargoTip}</div>${crates.length ? orders : `<p class="empty-note">${ui('cargoEmpty')}</p>`}`;
  let tip = '';
  if (SEL && SEL.startsWith('crew:')) { const m = S.crew.find(x => x.id === SEL.slice(5));
    if (m) tip = tipCard(`${tipLab(`${roleName(m.role)} · ${ui('lv')} ${m.lv}`)}${tipName(esc(m.name))}${tipText(esc(ui('roleHelp_' + m.role)))}${tipText(`${ui('wageW')}: ${m.wage} ${ui('perDay')} · ${ui('moodW')}: ${m.mood} / ${CV().mood.max}`)}${m.skills ? tipText(Object.keys(m.skills).map(k => `${sname(k)} ${m.skills[k]}`).join(' · ')) : ''}${m.away ? '' : `<div style="margin-top:4px"><button class="btn-dark" id="cvdismiss" style="background:none;box-shadow:inset 0 0 0 1px #B9A47C;color:#8A5A1A">${DISMISS === m.id ? ui('partSure') : ui('partWays')}</button></div>`}`, m.name); }
  const msg = PACKMSG ? `<div class="mdeal">${ico('check', 16, '#A9D6D2')}<span>${esc(PACKMSG)}</span></div>` : ''; PACKMSG = '';
  return `${msg}${slot(K.img, 'height:170px;border-radius:12px;background:#22303C;font-size:12px', ui('cartPh_' + c.kind))}
    <div style="display:flex;gap:8px">${stat(`${cartUsed()}/${capNow()}`, ui('cargoW'))}${stat(`${S.crew.length}/${K.seats}`, ui('crewW'))}${stat(wages(), ui('wagesDay'))}</div>
    ${section(ui('yourCart'), cartCard)}
    ${section(`${ui('cargoW')} · ${cartUsed()}/${capNow()}`, cargo)}
    ${section(ui('crewW'), `<div style="position:relative;display:flex;flex-direction:column;gap:8px">${cards || `<p class="empty-note">${ui('noCrew')}</p>`}${tip}</div>`)}
    ${S.crew.length ? `<p style="margin:0;font-size:13px;line-height:1.4;color:#7D8C97;font-style:italic">${ui('crewNote')}</p>` : ''}`;
}
// A crew member's face: their portrait when it exists (portrait_<id>), otherwise their initial.
function crewFace(m) { const src = (window.IMAGES || {})['portrait_' + m.id];
  return `<span style="flex-shrink:0;width:48px;height:48px;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#2C3A47;box-shadow:0 0 0 2px #0E131A,0 0 0 3px #C99A4A;font-family:var(--fell);font-size:22px;color:#C9D6DE">${src ? `<img src="${esc(src)}" alt="" style="width:100%;height:100%;object-fit:cover">` : esc(m.name.charAt(0))}</span>`; }
let DISMISS = null;
function bindCaravan() {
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
window.__ysmund = { get S() { return S; } };
}
