// The language of the story files (data/story/*.js). A story file is only data: texts, choices, and short rules in words.
//
//   STORY({ id: 'wrong-coffin', quest: { ... }, addTo: { w_ysmund: [ ... ] }, scenes: { st_brask: { ... } } });
//
// This file turns that into the scenes and choices the engine knows. All words: docs/story-language.md.
// `npm run verhaalcontrole` reads the story files with the same code and tells what is wrong, in plain words.
(function () {
  const TIMES = ['morning', 'midday', 'evening', 'night'];
  // Words of the rules: 'game.stake', 'pool.open'. The files with the rules (js/tavern.js, js/world-rules.js) say what they mean in
  // window.STORY_RULES; a story can use them in a condition, a text ({game.rival}), a number (price: 'game.stake') and a check.
  const RULE = window.STORY_RULES = window.STORY_RULES || {}, ruled = x => { const m = typeof x === 'string' && /^(\w+)\.(\w+)$/.exec(x), r = m && Object.prototype.hasOwnProperty.call(RULE, m[1]) && RULE[m[1]]; return r && Object.prototype.hasOwnProperty.call(r, m[2]) ? r[m[2]] : null; };
  // A mistake in a story: a code for the check, and the word it is about.
  const wrong = (code, word, more) => Object.assign(new Error(`${code}: ${word}`), { code, word, more });

  // ---------- conditions: 'flag.coffin_open and not quest.q_coffin is done' ----------
  // What the hero has or is. Behind the dot stands a name.
  const NAMED = {
    flag: (S, k) => S.flags[k], quest: (S, k) => (S.quests || {})[k], item: (S, k) => window.H.has(S, k), material: (S, k) => (S.mats || {})[k], recipe: (S, k) => (S.recipes || {})[k],
    learned: (S, k) => S.perks.includes(k), skill: (S, k) => S.skills[k], rep: (S, k) => S.rep[k], condition: (S, k) => S.conditions[k], known: (S, k) => (S.known || {})[k],
    // How often this choice was taken in its current week. Only in the scene where that choice stands.
    tries: (S, k, here) => window.H.tries(S, here, k),
    visited: (S, k) => (S.visited || {})[k], market: (S, k) => !window.H.tradeClosed(S, k),      // market.ysmund: the people there still trade with you
    strain: (S, k) => (S.sore || {})[k],                                                           // strain.spire: how sore you are, until you rest
    picture: (S, k) => !!(window.IMAGES || {})[k],                                                  // picture.scene_x: that picture is in the game
    made: (S, k) => (S.made || {})[k] || 0,                                                        // made.lockpicks: how often you made it well
    craft: (S, k) => window.H.craftLevel(S, k)                                                     // craft.smithing: your craft level in it
  };
  // Something that is so, or not: a word on its own.
  const FACT = { seat_free: S => window.H.seatFree(S), cart_damaged: S => window.H.cartDamaged(S), cart_worn: S => window.H.cartWorn(S), cart_loaded: S => window.H.cargo(S) > 0, cart_covered: S => window.H.covered(S) };
  const NUMBER = {
    gold: S => S.gold, health: S => S.hp, max_health: S => window.H.maxhp(S), level: S => S.level, act: S => S.act, nights: S => S.nights, day: S => S.time ? S.time.day : (S.day || 1), journeys: S => (S.stats || {}).journeys,
    blessings: S => window.H.blessings(S), time: S => S.time ? S.time.phase : 0,
    nights_left: S => window.CHAPTERS[1].maxNights - S.nights, open_tasks: S => openTasks(S).length
  };
  // Tasks that are over when you leave this chapter. A task with later: '...' can still be finished later, if that is true.
  const openTasks = S => { const Q = (S.world ? window.CHAPTERS.world : window.CHAPTERS[1]).quests || {}; return Object.keys(Q).filter(id => (S.quests || {})[id] === 'active' && !((told.get(Q[id]) || {}).later && condition(told.get(Q[id]).later)(S))).map(id => Q[id].title); };
  const WORD = { class: S => S.cls, race: S => S.race, background: S => S.bg, place: S => S.place, scene: S => S.scene, cart: S => S.cart && S.cart.kind };
  const crewed = (S, who, home) => (S.crew || []).some(m => (m.id === who || m.role === who) && !(home && m.away));
  const number = v => +v || 0;
  const COMPARE = { '>': (a, b) => a > b, '<': (a, b) => a < b, '>=': (a, b) => a >= b, '<=': (a, b) => a <= b };

  // The chapter and the scene that are being built.
  let CHAPTER = null, HERE = '', ART = '', FACTS = {};      // FACTS: conditions with a name of their own, for one story
  const read = {};
  // Gives a function of the hero. names: every name the condition uses, for the check ({ kind, name, value }).
  function condition(text) {
    if (typeof text !== 'string' || !text.trim()) throw wrong('no-condition', String(text));
    if (Object.keys(FACTS).some(k => new RegExp(`\\b${k}\\b`).test(text))) return parse(text);
    const key = text.includes('tries.') ? HERE + ' ' + text : text; return read[key] || (read[key] = parse(text));
  }
  function parse(text) {
    const tokens = [], names = []; let i = 0;
    for (let at = 0; at < text.length;) { const m = /^\s*("[^"]*"|>=|<=|[()[\],<>]|[A-Za-z0-9_][\w.-]*|-\d+)\s*/.exec(text.slice(at)); if (!m) throw wrong('sign', text.slice(at).trim().split(/\s/)[0], text); tokens.push(m[1]); at += m[0].length; }
    const next = () => tokens[i], end = () => i >= tokens.length, take = () => { if (end()) throw wrong('unfinished', text); return tokens[i++]; };
    const expect = t => { if (tokens[i] !== t) throw wrong('expected', t, end() ? '' : tokens[i]); i++; };
    const KEY = new Set(['and', 'or', 'not', 'is', 'in', 'of']);
    // One name: what kind it is and how to get it from the hero.
    const term = t => {
      const dot = t.indexOf('.'), kind = dot > 0 ? t.slice(0, dot) : t, name = dot > 0 ? t.slice(dot + 1) : '';
      if (ruled(t)) { const x = { kind: 'rule', name: t, get: ruled(t) }; names.push(x); return x; }
      if (dot > 0) { if (!NAMED[kind]) throw wrong('word', t); if (!/^\w+$/.test(name)) throw wrong('word', t); const f = NAMED[kind], here = HERE, x = { kind, name, get: S => f(S, name, here) }; names.push(x); return x; }
      if (NUMBER[t]) return { kind: 'number', name: t, get: NUMBER[t] };
      if (WORD[t]) { const x = { kind: t, name: '', get: WORD[t] }; names.push(x); return x; }
      return null;
    };
    const or = () => { const l = [and()]; while (next() === 'or') { i++; l.push(and()); } return l.length === 1 ? l[0] : S => l.some(f => f(S)); };
    const and = () => { const l = [not()]; while (next() === 'and') { i++; l.push(not()); } return l.length === 1 ? l[0] : S => l.every(f => f(S)); };
    const not = () => { if (next() === 'not') { i++; const f = not(); return S => !f(S); } return atom(); };
    // Behind >= and < stands a number, a part of the day, or something else the hero has.
    const compare = (get, op, isTime) => { const t = take(); let b; if (/^-?\d+$/.test(t)) b = () => +t; else if (isTime && TIMES.includes(t)) b = () => TIMES.indexOf(t); else { const x = term(t); if (!x || WORD[x.kind]) throw wrong('number', t); b = x.get; } return S => COMPARE[op](number(get(S)), number(b(S))); };   // what is not there yet counts as 0
    const atom = () => {
      const t = take();
      if (t === '(') { const f = or(); expect(')'); return f; }
      if (t === 'always') return () => true; if (t === 'never') return () => false;
      if (t === 'number' && next() === 'of') { i++; expect('['); const l = [or()]; while (next() === ',') { i++; l.push(or()); } expect(']'); const get = S => l.filter(f => f(S)).length, op = take();
        if (op === 'is') { const n = take(); if (!/^\d+$/.test(n)) throw wrong('number', n); return S => get(S) === +n; } if (!COMPARE[op]) throw wrong('compare', 'number of [ ... ]'); return compare(get, op); }
      if (t === 'chapter' && /^\d+$/.test(next() || '')) { const n = +take(); expect('exists'); return () => window.H.written(n); }
      if (KEY.has(t) || !/^\w/.test(t)) throw wrong('place', t, text);
      if (TIMES.includes(t)) return S => !!S.world && !!S.time && S.time.phase === TIMES.indexOf(t);
      if (next() === 'in' && tokens[i + 1] === 'crew') { i += 2; names.push({ kind: 'crew', name: t }); return S => crewed(S, t, false); }
      if (next() === 'is' && tokens[i + 1] === 'here') { i += 2; names.push({ kind: 'crew', name: t }); return t === 'crew' ? S => (S.crew || []).some(m => !m.away) : S => crewed(S, t, true); }
      // 'rurik can join': not in your crew's past · 'rurik fell': on the road with you
      if (next() === 'can' && tokens[i + 1] === 'join') { i += 2; names.push({ kind: 'crew', name: t }); return S => window.H.canRejoin(S, t); }
      if (next() === 'fell') { i++; names.push({ kind: 'crew', name: t }); return S => (S.flags.parted || {})[t] === 'fell'; }
      if (FACT[t]) return S => !!FACT[t](S);
      if (Object.prototype.hasOwnProperty.call(FACTS, t)) { const own = FACTS[t], was = FACTS; FACTS = {}; try { const f = condition(own); names.push(...f.names); return f; } finally { FACTS = was; } }
      const x = term(t); if (!x) throw wrong('word', t);
      if (COMPARE[next()]) { if (['quest', 'learned'].includes(x.kind) || WORD[x.kind]) throw wrong('no-number', t); return compare(x.get, take(), t === 'time'); }
      if (next() === 'is') {
        i++; const no = next() === 'not' ? (i++, true) : false; let v = take(), f; if (KEY.has(v) || /^[()[\],<>]/.test(v)) throw wrong('unfinished', text); const quoted = v[0] === '"'; if (quoted) v = v.slice(1, -1); x.value = v;
        if (x.kind === 'quest' && v === 'started') f = S => !!x.get(S);
        else if (!quoted && /^-?\d+$/.test(v)) f = S => x.get(S) !== true && number(x.get(S)) === +v;
        else if (x.kind === 'number') throw wrong('number', v);
        else f = S => x.get(S) === v;
        return no ? S => !f(S) : f;
      }
      if (x.kind === 'quest') throw wrong('quest-is', t); if (x.kind === 'number' || WORD[x.kind]) throw wrong('compare', t);
      if (['item', 'material'].includes(x.kind)) return S => number(x.get(S)) > 0;
      return S => !!x.get(S);
    };
    const f = or(); if (!end()) throw wrong('left-over', tokens.slice(i).join(' '), text);
    const out = S => f(S); out.names = names; return out;
  }

  // ---------- one of these: { if, <word>, else } and { first: [ ... ] } ----------
  // word: how the value is called ('text', 'is', 'go'). Gives a function that picks the value, or null.
  const isOne = x => x && typeof x === 'object' && !Array.isArray(x) && ('if' in x || 'first' in x);
  function pick(x, word, leaf) {
    if (x && typeof x === 'object' && !Array.isArray(x)) {
      if ('first' in x) { if (!Array.isArray(x.first)) throw wrong('list', 'first'); const l = x.first.map(y => isOne(y) ? [y.if == null ? null : condition(y.if), pick(y[word], word, leaf), y.else == null ? null : pick(y.else, word, leaf)] : [null, pick(y && typeof y === 'object' && !Array.isArray(y) && word in y ? y[word] : y, word, leaf), null]);
        return S => { for (const [c, v, e] of l) { if (!c || c(S)) return v(S); if (e) return e(S); } return null; }; }
      if ('if' in x) { const c = condition(x.if), v = pick(word in x ? x[word] : null, word, leaf), e = x.else == null ? () => null : pick(x.else, word, leaf); return S => c(S) ? v(S) : e(S); }
      if (word in x) return pick(x[word], word, leaf);
    }
    if (x == null) return () => null;
    return leaf(x);
  }

  // ---------- numbers: 10, { if: 'learned.velvet_purse', is: 6, else: 10 }, or a list that is added up ----------
  function amount(x, word = 'is') {
    if (Array.isArray(x)) { const l = x.map(y => amount(y, word)); return S => l.reduce((n, f) => n + f(S), 0); }
    const f = pick(x, word, v => { if (ruled(v)) return ruled(v); if (typeof v !== 'number') throw wrong('number', JSON.stringify(v)); return () => v; }); return S => f(S) || 0;
  }

  // ---------- texts ----------
  // {price}, {name}, {crew.scout} and {flag.stake} are filled in. **bold** and *italic*. Line breaks in the file do not count.
  // A story can give names of its own to pieces of text that come back often: names: { seeker: { if: '...', text: 'Runa', else: 'Doran' } }.
  let NAMES = {};
  // facts: { clan_trusts: 'flag.clan >= 2 or learned.clan_oath' } does the same for a condition: then you write show: 'clan_trusts'.
  const within = (def, f) => { const was = NAMES, had = FACTS; NAMES = (def || {}).names || {}; FACTS = (def || {}).facts || {}; try { return f(); } finally { NAMES = was; FACTS = had; } };
  const present = S => (S.crew || []).filter(m => !m.away), holder = S => present(S).find(m => m.role === 'guard') || present(S)[0];
  const SLOT = { price: () => null, name: S => window.H.esc(S.name), open_tasks: S => openTasks(S).join(', '),
    bed_time: S => window.H.bedTime(S), still_unwell: S => window.H.stillUnwell(S).trim(), found: S => S.lastFind,
    // the first of your crew that is with you · who would stand and fight for you: a guard, or else that first one · who fell just now
    companion: S => (present(S)[0] || {}).name, holder: S => (holder(S) || {}).name, fallen: S => S.lastFell,
    patched_by: S => window.LANG.en.ui.factions[S.lastPatched] };      // who found you after a fight you lost      // until when you sleep · what still ails you after it · what you found just now
  // The journal makes its own texts safe: what is filled in there stays as it is (The Watch's Light).
  let PLAIN = false;
  const asPlain = f => { const was = PLAIN; PLAIN = true; try { return f(); } finally { PLAIN = was; } };
  function slot(t) {
    if (Object.prototype.hasOwnProperty.call(NAMES, t)) { const x = NAMES[t], was = NAMES; NAMES = {}; try { return line(x); } finally { NAMES = was; } }
    if (SLOT[t]) return t === 'price' ? (S, price) => String(price(S)) : SLOT[t];
    if (NUMBER[t]) return S => String(NUMBER[t](S));
    if (/^crew\.\w+$/.test(t)) return S => window.H.crewName(S, t.slice(5));
    if (/^flag\.\w+$/.test(t)) { const plain = PLAIN; return S => { const v = String(S.flags[t.slice(5)] ?? ''); return plain ? v : window.H.esc(v); }; }
    if (ruled(t)) return S => String(ruled(t)(S) ?? '');
    throw wrong('slot', `{${t}}`);
  }
  const marks = t => { const s = t.replace(/\s+/g, ' ').trim().replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>'); if (s.includes('*')) throw wrong('stars', t.trim().slice(0, 60)); return s; };
  function sentence(t, price) {
    if (typeof t !== 'string') throw wrong('text', JSON.stringify(t)); if (/[<>]/.test(t)) throw wrong('html', t.trim().slice(0, 60));
    const s = marks(t), bits = s.split(/\{([^{}]*)\}/); if (bits.length === 1) return () => s;
    const l = bits.map((b, i) => i % 2 ? slot(b) : null); if (bits.includes('price') && !price) throw wrong('slot', '{price}');
    return S => bits.map((b, i) => l[i] ? l[i](S, price) : b).join('');
  }
  const still = x => typeof x === 'string' && !x.includes('{');
  // One paragraph: a sentence, a piece with a condition, or a list of those (everything that fits, behind each other).
  function line(x, price) {
    if (Array.isArray(x)) { const l = x.map(y => line(y, price)); return S => l.map(f => f(S)).filter(Boolean).join(' '); }
    const f = pick(x, 'text', t => Array.isArray(t) ? line(t, price) : sentence(t, price)); return S => f(S) || '';
  }
  // The text of a scene: a list of paragraphs. A piece with a condition can bring more than one ({ if, text: ['...', '...'] }).
  function page(x) {
    // { list: ['...', '...'] }: points under each other
    const points = y => { const l = y.list.map(p => line(p)); return S => [`<ul>${l.map(f => `<li>${f(S)}</li>`).join('')}</ul>`]; };
    const paragraphs = y => { if (y && y.list) return points(y); const f = pick(y, 'text', t => { const l = (Array.isArray(t) ? t : [t]).map(p => line(p)); return S => l.map(g => g(S)); }); return S => f(S) || []; };
    const l = (Array.isArray(x) ? x : [x]).map(y => Array.isArray(y) ? (f => S => [f(S)])(line(y)) : paragraphs(y));
    return S => l.flatMap(f => f(S)).filter(Boolean).map(p => p.startsWith('<ul>') ? p : `<p>${p}</p>`).join('');
  }
  // A text that never changes stays a plain string: the engine looks at the first word of 'Leave' and 'Back'.
  const words = (x, price) => { const f = line(x, price); return still(x) ? f(null) : f; };

  // ---------- effects: { gold: 10, flag: 'coffin_told', quest: { q_coffin: 'done' } } ----------
  // A list does everything in order. { if: '...', gold: 5, else: { gold: 1 } } only happens sometimes.
  const list = x => Array.isArray(x) ? x : [x];
  const counted = (x, f) => { const l = typeof x === 'string' || Array.isArray(x) ? list(x).map(k => [k, () => 1]) : Object.keys(x).map(k => [k, amount(x[k])]); return S => l.forEach(([k, n]) => f(S, k, n(S))); };
  const each = (x, f) => S => list(x).forEach(k => f(S, k));
  const count = (k, x) => { if (typeof x === 'number') return S => { S[k] = x; }; if (!x || typeof x.add !== 'number') throw wrong('effect-value', k); return S => { S[k] = (S[k] || 0) + x.add; }; };
  const EFFECT = {
    gold: x => { const n = amount(x); return S => { S.gold = Math.max(0, S.gold + n(S)); }; },
    // Losing health never kills outside a fight; 'full' heals everything.
    health: x => { if (x === 'full') return S => { S.hp = window.H.maxhp(S); }; const n = amount(x); return S => { const d = n(S); S.hp = d < 0 ? Math.max(1, S.hp + d) : Math.min(window.H.maxhp(S), S.hp + d); }; },
    // Damage can knock you down: at 0 health you wake up somewhere else.
    damage: x => { const n = amount(x); return S => { S.hp -= n(S); }; },
    xp: x => { const n = amount(x); return S => window.H.addXp(S, n(S)); },
    // 'a' · ['a', 'b'] · { a: 'up' } · { a: false } takes it away · { a: { add: 1 } } counts · { a: { inDays: 2 } } remembers a day
    flag: x => { if (typeof x === 'string' || Array.isArray(x)) return each(x, (S, k) => { S.flags[k] = true; });
      const l = Object.keys(x).map(k => { const v = x[k]; if (v === false) return S => { delete S.flags[k]; }; if (v && typeof v === 'object' && 'sameAs' in v) return S => { S.flags[k] = S.flags[v.sameAs]; }; if (v && typeof v === 'object' && 'inDays' in v) return S => { S.flags[k] = S.time.day + v.inDays; }; if (v && typeof v === 'object' && 'add' in v) { const n = amount(v.add); return S => { S.flags[k] = (S.flags[k] || 0) + n(S); }; } if (v && typeof v === 'object') { const f = pick(v, 'is', y => () => y); return S => { const y = f(S); if (y != null) S.flags[k] = y; }; } return S => { S.flags[k] = v; }; }); return S => l.forEach(f => f(S)); },
    quest: x => { const l = Object.keys(x); l.forEach(k => { if (!/^[a-z_]+$/.test(x[k])) throw wrong('quest-state', String(x[k])); }); return S => l.forEach(k => window.H.quest(S, k, x[k])); },
    item: x => counted(x, (S, k, n) => n < 0 ? window.H.take(S, k, -n) : n && window.H.give(S, k, n)),
    material: x => counted(x, (S, k, n) => n < 0 ? window.H.takeMat(S, k, -n) : window.H.giveMat(S, k, n)),
    rep: x => { if (typeof x !== 'object') throw wrong('effect-value', 'rep'); return counted(x, (S, k, n) => window.H.repChange(S, k, n)); },
    recipe: x => each(x, (S, k) => window.H.learn(S, k)),
    // rumour: 'oathblade' · a story only tells you of a recipe: it shows up in the Recipe Book with a vague hint (craften v3)
    rumour: x => each(x, (S, k) => window.H.hear(S, k, 'story', S.place || 1)), card: x => each(x, (S, k) => window.H.addCard(S, k)),
    // { city: 'ev_oskar' } an event goes back between the others, so you can meet it again
    deck: x => { if (!x || typeof x !== 'object' || Array.isArray(x)) throw wrong('effect-value', 'deck'); return S => Object.keys(x).forEach(k => list(x[k]).forEach(id => window.H.deckAdd(S, k, id))); },
    // 'wounded' · { well_fed: 3 } for so many days
    condition: x => typeof x === 'object' && !Array.isArray(x) ? counted(x, (S, k, n) => window.H.addTimed(S, k, n)) : each(x, (S, k) => window.H.addCondition(S, k)), cure: x => each(x, (S, k) => { delete S.conditions[k]; }),
    known: x => each(x, (S, k) => { S.known = S.known || {}; S.known[k] = 1; }), join: x => each(x, (S, k) => window.H.joinNamed(S, k)),
    time: x => { if (x === 'next morning') return S => window.H.untilMorning(S); if (x === 'sleep') return S => window.H.sleep(S); if (typeof x === 'number') return S => window.H.passTime(S, x); if (TIMES.includes(x)) return S => { S.time.phase = TIMES.indexOf(x); }; throw wrong('time', String(x)); },
    // Chapter 1 counts days and nights: act: 2 · nights: 0 · day: { add: 1 }. cityEvent: true = something can happen when you come back in town.
    act: x => count('act', x), nights: x => count('nights', x), day: x => count('day', x), cityEvent: x => { if (typeof x !== 'boolean') throw wrong('effect-value', 'cityEvent'); return S => { S.pendingCity = x; }; },
    // cart: 'patched' holds again, at half its strength · 'crashed' damaged, and {flag.lost_all} says what fell off it.
    // cart: 'repaired' · 'damaged' · 'mule_cart' (a new one). loseCargo: 1 crate falls off; {flag.lost_cargo} says what, {flag.lost_more} what no longer fits.
    cart: x => x === 'repaired' ? S => window.H.repairCart(S) : x === 'patched' ? S => window.H.patchCart(S) : x === 'crashed' ? S => window.H.breakCart(S) : x === 'damaged' ? S => { S.flags.lost_more = window.H.damageCart(S); } : S => window.H.buyCart(S, x),
    loseCargo: x => { const n = amount(x); return S => { S.flags.lost_cargo = window.H.loseCargo(S, n(S)); }; },
    strain: x => each(x, (S, k) => { S.sore = S.sore || {}; S.sore[k] = (S.sore[k] || 0) + 1; }),
    // falls: 'holder' · that one of your crew dies here. {fallen} is the name, and this flag keeps it.
    falls: x => { if (!x || !x.who || !x.flag) throw wrong('effect-value', 'falls'); return S => { const m = x.who === 'holder' ? holder(S) : S.crew.find(c => c.id === x.who); S.lastFell = m.name; S.crew = S.crew.filter(c => c.id !== m.id); S.flags.parted = S.flags.parted || {}; S.flags.parted[m.id] = 'fell'; S.flags[x.flag] = m.name; }; },
    // A chapter in the open world is done: { number: 2, title: '...', ending: 'outcome2', stars: { 'The Sealed Deep': 3 } }
    chapterDone: x => { if (!x || !x.number || !x.ending || !x.stars) throw wrong('effect-value', 'chapterDone'); const n = Object.fromEntries(Object.entries(x.stars).map(([k, v]) => [k, amount(v)])); return S => { const e = S.flags[x.ending]; window.H.snapChapter(S, x.number, x.title, e, (n[e] ? n[e](S) : 0) || 2); }; },
    rest: x => { if (x !== true) throw wrong('effect-value', 'rest'); return S => window.H.rest(S); },
    // crime: true · a theft that is noticed: the Watch, and whoever holds this town, think less of you (rules.js repRules.crime)
    crime: x => { if (x !== true) throw wrong('effect-value', 'crime'); return S => window.H.crime(S); },
    // The way out for what has no words: a function with a name in js/story-code.js (or js/tavern.js). 'bet low' gives it the word low.
    do: x => { const l = list(x).map(k => { const [name, about] = String(k).split(' '), f = (window.STORY_CODE || {})[name]; if (!f) throw wrong('do', name); return S => f(S, about); }); return S => l.forEach(f => f(S)); }
  };
  function effect(x) {
    if (Array.isArray(x)) { const l = x.map(effect); return S => l.forEach(f => f(S)); }
    if (!x || typeof x !== 'object') throw wrong('effect-value', JSON.stringify(x));
    // Only the first that fits.
    if ('first' in x) { if (!Array.isArray(x.first)) throw wrong('list', 'first'); const l = x.first.map(y => [y.if ? condition(y.if) : null, effect(Object.assign({}, y, { if: undefined }))]); return S => { const hit = l.find(([c]) => !c || c(S)); if (hit) hit[1](S); }; }
    const c = x.if !== undefined ? condition(x.if) : null, no = x.else ? effect(x.else) : null, l = [];
    for (const k of Object.keys(x)) { if (k === 'if' || k === 'else') continue; if (!EFFECT[k]) throw wrong('effect', k); l.push(EFFECT[k](x[k])); }
    return S => { if (!c || c(S)) l.forEach(f => f(S)); else if (no) no(S); };
  }

  // ---------- from a story to what the engine knows ----------
  // Where each piece came from, for the story map: a function of the engine -> { kind, x, price }, a choice, scene or task -> its story.
  const told = new WeakMap(), tell = (f, kind, x, price) => { if (typeof f === 'function') told.set(f, { kind, x, price }); return f; };
  // go: 'a_scene' · '@here' stays · '@town' is the middle of the town where you are · '@after' is where you were going.
  const where = x => tell(way(x), 'go', x), way = x => { if (x === '@here') return HERE; const C = CHAPTER, to = y => y === '@town' ? S => C.hub(S) : () => y; if (typeof x === 'string') return x === '@town' ? S => C.hub(S) : x; const f = pick(x, 'go', y => { if (typeof y !== 'string') throw wrong('go', JSON.stringify(y)); return to(y); }); return S => f(S); };
  const SAME = ['spend', 'instead', 'id', 'once', 'repeat', 'starts', 'badge', 'day', 'stay', 'crew', 'cooldown', 'limit', 'cost', 'time', 'fight', 'xp', 'main', 'event', 'noReach'];
  const yes = text => { const f = condition(text); return S => f(S); };   // a function of its own: the same words can stand in two places
  function result(x, price, pay) {
    const o = {}; if (x.text != null) o.txt = tell(words(x.text, price), 'text', x.text, x.price);
    if (x.effect || pay) { const f = x.effect ? effect(x.effect) : null; o.fx = tell(S => { if (pay) S.gold -= price(S); if (f) f(S); }, 'effect', x.effect, pay ? x.price : null); }
    if (x.xp) o.xp = x.xp; if (x.go != null) o.go = where(x.go); if (x.fight) o.fight = x.fight; return o;
  }
  // bet: 10 · you need it, you win it when the test works and lose it when it does not. {flag.stake} is the amount afterwards.
  function wager(x) {
    const bet = amount(x.bet), one = (r, won) => { const o = result(r || {}), f = o.fx; o.fx = tell(S => { S.flags.stake = bet(S); S.gold += won ? S.flags.stake : -S.flags.stake; if (f) f(S); }, 'effect', Object.assign({ flag: { stake: x.bet }, bet: won ? '+' : '−' }, (r || {}).effect)); return o; };
    return { ok: one(x.success, true), fail: one(x.failure, false) };
  }
  function choice(x) {
    // Choices that the rules of the game make: hiring, search parties, gathering (window.SERVICES in js/world-rules.js).
    if (x.service || x.gather) { const f = (window.SERVICES || {})[x.gather ? 'gather' : x.service]; if (!f) throw wrong('service', x.service); const c = f(HERE, x, x.gather && { found: words(x.found), nothing: words(x.nothing), closed: words(x.closed), bonus: x.bonus == null ? null : tell(amount(x.bonus, 'add'), 'bonus', x.bonus) }); told.set(c, x); return c; }
    if (x.shop) { if (!(window.SHOPS || {})[x.shop]) throw wrong('shop', x.shop); const c = window.openShop(CHAPTER, x.shop, HERE, ART); told.set(c, x); return c; }
    const price = x.price != null ? amount(x.price) : x.bet != null ? amount(x.bet) : null, pay = x.price != null, cost = pay ? x.price : x.bet, c = { t: tell(words(x.title, price), 'text', x.title, cost) };
    for (const k of SAME) if (x[k] != null) c[k] = x[k];
    told.set(c, x); if (x.show) c.show = tell(yes(x.show), 'condition', x.show);
    // uses: 'watch_seal' (or a list: one of them is enough) · the choice is only there when you carry it, and says so.
    if (x.uses) { const l = [].concat(x.uses), shown = c.show; c.uses = l; c.show = tell(S => l.some(k => window.H.has(S, k)) && (!shown || shown(S)), 'condition', (x.show ? '(' + x.show + ') and ' : '') + '(' + l.map(k => 'item.' + k).join(' or ') + ')'); }
    const need = x.need ? condition(x.need) : null; if (need || price) c.need = tell(S => (!need || need(S)) && (!price || S.gold >= price(S)), 'condition', x.need, cost);
    if (x.needText != null) c.needTxt = tell(words(x.needText, price), 'text', x.needText, cost); else if (price && !need) c.needTxt = tell(S => `Needs ${price(S)} crowns`, 'text', 'Needs {price} crowns', cost);
    if (x.again) c.again = x.again;
    if (x.check) {
      // A skill or a level that the rules decide ('game.grip_level') is asked for when the choice is shown and when it is played.
      const skill = ruled(x.check.skill), level = ruled(x.check.level);
      if (skill || level) Object.defineProperty(c, 'check', { enumerable: true, get() { const S = window.__ysmund && window.__ysmund.S; return [skill ? skill(S) : x.check.skill, level ? level(S) : x.check.level]; } });
      else c.check = [x.check.skill, x.check.level];
      if (x.check.bonus != null) c.bonus = tell(amount(x.check.bonus, 'add'), 'bonus', x.check.bonus);
      // The price is paid before the test, whatever comes out of it.
      if (x.bet != null) return Object.assign(c, wager(x));
      if (price || x.effect) c.fx = result({ effect: x.effect, price: x.price }, price, !!price).fx;
      c.ok = result(Object.assign({ price: x.price }, x.success), price); c.fail = result(Object.assign({ price: x.price }, x.failure), price);
    } else Object.assign(c, result(x, price, !!price));
    // Someone comes along: first you look them over (js/crew-view.js). An effect can be a list, and every list has a join of its own.
    const along = [].concat(x.effect || []).find(e => typeof e.join === 'string'); if (along) c.meet = along.join;
    return c;
  }
  function scene(x, choices = x.choices) {
    const enter = x.enter ? effect(x.enter) : null, C = CHAPTER; ART = x.art;
    const s = { art: x.art === '@town' ? S => C.scenes[C.hub(S)].art : typeof x.art === 'string' ? x.art : (f => S => f(S))(pick(x.art, 'art', y => () => y)), title: x.title, text: tell(page(x.text || []), 'page', x.text || []), choices: (choices || []).map(choice) };
    told.set(s, x); if (x.enter) s.enter = tell(S => enter(S), 'effect', x.enter); if (x.when) s.req = tell(yes(x.when), 'condition', x.when); if (x.redirect) s.redirect = where(x.redirect);
    // event: 'city' · when a new day has begun, something can happen before you see this scene
    if (x.event) { const id = HERE, next = s.redirect; s.redirect = tell(S => { if (S.pendingCity) { S.pendingCity = false; const e = window.H.drawEvent(S, x.event, id); if (e) return e; } return typeof next === 'function' ? next(S) : next; }, 'go', x.redirect); }
    if (x.town) window.asTown(s, x.town);   // the middle of a town: js/world-rules.js
    for (const k of ['dark', 'end', 'passed', 'next', 'fatal', 'chapterNo', 'chapterTitle']) if (x[k]) s[k] = x[k]; if (x.starts) s.starts = true; return s;
  }
  const quest = x => asPlain(() => questOf(x));
  function questOf(x) {
    const q = { title: x.title, type: x.type, where: x.where, glyph: x.glyph, colour: x.colour, text: tell(words(x.text), 'text', x.text) }; told.set(q, x);
    q.steps = (x.steps || []).map(s => [tell(words(s.text), 'text', s.text), tell(yes(s.done), 'condition', s.done)]); q.choices = (x.choices || []).map(c => [tell(yes(c.if), 'condition', c.if), tell(words(c.text), 'text', c.text), tell(words(c.note), 'text', c.note)]); if (x.reward) q.reward = tell(words(x.reward), 'text', x.reward);
    // finish: a task that is done as soon as all its steps are (q_craft): what you get, and what is said
    if (x.finish) { const f = effect(x.finish.effect); q.done = tell(S => f(S), 'effect', x.finish.effect); q.doneText = x.finish.text; } return q;
  }

  // Fights of the story itself: fights: { st_porters: { enemies: ['lampwarden'], win: { go: 'st_letter', effect: { ... } }, lose: { ... } } }
  // go: '@after' is the place where you were going before an event stopped you.
  const after = (go, C) => { if (go !== '@after') return where(go); const f = S => S.after || C.hub(S); return tell(f, 'go', go); };
  function fight(x, C) { const e = { enemies: x.enemies }; for (const [k, fx] of [['win', 'winFx'], ['lose', 'loseFx']]) if (x[k]) { if (x[k].go != null) e[k] = after(x[k].go, C); if (x[k].effect) { const f = effect(x[k].effect); e[fx] = tell(S => f(S), 'effect', x[k].effect); } }
    // help: friends who hurt the enemy before the fight begins
    if (x.boss) e.boss = true; if (x.title) e.title = x.title; if (x.help) { const l = x.help.map(h => [condition(h.if), h.damage, words(h.text)]); e.start = S => { const on = l.filter(([c]) => c(S)); return { dmg: on.reduce((n, h) => n + h[1], 0), log: on.map(h => h[2]) }; }; }
    return e; }

  const stories = [];
  // { use: 'free-lies' } stands for the choices with that name in shared: the same ones in more than one scene.
  const open = (l, def) => (l || []).flatMap(c => { if (!c.use) return [c]; const s = (def.shared || {})[c.use]; if (!s) throw wrong('use', c.use); return s; });
  const additions = x => !Array.isArray(x) ? [x] : x.some(y => y.choices) ? x : [{ choices: x }];
  window.STORY = def => within(def, () => {
    const C = CHAPTER = window.CHAPTERS[def.chapter || 'world'], at = (id, f) => { HERE = id; try { return f(); } finally { HERE = ''; } }; stories.push(def);
    if (def.quest) { C.quests = C.quests || {}; C.quests[def.quest.id] = quest(def.quest); }
    // The chapter itself: its own page in the journal, the clues, and what is told at the end.
    if (def.main) C.main = quest(def.main); if (def.clues) { C.clues = C.clues || []; C.clues.push(...def.clues.map(k => k.main || k));   // { main: 'false_light' }: a clue of the main task
      if (def.quest) { C.clueQuest = C.clueQuest || {}; def.clues.forEach(k => { if (!k.main) C.clueQuest[k] = def.quest.id; }); } }
    // Between two chapters the main card in the journal points the way: the first one whose when fits. card: false means none, the task of the chapter shows.
    if (def.stages) (C.mainStages = C.mainStages || []).push(...def.stages.map(s => ({ when: tell(yes(s.when), 'condition', s.when), quest: s.card ? quest(s.card) : null })));
    if (def.part) (C.written = C.written || {})[def.part] = true;   // 'chapter 3 exists'
    if (def.echoes) C.echoes = [...(C.echoes || []), ...def.echoes.map(e => ({ when: tell(yes(e.if), 'condition', e.if), text: words(e.text) }))];
    for (const id in def.scenes || {}) C.scenes[id] = at(id, () => scene(def.scenes[id], open(def.scenes[id].choices, def)));
    // Extra choices in scenes of others: before the way out, which always stands last. Or at: 'first', at: 'last', before: 'the-id-of-a-choice'.
    // { text, choices, enter } also adds a line to the text of that scene (something in the town that stays different), or an effect.
    // More than one place in the same scene: a list of those.
    for (const id in def.addTo || {}) for (const x of additions(def.addTo[id])) at(id, () => { const s = C.scenes[id]; if (!s) throw wrong('scene', id);
      const place = x.before ? s.choices.findIndex(c => c.id === x.before) : x.at === 'first' ? 0 : x.at === 'last' ? s.choices.length : s.choices.length - 1; if (place < 0) throw wrong('before', x.before);
      s.choices.splice(place, 0, ...open(x.choices, def).map(choice));
      if (x.text) { const was = s.text, more = page(x.text); s.text = tell(S => (typeof was === 'function' ? was(S) : was) + more(S), 'more', x.text, was); }
      if (x.enter) { const was = s.enter, more = effect(x.enter); const now = tell(S => { if (was) was(S); more(S); }, 'also', x.enter, was); if (s.open && s.open === was) s.open = now; s.enter = now; } });
    for (const id in def.fights || {}) { C.encounters = C.encounters || {}; C.encounters[id] = fight(def.fights[id], C); }
    // late: true = heroes who are already on their way get these events too.
    // Events: a scene with deck: 'road' is drawn when you travel. The open world shuffles its decks again (decks), chapter 1 deals each event once (deal).
    for (const id in def.scenes || {}) { const d = def.scenes[id].deck; if (d) for (const one of list(d)) { const D = C.decks || (C.deal = C.deal || {}); (D[one] = D[one] || []).push(id); if (def.late) (C.late[one] = C.late[one] || []).push(id); } }
    // openWorld: ['road'] = an event of chapter 1 that comes in the open world too, in those decks: the same scene, made for that chapter.
    const again = Object.keys(def.scenes || {}).filter(id => def.scenes[id].openWorld); if (again.length) { const O = CHAPTER = window.CHAPTERS.world;
      for (const id of again) { O.scenes[id] = at(id, () => scene(def.scenes[id], open(def.scenes[id].choices, def))); for (const one of list(def.scenes[id].openWorld)) { O.decks[one].push(id); (O.shared[one] = O.shared[one] || []).push(id); } }
      for (const id in def.fights || {}) if (JSON.stringify(again.map(k => def.scenes[k])).includes(`"fight":"${id}"`)) O.encounters[id] = fight(def.fights[id], O); }
  });
  window.STORIES = stories;
  window.STORY_LANGUAGE = { condition, amount, effect, line, page, words, where, ruled, choice, scene, quest, fight, within, isOne, additions, open, told: x => told.get(x), TIMES, NAMED: Object.keys(NAMED), NUMBER: Object.keys(NUMBER), SLOT: Object.keys(SLOT), WORD: Object.keys(WORD), FACT: Object.keys(FACT), EFFECT: Object.keys(EFFECT), SAME };
})();
