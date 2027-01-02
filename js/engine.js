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
let ACC = null;   // signing in: { from, step: 'email' | 'code' | 'in' | 'keep' | 'earlier', email, agree, busy, err }
let KVSHEET = '';   // the card of a crate or a stack: drawn over the whole screen, outside the scrolling page
let CR_FROM = 'craft', BOOK_OPEN = null;   // the Recipe Book: opened from the workshop or your Pack, and the craft that is open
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

// Saves of version 3 and 4 are ours; a higher number comes from a newer game.
const SAVE_V = window.SAVEFILE.SAVE_V, ours = s => !!s && s.v >= 3 && s.v <= SAVE_V;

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
// Faults go to the makers (js/faults.js) as long as the player lets us count. With an account the privacy statement told about it.
const faultsOn = () => PREFS.numbers === true || !!NET.user && PREFS.numbers !== false;
FAULTS.use({ yes: faultsOn, now: () => SCREEN + (S && SCREEN !== 'title' && !String(SCREEN).endsWith(':' + S.scene) ? ' in ' + S.scene : ''), names: () => allSlots().map(i => (load(i) || {}).name) });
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
  const seen = () => { PREFS.numbers = true; savePrefs(); const ov = $('#overlay'); ov.classList.remove('on'); ov.innerHTML = ''; TALLY.send(); FAULTS.send(); tell(); };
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
    if (fx.deck.swap) for (let n = 0; n < fx.deck.swap[2]; n++) { const i = [fx.deck.swap[0], ...(fx.deck.swap[0] === '0' ? ['-1', '+1'] : [])].map(c => d.indexOf(c)).find(x => x > -1); if (i != null) d[i] = fx.deck.swap[1]; }   // three class cards in one deck: when the 0 cards are used up, a -1 makes room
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
  rest(S) { H.repFade(S); ['wounded', 'exhausted', 'frostbitten', 'poisoned', 'blinded'].forEach(c => delete S.conditions[c]); if (S.place === 'saltmere') delete S.conditions.marked; /* a night under the abbey's roof lifts a mark */ S.hp = maxhp(S); delete S.sore; }   // sore: tries that need a rest first (the Spire chest)
};

// ---------- new hero ----------
function newHero(slot, name, race, bg, cls, extra) {
  const sk = {}; R.skills.forEach(k => sk[k] = 0);
  const add = o => { for (const k in o) sk[k] += o[k]; };
  add(R.classes[cls].skills); add(R.races[race].skills); add(R.backgrounds[bg].skills); add(extra);
  const hp = R.classes[cls].hp + (R.races[race].hp || 0);
  const s = { v: SAVE_V, ...freshMarks(), uid: window.SAVEFILE.newId(), slot, name, race, bg, cls, chapter: 1, scene: null, skills: sk, baseHp: hp, hp, gold: R.backgrounds[bg].gold,
    xp: 0, level: 1, abilityPts: 0, talentPts: 1 + (R.races[race].treePoints || 0), pendingLevel: 0,
    perks: [R.backgrounds[bg].perk], items: {}, gear: Object.assign({}, R.classes[cls].gear), conditions: {}, flags: {},
    rep: { watch: 0, quay: 0, rimeborn: 0 }, nights: 0, pile: [], extra: [], needShuffle: false, fight: null, inter: null };
  const addItems = o => { for (const k in o) s.items[k] = (s.items[k] || 0) + o[k]; };
  addItems(R.classes[cls].items); addItems(R.backgrounds[bg].items);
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
  R, ui, val, L, iname, shuffle, isNight, passTime, addXp, clamp, save, render, levelGate, renderInter, openView, openCraft: (...a) => openCraft(...a), openStore: () => openStore(), searchStop: () => searchStop(), openStables: () => openStables(), showCheck, storyDc, storyGrown, choiceBonus: c => choiceBonus(c),
  crewWith: (S_, role) => crewWith(S_, role), startFight: (...a) => startFight(...a), openMarket: (...a) => openMarket(...a), lookOver: (...a) => lookOver(...a)   // these start later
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
const COND_STYLE = { tipsy: ['#E9C46A', 'mug'], drunk: ['#F0A04B', 'mug'], hungover: ['#C9A55A', 'drop'], near_death: ['#B9A6D6', 'moon'], well_fed: ['#8FB56A', 'leaf'], warm: ['#E0A040', 'flame'], wounded: ['#E0806A', 'heart'], frostbitten: ['#5E9A9B', 'drop'], poisoned: ['#8FB56A', 'leaf'], exhausted: ['#B9A6D6', 'moon'], inspired: ['#F2C46E', 'star'], blinded: ['#9FB0BC', 'eye'], marked: ['#B9A6D6', 'moon'], disarmed: ['#E0A040', 'sword'], sundered: ['#A9D6D2', 'shield'], stunned: ['#A9D6D2', 'frost'], stoneskin: ['#9FB0BC', 'shield'], battle_fury: ['#E0806A', 'swords'], fortune: ['#F2C46E', 'dice'], shadowed: ['#B9A6D6', 'mask'], poison_ward: ['#8FB56A', 'drop'], night_eyes: ['#A9B6E0', 'eye'], quiet_road: ['#7FC0C1', 'compass'], phoenix: ['#F0A04B', 'flame'], clear_mind: ['#A9D6D2', 'book'], silver_tongue: ['#E9C46A', 'talk'], hardy: ['#8FB56A', 'heart'], swift: ['#7FC0C1', 'run'], warded: ['#A9D6D2', 'diamondgem'] };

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
// Which picture a hero gets. This is the only place that decides it: new pictures (say, one for each class) start here.
// A picture is 3:4 and shows the whole hero; where the head is stands in FACES (data/images.js).
const heroPic = hero => 'race_' + hero.race;
// The whole hero, never cropped.
function figureSlot(hero, extraStyle, pad, text) {
  const id = heroPic(hero), src = (window.IMAGES || {})[id];
  if (!src) return slot(id, extraStyle, text);
  return `<div class="ph" style="${extraStyle};padding:${pad}px"><img src="${esc(src)}" alt="" style="width:100%;height:100%;object-fit:contain;display:block"></div>`;
}
// Round portrait: only the head, cut from the picture of the whole hero (see FACES in data/images.js).
function faceSlot(hero, size, fs, label, ring) {
  const id = heroPic(hero); const src = (window.IMAGES || {})[id];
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
// Chips with a picture (items, materials, goods) stand on a line of their own, under the plain ones.
function chipRows(list) { const row = (l, c) => l.length ? `<div class="chiprow ${c}">${l.join('')}</div>` : ''; return row(list.filter(c => !c.includes('data-info=')), '') + row(list.filter(c => c.includes('data-info=')), 'items'); }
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
  // Per ability too, for the logbook (dashboard): which tests players fail most.
  const by = n => (S.stats[n] = S.stats[n] || {}); by('testsBy')[t.k] = (by('testsBy')[t.k] || 0) + 1; if (t.r.ok) by('passedBy')[t.k] = (by('passedBy')[t.k] || 0) + 1;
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
    if (r.ok !== was) { S.stats.passed += r.ok ? 1 : -1; const p = (S.stats.passedBy = S.stats.passedBy || {}); p[t.k] = Math.max(0, (p[t.k] || 0) + (r.ok ? 1 : -1)); } save(); paint(); };
  const cardMoves = () => !F ? '' : [flipped && passive(S, 'swapCard') && !F.swapped ? ['cswap', ui('swapCard')] : 0, flipped && passive(S, 'sparkCore') && !F.sparked && r.card !== 'x2' && !(t.p.a && t.p.a.id === 'intimidate') ? ['cspark', ui('sparkCard')] : 0,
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
  return ({ market: 'trade', craft: 'craft', recipes: 'craft', hero: heroTab === 'skills' ? 'levels' : heroTab === 'gear' ? 'gear' : heroTab === 'pack' ? 'gear' : 'craft', caravan: 'crew', store: 'trade', story: 'choices', deck: 'tests', map: 'travel', skills: 'levels', quests: questTab === 'rep' ? 'reputation' : 'quests' })[VIEW] || null;
}
// Back to where you were before the menu or a help page.
function backFromMenu() { SCREEN = null; if (VIEW === 'story') { if (RESUME) RESUME(); else render(); } else openView(VIEW); }
function helpTopic(id) { return ((window.HELP || {}).topics || []).find(t => t.id === id); }
// What the story has not opened yet stays a hint (HELP.unlocks in data/help-en.js): a topic with when, or a line with data-when.
const helpOpen = k => { const f = ((window.HELP || {}).unlocks || {})[k]; return !f || (!!S && !!f(S)); };
const helpLater = h => `<span class="helplater">${ico('lock', 15, '#8A5A1A')}<span>${esc(h)}</span></span>`;
function helpBody(t) {
  if (t.when && !helpOpen(t.when)) return `<p>${helpLater(t.hint || ui('helpLater'))}</p>`;
  const body = typeof t.body === 'function' ? t.body() : t.body;
  return body.replace(/<li data-when="(\w+)" data-hint="([^"]*)">[\s\S]*?<\/li>/g, (m, k, h) => helpOpen(k) ? m.replace(/ data-when="\w+" data-hint="[^"]*"/, '') : `<li class="later">${helpLater(h)}</li>`);
}
function renderHelp(id, from) {
  const t = helpTopic(id); if (!t) return backFromMenu();
  SCREEN = 'help';
  $('#app').innerHTML = screen(`<main class="main" style="gap:14px;overflow-y:auto;padding-top:calc(var(--top) + 14px)">
    <div style="display:flex;align-items:center;gap:10px"><button class="hbtn" id="helpback" aria-label="${esc(ui('back'))}">${ico('back', 18, '#C9D6DE')}</button><span class="lab" style="color:#C9A56A">${ui('howToPlay')}</span></div>
    ${parchment(`<div class="helpbody" style="display:flex;flex-direction:column;gap:8px"><span style="display:flex;align-items:center;gap:8px">${ico(t.icon, 22, '#8A5A1A')}<span style="font-family:var(--fell);font-size:24px;line-height:1.1;color:#231A12">${esc(t.title)}</span></span>${helpBody(t)}</div>`, 'padding:14px 16px 16px')}
    <button class="btn-dark" id="helpdone" style="margin-top:auto">${from === 'menu' ? ui('backToHow') : ui('backToGame')}</button></main>`);
  const back = () => from === 'menu' ? renderHow() : backFromMenu();
  $('#helpback').onclick = back; $('#helpdone').onclick = back;
}
// All pages of How to play, behind one button in the menu.
function renderHow() {
  SCREEN = 'how';
  const topics = ((window.HELP || {}).topics || []).map(t => `<button class="menurow" data-topic="${t.id}">${ico(t.icon, 18, '#F2C46E')}<span style="flex-grow:1;display:flex;flex-direction:column;gap:2px;text-align:left"><span>${esc(t.title)}</span>${t.when && !helpOpen(t.when) ? `<span style="font-size:12px;color:#7D8C97">${esc(ui('helpLaterShort'))}</span>` : ''}</span>${ico('chev', 16, '#7D8C97')}</button>`).join('');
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
    ${section(ui('settingsW'), `<div style="display:flex;flex-direction:column;gap:6px">${toggle('prefvib', PREFS.vibrate, ui('prefVibrate'), ui('prefVibrateSub'))}${toggle('prefsound', PREFS.sound, ui('prefSound'), ui('prefSoundSub'))}${DEVICE.native ? toggle('prefremind', PREFS.remind, ui('prefRemind'), ui('prefRemindSub')) : ''}${DEVICE.canKeep() ? toggle('prefpics', PREFS.pictures, ui('prefPics'), picsSub()) : ''}${NET.on() ? toggle('prefnum', faultsOn(), ui(NET.user ? 'prefFault' : 'prefNum'), ui(NET.user ? 'prefFaultSub' : 'prefNumSub')) : ''}${toggle('preftips', PREFS.tips, ui('prefTips'), ui('prefTipsSub'))}<button class="menurow" id="tipsagain">${ico('star', 18, '#F2C46E')}<span style="flex-grow:1;text-align:left">${ui('tipsAgain')}</span></button></div>`)}
    ${section(ui('moreW'), `<div style="display:flex;flex-direction:column;gap:6px">${NET.on() ? accRow('menuacc', 'hero', ui('account'), accLine()) : ''}<button class="menurow" id="menunews">${ico('scroll', 18, '#F2C46E')}<span style="flex-grow:1;text-align:left">${ui('whatsNew')}</span>${ico('chev', 16, '#7D8C97')}</button>${accRow('menuprivacy', 'scroll', ui('privacy'), ui('privacySub'))}${canFile() ? `<button class="menurow" id="menucopy">${ico('book', 18, '#F2C46E')}<span style="flex-grow:1;display:flex;flex-direction:column;gap:2px;text-align:left"><span>${ui('giveCopy')}</span><span style="font-size:12px;color:#7D8C97">${ui('giveCopySub')}</span></span></button>` : ''}<button class="menurow" id="menuquit">${ico('book', 18, '#F2C46E')}<span style="flex-grow:1;text-align:left">${ui('saveQuit')}</span></button></div>`)}
    <button class="btn-gold" id="menudone">${ui('backToGame')}</button><div style="text-align:center;font-family:var(--sc);font-weight:700;font-size:11px;color:#7D8C97">${ui('versionMenu', { v: versionName() })}</div>${heroCode() ? `<div id="herocode" style="text-align:center;font-size:13px;line-height:1.4;color:#9FB0BC">${ui('heroCode', { c: `<b style="color:#D7DEE3;user-select:all;-webkit-user-select:all">${heroCode()}</b>` })}</div>` : ''}${storeLine()}</main>`);
  $('#menuhow').onclick = renderHow;
  $('#prefvib').onclick = () => { PREFS.vibrate = !PREFS.vibrate; savePrefs(); renderMenu(); feel('on'); };
  $('#prefsound').onclick = () => { PREFS.sound = !PREFS.sound; savePrefs(); renderMenu(); hear('pass'); };
  const rem = $('#prefremind'); if (rem) rem.onclick = async () => { if (!PREFS.remind && !await DEVICE.askReminder()) return notice(ui('noRemindT'), ui('noRemind')); PREFS.remind = !PREFS.remind; if (!PREFS.remind) DEVICE.forget(); savePrefs(); if (SCREEN === 'menu') renderMenu(); };
  const pics = $('#prefpics'); if (pics) pics.onclick = () => { PREFS.pictures = !PREFS.pictures; PICS = null; savePrefs(); if (PREFS.pictures) { askToKeep(); fetchPics(); } else DEVICE.dropPictures().catch(() => {}); renderMenu(); };
  const num = $('#prefnum'); if (num) num.onclick = () => { PREFS.numbers = !faultsOn(); savePrefs(); TALLY.send(); renderMenu(); };
  $('#preftips').onclick = () => { PREFS.tips = !PREFS.tips; savePrefs(); renderMenu(); };
  $('#tipsagain').onclick = () => { PREFS.seen = {}; PREFS.tips = true; savePrefs(); renderMenu(); };
  $('#menunews').onclick = () => renderAllNews(); $('#menuprivacy').onclick = renderPrivacy;
  if (canFile()) $('#menucopy').onclick = giveCopy; const acc = $('#menuacc'); if (acc) acc.onclick = () => { save(); openAccount('menu'); };
  $('#menuquit').onclick = () => { save(); title(); };
  $('#menuback').onclick = backFromMenu; $('#menudone').onclick = backFromMenu;
}
function renderPrivacy() {
  SCREEN = 'privacy';
  $('#app').innerHTML = screen(`<main class="main" style="gap:14px;overflow-y:auto;padding-top:calc(var(--top) + 14px)">
    <div style="display:flex;align-items:center;gap:10px"><button class="hbtn" id="privback" aria-label="${esc(ui('back'))}">${ico('back', 18, '#C9D6DE')}</button><h1 class="h1" style="font-size:26px;color:#F3EBDA">${ui('privacy')}</h1></div>
    ${privacyText()}<button class="btn-dark" id="privdone">${ui('backToMenu')}</button></main>`);
  $('#privback').onclick = renderMenu; $('#privdone').onclick = renderMenu;
}
function renderAllNews() {
  SCREEN = 'news';
  $('#app').innerHTML = screen(`<main class="main" style="gap:14px;overflow-y:auto;padding-top:calc(var(--top) + 14px)">
    <div style="display:flex;align-items:center;gap:10px"><button class="hbtn" id="newsback" aria-label="${esc(ui('back'))}">${ico('back', 18, '#C9D6DE')}</button><h1 class="h1" style="font-size:26px;color:#F3EBDA">${ui('whatsNew')}</h1></div>
    ${(window.NEWS || []).map(n => parchment(`<span class="lab" style="color:#8A5A1A">${newsLabel(n)}</span><span style="font-family:var(--fell);font-size:20px;color:#2B2118">${esc(n.title)}</span>${n.items.map(t => `<span style="font-size:14.5px;line-height:1.45">${esc(t)}</span>`).join('')}`, 'padding:12px 16px 14px')).join('')}
    <button class="btn-dark" id="newsdone">${ui('backToMenu')}</button></main>`);
  $('#newsback').onclick = renderMenu; $('#newsdone').onclick = renderMenu;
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
    <button id="hAvatar" aria-label="${ui('openHero')}" style="position:relative;flex-shrink:0;padding:0;border:0;background:none">${faceSlot(S, 46, 9, 'Portrait', true)}<span class="gemlv"><span>${S.level}</span></span></button>
    <div style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:5px"><div style="display:flex;align-items:baseline;gap:8px;min-width:0"><span style="font-family:var(--fell);font-size:18px;line-height:1;color:#F3EBDA;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(S.name)}</span><span class="lab" style="font-size:10px;color:#9FB0BC;white-space:nowrap">${ui('lv')} ${S.level} ${esc(L().classes[S.cls].name)}</span></div>
      <div style="display:flex;gap:10px;align-items:center"><div style="flex:1 1 0;display:flex;align-items:center;gap:5px;color:#F0A592">${ico('heart', 13, '#F0A592')}<div style="flex-grow:1;display:flex;gap:2px">${segs}</div><span class="num">${hp}</span></div>
      <div style="flex:1 1 0;display:flex;align-items:center;gap:5px;color:#F2C46E">${ico('star', 13, '#F2C46E')}<span class="bar"><span style="width:${pct}%;background:#E0A040"></span></span><span class="num">${S.xp}</span></div></div></div>
    <div style="flex-shrink:0;display:flex;flex-direction:column;align-items:flex-end;gap:5px"><div style="display:flex;align-items:center;gap:6px">${helpTopicNow() ? `<button class="hbtn" data-help="${helpTopicNow()}" aria-label="${esc(ui('helpHere'))}">${ico('help', 17, '#C9D6DE')}</button>` : ''}<button class="hbtn" id="hMenu" aria-label="${esc(ui('menuW'))}">${ico('cog', 17, '#C9D6DE')}</button>${darkChip(String(S.gold), '#F2C46E', 'rgba(224,160,64,0.12)', 'rgba(224,160,64,0.4)', 'coin')}</div>${S.world ? darkChip(timeLabel(), isNight() ? '#B9A6D6' : '#C9D6DE', 'rgba(14,19,26,0.6)', isNight() ? '#5E4C8E' : '#3A4856', isNight() ? 'moon' : 'sun') : S.act === 2 ? darkChip(ui('nightsLeft', { n: Math.max(0, left) }), '#C9D6DE', 'rgba(14,19,26,0.6)', '#3A4856', 'moon') : darkChip(ui('dayN', { n: S.day || 1 }), '#C9D6DE', 'rgba(14,19,26,0.6)', '#3A4856', 'sun')}</div></div>
    ${conds ? `<div style="display:flex;gap:6px;overflow-x:auto">${conds}</div>` : ''}</header>`;
}
let VIEW = 'story';
function nav() {
  // Caravan has a tab of its own in the open world (cart, crew); Skills is a tab under Hero (2 January 2027).
  // Chapter 1: Story · Hero · Quests · Deck. The open world: Story · Map · Quests · Hero · Caravan · Deck.
  const items = S.world ? [['story', 'book', ui('story2')], ['map', 'map', ui('map')], ['quests', 'quests', ui('quests')], ['hero', 'hero', ui('hero2')], ['caravan', 'cart', ui('caravanW')], ['deck', 'deck', ui('deck2')]]
    : [['story', 'book', ui('story2')], ['hero', 'hero', ui('hero2')], ['quests', 'quests', ui('quests')], ['deck', 'deck', ui('deck2')]];
  return `<nav class="nav">${items.map(([id, icon, label]) => { const on = VIEW === id || (id === 'story' && (VIEW === 'market' || VIEW === 'craft' || VIEW === 'stables' || VIEW === 'store')) || (id === 'hero' && (VIEW === 'recipes' || VIEW === 'skills') && !(VIEW === 'recipes' && S.world)) || (id === 'caravan' && VIEW === 'recipes' && S.world); const col = on ? '#F2C46E' : '#9FB0BC';
    const badge = id === 'hero' ? (S.talentPts || 0) + (S.abilityPts || 0) : id === 'quests' ? newQuests().length : 0;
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
  if (v === 'skills') { heroTab = 'skills'; v = 'hero'; }
  if (v === 'hero' && (heroTab === 'caravan' || heroTab === 'mats')) { v = S.world ? 'caravan' : 'hero'; heroTab = 'gear'; }
  VIEW = v; ({ craft: craftView, recipes: recipesView, market: marketView, stables: stablesView, map: mapView, quests: questsView, hero: heroView, caravan: caravanView, store: storeView, deck: deckView })[v]();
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
// In the open world it grows with your level (rules: storyGrow) where you are good at it; work you can do again stays as it is.
function storyGrown() { return S.world ? R.storyGrow.at.filter(l => S.level >= l).length : 0; }
function storyDc(c) {
  const base = c.check[1]; if (c.noReach) return base;
  const mine = skill(S, c.check[0]) + choiceBonus(c), grown = c.repeat || c.cooldown ? base : Math.max(base, Math.min(base + storyGrown(), mine - R.storyGrow.under));
  return Math.min(grown, mine + R.combat.reach);
}
function choiceParts(c) {
  const ok = meets(c); const chips = [];
  if (c.check) chips.push(chip(ui('testChip', { s: sname(c.check[0]), v: skill(S, c.check[0]) + choiceBonus(c), d: storyDc(c) }), 'skill:' + c.check[0], 'deck'));
  if (c.uses) { const k = c.uses.find(x => H.has(S, x)), own = k && (Object.keys(S.items).find(x => (x === k || baseOf(x) === k) && S.items[x] > 0) || ((S.mats || {})[k] > 0 && 'mat:' + k)); if (own) chips.push(own.startsWith('mat:') ? chip(ui(c.spend ? 'spendsChip' : 'usesChip', { i: (L().mats[k] || [k])[0] }), 'reward', 'leaf') : chip(ui(c.spend ? 'spendsChip' : 'usesChip', { i: iname(own) }), 'reward', itemIcon(own))); }   // a choice you have because of a thing you carry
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
  // A search party: its days go by wherever you are (the purse, a letter), and it meets you when you arrive in its town.
  // Not on the road: the road event comes first, and a letter finds you in the next town.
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
  const choices = list.map((c, i) => { if (typeof c.meet === 'function') return innCard(c.meet(S), i);
    const { ok, chips } = choiceParts(c); const sk = c.check ? SKILL_STYLE[c.check[0]] : null;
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
const ACTION_BADGE = { '@chapter': ['book', '#A9E0DF', '#A9E0DF', 'actChapter'], '@map': ['map', '#7FC0C1', '#2E6566', 'actTravel'], '@market': ['coin', '#F2C46E', '#8A5A1A', 'actTrade'], '@shop': ['coin', '#F2C46E', '#8A5A1A', 'actShop'], '@craft': ['flame', '#F0A592', '#8E3524', 'actCraft'], '@store': ['store', '#7FC0C1', '#2E6566', 'actVisit'] };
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
  const chipsHtml = chipRows(ch.map(([t, s, ref]) => chip(s, t === 'bad' ? 'bad' : 'good', null, ref)));
  $('#app').innerHTML = screen(`<div id="outart" style="position:absolute;left:0;right:0;top:0;height:${ART_TOP + ART_H}px;overflow:hidden">${slot(artOf(S.scene, sc), 'position:absolute;inset:0;height:100%', null, ART_TOP)}<div style="position:absolute;left:0;right:0;bottom:0;height:130px;background:linear-gradient(180deg,rgba(20,26,34,0) 0%,#141A22 100%)"></div></div>
    ${hud('over')}
    <div id="outclip" style="position:absolute;left:16px;right:16px;top:${ART_TOP + ART_SHOW}px;bottom:100px;overflow:hidden">
    <div id="outbox" style="position:absolute;left:0;right:0;top:0;bottom:0;display:flex;flex-direction:column;gap:12px;overflow-y:auto;padding-bottom:4px">
      ${lc ? `<div style="align-self:center;position:relative;z-index:2;margin-bottom:-34px;flex-shrink:0">${sealOk(lc.ok)}</div>` : ''}
      ${parchment(`<div style="display:flex;flex-direction:column;align-items:center;gap:4px;padding-top:${lc ? 26 : 4}px;text-align:center">${lc ? `<span class="lab" style="color:${lc.ok ? '#2E6566' : '#8E3524'}">${esc(sname(lc.skill))} ${ui('test')} · ${lc.ok ? ui('success').toLowerCase() : ui('failure').toLowerCase()}</span>` : ''}<h1 class="h1" style="font-size:28px;color:#231A12">${esc(title)}</h1>${divider(150, '#B08A4E')}</div>
        <div class="prose out"><p>${S.inter}</p></div>
        ${ch.length ? `<div style="height:1px;background:#D9C9A3;margin:4px 0"></div><span class="lab" style="color:#8A5A1A">${ui('whatChanged')}</span>${chipsHtml}` : ''}`, 'padding:14px 18px 18px;flex-shrink:0')}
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
// ---------- the sheet ----------
// The card that slides up from the bottom (Cook & Craft, the Caravan tab, your crew, Reputation): the same everywhere.
// A grip and a close button on top; it closes with the button, a tap beside it, or by pulling it down (bindSheet).
// o: { label: what a screen reader calls it, body, cls: an extra class for the inner card }.
function sheet(o) {
  return `<div class="csheet" role="dialog" aria-modal="true" aria-label="${esc(o.label || '')}"><button type="button" class="csheetbg" id="shclose" aria-label="${ui('close')}"></button>
    <div class="csheetin ${o.cls || ''}"><div class="cstop"><span class="cgrip"></span><button type="button" class="csx" id="shx" aria-label="${ui('close')}">${ico('close', 16, '#7A4E14', 1.9)}</button></div>${o.body}</div></div>`;
}
function bindSheet(close) {
  const bg = $('#shclose'); if (!bg) return; bg.onclick = close;
  const x = $('#shx'); if (x) x.onclick = close;
  const card = $('.csheetin'); let y0 = null, dy = 0;
  card.addEventListener('touchstart', e => { y0 = card.scrollTop <= 0 ? e.touches[0].clientY : null; dy = 0; card.style.transition = 'none'; }, { passive: true });
  card.addEventListener('touchmove', e => { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); if (dy > 0) { card.style.transform = `translateY(${dy}px)`; if (e.cancelable) e.preventDefault(); } }, { passive: false });
  card.addEventListener('touchend', () => { if (y0 === null) return; y0 = null; card.style.transition = 'transform 0.2s ease';
    if (dy > 90) { card.style.transform = 'translateY(100%)'; setTimeout(close, 180); } else card.style.transform = ''; });
}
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
const baseOf = k => String(k).split('~')[0];
// How many you carry of a thing, its finer versions (name~rare~serrated) counted too.
H.has = (S_, k) => Object.keys(S_.items || {}).reduce((n, x) => n + (x === k || baseOf(x) === k ? S_.items[x] || 0 : 0), 0) + ((S_.mats || {})[k] || 0);   // a material in your supplies counts too
// Uses up one of the things a choice asks for (uses … spend: true): the first one you have, from your Pack or your supplies.
H.spendOne = (S_, list) => { for (const k of [].concat(list)) { const own = Object.keys(S_.items || {}).find(x => (x === k || baseOf(x) === k) && S_.items[x] > 0); if (own) return H.take(S_, own), own; if ((S_.mats || {})[k] > 0) { S_.mats[k]--; if (!S_.mats[k]) delete S_.mats[k]; return k; } } };
// Rare and epic gear gets a trait at random, from what suits its slot (data/crafting.js: quality.traitsFor).
H.withTrait = (k, q) => { const pool = q === 'uncommon' ? [] : (((CR().quality || {}).traitsFor || {})[(R.items[k] || {}).slot] || []).filter(t => R.items[k + '~' + q + '~' + t]);
  return pool.length ? k + '~' + q + '~' + pickOne(pool) : k + '~' + q; };   // an item's quality variant ('silver_blade~rare') has the picture of the thing itself
// An item's picture: its own, or for a blueprint without one, the general blueprint.
const itemPicId = k => { const id = 'item_' + baseOf(k), IM = window.IMAGES || {}; return !IM[id] && /^bp_/.test(baseOf(k)) ? 'item_blueprint' : id; };
H.itemPicId = itemPicId;
const refPic = ref => { const [t, k] = ref.split(':'); return (window.IMAGES || {})[t === 'item' ? itemPicId(k) : t === 'mat' ? (CR().mats[k] || {}).img : (T().goods[k] || {}).img]; };
const picImg = (src, pct) => `<img src="${esc(src)}" alt="" style="width:${pct || 80}%;height:${pct || 80}%;object-fit:contain;display:block">`;
const itemPic = (k, size, col, pct) => { const src = refPic('item:' + k); return src ? picImg(src, pct) : ico(itemIcon(k), size || 24, col || '#EDE3CC'); };
const matPic = (m, size, pct) => { const src = refPic('mat:' + m); return src ? picImg(src, pct || 86) : ico(CR().mats[m].icon, size || 26, '#EDE3CC'); };
function itemColour(k) { const it = R.items[k] || {}; if (it.quality && window.CRAFT) return CR().quality.colour[it.quality]; return it.kind === 'use' ? '#5E9A9B' : it.kind === 'gear' || it.kind === 'tool' ? '#7D8C97' : '#8C7BB8'; }
const itemKind = k => { const it = R.items[k] || {}; return (it.quality ? ui('q_' + it.quality) + ' ' : '') + ui('kind_' + (it.kind || 'key')); };
// Hero: Gear, Skills and Pack. Materials are the supplies on your cart, under Caravan (there are none before the open world).
function heroTabs() {
  const pts = (S.talentPts || 0) || null;
  return tabs([['gear', ui('gear'), null, 'armour'], ['skills', ui('skills2'), pts, 'skills'], ['pack', ui('pack'), null, 'pack']], heroTab, 'htab');
}
function bindHeroTabs() { document.querySelectorAll('[data-htab]').forEach(b => b.onclick = () => { heroTab = b.dataset.htab; SEL = null; VIEW = 'hero'; heroView(); }); }
function heroView() {
  if (heroTab === 'caravan' || heroTab === 'mats') { heroTab = 'gear'; if (S.world) { VIEW = 'caravan'; return caravanView(); } }
  if (heroTab === 'skills') { VIEW = 'hero'; return treeView(); }
  SCREEN = 'hero:' + heroTab;
  VIEW = 'hero';
  const head = heroTabs();
  KVSHEET = '';
  const body = heroTab === 'gear' ? gearTab() : packTab();
  $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:12px">${head}${heroTab === 'gear' ? coach('gear') : ''}${body}</main>${KVSHEET}${nav()}`, 'radial-gradient(ellipse at 50% 30%,#22303C 0%,#141A22 60%)');
  bindHeroTabs();
  document.querySelectorAll('[data-pf]').forEach(b => b.onclick = () => { packFilter = b.dataset.pf; SEL = null; heroView(); });
  const act = $('#tipact'); if (act) act.onclick = () => itemAction(act.dataset.act);
  const dr = $('#tipdrop'); if (dr) dr.onclick = () => itemAction('drop');
  const ap = $('#tipapart'); if (ap) ap.onclick = () => takeApart(SEL.slice(5));
  const rd = $('#tipread'); if (rd) rd.onclick = () => readBlueprint(SEL.slice(5));
  bindCaravan();
  const ob = $('#openbook'); if (ob) ob.onclick = () => { CR_FROM = 'hero'; BOOK_OPEN = null; openView('recipes'); };
  bindSel(heroView); bindChrome();
}
// Caravan (open world): Cart (your cart, cargo and supplies) and Crew (who travels with you).
let caravanPart = 'cart';
function caravanView() {
  VIEW = 'caravan'; SCREEN = 'caravan:' + caravanPart;
  if (SEL && SEL.startsWith('crew:')) caravanPart = 'crew';
  const head = tabs([['cart', ui('cartW'), null, 'cart'], ['crew', ui('crewW'), (S.crew || []).length || null, 'party'], ['store', ui('storehouseW'), null, 'store']], caravanPart, 'ctab');
  KVSHEET = '';
  const body = caravanPart === 'store' ? storesTab() : caravanTab(caravanPart);
  $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:12px">${head}${coach('caravan')}${body}</main>${KVSHEET}${nav()}`, 'radial-gradient(ellipse at 50% 30%,#22303C 0%,#141A22 60%)');
  document.querySelectorAll('[data-ctab]').forEach(b => b.onclick = () => { caravanPart = b.dataset.ctab; SEL = null; caravanView(); });
  bindCaravan();
  const ob = $('#openbook'); if (ob) ob.onclick = () => { CR_FROM = 'caravan'; BOOK_OPEN = null; openView('recipes'); };
  bindSel(caravanView); bindChrome();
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
        ${figureSlot(S, 'width:100%;height:100%;border-radius:93px 93px 10px 10px;background:#2C3A47;align-items:center;padding:16px;box-shadow:inset 0 0 0 2px #0E131A', 10, ui('fullBody', { n: S.name }))}
        <span style="position:absolute;left:50%;top:-9px;width:18px;height:18px;margin-left:-9px;transform:rotate(45deg);background:#E0A040;border:2px solid #0E131A;box-shadow:0 0 12px rgba(224,160,64,0.6)"></span></div>
      <div style="display:flex;flex-direction:column;gap:9px">${GEAR_SLOTS.right.map(slotBtn).join('')}</div></div>${tip}</div>
    <div style="display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center"><div style="font-family:var(--fell);font-size:24px;line-height:1;color:#F3EBDA">${esc(S.name)}</div><div class="lab" style="font-size:11px;letter-spacing:0.1em;color:#C9A56A">${esc(L().races[S.race].name)} · ${esc(L().classes[S.cls].name)} · ${esc(L().backgrounds[S.bg].name)}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:4px">${darkChip(`${Math.max(0, S.hp)}/${mh} ${ui('health')}`, '#F0A592', 'rgba(176,74,52,0.12)', '#B04A3466', 'heart', 11)}${darkChip(`${ui('lv')} ${S.level} · ${S.xp}/${need} xp`, '#F2C46E', 'rgba(224,160,64,0.12)', 'rgba(224,160,64,0.4)', 'star', 11)}</div></div>
    ${conds ? section(ui('conditions'), conds) : ''}
    ${section(ui('statsW'), statRow)}
    ${section(ui('abilities'), `<div style="position:relative"><div class="abgrid">${abil}</div>${abTip}</div>`, S.abilityPts ? darkChip(ui('pointsToSpend', { n: S.abilityPts }), '#1B1208', '#E0A040', '#E0A040', null, 11) : '')}
    ${section(ui('attacksW'), atkList)}`;
}
let PACKMSG = '';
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
function takeApart(k) { if (!fitsAll(S, scrapOf(k))) { PACKMSG = ui('apartFull', { i: iname(k) }); return heroView(); } tookApart(k, Math.random() < apartChance(S, 'works')); }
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
    const img = (window.IMAGES || {})[itemPicId(k)];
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
  if (questTab === 'rep') body = repTab();
  if (questTab === 'achieve') body = achieveTab();
  const open = questTab === 'rep' && repOpen && metFactions().includes(repOpen) ? repSheet(repOpen) : '';
  $('#app').innerHTML = screen(`${hud('solid')}<main class="main" style="gap:14px">${head}${body}</main>${open}${nav()}`, 'radial-gradient(ellipse at 50% 0%,#1E2A35 0%,#141A22 55%)');
  document.querySelectorAll('[data-qtab]').forEach(b => b.onclick = () => { questTab = b.dataset.qtab; repOpen = null; questsView(); });
  document.querySelectorAll('[data-rep]').forEach(b => b.onclick = () => { repOpen = b.dataset.rep; questsView(); });
  if (open) bindSheet(() => { repOpen = null; questsView(); });
  document.querySelectorAll('[data-qopen]').forEach(b => b.onclick = () => { questOpen = questOpen === b.dataset.qopen ? null : b.dataset.qopen; questsView(); });
  document.querySelectorAll('[data-recap]').forEach(b => b.onclick = () => renderRecap(+b.dataset.recap));
  bindChrome();
}
// ---------- reputation ----------
// The list: every faction you met, with the bar from red to teal, the pale mark where you stood a few days ago
// (data/reputation.js: lately), and why it moved. Tap one for its sheet: what they give, what wins them, what costs you.
let repOpen = null;
const REPC = () => window.REPUTATION || { lately: 3, factions: {} };
const repPos = x => Math.max(4, Math.min(96, 50 + x * 8));
const repInk = v => v < 0 ? '#F0A592' : v < 2 ? '#B9C6CF' : '#A9D6D2';
// What moved the standing with f lately: the pale mark (from) and the newest reason (last).
function repLately(f) {
  const since = nowDayOf(S) - REPC().lately, l = (S.repLog || []).filter(e => e.f === f && e.day > since);
  return { from: l.length ? l[0].from : null, last: l[l.length - 1] || null };
}
function repReason(e) {
  const P = id => (W().places[id] || {}).name || id, M = id => ((window.TRADE && T().markets[id]) || {}).name || P(id), F = id => L().ui.factions[id] || id;
  const t = e.k === 'story' ? e.w : ui('repWhy_' + e.k, { m: M(e.w), p: P(e.w), f: F(e.w) });
  return t && !/^repWhy_/.test(t) ? t : ui('repWhy_none');
}
function repWhen(day) { const d = nowDayOf(S) - day; return d <= 0 ? ui('today') : d === 1 ? ui('yesterday') : ui('nDaysAgo', { n: d }); }
// A bar, on the dark page or on the paper of the sheet.
function repBar(f, paper) {
  const now = H.repShown(S, f), { from } = repLately(f), a = from == null ? null : repPos(from), b = repPos(now);
  const trail = a == null || a === b ? '' : `<span class="reptrail ${b > a ? 'up' : 'down'}" style="left:${Math.min(a, b)}%;width:${Math.abs(b - a)}%"></span>`;
  const was = a == null || a === b ? '' : `<span class="repwas" style="left:${a}%"></span>`;
  return `<span class="repbar ${paper ? 'paper' : ''}" aria-hidden="true"><span class="repmid"></span>${trail}${was}<span class="repdot" style="left:${b}%"></span></span>`;
}
function repWhyLine(f) {
  const { last } = repLately(f);
  if (!last) return `<span class="repwhy">${esc(ui('repNoChange'))}</span>`;
  const up = last.to > last.from, little = up && Math.floor(last.to) === Math.floor(last.from);
  return `<span class="repwhy ${up ? 'up' : 'down'}"><span class="reparrow" aria-hidden="true">${up ? '▲' : '▼'}</span><span><b>${esc(ui(little ? 'repLittle' : up ? 'repWarmer' : 'repColder'))}</b> ${esc(repReason(last))}</span></span>`;
}
function repTab() {
  return `<p style="margin:-4px 2px 0;font-size:14px;line-height:1.35;color:#9FB0BC">${esc(ui('repTap'))}</p><div class="replist">${metFactions().map(f => { const v = S.rep[f] || 0;
    return `<button type="button" class="reprow" data-rep="${f}" aria-label="${esc(L().ui.factions[f] + ', ' + repLabel(v))}">
      <span class="reptop"><span class="repname">${esc(L().ui.factions[f])}</span><span class="replab" style="color:${repInk(v)}">${repLabel(v)}</span><span class="repgo">${ico('chev', 16, '#C9A56A', 2)}</span></span>
      ${repBar(f)}${repWhyLine(f)}${shutMarket(f)}</button>`; }).join('')}</div>`;
}
// What wins them and what costs you: the ways in data/reputation.js, and what the rules say themselves.
function repWays(f) {
  const D = REPC().factions[f] || { win: [], lose: [], gives: [] }, Tr = window.TRADE ? T() : { rivals: {}, markets: {} }, RR = R.repRules || {};
  const Q = (window.CHAPTERS.world || {}).quests || {}, v = S.rep[f] || 0;
  const win = D.win.map(w => {
    if (w.kind === 'quest') { const st = (S.quests || {})[w.q], title = (Q[w.q] || {}).title;
      if (!st || !title) return { icon: 'help', bg: '#8C7A5C', t: ui('repSecret', { p: w.where }), where: ui('repNotFound'), dim: true };
      return { icon: st === 'done' ? 'check' : 'quest', bg: st === 'done' ? '#9A8C73' : '#3F7F6E', t: title, where: st === 'done' ? ui('repDone') : w.where, dim: st === 'done' }; }
    const done = w.kind === 'once' && w.done && w.done(S);
    return { icon: done ? 'check' : w.kind === 'trade' ? 'coin' : 'up', bg: done ? '#9A8C73' : w.kind === 'trade' ? '#B8862F' : '#3F7F6E', t: w.t, where: done ? ui('repDone') : w.where, dim: done }; });
  const seen = new Set(), ways = win.filter(x => { const k = x.t + '|' + x.where; if (seen.has(k)) return false; seen.add(k); return true; });   // two secrets in one town: one line
  const market = Object.keys(Tr.markets).find(p => Tr.markets[p].faction === f), home = Object.keys(R.factionHome || {}).find(k => k === f);
  const lose = Object.keys(Tr.rivals).filter(g => Tr.rivals[g] === f && g !== f).map(g => ({ t: ui('repLoseRival', { f: L().ui.factions[g] }), where: ui('repTheirRival') }));
  lose.push({ t: ui('repLoseTheft'), where: f === 'watch' ? ui('repAnywhere') : home ? W().places[R.factionHome[f]].name : ui('repAnywhere') });
  if (market) lose.push({ t: ui('repLoseLate'), where: Tr.markets[market].name });
  (D.lose || []).forEach(l => lose.push(l));
  if (RR.fade && v >= RR.fade.from) lose.push({ t: ui('repLoseFade'), where: ui('repFriendsForget') });
  const next = (D.gives || []).find(g => g.at > v);
  return { win: ways, lose, next, market: market ? Tr.markets[market].name : null, v };
}
function repSheet(f) {
  const D = REPC().factions[f] || {}, w = repWays(f), v = w.v, log = (S.repLog || []).filter(e => e.f === f).slice(-5).reverse();
  const k = v <= -3 ? '-2' : v < 0 ? '-1' : v < 2 ? '0' : v < 4 ? '1' : '2';
  const row = (x, minus) => `<div class="repway ${x.dim ? 'dim' : ''}"><span class="repico" style="background:${minus ? '#A8452F' : x.bg}">${ico(minus ? 'minus' : x.icon, 14, '#FFF8EA', 2)}</span><span><span class="t">${esc(x.t)}</span><small>${esc(x.where)}</small></span></div>`;
  const nextT = v <= (window.TRADE ? T().hostile : -3) && w.market ? ui('repMarketAgain', { m: w.market }) : w.next ? w.next.t : v >= 4 ? ui('repAllGiven') : w.market ? '' : ui('repAllGiven');
  const prices = w.market && v < 4 && v > (window.TRADE ? T().hostile : -3) ? ui('repBetterPrices', { m: w.market }) : '';
  return sheet({ label: L().ui.factions[f], cls: 'repsheet', body: `
    <div><h2 class="repsh">${esc(L().ui.factions[f])}</h2><p class="repwho">${esc(D.who || (L().ui.factionDesc || {})[f] || '')}</p></div>
    <div class="repbig">${repBar(f, true)}<div class="repsteps">${[['-2', 14], ['-1', 37], ['0', 54], ['1', 70], ['2', 88]].map(([k, x]) => `<span style="left:${x}%">${L().ui.rep[k]}</span>`).join('')}</div>
      <p>${esc(ui('repNow_' + k))}</p></div>
    ${nextT || prices ? `<div class="repnext">${nextT === ui('repAllGiven') && !prices ? '' : `<b>${esc(ui('repNext'))}</b>`}<span>${esc([nextT, prices].filter(Boolean).join(' '))}</span></div>` : ''}
    <section><h3 class="win">${esc(ui('repWins'))}</h3>${w.win.map(x => row(x)).join('')}</section>
    <section><h3 class="lose">${esc(ui('repCosts'))}</h3>${w.lose.map(x => row(x, true)).join('')}</section>
    ${log.length ? `<section><h3>${esc(ui('repLately'))}</h3>${log.map(e => { const up = e.to > e.from; return `<div class="replog"><span class="${up ? 'up' : 'down'}" aria-hidden="true">${up ? '▲' : '▼'}</span><span>${esc(repReason(e))}<small> · ${esc(repWhen(e.day))}</small></span></div>`; }).join('')}</section>` : ''}
    ${shutMarket(f)}` });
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

// ---------- falling, conditions that last a while, and using what is in your Pack ----------
// You fell (health 0). Wherever you wake up: patched up to full health, rid of what the fight did to you, with a
// Brush with Death that nothing cures, and less liked by the faction of that place (rules: death). Counted.
// ---------- reputation (data/rules.js repRules) ----------
// Every change of standing from the story goes through here: slow to win near the top, a rival that notices, a friend
// who feels betrayed. S.repPart[f] holds the good turns towards the next point; S.repSeen[f] the day you last won some.
// How far you stand with f, with the good turns towards the next point as a part of it (the diamond on the bar).
H.repShown = (S_, f) => {
  const v = S_.rep[f] || 0, need = ((R.repRules || {}).slow || []).reduce((m, [from, k]) => v >= from ? k : m, 1);
  return v + (need > 1 ? Math.min(need - 1, (S_.repPart || {})[f] || 0) / need : 0);
};
// What moved your standing, for the pale mark and "Lately" under Reputation. k: what kind of reason, w: what about.
// k: story (w: the choice you made), trade / order / late (w: the place), rival (w: the faction you grew closer to),
// fade, crime (w: the place), fall (w: the place). H.repWhy: the choice being played (js/scenes.js).
H.repNote = (S_, f, from, k, w) => {
  const to = H.repShown(S_, f); if (to === from) return;
  S_.repLog = S_.repLog || [];
  S_.repLog.push({ f, from, to, k: k || 'story', w: w != null ? w : (k ? '' : H.repWhy || ''), day: nowDayOf(S_) });
  if (S_.repLog.length > 60) S_.repLog.splice(0, S_.repLog.length - 60);
};
H.repChange = (S_, f, n, opt) => {
  const RR = R.repRules || {}, T = window.TRADE || {}; opt = opt || {};
  S_.repPart = S_.repPart || {}; S_.repSeen = S_.repSeen || {}; S_.repGrudge = S_.repGrudge || {};
  const was = H.repShown(S_, f);
  if (n > 0) {
    S_.repSeen[f] = nowDayOf(S_);
    for (let i = 0; i < n; i++) {
      const v = S_.rep[f] || 0, need = (RR.slow || []).reduce((m, [from, k]) => v >= from ? k : m, 1);
      S_.repPart[f] = (S_.repPart[f] || 0) + 1;
      if (S_.repPart[f] >= need) { S_.rep[f] = v + 1; S_.repPart[f] = 0; }
    }
    H.repNote(S_, f, was, opt.k, opt.w);
    const r = opt.rival === false || H.passive(S_, 'noRival') ? null : (T.rivals || {})[f];
    if (r && RR.rivalEvery) {
      S_.repGrudge[r] = (S_.repGrudge[r] || 0) + n;
      while (S_.repGrudge[r] >= RR.rivalEvery) { S_.repGrudge[r] -= RR.rivalEvery; if ((S_.rep[r] || 0) > (T.rivalFloor ?? -2)) { const w0 = H.repShown(S_, r); S_.rep[r] = (S_.rep[r] || 0) - 1; H.repNote(S_, r, w0, 'rival', f); } }
    }
  } else if (n < 0) {
    const v = S_.rep[f] || 0, B = RR.betrayed;
    S_.rep[f] = v + n - (B && v >= B.from ? B.extra : 0); S_.repPart[f] = 0;
    H.repNote(S_, f, was, opt.k, opt.w);
  }
};
// A friend you do nothing for slips back, one point at a time (checked when you rest).
H.repFade = S_ => {
  const F = (R.repRules || {}).fade; if (!F || !S_.world || !S_.rep) return;
  const today = nowDayOf(S_); S_.repSeen = S_.repSeen || {};
  for (const f of R.factions) {
    if ((S_.rep[f] || 0) < F.from) continue;
    if (S_.repSeen[f] == null) { S_.repSeen[f] = today; continue; }   // an old save: the clock starts now
    if (today - S_.repSeen[f] >= F.days) { const w0 = H.repShown(S_, f); S_.rep[f] = Math.max(F.to, S_.rep[f] - 1); S_.repSeen[f] = today; (S_.repPart || {})[f] = 0; H.repNote(S_, f, w0, 'fade'); }
  }
};
// A theft that is noticed: the Watch, and whoever holds the town where it happened.
H.crime = S_ => {
  const C = (R.repRules || {}).crime || {}, home = S_.world && Object.keys(R.factionHome || {}).find(k => R.factionHome[k] === S_.place);
  if (C.watch) H.repChange(S_, 'watch', C.watch, { k: 'crime', w: S_.place });
  if (C.home && home && home !== 'watch') H.repChange(S_, home, C.home, { k: 'crime', w: S_.place });
};
H.knockedOut = S_ => {
  const D = R.death; D.cures.forEach(c => { delete S_.conditions[c]; });
  H.addTimed(S_, 'near_death', D.days); S_.hp = maxhp(S_);
  const f = (S_.world && Object.keys(R.factionHome || {}).find(k => R.factionHome[k] === S_.place)) || 'watch';
  const was = S_.rep[f] || 0, w0 = H.repShown(S_, f); S_.rep[f] = Math.min(was, Math.max(D.floor, was + D.rep)); S_.lastPatched = f; H.repNote(S_, f, w0, 'fall', S_.place);   // bad luck alone never costs more than the floor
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

// ---------- what the stories and the tests may ask ----------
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
  const ph = n => faceSlot(n, 52, 9, n.name.split(' ')[0], true);
  const hours = s => { const m = Math.round((s.played || 0) / 60000); return m < 60 ? ui('minPlayed', { n: m }) : ui('hPlayed', { n: Math.round(m / 60) }); };
  const list = slots.map((s, i) => s && !s.passed ? `<div style="position:relative"><button class="jslot ${i === slots.findIndex(x => x) ? 'first' : ''}" data-load="${i}">${ph(s)}<span style="flex-grow:1;min-width:0;display:flex;flex-direction:column;gap:2px;text-align:left"><span style="font-family:var(--fell);font-size:19px;line-height:1.1;color:#F3EBDA">${esc(s.name)}</span><span class="lab" style="font-size:10px;color:#C9A56A">${ui('lv')} ${s.level} · ${esc(L().classes[s.cls].name)} · ${esc(L().races[s.race].name)}</span><span style="font-size:13.5px;color:#9FB0BC">${ui('chapterShort', { n: roman(s.chapter) })} · ${esc(window.CHAPTERS[s.chapter].place)}</span></span><span style="flex-shrink:0;display:flex;flex-direction:column;align-items:flex-end;gap:4px"><span class="lab" style="font-size:10px;color:#7D8C97">${hours(s)}</span>${ico('chev', 18, i === slots.findIndex(x => x) ? '#C99A4A' : '#5B6E7C')}</span></button><button class="jdel" data-del="${i}" aria-label="${ui('delete')} ${esc(s.name)}">✕</button></div>` : '').join('');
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
    <div style="display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center"><span class="greyface">${faceSlot(s, 96, 12, s.name.split(' ')[0], true)}</span><span class="lab" style="color:#8C98A1">${esc(p.how || ui('passedAway'))}</span><h1 class="h1" style="font-size:32px;color:#D5DADD">${esc(s.name)}</h1>${divider(160, '#5B6E7C')}</div>
    ${parchment(`<span class="lab" style="color:#8A5A1A">${ui('howItEnded')}</span><span style="font-family:var(--fell);font-size:21px;line-height:1.1">${esc(p.title)}</span><p style="margin:0;font-size:15.5px;line-height:1.5">${esc(p.why || '')}</p>
      ${row(ui('heroW'), `${L().races[s.race].name} · ${L().classes[s.cls].name} · ${ui('lv')} ${s.level}`)}${row(ui('storyW'), `${ui('chapterShort', { n: roman(p.chapter) })} · ${ui('dayN', { n: p.day })}`)}`, 'padding:14px 16px')}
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
function beginHero(slotN, name, race, bg, cls, extra) {
  S = newHero(slotN, name, race, bg, cls, extra); S.stats = { tests: 0, passed: 0, goldStart: S.gold }; S.sessionStart = Date.now();
  go(chapter().start); if (!$('#overlay').classList.contains('on')) tellNumbers();
}

// ---------- the parts in files of their own (js/fights.js, js/trade.js, js/map.js) ----------
// PART: what they may use of the engine. Afterwards each part adds what it brings, so that the next one can use it too.
const PART = {
  get S() { return S; },
  get SCREEN() { return SCREEN; }, set SCREEN(v) { SCREEN = v; },
  get VIEW() { return VIEW; }, set VIEW(v) { VIEW = v; },
  get SEL() { return SEL; }, set SEL(v) { SEL = v; },
  get RESUME() { return RESUME; }, set RESUME(v) { RESUME = v; },
  get heroTab() { return heroTab; }, set heroTab(v) { heroTab = v; }, heroTabs, bindHeroTabs, caravanView,
  get caravanPart() { return caravanPart; }, set caravanPart(v) { caravanPart = v; },
  get CR_FROM() { return CR_FROM; }, set CR_FROM(v) { CR_FROM = v; },
  get BOOK_OPEN() { return BOOK_OPEN; }, set BOOK_OPEN(v) { BOOK_OPEN = v; },
  get PACKMSG() { return PACKMSG; }, set PACKMSG(v) { PACKMSG = v; },
  get KVSHEET() { return KVSHEET; }, set KVSHEET(v) { KVSHEET = v; },
  get ACC() { return ACC; }, set ACC(v) { ACC = v; },
  COND_STYLE, blessings, reshuffle, classTalents, forgetTalents, reconcile, R, addXp, chapter, ui, passive, foeName, save,
  chipRows, faceSlot, heroPic, badName, validName, beginHero,
  levelGate, render, skill, iname, pname, L, sname, maxhp, passiveFrom, edge, H, clamp, showCheck, isClassCard, val, W,
  parchment, esc, chip, goldBtn, $, go, screen, hud, nav, bindChrome, tryAgain, backToStep, ename, darkChip, slot,
  itemIcon, refPic, coach, buzz, itemColour, tipCard, tipLab, itemKind, tipName, tipText, idesc, matPic, section,
  repLabel, metFactions, tabs, bindSel, deadlyRoad, condLossAhead, renderInter, passTime, drawEvent, PHASES, meetEvent,
  openView, shuffle, baseDeck, cardTotal, itemPic, cardSign, cardFaceBig, SKILL_STYLE, feel, hear, testDone, hub,
  infoText, heroView, picImg, canLearn, perkSource, perkIcon, pickAt, perkCost, pdesc, learn, NET, title, renderMenu,
  load, openJournal, syncLine, SYNC, when, ui_, TALLY, notice, tell, sheet, bindSheet
};
const { create } = Object.assign(PART, window.PARTS.createView(PART));
const {
  treeView, CORE_FIT
} = Object.assign(PART, window.PARTS.treeView(PART));
const {
  renderAccount, privacyText, askSure, accRow, accLine, openAccount
} = Object.assign(PART, window.PARTS.accountView(PART));
const { fixup, freshMarks } = Object.assign(PART, window.PARTS.oldSaves(PART));
const {
  choiceBonus, crewWith, settleWages, returnParties, moodAll, CV
} = Object.assign(PART, window.PARTS.caravanRules(PART));
const { lookOver, innCard } = Object.assign(PART, window.PARTS.crewView(PART));
const {
  openStables, repaired, stablesView, caravanTab, bindCaravan
} = Object.assign(PART, window.PARTS.caravanView(PART));
const {
  CR, recipeName, learnRecipe, hearOf, knows, mname, mdesc, whereToGet, takeMat, giveMat, listMats, ensureCraft,
  craftQuestCheck, bagSlots, addMats, fitsAll
} = Object.assign(PART, window.PARTS.craftRules(PART));
const {
  openCraft, cooked, craftTest, craftView, recipesView, matsTab
} = Object.assign(PART, window.PARTS.craftView(PART));
const { startFight, landed, learnInFight, renderFight, renderReport, talentDmg, hpCostOf, actionLabel, ACTION_ICON,
  threat, drinkUp, damage, attackDmg } = Object.assign(PART, window.PARTS.fights(PART));
const { T, openMarket, marketView, today, shopPanel, bindShop, matSalePrice, gname, gdesc, packCap, tradeClosed,
  ensureTrade, pickOne, shopCost, goodPic, cartUsed } = Object.assign(PART, window.PARTS.trade(PART));
const { mapView, enterWorld, findRoute } = Object.assign(PART, window.PARTS.map(PART));
const { openStore, storeView, storesTab } = Object.assign(PART, window.PARTS.storeView(PART));
const { searchStop, partyCards, wageSheet, bindWages } = Object.assign(PART, window.PARTS.searchView(PART));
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
