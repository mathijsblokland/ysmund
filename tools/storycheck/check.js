// Reads the story files (data/story/*.js) and tells what is wrong, in plain words: which file, which line, which scene and choice.
//   check(files, world)  →  { errors: [{ file, line, at, text }], hints: [...], stories: n }
// files: { 'data/story/x.js': source }. world: what the game knows (tools/storycheck/world.js).
// The words of the language come from js/story.js itself, so the check and the game can never disagree.
const vm = require('vm'), acorn = require('acorn');

const TEXT = 'text', PART = 'text or pieces';
// What may stand where. '!' = must be there.
const SHAPE = {
  story: { part: 'number', late: 'yes', facts: 'facts', stages: 'stages', id: 'name!', title: TEXT, chapter: 'any', quest: 'quest', names: 'names', shared: 'shared', addTo: 'addTo', scenes: 'scenes', fights: 'fights', main: 'main', clues: 'clues', echoes: 'echoes' },
  stage: { when: 'condition!', card: 'card!' }, clue: { main: 'flagUse!' },
  gather: { id: 'gatherName!', gather: 'gatherAt!', title: TEXT + '!', found: TEXT + '!', nothing: TEXT + '!', closed: TEXT + '!', bonus: 'bonus' }, finish: { effect: 'effect!', text: TEXT + '!' },
  quest: { id: 'any!', finish: 'finish', later: 'condition', title: TEXT + '!', type: TEXT + '!', where: TEXT, glyph: TEXT, colour: TEXT, text: PART + '!', steps: 'steps!', choices: 'notes', reward: PART },
  scene: { dark: 'art', event: 'deck', end: 'yes', fatal: 'yes', chapterNo: 'number', chapterTitle: TEXT, passed: 'any', next: 'any', town: 'place', deck: 'decks', openWorld: 'decks', starts: 'yes', title: TEXT + '!', art: 'art!', text: 'page!', when: 'condition', enter: 'effect', redirect: 'go', choices: 'choices!' },
  choice: { id: 'name!', title: PART + '!', show: 'condition', need: 'condition', needText: PART, once: 'flagName', repeat: 'yes', starts: 'questName', badge: 'badge', day: 'yes', stay: 'yes', crew: 'role', uses: 'itemName', spend: 'yes', instead: 'any', cooldown: 'number', limit: 'number', cost: 'number', time: 'number', price: 'amount', bet: 'amount', check: 'check', success: 'result', failure: 'result', text: PART, effect: 'effect', xp: 'number', go: 'go', fight: 'fight', again: TEXT, main: 'yes', event: 'any', noReach: 'yes' },
  addition: { text: 'page', choices: 'choices', enter: 'effect', at: 'side', before: 'any' }, echo: { if: 'condition!', text: PART + '!' }, help: { if: 'condition!', damage: 'number!', text: PART + '!' },
  fight: { enemies: 'enemies!', win: 'end', lose: 'end', boss: 'yes', title: TEXT, help: 'help' }, end: { go: 'go', effect: 'effect' },
  check: { skill: 'checkSkill!', level: 'level!', bonus: 'bonus' },
  result: { text: PART, effect: 'effect', xp: 'number', go: 'go', fight: 'fight' },
  step: { text: PART + '!', done: 'condition!' }, note: { if: 'condition!', text: PART + '!', note: PART + '!' }
};
// How far two words are from each other, for "bedoelde je ...?". Two letters the wrong way round count as one mistake.
function far(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => i ? (j ? 0 : i) : j));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); }
  return d[a.length][b.length];
}
const near = (word, list) => { const l = [...list].map(x => [far(String(word), x), x]).sort((a, b) => a[0] - b[0])[0]; return l && l[0] > 0 && l[0] <= Math.max(1, Math.floor(String(word).length / 3)) ? ` Bedoelde je "${l[1]}"?` : ''; };

// The hero remembers when this choice was last made, by this id: it stays as it is.
const OLD_ID = new Set(['st_table']);
// A choice that is there whenever its "show" fits. Two of those, 'x' and 'not x', are always a way out together.
const stays = c => c && c.show && !(c.need || c.once || c.price != null || c.day || c.crew);

// A story is only data: texts, numbers, true and false, lists and { ... }. Gives the first piece that is code, or null.
function codeIn(src) {
  const body = acorn.parse(src, { ecmaVersion: 2022, locations: true }).body, line = n => ({ line: n.loc.start.line, piece: src.slice(n.start, n.end).split('\n')[0].slice(0, 40) });
  const data = n => {
    if (n.type === 'Literal') return n.regex || n.bigint ? line(n) : null;
    if (n.type === 'TemplateLiteral') return n.expressions.length ? line(n.expressions[0]) : null;
    if (n.type === 'UnaryExpression') return n.operator === '-' && typeof n.argument.value === 'number' ? null : line(n);
    if (n.type === 'ArrayExpression') { for (const x of n.elements) { const c = x ? data(x) : line(n); if (c) return c; } return null; }
    if (n.type === 'ObjectExpression') { for (const p of n.properties) { const c = p.type !== 'Property' || p.computed || p.method || p.shorthand || p.kind !== 'init' ? line(p) : data(p.value); if (c) return c; } return null; }
    return line(n);
  };
  for (const n of body) { const call = n.type === 'ExpressionStatement' && n.expression.type === 'CallExpression' && n.expression.callee.name === 'STORY' ? n.expression : null; if (!call) return line(n); for (const x of call.arguments) { const c = data(x); if (c) return c; } }
  return null;
}

function check(files, world) {
  const L = world.language, errors = [], hints = [], stories = [];
  const lineOf = (src, i) => src.slice(0, i).split('\n').length;

  // ---------- reading the files ----------
  for (const file of Object.keys(files).sort()) {
    const src = files[file], tell = (line, text) => errors.push({ file, line, at: '', text }), found = [];
    try { new vm.Script(src, { filename: file }).runInNewContext({ STORY: d => found.push(d) }, { timeout: 1000 }); }
    catch (e) { const m = String(e.stack).match(new RegExp(file.replace(/[.\\/]/g, '\\$&') + ':(\\d+)')); tell(m ? +m[1] : 1, e instanceof ReferenceError || e.name === 'ReferenceError' ? `"${String(e.message).split(' ')[0]}" is hier niet bekend. In een verhaal staat alleen STORY({ ... }).` : `Het bestand is niet te lezen: ${e.message}. Vaak mist er een komma, een haakje of een aanhalingsteken op deze regel of vlak ervoor.`); continue; }
    if (found.length !== 1) { tell(1, found.length ? 'Eén bestand is één verhaal: zet er maar één STORY({ ... }) in.' : 'Er staat geen STORY({ ... }) in dit bestand.'); continue; }
    stories.push({ file, src, def: JSON.parse(JSON.stringify(found[0], (k, v) => typeof v === 'function' ? '\u0000code' : v)) });
  }

  // ---------- what all stories together have ----------
  const fights = new Map(), scenes = new Map(), places = new Map(), quests = new Set(world.quests), set = new Map(), used = new Map(), leads = new Set(world.leads || []), sceneAt = {};
  for (const s of stories) for (const id of Object.keys(s.def.fights || {})) { if (fights.has(id) || world.fights.has(id)) errors.push({ file: s.file, line: 1, at: id, text: `Er is al een gevecht met de naam "${id}".` }); fights.set(id, s.file); }
  // Chapter 1 and the open world may have a scene with the same name (ko).
  for (const s of stories) { for (const id of Object.keys(s.def.scenes || {})) { const key = `${s.def.chapter || 'world'}/${id}`; if (places.has(key)) s.twice = [...(s.twice || []), [id, places.get(key)]]; else places.set(key, s.file); if (!scenes.has(id)) scenes.set(id, s.file); } if (s.def.quest && s.def.quest.id) quests.add(s.def.quest.id); }
  // Every choice in a scene, also what other stories add to it.
  const flatChoices = (def, l) => (Array.isArray(l) ? l : []).flatMap(c => c && c.use ? (def.shared || {})[c.use] || [] : [c]);
  const idsIn = id => new Set(stories.flatMap(({ def }) => [...flatChoices(def, ((def.scenes || {})[id] || {}).choices), ...[].concat((def.addTo || {})[id] || []).flatMap(x => flatChoices(def, x && x.choices ? x.choices : [x]))]).map(c => c && c.id).concat([...world.ids].filter(x => x.startsWith(id + '#')).map(x => x.slice(id.length + 1))));
  const isScene = id => scenes.has(id) || world.scenes.has(id);
  const mark = (map, k, at) => { if (!map.has(k)) map.set(k, at); };

  for (const s of stories) {
    const { file, src, def } = s; let at = '', from = 0;
    const lineFor = word => { let i = -1; if (word) { i = src.indexOf(word, from); if (i < 0) i = src.indexOf(word); } return lineOf(src, i < 0 ? from : i); };
    const say = (text, word, list = errors) => { if (!list.some(e => e.file === file && e.at === at && e.text === text)) list.push({ file, line: lineFor(word), at, text }); };
    // From an error of the language to words.
    const explain = (e, key, value) => { const w = e.word, quote = String(typeof value === 'string' ? value : w).slice(0, 80);
      const all = [...Object.keys(def.facts || {}), ...L.FACT, ...L.NUMBER, ...L.WORD, ...L.TIMES, 'always', 'never'], say1 = {
        'no-condition': () => `"${key}" moet een voorwaarde zijn, zoals "flag.coffin_open".`,
        sign: () => `In "${quote}" staat een teken dat hier niet kan: ${w}${/&&/.test(w) ? '. Schrijf "and".' : /\|\|/.test(w) ? '. Schrijf "or".' : /!/.test(w) ? '. Schrijf "not", of "is not".' : /=/.test(w) ? '. Schrijf "is".' : /'/.test(w) ? '. Zet een waarde van meer woorden tussen dubbele aanhalingstekens: "The True Light".' : '.'}`,
        unfinished: () => `De voorwaarde "${quote}" is niet af.`, expected: () => `In "${quote}" mist een "${w}".`, place: () => `In "${quote}" staat "${w}" op een vreemde plek.`,
        word: () => { const kind = String(w).split('.')[0]; return String(w).includes('.') ? `"${w}" ken ik niet. Voor de punt kan: ${L.NAMED.join(', ')}.${near(kind, L.NAMED)}` : `Het woord "${w}" ken ik niet.${near(w, all)}${world.flags.has(w) || set.has(w) ? ` Een vlag schrijf je als flag.${w}.` : ''}`; },
        number: () => `Bij "${key}" hoort een getal, geen ${w}.`, compare: () => `Vergelijk ${w} met iets, zoals "${w} >= 5"${L.WORD.includes(w) ? ` of "${w} is ..."` : ''}.`,
        'no-number': () => `${w} is geen getal, dus je kunt er niet mee vergelijken. Gebruik "is".`, 'quest-is': () => `Zeg hoe het met de taak staat: "${w} is active", "is done", "is started" of "is not started".`,
        'left-over': () => `In "${quote}" blijft "${w}" over. Mist er een "and" of "or", of moeten er dubbele aanhalingstekens om?`,
        slot: () => w === '{price}' ? '{price} kan alleen bij een keuze met een price.' : `${w} ken ik niet. Wel: {price}, {name}, {crew.scout}, {flag.stake}${def.names ? ', ' + Object.keys(def.names).map(n => `{${n}}`).join(', ') : ''}.`, stars: () => `De sterretjes kloppen niet in "${w}". **vet** en *schuin* moeten allebei open en dicht.`,
        text: () => w === '"\\u0000code"' ? `"${key}" mag geen code zijn.` : `"${key}" moet tekst zijn, geen ${w}.`, html: () => `Gebruik geen < of > in een tekst: **vet**, *schuin*, en een nieuwe alinea is een nieuw stuk in de lijst. ("${w}")`,
        list: () => `Bij "${w}" hoort een lijst: [ ... ].`, effect: () => `Het effect "${w}" ken ik niet. Wel: ${L.EFFECT.join(', ')}.${near(w, L.EFFECT)}`, 'effect-value': () => `Het effect ${w === '"\\u0000code"' ? 'mag geen code zijn' : `"${w}" klopt niet`}. Schrijf bijvoorbeeld { gold: 10, flag: 'coffin_told' }.`,
        'quest-state': () => `Een taak wordt 'active' of 'done', niet '${w}'.`, time: () => `Bij time kan 'next morning', 'sleep', een deel van de dag of een aantal dagdelen, niet "${w}".`, do: () => `De code "${w}" staat niet in js/story-code.js.${near(w, world.code)}`, go: () => `"go" moet de naam van een scène zijn, geen ${w}.`
      }[e.code]; return say1 ? say1() : e.message; };
    const attempt = (key, value, f) => { try { return f(); } catch (e) { say(explain(e, key, value), typeof value === 'string' ? value.slice(0, 40) : e.word && String(e.word).replace(/[{}]/g, '')); return null; } };

    const known = (kind, k, word) => { const sets = { picture: world.art, item: world.items, material: world.materials, recipe: world.recipes, made: world.recipes, craft: world.crafts, learned: world.learned, skill: world.skills, rep: world.factions, condition: world.conditions, known: world.places, visited: world.places, market: world.places, crew: world.crew, card: world.cards }, names = { picture: 'beeld', item: 'voorwerp', material: 'materiaal', recipe: 'recept', made: 'recept', craft: 'vak', learned: 'skill', skill: 'ability', rep: 'groep', condition: 'conditie', known: 'plaats', visited: 'plaats', market: 'plaats', crew: 'crewlid of rol', card: 'kaart' };
      if (kind === 'quest') { if (!quests.has(k)) say(`De taak "${k}" bestaat niet.${near(k, quests)}`, word || k); } else if (sets[kind] && !sets[kind].has(k)) say(`Het ${names[kind]} "${k}" bestaat niet.${near(k, sets[kind])}`.replace('Het groep', 'De groep').replace('Het skill', 'De skill').replace('Het ability', 'De ability').replace('Het conditie', 'De conditie').replace('Het plaats', 'De plaats').replace('Het kaart', 'De kaart'), word || k); };
    const condition = (t, key) => { const f = attempt(key, t, () => L.condition(t)); if (!f) return; for (const n of f.names) {
      if (n.kind === 'flag') mark(used, n.name, { file, at, line: lineFor(t), value: n.value }); else if (['class', 'race', 'background', 'place'].includes(n.kind)) { const l = { class: world.classes, race: world.races, background: world.backgrounds, place: world.places }[n.kind]; if (n.value != null && !l.has(n.value)) say(`"${n.value}" is geen ${{ class: 'class', race: 'volk', background: 'achtergrond', place: 'plaats' }[n.kind]}.${near(n.value, l)}`, t); }
      else { if (n.kind === 'crew' && n.name === 'crew') continue; known(n.kind, n.name, t); if (n.kind === 'quest' && n.value != null && !['active', 'done', 'started'].includes(n.value) && !world.questStates.has(n.value)) say(`"${n.value}" kan niet bij een taak. Wel: active, done, started, not started.`, t); } } };
    // Every { if, ... , else } and { first: [ ... ] } inside a value.
    const inside = (x, word, key, leaf) => { if (x == null) return; if (Array.isArray(x)) return x.forEach(y => inside(y, word, key, leaf)); if (typeof x !== 'object') return leaf && leaf(x);
      const ok = new Set(['if', 'else', 'first', word]); for (const k of Object.keys(x)) if (!ok.has(k)) say(`"${k}" kan niet in een stukje van "${key}". Wel: if, ${word}, else, first.${near(k, ok)}`, k);
      if ('first' in x && Object.keys(x).length > 1) say(`Bij "first" kan niets anders staan: zet alles in de lijst.`, 'first'); if ('if' in x) { condition(x.if, 'if'); if (!(word in x) && !('else' in x)) say(`Na "if" mist "${word}".`, typeof x.if === 'string' ? x.if : 'if'); } else if ('else' in x) say(`"else" kan niet zonder "if".`, 'else');
      inside(x[word], word, key, leaf); inside(x.else, word, key, leaf); inside(x.first, word, key, leaf); };
    const checks = {
      any: () => {}, [TEXT]: (v, k) => { if (typeof v !== 'string') return say(`"${k}" moet gewone tekst zijn.`, k); attempt(k, v, () => L.line(v)); },
      [PART]: (v, k, o) => { inside(v, 'text', k); attempt(k, v, () => L.words(v, o.price != null || o.paid ? () => 0 : null)); },
      page: v => { inside(Array.isArray(v) ? v.flatMap(y => y && y.list ? y.list : [y]) : v, 'text', 'text'); attempt('text', v, () => L.page(v)); if (Array.isArray(v) && !v.length) say('De scène heeft geen tekst.', 'text'); },
      deck: v => { if (!world.decks.has(v)) say(`De stapel "${v}" bestaat niet.${near(v, world.decks)}`, v); leads.add(at); }, side: v => { if (!['first', 'last'].includes(v)) say(`Bij "at" kan 'first' of 'last'.`, 'at:'); },
      main: v => { at = 'hoofdtaak'; from = Math.max(0, src.indexOf('main:')); shape(Object.assign({ id: 'main' }, v), 'quest', 'main', {}); }, clues: v => { if (list(v, 'clues')) for (const k of v) if (k && typeof k === 'object') shape(k, 'clue', 'clues', {}); else mark(used, k, { file, at: 'clues', line: lineFor(k) }); },
      echoes: v => { at = 'echoes'; if (list(v, 'echoes')) v.forEach(x => shape(x, 'echo', 'echoes', {})); }, help: v => { if (list(v, 'help')) v.forEach(x => shape(x, 'help', 'help', {})); },
      shared: v => { for (const k of Object.keys(v)) { from = Math.max(0, src.indexOf(k, src.indexOf('shared:'))); at = `shared ${k}`; choices(v[k], k, `shared ${k}`); if (!src.includes(`use: '${k}'`)) say(`Niemand gebruikt de keuzes "${k}".`, k, hints); } },
      facts: v => { at = 'facts'; from = Math.max(0, src.indexOf('facts:')); for (const k of Object.keys(v)) { if (!/^[a-z]+(_[a-z]+)+$/.test(k)) say(`De naam "${k}" kan niet: gebruik kleine letters met een _ ertussen, zoals 'clan_trusts'.`, k); condition(v[k], k); if ((src.match(new RegExp(`\\b${k}\\b`, 'g')) || []).length < 2) say(`Niemand gebruikt "${k}".`, k, hints); } },
      stages: v => { at = 'stages'; from = Math.max(0, src.indexOf('stages:')); if (list(v, 'stages')) v.forEach(x => shape(x, 'stage', 'stages', {})); }, card: v => { if (v !== false) shape(Object.assign({ id: 'card' }, v), 'quest', 'card', {}); }, flagUse: v => mark(used, v, { file, at: 'clues', line: lineFor(v) }),
      decks: v => [].concat(v).forEach(d => checks.deck(d)), place: v => known('known', v), finish: (v, k) => shape(v, 'finish', k, {}),
      gatherAt: v => { if (!v || typeof v !== 'object') return say('Schrijf gather: { place: ..., skill: ... }.', 'gather:'); known('known', v.place); known('skill', v.skill); }, gatherName: (v, k) => { if (!/^gather_[a-z]+$/.test(v)) say(`De id van een keuze met gather is gather_ en de plaats, zoals 'gather_ysmund'.`, k); },
      name: (v, k) => { if (!OLD_ID.has(v) && (typeof v !== 'string' || !/^[a-z]+(-[a-z]+){0,5}$/.test(v))) say(`De id "${v}" kan niet: gebruik kleine letters en streepjes, zoals 'ask-rurik'.`, String(v)); },
      condition: (v, k) => condition(v, k), number: (v, k) => { if (typeof v !== 'number' || v < 0 || !Number.isInteger(v)) say(`Bij "${k}" hoort een heel getal, geen ${JSON.stringify(v)}.`, k); },
      yes: (v, k) => { if (v !== true) say(`Bij "${k}" kan alleen true. Niet nodig? Laat de regel dan weg.`, k); },
      amount: (v, k) => { inside(v, 'is', k); attempt(k, v, () => L.amount(v)); }, bonus: (v, k) => { inside(v, 'add', k); attempt(k, v, () => L.amount(v, 'add')); },
      flagName: (v, k) => { if (typeof v !== 'string' || !/^\w+$/.test(v)) return say(`Bij "${k}" hoort de naam van een vlag.`, k); mark(set, v, { file, at, line: lineFor(v) }); mark(used, v, { file, at, line: lineFor(v) }); },
      questName: v => known('quest', v), role: v => known('crew', v), itemName: v => [].concat(v).forEach(k => { if (!world.items.has(k) && !world.materials.has(k)) known('item', k); }), skill: v => known('skill', v), checkSkill: v => { if (!L.ruled(v)) known('skill', v); }, level: (v, k) => { if (typeof v === 'string' ? !L.ruled(v) : true) checks.number(v, k); }, art: v => { if (v === '@town') return; if (v && typeof v === 'object') { inside(v, 'art', 'art', x => checks.art(x)); return; } if (!world.art.has(v)) say(`Het beeld "${v}" bestaat niet, en er is ook geen beschrijving van.${near(v, world.art)}`, v); },
      badge: v => { if (!world.badges.has(v) && !/^images\//.test(v)) say(`De badge "${v}" bestaat niet.${near(v, world.badges)}`, v); }, fight: v => { if (!world.fights.has(v) && !fights.has(v)) say(`Het gevecht "${v}" bestaat niet.${near(v, [...fights.keys(), ...world.fights])}`, v); },
      go: (v, k) => { attempt(k, v, () => L.where(v)); inside(v, 'go', k, id => { if (typeof id !== 'string' || id === '\u0000code') return; if (/^@/.test(id)) { if (!world.pages.has(id)) say(`"${id}" bestaat niet. Wel: ${[...world.pages].join(', ')}.`, id); return; } if (!isScene(id)) say(`De scène "${id}" bestaat niet.${near(id, [...scenes.keys(), ...world.scenes])}`, id); else leads.add(id); }); },
      effect: v => effect(v), result: (v, k, o) => shape(v, 'result', k, { paid: o.price != null }), check: (v, k) => shape(v, 'check', k, {}),
      quest: v => { at = 'taak'; from = Math.max(0, src.indexOf('quest:')); shape(v, 'quest', 'quest', {}); }, steps: v => { if (!Array.isArray(v) || !v.length) return say('Een taak heeft minstens één stap.', 'steps'); v.forEach(x => shape(x, 'step', 'steps', {})); }, notes: v => list(v, 'choices') && v.forEach(x => shape(x, 'note', 'choices', {})),
      addTo: v => { for (const id of Object.keys(v)) { from = Math.max(0, src.indexOf(id + ':', src.indexOf('addTo'))); at = `addTo ${id}`; if ((def.scenes || {})[id]) say(`"${id}" is een scène van dit verhaal: zet de keuze daar zelf in.`, id); else if (!isScene(id)) say(`De scène "${id}" bestaat niet.${near(id, [...world.scenes, ...scenes.keys()])}`, id);
        for (const x of Array.isArray(v[id]) && !v[id].some(y => y && y.choices) ? [{ choices: v[id] }] : [].concat(v[id])) { shape(x, 'addition', `addTo ${id}`, {}); if (x && x.before && !idsIn(id).has(x.before)) say(`In ${id} staat geen keuze met de id "${x.before}".${near(x.before, idsIn(id))}`, x.before); if (x && x.choices) choices(x.choices, id, `addTo ${id}`); } } },
      names: v => { for (const k of Object.keys(v)) { at = 'names'; checks[PART](v[k], k, {}); } },
      fights: v => { for (const k of Object.keys(v)) { from = Math.max(0, src.search(new RegExp(`\\b${k}\\s*:`))); at = `gevecht ${k}`; shape(v[k], 'fight', k, {}); } }, end: (v, k) => shape(v, 'end', k, {}),
      enemies: v => { if (list(v, 'enemies')) for (const x of v) if (!world.enemies.has(x)) say(`De vijand "${x}" bestaat niet.${near(x, world.enemies)}`, x); },
      scenes: v => { for (const id of Object.keys(v)) { from = Math.max(0, src.search(new RegExp(`\\b${id}\\s*:\\s*\\{`))); at = id; if (world.scenes.has(id)) say(`Er is al een scène met de naam "${id}".`, id); if (!/^\w+$/.test(id)) say(`De naam "${id}" kan niet voor een scène.`, id); shape(v[id], 'scene', id, {}); if (v[id] && v[id].choices) choices(v[id].choices, id, id); } }, choices: () => {}
    };
    const list = (v, k) => { if (!Array.isArray(v)) { say(`Bij "${k}" hoort een lijst: [ ... ].`, k); return false; } return true; };
    const shape = (x, kind, key, o) => {
      if (x === '\u0000code') return say(`"${key}" mag geen code zijn.`, key); if (!x || typeof x !== 'object' || Array.isArray(x)) return say(`Bij "${key}" hoort { ... }.`, key);
      if (kind === 'choice' && x.use) { if (!(def.shared || {})[x.use]) say(`Er staat geen "${x.use}" in shared.${near(x.use, Object.keys(def.shared || {}))}`, x.use); return; }
      if (kind === 'choice' && x.shop) { if (!world.shops.has(x.shop)) say(`De winkel "${x.shop}" bestaat niet.${near(x.shop, world.shops)}`, x.shop); return; }
      if (kind === 'choice' && x.service) { if (!world.services.has(x.service)) say(`De dienst "${x.service}" bestaat niet.${near(x.service, world.services)}`, x.service); return; }
      if (kind === 'choice' && x.gather) return shape(x, 'gather', key, o);
      const S = SHAPE[kind], self = Object.assign({}, o, { price: x.price ?? x.bet });
      for (const k of Object.keys(S)) if (S[k].endsWith('!') && x[k] == null && !(kind === 'scene' && (x.redirect && ['text', 'choices'].includes(k) || x.end && k === 'choices'))) say(`"${k}" mist.`, '');
      for (const k of Object.keys(x)) { if (!S[k]) { say(`"${k}" ken ik hier niet.${near(k, Object.keys(S)) || ` Wel: ${Object.keys(S).join(', ')}.`}`, k + ':'); continue; } if (x[k] === '\u0000code') { say(`"${k}" mag geen code zijn.`, k + ':'); continue; } if (x[k] == null) continue; checks[S[k].replace('!', '')](x[k], k, self); }
    };
    const choices = (l, id, base) => {
      if (!list(l, 'choices')) return; const seen = new Set(), start = from; let cursor = from; if (!l.length) say('Deze scène heeft geen keuzes, dus je komt er niet meer uit.', 'choices');
      l.forEach((c, i) => { at = `${base}, keuze ${c && c.id ? `"${c.id}"` : i + 1}`; const here = c && c.id ? src.indexOf(`'${c.id}'`, cursor) : c && typeof c.title === 'string' ? src.indexOf(c.title, cursor) : -1; from = here > -1 ? here : cursor; cursor = from + 1; shape(c, 'choice', 'choices', {}); if (!c || typeof c !== 'object' || c.use || c.shop || c.service || c.gather) return;
        if (c.id && seen.has(c.id) && !l.some((d, k) => k < i && d.id === c.id && d.title === c.title)) say(`De id "${c.id}" staat twee keer in deze scène.`, c.id); seen.add(c.id); if (c.id && world.ids.has(`${id}#${c.id}`)) say(`De scène ${id} heeft al een keuze met de id "${c.id}".`, c.id);
        if (c.check) { for (const k of ['success', 'failure']) if (!c[k]) say(`Bij een test hoort ook "${k}".`, 'check'); for (const k of ['text', 'go', 'fight', 'xp']) if (c[k] != null) say(`"${k}" hoort bij een test in "success" en "failure".`, k + ':'); } else for (const k of ['success', 'failure']) if (c[k]) say(`"${k}" kan alleen bij een keuze met een "check".`, k);
        for (const [k, r] of c.check ? [['success', c.success], ['failure', c.failure]] : [['de keuze', c]]) if (r && r.go == null && !r.fight) say(`Waar kom je na ${k === 'de keuze' ? k : `"${k}"`}? "go" of "fight" mist.`, k);
        if (c.check && typeof c.check.level === 'number' && (c.check.level < 1 || c.check.level > 6) && !c.noReach) say(`Level ${c.check.level} kan niet: het loopt van 1 tot 6.`, 'level');
        if (c.need && c.needText == null) say('Zeg met "needText" waarom de keuze op slot zit.', 'need'); if (c.limit && !c.cooldown) say('"limit" heeft alleen zin met "cooldown".', 'limit'); });
      from = start; at = base;
      if (l.length && !/^(addTo|shared)/.test(base) && !l.some(c => stays(c) && l.some(d => stays(d) && [`not ${c.show}`, `not (${c.show})`].includes(d.show))) && l.every(c => c && (c.show || c.need || c.once || c.price != null || c.day || c.crew || (!c.repeat && (c.text || c.check) && [c, c.success, c.failure].some(r => r && r.go === id))))) say('Elke keuze hier kan verdwijnen of op slot zitten. Zorg voor een uitgang die er altijd is.', 'choices', hints);
    };
    const effect = v => { attempt('effect', v, () => L.effect(v)); (function go(x) { if (Array.isArray(x)) return x.forEach(go); if (!x || typeof x !== 'object') return; if (x.first) return go(x.first); if (x.if) condition(x.if, 'if'); if (x.else) go(x.else);
      const names = y => typeof y === 'string' ? [y] : Array.isArray(y) ? y.filter(z => typeof z === 'string') : y && typeof y === 'object' ? Object.keys(y) : [];
      if (x.falls && x.falls.flag) mark(set, x.falls.flag, { file, at, line: lineFor(x.falls.flag) }); for (const k of names(x.flag)) mark(set, k, { file, at, line: lineFor(k) }); for (const k of names(x.quest)) { known('quest', k); if (x.quest[k] === 'done') s.done = true; } for (const [w, kind] of [['item', 'item'], ['material', 'material'], ['rep', 'rep'], ['recipe', 'recipe'], ['rumour', 'recipe'], ['card', 'card'], ['condition', 'condition'], ['cure', 'condition'], ['known', 'known'], ['join', 'crew']]) for (const k of names(x[w])) known(kind, k);
      if (typeof x.cart === 'string' && !['repaired', 'damaged', 'patched', 'crashed'].includes(x.cart) && !world.carts.has(x.cart)) say(`Bij cart kan 'repaired', 'patched', 'damaged', 'crashed' of een kar: ${[...world.carts].join(', ')}.`, x.cart);
      if (x.deck && typeof x.deck === 'object') for (const d of Object.keys(x.deck)) { checks.deck(d); for (const id of [].concat(x.deck[d])) if (!isScene(id)) say(`De scène "${id}" bestaat niet.${near(id, [...scenes.keys(), ...world.scenes])}`, id); }
      for (const w of ['gold', 'health', 'xp', 'item', 'material', 'rep']) inside(typeof x[w] === 'object' && ['gold', 'health', 'xp'].includes(w) ? x[w] : x[w] && typeof x[w] === 'object' && !Array.isArray(x[w]) ? Object.values(x[w]) : null, 'is', w);
      if (x.flag && typeof x.flag === 'object' && !Array.isArray(x.flag)) for (const y of Object.values(x.flag)) if (y && typeof y === 'object' && !('add' in y) && !('inDays' in y) && !('sameAs' in y)) inside(y, 'is', 'flag'); })(v); };

    at = ''; for (const [id, other] of s.twice || []) say(`De scène "${id}" staat ook in ${other}.`, id);
    L.within(def, () => shape(def, 'story', 'STORY', {})); at = ''; from = 0;
    if (def.id && file.split('/').pop() !== def.id + '.js') say(`Het bestand moet ${def.id}.js heten, net als de id.`, 'id:');
    if (def.quest && !s.done && !def.quest.finish) say(`De taak "${def.quest.id}" wordt nooit klaar: geen enkel effect zet hem op 'done'.`, 'quest:', hints);
  }

  // ---------- between the stories ----------
  for (const [k, x] of used) if (!set.has(k) && !world.set.has(k)) errors.push({ file: x.file, line: x.line || 1, at: x.at, text: `De vlag "${k}" wordt nergens gezet.${near(k, [...set.keys(), ...world.set])}` });
  for (const [k, x] of set) if (!used.has(k) && !world.flags.has(k)) hints.push({ file: x.file, line: x.line, at: x.at, text: `De vlag "${k}" wordt onthouden, maar niets kijkt ernaar.` });
  for (const [id, file] of scenes) if (!leads.has(id)) hints.push({ file, line: lineOf(files[file], Math.max(0, files[file].search(new RegExp(`\\b${id}\\s*:`)))), at: id, text: 'Geen enkele keuze leidt naar deze scène.' });
  // A story is only data. A function is told above, with its scene and choice; here everything else that is code.
  for (const { file, src } of stories) { const c = codeIn(src); if (c && !errors.some(e => e.file === file && /geen code zijn/.test(e.text))) errors.push({ file, line: c.line, at: '', text: `Hier staat code: ${c.piece}. In een verhaal kan alleen tekst, getallen, lijsten en { ... }. Is er iets nodig waar geen woord voor is, geef het dan een naam in js/story-code.js (do: 'naam').` }); }
  const order = (a, b) => a.file.localeCompare(b.file) || a.line - b.line; return { errors: errors.sort(order), hints: hints.sort(order), stories: stories.length };
}
const show = (list, say = x => x) => list.map(e => say(`${e.file}:${e.line}${e.at ? `  ${e.at}` : ''}\n    ${e.text}`)).join('\n');
module.exports = { check, show };
