// A recording of the whole story: what every scene, choice, effect, quest and fight does, for many different heroes.
// While the stories move out of the code (docs/story-plan.md) nothing of this may change.
//
//   npm run story-record                 make the recording again, after a change to the story that you wanted
//   npm run story-diff -- <tag> [scene]  show what is different from an older version: texts, choices and effects
//   npm test                             plays the recording against the game (tests/story-record.test.js)
//
// How it works. For every scene we know what it looks at (flags, quests, things, crowns, the hour...). The recording holds a
// list of values for each of those. From that list come the same heroes every time: each value once, and many mixes. For each
// hero everything in the scene is asked or done: all texts, which choices show, what each effect changes. The answer becomes
// a short code of eight letters. A different code means that something in the story changed.
const fs = require('fs'), path = require('path');
const { createHash } = require('crypto');
const root = process.env.GAME_ROOT || path.join(__dirname, '..');
const { game } = require('./game');
const FILE = path.join(__dirname, 'story-record.json');

const MIXES = 90;           // heroes with a random mix of values, for each scene
const seeded = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const number = s => parseInt(createHash('sha1').update(s).digest('hex').slice(0, 8), 16);
const short = s => createHash('sha1').update(s).digest('hex').slice(0, 8);
const copy = o => JSON.parse(JSON.stringify(o));

// These do something to the hero; everything else only answers.
const DOES = new Set(['fx', 'enter', 'open', 'winFx', 'loseFx', 'start', 'init']);
// These answer yes or no; what they give back for yes does not matter.
const YES_NO = new Set(['show', 'need', 'req']);
// How the game remembers a choice, and when you played: not part of the story, and free to change.
const NOT_STORY = new Set(['v', 'memV', 'mem', 'memOld', 'tried', 'lessons', 'cool', 'pendingCool', 'lastTry', 'via', 'step', 'uid', 'version', 'sessionStart', 'lastAt', 'times', 'played', 'slot', 'interChanges', 'goldSeen', 'earned', 'lastCheck', 'blessFull']);
// Not a difference: a class that has no looks, and 'undefined' where a hero that cannot exist misses something.
const tidy = s => s.replace(/\bundefined\b/g, '').replace(/<(p|ul) class="(small|warn|note|ch2note|howto)">/g, '<$1>').replace(/\s+/g, ' ').replace(/> </g, '><').replace(/ (?=<\/p>)/g, '').replace(/(<p[^>]*>) /g, '$1').trim();

// ---------- the parts of the story ----------
// { chapter, key, value } for each scene, quest, fight and what else a chapter has.
function parts(w) {
  const out = [];
  for (const ch of Object.keys(w.CHAPTERS)) {
    const C = w.CHAPTERS[ch];
    for (const id in C.scenes) out.push({ chapter: ch, key: `${ch}/${id}`, value: C.scenes[id], scene: id });
    for (const id in C.quests || {}) out.push({ chapter: ch, key: `${ch}/quest ${id}`, value: C.quests[id] });
    for (const id in C.encounters || {}) out.push({ chapter: ch, key: `${ch}/fight ${id}`, value: C.encounters[id] });
    for (const k of ['hub', 'echoes', 'clues', 'clueQuest', 'decks', 'main', 'mainStages']) if (C[k]) out.push({ chapter: ch, key: `${ch}/(${k})`, value: C[k] });
  }
  return out;
}

// ---------- one hero ----------
// The game keeps its hero in one object that never changes place; we fill it with the hero we want.
function stage() {
  const g = game().start({ race: 'human', cls: 'fighter' }), w = g.w, S = g.S, errors = [];
  // A hero from a list can be one that cannot exist. What goes wrong then is an answer too, not something to print.
  g.d.defaultView.addEventListener('error', e => { errors.push(e.message); e.preventDefault(); });
  const put = json => { for (const k of Object.keys(S)) delete S[k]; w.Object.assign(S, w.JSON.parse(json)); w.H.repWhy = '';   // no choice from an earlier hero as the reason for a change of reputation
    try { S.hp = Math.min(S.hp, w.H.maxhp(S)); } catch (e) { /* a hero that cannot exist */ }
    // The game itself does this before anything happens: the cart and the crew are in order, and an event knows where you were going.
    S.after = S.after || (S.world ? 'w_ysmund' : 'square'); if (S.world || S.crew || S.cart) try { w.H.seatFree(S); } catch (e) { /* a hero that cannot exist */ } };   // never more health than the most you can have
  const most = v => { try { return Math.min(v, w.H.maxhp(S)); } catch (e) { return v; } };   // the game does this after every choice
  // Two ways to say the same count as one: a flag that is off, 0 or was never on, and an empty purse.
  const fields = () => { const o = {}; for (const k of Object.keys(S)) { const v = S[k]; if (NOT_STORY.has(k)) continue;
    if (v && typeof v === 'object' && !Array.isArray(v) && !w.Array.isArray(v)) for (const x of Object.keys(v)) { if (k === 'condFrom' && !w.RULES.condTicks[x]) continue;   // since when: only for what gets worse every day
      if (k !== 'flags' || (v[x] !== false && v[x] !== 0)) o[k + '.' + x] = w.JSON.stringify(v[x]); } else o[k] = w.JSON.stringify(k === 'gold' && v < 0 ? 0 : k === 'hp' ? most(v) : v); } return o; };
  return { g, w, S, put, fields, errors };
}
// Scenes you only reach in one way: a hero who cannot be there is not recorded.
const NEEDS = { c2_sacrifice: S => (S.crew || []).some(m => !m.away) };
// Asks and does everything in one part of the story. view(S): what the story gets to see (the maker of the recording listens in).
function play(st, part, json, view = S => S) {
  const { w, S, put, fields } = st, out = [];
  put(json); if (NEEDS[part.scene] && !NEEDS[part.scene](S)) return out;
  const before = fields(); let dirty = false;
  const call = (f, does, at) => {
    if (dirty) { put(json); dirty = false; }
    w.Math.random = seeded(7); let r;
    try { r = f(view(S)); } catch (e) { r = '(not possible)'; }
    if ((YES_NO.has(at.split('.').pop()) || /^(steps\.\d+\.1|choices\.\d+\.0)$/.test(at)) && r !== '(not possible)') return !!r;
    if (does) {
      dirty = true; const now = fields(), d = {};
      for (const k of new Set([...Object.keys(before), ...Object.keys(now)])) if (before[k] !== now[k]) d[k] = now[k] === undefined ? null : now[k];
      return r === '(not possible)' ? r : at.endsWith('start') ? [d, r] : d;
    }
    if (at === 'redirect') dirty = true;   // may draw an event
    return r;
  };
  const walk = (x, at, key) => {
    if (typeof x === 'function') return walk(call(x, DOES.has(key), at), at, key + '()');
    if (typeof x === 'string' && x === part.scene && /(^|\.)go$/.test(at)) return;   // staying here is the same as going nowhere
    if (typeof x === 'string') return x && out.push([at, tidy(x)]);   // an empty text is the same as no text
    if (x === null || x === undefined || x === false || typeof x !== 'object') { if (x || x === 0) out.push([at, x]); return; }
    if (typeof x.nodeType === 'number') return;
    // A choice that this hero cannot see or cannot press: what it would do does not matter. Only for choices that are pressed
    // by somebody else in the recording, so nothing is lost.
    const m = part.scene && part.pressed && /^choices\.(\d+)$/.exec(at); let keys = Object.keys(x);
    if (m && part.pressed.has(+m[1])) { const no = k => typeof x[k] === 'function' && call(x[k], false, at + '.' + k) !== true; if (no('show')) return; if (no('need')) keys = keys.filter(k => ['t', 'show', 'need', 'needTxt', 'badge', 'starts', 'day', 'once'].includes(k)); }
    if (at && 'needTxt' in x && typeof x.need === 'function' && call(x.need, false, at + '.need') === true) keys = keys.filter(k => k !== 'needTxt');   // why it is closed: only when it is
    for (const k of keys) { if (k === 'id' && !Array.isArray(x)) continue; walk(x[k], at ? at + '.' + k : k, Array.isArray(x) ? key : k); }
  };
  walk(part.value, '', '');
  return out.sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);   // in which order a file says things does not matter
}
// The same through the real screen: open the scene and press choices, with a good card and with a bad one.
function click(st, part, json, which) {
  const { g, w, S, put, fields } = st, out = [];
  const open = () => { g.settle(); st.errors.length = 0; put(json); S.scene = part.scene; S.fight = null; S.inter = null; S.step = null; S.mem = {}; w.Math.random = seeded(7); g.q('[data-nav=story]').click(); };
  // The buttons on the screen, each with its place in the list of choices of the scene (hidden choices are not on the screen).
  const buttons = () => { const seen = (w.__ysmund.visibleChoices || w.visibleChoices)(part.value); return g.all('#app [data-c]').map(b => ({ b, i: seen[+b.dataset.c] ? seen[+b.dataset.c]._i : -1 })); };
  open(); if (st.errors.length) return [['', '(not possible)']];
  const before = fields(); out.push(['choices', buttons().map(({ b, i }) => `${i} ${b.disabled ? 'closed' : 'open'}`)]);
  for (const i of which) for (const card of ['+2', 'miss']) {
    open(); const { b } = buttons().find(x => x.i === i) || {}; if (!b || b.disabled) break;
    let tested = false; S.pile = Array(12).fill(card); S.needShuffle = false; const pile = w.JSON.stringify(S.pile), press = x => { w.Math.random = seeded(7); x.click(); }; press(b);
    for (let k = 0; k < 6; k++) { const x = g.q('#flipcard') && !g.q('#ckgo') ? g.q('#flipcard') : g.q('#ckgo'); if (!x) break; tested = true; press(x); }
    const now = fields(), d = { told: S.inter ? tidy(typeof S.inter === 'string' ? S.inter : w.JSON.stringify(S.inter)) : '' }; if (now.pile === pile) delete now.pile;
    for (const k of new Set([...Object.keys(before), ...Object.keys(now)])) if (k !== 'pile' && k !== 'inter' && k !== 'fight' && before[k] !== now[k]) d[k] = now[k] === undefined ? null : now[k];
    if (S.fight) d.fight = S.fight.key; if (st.errors.length) d.error = '(not possible)';
    out.push([`press ${i} ${tested ? card : ''}`, d]); if (!tested) break;
  }
  return out;
}
// A few heroes who together can press every choice of a scene: { base, set, press: [which choices] }.
function toClick(st, part, vary, bases, byHand = []) {
  const n = (part.value.choices || []).length, found = [], left = new Set([...Array(n).keys()]); let tries = 0;
  const can = (c, i) => { try { const S = st.S; return left.has(i) && (!c.show || c.show(S)) && (!c.need || c.need(S)) && !(c.once && S.flags[c.once]) && !(c.day && S.time && S.time.phase === 3); } catch (e) { return false; } };
  if (n) for (const h of [...byHand, ...heroes(part.key, vary, bases)]) {
    if (!left.size || tries > 150) break;
    const json = heroJson(bases, h); st.put(json); const now = part.value.choices.map((c, i) => can(c, i) ? i : -1).filter(i => i > -1); if (!now.length) continue; tries++;
    const out = click(st, part, json, now), done = now.filter(i => out.some(([at, d]) => at.startsWith(`press ${i} `) && !d.error));
    if (done.length) { done.forEach(i => left.delete(i)); found.push(Object.assign({}, h, { press: done, code: codeOf(click(st, part, json, done)) })); }
  }
  return { clicks: found, left: [...left] };
}
const inOrder = (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(x => [x, v[x]])) : v;
const codeOf = out => short(JSON.stringify(out, inOrder));

// ---------- the heroes for one part ----------
const setIn = (s, p, v) => {
  if (p.startsWith('perks:')) { const id = p.slice(6), has = s.perks.includes(id); if (v && !has) s.perks.push(id); if (!v && has) s.perks = s.perks.filter(x => x !== id); return; }
  const k = p.split('.'), last = k.pop(); let o = s; for (const x of k) o = o[x] = o[x] && typeof o[x] === 'object' ? o[x] : {};
  if (v === null) delete o[last]; else o[last] = copy(v);
};
// Two things that never happen: a hero without any flags at all, and a flag that counts (1, 2, 3) and is only "yes".
const possible = vary => Object.fromEntries(Object.entries(vary).filter(([p]) => p !== 'flags').map(([p, l]) => [p, l.some(v => typeof v === 'number') ? l.filter(v => v !== true) : l]).filter(([, l]) => l.length));
// Always the same list: every kind of hero, every value once, and mixes. Then the heroes who can press a choice, each time
// with one thing about them different: that is where a condition turns from yes to no.
function* heroes(key, all, bases, clicks = []) {
  const vary = possible(all);
  const paths = Object.keys(vary), rnd = seeded(number(key)), any = a => a[Math.floor(rnd() * a.length)];
  for (let b = 0; b < bases.length; b++) yield { base: b, set: {} };
  for (const p of paths) for (const v of vary[p]) for (let b = 0; b < bases.length; b++) if (b === 0 || paths.length < 25) yield { base: b, set: { [p]: v } };
  if (paths.length > 1) for (let n = 0; n < MIXES + paths.length * 4; n++) { const set = {}, much = 0.25 + rnd() * 0.65; for (const p of paths) if (rnd() < much) set[p] = any(vary[p]); yield { base: Math.floor(rnd() * bases.length), set }; }
  for (const c of clicks) for (const p of paths) for (const v of vary[p]) yield { base: c.base, set: Object.assign({}, c.set, { [p]: v }) };
}
const heroJson = (bases, h) => { const s = copy(bases[h.base]); for (const p in h.set) setIn(s, p, h.set[p]); return JSON.stringify(s); };

// Which choices of a scene somebody in the recording presses.
const pressedBy = clicks => new Set((clicks || []).flatMap(c => c.press));
module.exports = { pressedBy, NOT_STORY, FILE, root, parts, stage, play, click, toClick, codeOf, heroes, heroJson, copy, seeded, tidy };
