// Makes the recording of the story, and compares two versions. See tests/story-record.js.
//   node tests/story-tools.js record | gaps | side <tag or commit> [games] | diff <tag or commit> [part of a scene name] | dump <file> [name]
const fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');
const R = require('./story-record');
const { game: newGame } = require('./game');
const [cmd, a1, a2] = process.argv.slice(2);

// ---------- the heroes everything starts from ----------
function bases() {
  const game = () => { const g = newGame(); g.w.Math.random = R.seeded(3); return g; };   // the same cards and events every time
  const one = game().start({ race: 'human', cls: 'fighter', bg: 'sailor', name: 'Wren' }), w1 = one.w, first = R.copy(one.S);
  const act = (n, more) => Object.assign(R.copy(first), { act: n }, more);
  const world = more => {
    const g = game().start({ race: 'felari', cls: 'rogue', name: 'Wren' });
    g.at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle();
    const S = g.S; more(S); return R.copy(S);
  };
  const cook = { id: 'h1', name: 'Mette', role: 'cook', lv: 3, wage: 2, mood: 7, motto: '', goal: { type: 'days', n: 99 }, goalTxt: '', prog: {} }, scout = Object.assign({}, cook, { id: 'h2', name: 'Aslak', role: 'scout', lv: 2 });
  const been = { ysmund: 1, camp: 1, greyhold: 1, saltmere: 1, ruin: 1 };
  const all = {
    1: [act(1), act(2, { nights: 2, gold: 40 }), act(3, { nights: 4, gold: 40, level: 3 })],
    world: [
      world(() => {}),
      world(S => { Object.assign(S, { place: 'greyhold', visited: been, level: 6, baseHp: 40, hp: 30, gold: 60, crew: [cook, scout], time: { day: 14, phase: 1 }, act: 4 }); Object.assign(S.flags, { outcome2: 'The Sealed Deep', ch2_done: true }); S.quests.q_hollow = 'done'; S.stats.journeys = 6; }),
      world(S => { Object.assign(S, { place: 'saltmere', visited: been, level: 11, baseHp: 60, hp: 60, gold: 200, crew: [cook], time: { day: 40, phase: 3 } }); Object.assign(S.flags, { outcome2: 'The Light Returned', ch2_done: true, outcome3: "The Watch's Light", ch3_done: true }); S.quests.q_hollow = 'done'; S.stats.journeys = 20; })
    ]
  };
  void w1;
  for (const k in all) for (const s of all[k]) { s.uid = 'hero'; for (const t of ['sessionStart', 'lastAt', 'played']) s[t] = 0; s.version = ''; s.chapter = k === '1' ? 1 : 'world'; s.mem = {}; s.tests = []; }
  return all;
}

// ---------- what a scene looks at, and which values are worth trying ----------
const source = () => { let t = ''; for (const f of fs.readdirSync(path.join(R.root, 'data')).filter(f => f.endsWith('.js'))) t += fs.readFileSync(path.join(R.root, 'data', f), 'utf8') + '\n'; 
  // The files in data/story say the same in words: turn 'flag.x is up', { x: 'up' } and 'flag.x >= 2' into what the lists below look for.
  for (const f of require('../tools/storycheck/world').storyPaths(R.root)) { const s = fs.readFileSync(path.join(R.root, f), 'utf8');
    for (const m of s.matchAll(/\b(?:flag|quest)\.(\w+) is (?:not )?(?:"([^"]+)"|([a-z]\w*))/g)) if (m[3] !== 'not' && m[3] !== 'started') t += `S.${m[1]} === '${m[2] || m[3]}'\n`;
    for (const m of s.matchAll(/\b(\w+): '(\w+)'/g)) t += `S.${m[1]} = '${m[2]}'\n`; for (const m of s.matchAll(/\b(?:[a-z]+\.)?(\w+) (>=|<=|>|<) (\d+)/g)) t += `S.${m[1]} ${m[2]} ${m[3]}\n`; for (const m of s.matchAll(/(\w+): \{ add:/g)) t += `S.flags.${m[1]} || 0\n`; }
  return t + ['engine', 'scenes', 'fights', 'trade', 'map'].map(f => path.join(R.root, 'js', f + '.js')).filter(f => fs.existsSync(f)).map(f => fs.readFileSync(f, 'utf8')).join('\n'); };
function wordsFor(src) {   // S.flags.x === 'open' and S.flags.x = 'open' both tell that 'open' is a value of x
  const m = {}; for (const x of src.matchAll(/\.(\w+)\s*(?:===|!==|=)\s*(?:'([^'\n]*)'|"([^"\n]*)")/g)) (m[x[1]] = m[x[1]] || new Set()).add(x[2] === undefined ? x[3] : x[2]);
  for (const x of src.matchAll(/finish\('\w+', '(\w+)', '(\w+)'/g)) (m[x[1]] = m[x[1]] || new Set()).add(x[2]);   // how a small story ended
  for (const x of src.matchAll(/\b(\w+)End\('(\w+)'/g)) (m[x[1] + '_end'] = m[x[1] + '_end'] || new Set()).add(x[2]); return m;
}
function numbersFor(src) { const m = {}; for (const x of src.matchAll(/flags\.(\w+) \|\| 0/g)) m[x[1]] = new Set([1, 2, 3]); for (const x of src.matchAll(/\.(\w+)(?: \|\| 0\))?\s*(?:===|!==|>=|<=|>|<)\s*(-?\d+)/g)) (m[x[1]] = m[x[1]] || new Set()).add(+x[2]); return m; }
const SKIP = /^(mem|tried|lessons|cool|decks|pile|extra|markets|seen|offers|chapters|hires|exped|tests|name|uid|baseHp|xp|pendingLevel|lastEv|cityEv|condFrom|condSeen|questNew|conditions|timed)\b/;
const wide = ns => { const s = new Set(); for (const n of ns) { s.add(n - 1); s.add(n); s.add(n + 1); } return [...s]; };
// Things that are more than one word or number.
function special(w, base) {
  const named = Object.keys(w.CARAVAN.named).map(id => Object.assign({ mood: 7, prog: {}, since: 1 }, R.copy(w.CARAVAN.named[id]), { id, named: true })), cook = base.world[2].crew[0];
  return {
    lastThreat: Object.keys(w.THREATS && w.CHAPTERS.world.threats || {}),
    crew: [[], [cook], named, named.map(m => Object.assign({}, m, { away: { site: 'skerry_point', back: 99 } })), ...named.map(m => [m]), ...Object.keys(w.EXPED.sites).map(site => [Object.assign({}, cook, { away: { site, back: 99 } })])],
    'flags.parted': [null, ...named.flatMap(m => ['fell', 'farewell', 'sent'].map(how => ({ [m.id]: how })))],
    'cart.cond': ['ok', 'worn', 'damaged'], 'cart.kind': Object.keys(w.CARAVAN.carts), sore: [null, { spire: 1 }, { spire: 2 }, { spire: 3 }], cool: [null, { 'kettle#armwrestle': { n: 3, until: 999 }, 'inn#armwrestle': { n: 3, until: 999 } }],
    gathered: [null, ...[0, 1, 2, 5].flatMap(week => [1, 3].map(n => Object.assign({ week }, ...Object.keys(w.CRAFT.gather || {}).map(k => ({ [k]: n })))))],
    exped: [null, Object.assign({}, ...Object.keys(w.EXPED.sites).map(k => ({ [k]: { n: 9, until: 99, unique: true } })))]
  };
}
// Heroes we add by hand, for a choice that needs so much at once that chance does not find it.
const BY_HAND = {
  'world/w_sm_tavern': [{ base: 2, set: { 'quests.q_business': 'active', 'flags.biz_end': null, 'flags.biz_letter': null, 'flags.c3_accused': 'jorik', 'flags.c3_jorik_ally': true, 'flags.biz_jorik': null } }],
  'world/w_saltmere': [{ base: 2, set: { 'quests.q_business': 'active', 'flags.biz_end': null, 'flags.biz_letter': null, 'time.phase': 3 } }],
  'world/w_gh_inn': [{ base: 1, set: { 'quests.q_supper': 'active', 'flags.pell_saved': true, 'flags.supper_end': null, 'time.phase': 3 } }]
};
function valuesFor(p, now, words, numbers, w, extra) {
  if (extra[p]) return extra[p];
  if (SKIP.test(p)) return null;
  if (p.startsWith('perks:')) return [0, 1];
  const [top, ...rest] = p.split('.'), last = rest.length ? rest[rest.length - 1] : top, lit = [...(words[last] || [])], num = [...(numbers[last] || [])];
  if (p === 'race') return Object.keys(w.RULES.races); if (p === 'cls') return Object.keys(w.RULES.classes); if (p === 'bg') return Object.keys(w.RULES.backgrounds || w.RULES.origins);
  if (top === 'flags') return [null, true, ...lit, ...num.filter(n => n > 0)];
  if (top === 'quests') return [null, 'active', 'done', ...lit.filter(x => !['active', 'done'].includes(x))];
  if (top === 'skills') return rest.length === 1 ? [1, 2, 3, 5] : null;
  if (top === 'items' || top === 'mats') return rest.length === 1 ? [null, 1, 3] : null;
  if (top === 'recipes') return rest.length === 1 ? [null, 1] : null;
  if (top === 'rep') return rest.length === 1 ? [...new Set([-5, 0, ...wide(num), 6])] : null;
  if (p === 'gold') return [...new Set([0, ...wide(num).filter(n => n >= 0), 500])];
  if (p === 'act') return [1, 2, 3, 4]; if (p === 'time.phase') return [0, 1, 2, 3];
  if (p === 'place') return Object.keys(w.WORLD.places);
  if (p === 'exSite') return [null, ...Object.keys(w.EXPED.sites)];
  if (now && typeof now === 'object') return null;
  if (typeof now === 'number' || num.length) return [...new Set([now == null ? null : now, 0, ...wide(num).filter(n => n >= 0), 30])];
  if (typeof now === 'boolean') return [true, false];
  if (now === undefined || typeof now === 'string') return [...new Set([now === undefined ? null : now, ...(lit.length ? lit : now === undefined ? [true] : [])])];
  return null;
}
// Helpers that look at the hero behind the back of the story: we cannot hear that, so we say it here.
const QUIET = [[/H\.tries\(/, ['cool']], [/H\.(partyAt|pickedClean|cleanUntil|sitesFrom)\(/, ['crew', 'exped']]];
const sourceOf = x => typeof x === 'function' ? x.toString() : x && typeof x === 'object' ? Object.values(x).map(sourceOf).join('\n') : '';
// A hero that tells what is read from it.
function listening(S, heard) {
  const wrap = (o, at) => new Proxy(o, {
    get(t, k) {
      const v = t[k]; if (typeof k === 'symbol' || k === 'toJSON') return v;
      if (at === '' && ['crew', 'lastThreat', 'sore', 'cool', 'gathered', 'exped'].includes(k)) heard.add(k);
      if (Array.isArray(t)) { if (at === 'perks' && k === 'includes') return x => { heard.add('perks:' + x); return t.includes(x); }; return typeof v === 'function' ? v.bind(t) : v; }
      if (typeof v === 'function') return v;
      const p = at ? at + '.' + k : k; if (Object.prototype.hasOwnProperty.call(t, k) || v === undefined) heard.add(p);
      return v && typeof v === 'object' && !(at.split('.').length > 1) ? wrap(v, p) : v;
    },
    set(t, k, v) { t[k] = v; return true; }
  });
  return wrap(S, '');
}

function record() {
  const { Session } = require('inspector'), ses = new Session(); ses.connect(); const ask = (m, p) => { let r; ses.post(m, p, (e, x) => { if (e) throw new Error(e.message); r = x; }); return r; };
  ask('Profiler.enable'); ask('Profiler.startPreciseCoverage', { callCount: false, detailed: true });
  const st = R.stage(), B = bases(), src = source(), words = wordsFor(src), numbers = numbersFor(src), rec = { bases: B, parts: {} };
  const extra = special(st.w, B), list = R.parts(st.w); const closed = []; let n = 0, shots = 0; const t0 = Date.now();
  for (const part of list) {
    const base = B[part.chapter], vary = {}, heard = new Set(), tried = new Set();
    // Listen with the plain heroes, then with every new value: behind one closed door there can be another.
    const own = sourceOf(part.value); for (const [re, ps] of QUIET) if (re.test(own)) ps.forEach(x => heard.add(x));
    let todo = base.map((_, b) => ({ base: b, set: {} }));
    for (let round = 0; round < 4 && todo.length; round++) {
      for (const h of todo) R.play(st, part, R.heroJson(base, h), S => listening(S, heard));
      todo = [];
      for (const p of heard) { if (tried.has(p)) continue; tried.add(p);
        const now = p.startsWith('perks:') ? null : p.split('.').reduce((o, k) => (o == null ? undefined : o[k]), base[0]), v = valuesFor(p, now, words, numbers, st.w, extra);
        if (v && new Set(v.map(x => JSON.stringify(x))).size > 1) { vary[p] = v; for (const x of v) todo.push({ base: round % base.length, set: { [p]: x } }); } }
      if (round) for (const h of R.heroes(part.key + round, vary, base)) if (Object.keys(h.set).length > 1 && todo.length < 200) todo.push(h);
    }
    const sorted = {}; for (const p of Object.keys(vary).sort()) sorted[p] = vary[p];
    const made = rec.parts[part.key] = { vary: sorted };
    if (part.scene) { const { clicks, left } = R.toClick(st, part, sorted, base, BY_HAND[part.key]); if (clicks.length) made.clicks = clicks; shots += clicks.reduce((a, c) => a + c.press.length, 0); for (const i of left) closed.push(`${part.key} · choice ${i}  ${JSON.stringify(R.tidy(String(typeof part.value.choices[i].t === 'function' ? part.value.choices[i].t : part.value.choices[i].t || '')))}`.slice(0, 160)); }
    part.pressed = R.pressedBy(made.clicks); let codes = ''; for (const h of R.heroes(part.key, sorted, base, made.clicks)) { codes += R.codeOf(R.play(st, part, R.heroJson(base, h))); n++; } made.codes = codes;
  }
  // What was never reached: pieces of the story files that no hero got to.
  const cover = ask('Profiler.takePreciseCoverage').result.filter(r => /^data\//.test(r.url)), gaps = {};
  const seen = {}; for (const r of cover) { const text = fs.readFileSync(path.join(R.root, r.url), 'utf8'), hit = seen[r.url] = seen[r.url] || new Uint8Array(text.length + 40).fill(0), mark = new Uint8Array(hit.length).fill(1);
    for (const f of r.functions) for (const x of f.ranges) mark.fill(x.count ? 1 : 0, x.startOffset, x.endOffset); for (let i = 0; i < hit.length; i++) hit[i] |= mark[i]; }
  for (const f in seen) { const text = fs.readFileSync(path.join(R.root, f), 'utf8'), hit = seen[f]; let i = 0;
    while (i < text.length) { if (hit[i]) { i++; continue; } let j = i; while (j < text.length && !hit[j]) j++; const s = text.slice(i, j).trim(); if (/\w/.test(s)) (gaps[f] = gaps[f] || []).push([text.slice(0, i).split('\n').length, s.replace(/\s+/g, ' ').slice(0, 150)]); i = j; } }
  const lines = Object.keys(rec.parts).map(k => JSON.stringify(k) + ':' + JSON.stringify(rec.parts[k]));
  if (cmd === 'record') fs.writeFileSync(R.FILE, `{"bases":${JSON.stringify(rec.bases)},\n"parts":{\n${lines.join(',\n')}\n}}\n`);
  console.log(`${list.length} parts, ${n} heroes, ${shots} choices pressed on the screen, ${Math.round((Date.now() - t0) / 1000)} s`);
  if (cmd === 'gaps') closed.forEach(x => console.log('never pressed: ' + x)); console.log(closed.length + ' choices never pressed');
  let g = 0; for (const f in gaps) for (const [l, s] of gaps[f]) { g++; if (cmd === 'gaps') console.log(`${f}:${l}  ${s}`); } console.log(g + ' pieces of code in data/ never reached (npm run story-gaps shows them)');
}

// Everything the recording holds, as text: { 'world/c2_heart': [[hero, answers], ...] }. Of one version of the game (GAME_ROOT).
function dump(file, name) {
  const st = R.stage(), rec = JSON.parse(fs.readFileSync(R.FILE, 'utf8')), out = {};
  for (const part of R.parts(st.w)) { const r = rec.parts[part.key], base = rec.bases[part.chapter]; if (!r || (name && !part.key.includes(name))) continue;
    part.pressed = R.pressedBy(r.clicks); out[part.key] = []; for (const h of R.heroes(part.key, r.vary, base, r.clicks)) out[part.key].push([h, R.play(st, part, R.heroJson(base, h))]);
    for (const h of r.clicks || []) out[part.key].push([{ base: h.base, set: h.set, screen: true }, R.click(st, part, R.heroJson(base, h), h.press)]); }
  fs.writeFileSync(file, JSON.stringify(out));
}
// What changed since an older version, in words. Shows the first hero for each place in the story where something differs.
function diff(ref, name) {
  if (!ref) throw new Error('Which version? For example: npm run story-diff -- v0.1.2');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ysmund-')), old = path.join(tmp, 'game'), run = (dir, file) => execFileSync(process.execPath, [__filename, 'dump', file, name || ''], { env: Object.assign({}, process.env, { GAME_ROOT: dir }), stdio: 'inherit' });
  try {
    fs.mkdirSync(old); execFileSync('sh', ['-c', `git archive "$1" index.html js data | tar -x -C "$2"`, 'sh', ref, old], { cwd: R.root });
    run(old, path.join(tmp, 'a')); run(R.root, path.join(tmp, 'b'));
    const A = JSON.parse(fs.readFileSync(path.join(tmp, 'a'))), B = JSON.parse(fs.readFileSync(path.join(tmp, 'b'))); let n = 0;
    for (const key of new Set([...Object.keys(A), ...Object.keys(B)])) {
      if (!A[key] || !B[key]) { n++; console.log(`\n${key}: ${A[key] ? 'gone' : 'new'}`); continue; }
      const told = new Set();
      // Each answer on its own line, and each thing that changes on the hero on its own line too.
      const lines = a => { const m = new Map(); for (const [at, v] of a) if (v && typeof v === 'object' && !Array.isArray(v)) { m.set(at, 'yes'); for (const x in v) m.set(`${at} · ${x}`, v[x]); } else m.set(at, v); return m; };
      A[key].forEach(([h, a], i) => { const x = lines(a), y = lines(B[key][i][1]);
        for (const k of new Set([...x.keys(), ...y.keys()])) { const was = JSON.stringify(x.get(k)), now = JSON.stringify(y.get(k)); if (was === now || told.has(k)) continue; told.add(k); n++;
          console.log(`\n${key} · ${k}   (hero ${h.base + 1}${h.screen ? ', on the screen' : ''}, with ${JSON.stringify(h.set).slice(0, 200)})\n  was: ${was === undefined ? 'nothing' : was}\n  now: ${now === undefined ? 'nothing' : now}`); } });
    }
    console.log(n ? `\n${n} places differ from ${ref}.` : `The story is the same as in ${ref}.`);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

// The same long games in two versions: random players with the same luck must see the same screens and end with the same hero.
// `games` plays them in one version (GAME_ROOT) and writes a line per click; `side` compares.
const STARTS = [
  ['chapter 1', g => g], ['the open world', g => world(g, S => { S.gold = 300; })],
  ['the small stories', g => world(g, S => { Object.assign(S, { gold: 300, level: 8, baseHp: 60, hp: 60 }); S.stats.journeys = 9; Object.assign(S.flags, { ch2_done: true, outcome2: 'The Light Returned', doran_up: true, ch3_done: true, outcome3: "The Watch's Light" }); Object.assign(S.quests, { q_hollow: 'done', q_crown: 'done', q_mine: 'done' }); S.rep.rimeborn = 3; })],
  ['chapter 2', g => world(g, S => { Object.assign(S, { gold: 300, level: 6, baseHp: 200, hp: 200, place: 'greyhold' }); }, 'w_gh_mine')],
  ['chapter 3', g => world(g, S => { Object.assign(S, { gold: 300, level: 9, baseHp: 200, hp: 200, place: 'saltmere' }); Object.assign(S.flags, { ch2_done: true, outcome2: 'The Sealed Deep' }); S.quests.q_hollow = 'done'; }, 'w_saltmere')]
];
function world(g, more, scene) { g.at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle(); const S = g.S; S.visited = { ysmund: 1, camp: 1, greyhold: 1, saltmere: 1, ruin: 1 }; S.pendingCity = false; more(S); return scene ? g.at(scene) : g; }
const HUBS = { ysmund: 'w_ysmund', camp: 'w_camp', greyhold: 'w_greyhold', saltmere: 'w_saltmere' };
function games(file, n) {
  const out = [], picked = {};
  for (let k = 0; k < n; k++) for (const [name, begin] of STARTS) {
    const luck = R.seeded(k * 97 + name.length), mine = R.seeded(k * 31 + name.length), g = newGame(); g.w.Math.random = luck; g.start({ race: ['human', 'felari', 'drakkin', 'frogfolk', 'rimeborn'][k % 5], cls: ['rogue', 'mage', 'ranger', 'fighter', 'alchemist'][k % 5], name: 'Wren' }); begin(g);
    const any = l => l[Math.floor(mine() * l.length)], log = []; out.push([`${name}, game ${k + 1}`, log]);
    for (let i = 0; i < 160 && g.S && !g.S.passed; i++) {
      const S = g.S; S.hp = Math.max(S.hp, 20);
      // Now and then to another town and another hour: that is where stories go on.
      if (S.world && !S.fight && i % 12 === 11) { S.place = any(Object.keys(HUBS)); S.time = { day: S.time.day + 1, phase: Math.floor(mine() * 4) }; S.pendingCity = false; S.cityIn = 0; g.at(HUBS[S.place]); }
      let b = g.all('#app [data-c], #app [data-f]').filter(x => !x.disabled); if (!b.length) { const s = g.q('[data-nav=story]'); if (s) s.click(); b = g.all('#app [data-c], #app [data-f]').filter(x => !x.disabled); if (!b.length) break; }
      const fresh = b.filter(x => !picked[k + S.scene + x.textContent]), x = any(fresh.length ? fresh : b), t = x.textContent.replace(/\s+/g, ' ').trim(); picked[k + S.scene + x.textContent] = 1; const from = S.scene; x.click(); g.settle();
      const o = {}; for (const f of Object.keys(g.S).sort()) if (!R.NOT_STORY.has(f) && f !== 'stats') o[f] = f === 'gold' ? Math.max(0, g.S[f]) : f === 'flags' ? Object.fromEntries(Object.entries(g.S[f]).filter(([, v]) => v !== false && v !== 0)) : f === 'condFrom' ? Object.fromEntries(Object.entries(g.S[f]).filter(([c]) => g.w.RULES.condTicks[c])) : g.S[f]; log.push([`${from}: ${t}`, R.codeOf(o), g.q('#app').textContent.replace(/\s+/g, '')]);
    }
  }
  fs.writeFileSync(file, JSON.stringify(out));
}
function side(ref, n = 12) {
  if (!ref) throw new Error('Which version? For example: npm run story-side -- origin/develop');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ysmund-')), old = path.join(tmp, 'game'), run = (dir, file) => execFileSync(process.execPath, [__filename, 'games', file, String(n)], { env: Object.assign({}, process.env, { GAME_ROOT: dir }), stdio: 'inherit' });
  try {
    fs.mkdirSync(old); execFileSync('sh', ['-c', 'git archive "$1" index.html js data | tar -x -C "$2"', 'sh', ref, old], { cwd: R.root }); run(old, path.join(tmp, 'a')); run(R.root, path.join(tmp, 'b'));
    const A = JSON.parse(fs.readFileSync(path.join(tmp, 'a'))), B = JSON.parse(fs.readFileSync(path.join(tmp, 'b'))); let bad = 0, clicks = 0; const scenes = new Set();
    A.forEach(([name, a], i) => { const b = B[i][1]; for (let k = 0; k < Math.max(a.length, b.length); k++) { clicks++; if (a[k]) scenes.add(a[k][0].split(':')[0]); if (JSON.stringify(a[k]) === JSON.stringify(b[k])) continue; bad++; const x = a[k] || ['nothing'], y = b[k] || ['nothing']; console.log(`\n${name}, click ${k + 1}\n  was: ${x[0]}\n  now: ${y[0]}${x[0] === y[0] ? x[1] === y[1] ? `\n  the screen differs:\n  was: ${String(x[2]).slice(0, 500)}\n  now: ${String(y[2]).slice(0, 500)}` : '\n  something else changed on the hero' : ''}`); break; } });
    console.log(`\n${A.length} games, ${clicks} clicks, ${scenes.size} scenes: ${bad ? `${bad} games go another way than in ${ref}` : `every screen and every hero is the same as in ${ref}`}.`); if (bad) process.exitCode = 1;
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

if (cmd === 'games') games(a1, +a2); else if (cmd === 'side') side(a1, a2 ? +a2 : undefined); else if (cmd === 'record' || cmd === 'gaps') record(); else if (cmd === 'dump') dump(a1, a2); else if (cmd === 'diff') diff(a1, a2);
else console.log('node tests/story-tools.js record | gaps | diff <tag or commit> [part of a scene name]');
process.exit(process.exitCode || 0);
