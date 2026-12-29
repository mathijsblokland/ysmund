// Turns a story that is still code into a story file: a first version, to be read and finished by hand.
// Only for the move to data/story (docs/story-plan.md); goes away in PR 12.
//   node tools/storyconvert/convert.js <group of the story map> <id>      prints the file
//   node tools/storyconvert/convert.js                                    lists the groups
// What it does not understand comes out as TODO. The recording (tests/story-record.test.js) tells whether the result is right.
const { game } = require('../../tests/game'), { reader } = require('../storymap/read'), { collect } = require('../storymap/collect');
const w = game().w, R = reader(w), D = collect(), todo = x => { problems.push(x); return `TODO ${x}`; }, problems = [];

// ---------- texts: from pieces with <p> and { if, then, else } to the shape of a story file ----------
const marks = s => s.replace(/<\/?b>/g, '**').replace(/<\/?i>/g, '*').replace(/&amp;/g, '&');
const slot = s => /^name of your (\w+)$/.test(s) ? `{crew.${s.split(' ').pop()}}` : s === 'name' ? '{name}' : /^flag\.\w+$/.test(s) ? `{${s}}` : `{${todo('slot ' + s)}}`;
// Pieces of one paragraph. In a story file pieces are joined with a space; what is glued to a piece goes into it.
function inline(parts) {
  let l = []; for (const p of parts) { const x = typeof p === 'string' ? marks(p) : p.slot ? slot(p.slot) : p; if (typeof x === 'string' && typeof l[l.length - 1] === 'string') l[l.length - 1] += x; else l.push(x); }
  const glue = (x, before, after) => { if (!before && !after) return x; const inner = list => { const m = [...list]; if (!m.length) return [before + after];
    if (before) { if (typeof m[0] === 'string') m[0] = before + m[0]; else if (m[0].if) m[0] = glue(m[0], before, ''); else m.unshift(before); } const e = m.length - 1; if (after) { if (typeof m[e] === 'string') m[e] += after; else if (m[e].if) m[e] = glue(m[e], '', after); else m.push(after); } return m; }; return { if: x.if, then: inner(x.then), else: inner(x.else || []) }; };
  // A piece that brings its own space needs no glue.
  const loose = (x, end) => [x.then, x.else || []].every(m => { const y = m[end ? m.length - 1 : 0]; return !m.length || y === '' || (typeof y === 'string' ? (end ? /\s$/ : /^\s/).test(y) : y.if ? loose(y, end) : false); });
  for (let i = 0; i < l.length; i++) if (typeof l[i] !== 'string') {
    let before = '', after = ''; if (typeof l[i - 1] === 'string' && !loose(l[i], false)) { const m = /\S+$/.exec(l[i - 1]); if (m) { before = m[0]; l[i - 1] = l[i - 1].slice(0, -before.length); } } if (typeof l[i + 1] === 'string' && !loose(l[i], true)) { const m = /^\S+/.exec(l[i + 1]); if (m) { after = m[0]; l[i + 1] = l[i + 1].slice(after.length); } }
    l[i] = glue(l[i], before, after);
  }
  const out = l.map(x => typeof x === 'string' ? x.replace(/\s+/g, ' ').trim() : piece(x, inline)).filter(x => x !== ''); return out.length === 1 ? out[0] : out;
}
const empty = x => x == null || x === '' || (Array.isArray(x) && !x.length);
function piece(x, make) {
  const chain = []; let y = x; for (;;) { chain.push([y.if, make(y.then)]); if (y.else && y.else.length === 1 && y.else[0].if) { y = y.else[0]; continue; } if (y.else && y.else.length) { const e = make(y.else); if (!empty(e)) chain.push([null, e]); } break; }
  const full = chain.filter(([c, v]) => !(empty(v) && c == null)); if (full.length > 2) return { first: full.map(([c, v]) => c == null ? v : { if: c, text: v }) };
  const [[c, v], other] = full; if (empty(v) && other && other[0] == null) return { if: `not (${c})`, text: other[1] }; return Object.assign({ if: c, text: v }, other ? (other[0] == null ? { else: other[1] } : { else: { if: other[0], text: other[1] } }) : {});
}
function page(parts) {
  parts = JSON.parse(JSON.stringify(parts).replace(/<p class=\\"\w+\\">/g, '<p>'));
  const out = []; let now = null; const end = () => { if (now) { const l = inline(now); if (!empty(l)) out.push(l); } now = null; };
  for (const p of parts) {
    if (typeof p === 'string') { for (const t of p.split(/(<p>|<\/p>)/)) { if (t === '<p>') { end(); now = []; } else if (t === '</p>') end(); else if (now) now.push(t); else if (t.trim()) { todo('text outside a paragraph: ' + t.slice(0, 40)); now = [t]; } } }
    else if (p.if && JSON.stringify(p).includes('<p>')) { if (now) todo('a paragraph that starts in a piece'); end(); out.push(piece(p, l => { const v = page(l); return v.length === 1 && typeof v[0] === 'string' ? v[0] : v; })); } else { if (!now) { todo('a piece outside a paragraph'); now = []; } now.push(p); }
  }
  end(); return out;
}
const textOf = f => f == null ? undefined : typeof f === 'string' ? inline([f]) : inline(R.text(f).value || [todo('text')]);
const bare = t => { if (!/^\(.*\)$/.test(t)) return t; let n = 0; for (let i = 0; i < t.length - 1; i++) { n += t[i] === '(' ? 1 : t[i] === ')' ? -1 : 0; if (!n) return t; } return t.slice(1, -1); };
const condOf = f => { const r = R.condition(f); return r.raw || !r.value ? todo('condition ' + r.value) : bare(r.value); };

// ---------- numbers and effects ----------
function number(t, word) {
  t = bare(t.trim()); if (/^-?\d+$/.test(t)) return +t;
  const parts = []; let n = 0, last = 0; for (let i = 0; i < t.length; i++) { n += t[i] === '(' ? 1 : t[i] === ')' ? -1 : 0; if (!n && t.slice(i, i + 3) === ' + ') { parts.push(t.slice(last, i)); last = i + 3; } } parts.push(t.slice(last)); if (parts.length > 1) return parts.map(p => number(p, word));
  const m = /^(-?\d+) if (.+?)(?:, else (.+))?$/.exec(t); if (m) return Object.assign({ if: m[2], [word]: +m[1] }, m[3] && m[3] !== '0' ? { else: number(m[3], word) } : {}); return todo('number ' + t);
}
function one(t) {
  let m; const n = (s, v) => (s === '−' ? -1 : 1) * v;
  if ((m = /^flag\.(\w+)$/.exec(t))) return ['flag', m[1], true]; if ((m = /^flag\.(\w+) off$/.exec(t))) return ['flag', m[1], false]; if ((m = /^flag\.(\w+) = (\w+)$/.exec(t))) return ['flag', m[1], /^\d+$/.test(m[2]) ? +m[2] : m[2]]; if ((m = /^flag\.(\w+) ([+−])(\d+)$/.exec(t))) return ['flag', m[1], { add: n(m[2], +m[3]) }];
  if ((m = /^quest\.(\w+) → (\w+)$/.exec(t))) return ['quest', m[1], m[2]]; if ((m = /^(item|material|rep)\.(\w+) ([+−])(\d+)$/.exec(t))) return [m[1], m[2], n(m[3], +m[4])]; if ((m = /^(gold|xp|health) ([+−])(\d+)$/.exec(t))) return [m[1], null, n(m[2], +m[3])]; if ((m = /^(gold|xp|health) \+ (\(.*\))$/.exec(t))) return [m[1], null, number(m[2], 'is')];
  if ((m = /^(rep|flag)\.(\w+) \+ \((-?\d+)\)$/.exec(t))) return [m[1], m[2], m[1] === 'flag' ? { add: +m[3] } : +m[3]]; if ((m = /^flag\.(\w+) = day \+ (\d+)$/.exec(t))) return ['flag', m[1], { inDays: +m[2] }]; if ((m = /^time = (\d)$/.exec(t))) return ['time', null, ['morning', 'midday', 'evening', 'night'][m[1]]]; if (t === 'add timed: S, well_fed, 3') return ['condition', 'well_fed', 3];
  if ((m = /^add timed: (\w+), (\d+)$/.exec(t))) return ['condition', m[1], +m[2]];
  if ((m = /^damage (\d+)$/.exec(t))) return ['damage', null, +m[1]]; if ((m = /^event back in the (\w+) deck: (\w+)$/.exec(t))) return ['deck', m[1], m[2]];
  if ((m = /^(card in the deck|condition): (\w+)$/.exec(t))) return [m[1] === 'condition' ? 'condition' : 'card', m[2], true]; if ((m = /^recipe\.(\w+) learned$/.exec(t))) return ['recipe', m[1], true]; if (t === 'until morning') return ['time', null, 'next morning']; if (t === 'health = max_health') return ['health', null, 'full'];
  return ['TODO', null, todo('effect ' + t)];
}
function effect(list) {
  const out = []; let o = null; const names = new Set();
  for (const t of list) {
    if (typeof t !== 'string') { o = null; out.push(Object.assign({ if: t.if }, effect(t.then), t.else ? { else: effect(t.else) } : {})); if (Array.isArray(effect(t.then))) todo('a list inside a condition'); continue; }
    const [k, name, v] = one(t); if (!o || (name == null ? k in o : names.has(k + name))) { o = {}; names.clear(); out.push(o); }
    if (name == null) o[k] = v; else { (o[k] = o[k] || {})[name] = v; names.add(k + name); }
  }
  const short = x => { for (const k of Object.keys(x)) if (x[k] && typeof x[k] === 'object' && !Array.isArray(x[k])) { if (k === 'else') { short(x[k]); continue; } const v = Object.values(x[k]), n = Object.keys(x[k]); if (v.length && v.every(y => y === true || (k !== 'rep' && k !== 'flag' && y === 1))) x[k] = n.length === 1 ? n[0] : n; } return x; };
  const l = out.map(short); return l.length === 1 ? l[0] : l;
}

// ---------- scenes, choices, tasks ----------
// Better names than the first words of the text.
const NAMES = (() => { try { return JSON.parse(require('fs').readFileSync(process.env.NAMES || '', 'utf8')); } catch (e) { return {}; } })();
const hubs = Object.values(w.CHAPTERS).map(C => C.hub);
const go = g => { if (hubs.includes(g)) return '@town'; if (typeof g === 'string' || g == null) return g; const v = R.text(g).value || [], f = x => x.length === 1 && typeof x[0] === 'string' ? x[0] : x.length === 1 && x[0].if ? Object.assign({ if: x[0].if, go: f(x[0].then) }, x[0].else ? { else: f(x[0].else) } : {}) : todo('go ' + JSON.stringify(x)); return f(v); };
const slug = t => (String(t).toLowerCase().replace(/['’]/g, '').match(/[a-z]+/g) || ['x']).filter(x => !['the', 'a', 'an', 'to', 'your', 'you', 'and', 'of', 'in', 'on', 'at', 'with', 'into', 'about'].includes(x)).slice(0, 3).join('-');
function result(c) { const o = {}; if (c.txt != null) o.text = textOf(c.txt); if (c.fx) o.effect = effect(R.effect(c.fx).value || [todo('fx')]); if (c.xp) o.xp = c.xp; if (c.fight) o.fight = c.fight; if (c.go != null) o.go = go(c.go); return o; }
function choice(c, used) {
  const t = textOf(c.t), first = JSON.stringify(t).match(/"(?:text|first)?"?:?"?([A-Z{][^"\\]{3,})/), name = NAMES[typeof t === 'string' ? t : JSON.stringify(t)], o = { id: name || (c.id ? c.id.replace(/_/g, '-') : slug(typeof t === 'string' ? t : first ? first[1] : 'choice')) }; if (c.id && c.cooldown) o.id = c.id; while (used.has(o.id)) o.id += '-too'; used.add(o.id);
  o.title = t; if (c.show) o.show = condOf(c.show); if (c.need) o.need = condOf(c.need); if (c.needTxt) o.needText = textOf(c.needTxt);
  for (const k of ['once', 'starts', 'badge', 'day', 'crew', 'repeat', 'cooldown', 'limit', 'cost', 'time', 'stay', 'event', 'main', 'noReach', 'again']) if (c[k]) o[k] = c[k];
  if (c.check) { o.check = { skill: c.check[0], level: c.check[1] }; if (c.bonus) { const r = R.amount(c.bonus); o.check.bonus = r.raw ? todo('bonus ' + r.value) : number(r.value, 'add'); } if (c.fx) o.effect = effect(R.effect(c.fx).value); o.success = result(c.ok || {}); o.failure = result(c.fail || {}); }
  else Object.assign(o, result(c));
  const p = /^gold >= (\d+)$/.exec(o.need || ''); if (p && o.effect && !Array.isArray(o.effect) && o.effect.gold === -p[1]) { o.price = +p[1]; delete o.need; if (o.needText === `Needs ${p[1]} crowns`) delete o.needText; delete o.effect.gold; if (!Object.keys(o.effect).length) delete o.effect; if (typeof o.title === 'string') o.title = o.title.replace(`(${p[1]} crown`, '({price} crown'); }
  const order = ['id', 'title', 'show', 'need', 'needText', 'once', 'starts', 'badge', 'day', 'crew', 'repeat', 'cooldown', 'limit', 'cost', 'time', 'stay', 'event', 'main', 'noReach', 'again', 'price', 'check', 'success', 'failure', 'text', 'effect', 'xp', 'fight', 'go']; return Object.fromEntries(order.filter(k => o[k] !== undefined).map(k => [k, o[k]]));
}
function scene(s) { const used = new Set(), o = { title: s.title, art: typeof s.art === 'string' ? s.art : todo('art') }; if (s.req) o.when = condOf(s.req); const e = s.enter || s.open; if (e) o.enter = effect(R.effect(e).value || [todo('enter')]); if (s.redirect) o.redirect = todo('redirect'); const l = page(typeof s.text === 'string' ? [s.text] : R.text(s.text).value || [todo('text')]); o.text = l.length === 1 && typeof l[0] === 'object' && !Array.isArray(l[0]) ? l[0] : l; o.choices = (s.choices || []).map(c => choice(c, used)); return o; }
function quest(id, q) { return { id, title: q.title, type: q.type, where: typeof q.where === 'string' ? q.where : todo('where'), glyph: q.glyph, colour: q.colour, text: textOf(q.text), steps: q.steps.map(([t, d]) => ({ text: textOf(t), done: condOf(d) })), choices: q.choices.map(([c, t, n]) => ({ if: condOf(c), text: textOf(t), note: textOf(n) })), reward: textOf(q.reward) }; }

// ---------- to a file that reads well: lines of at most 100 signs ----------
const WIDE = 100, pad = n => ' '.repeat(n), key = k => /^\w+$/.test(k) ? k : `'${k}'`;
const quoted = s => !s.includes("'") ? `'${s}'` : !s.includes('`') ? '`' + s + '`' : JSON.stringify(s);
function flat(x) { if (typeof x === 'string') return quoted(x); if (Array.isArray(x)) return `[${x.length ? (typeof x[0] === 'object' ? ` ${x.map(flat).join(', ')} ` : x.map(flat).join(', ')) : ''}]`; if (x && typeof x === 'object') return `{ ${Object.keys(x).map(k => `${key(k)}: ${flat(x[k])}`).join(', ')} }`; return String(x); }
function string(s, at) { if (at + quoted(s).length <= WIDE) return quoted(s); const lines = ['']; for (const word of s.split(' ')) { const l = lines[lines.length - 1]; if (l && at + 1 + l.length + 1 + word.length > WIDE - 1) lines.push(word); else lines[lines.length - 1] = l ? l + ' ' + word : word; } return '`' + lines.join('\n' + pad(at + 1)) + '`'; }
const LINES = [['need', 'needText'], ['once', 'starts', 'badge', 'day', 'crew', 'repeat', 'cooldown', 'limit', 'cost', 'time', 'stay', 'event', 'main', 'noReach'], ['glyph', 'colour']];
// at: where the value starts on its line. indent: where the lines of the value belong.
function print(x, indent, at) {
  if (typeof x === 'string') return string(x, at); if (!x || typeof x !== 'object') return String(x);
  if (at + flat(x).length <= WIDE - 1 && !(x.id && x.title) && !x.check && !x.success && !(x.effect && x.go)) return flat(x);
  if (Array.isArray(x)) return `[\n${x.map(y => pad(indent + 2) + (y && typeof y === 'object' && !Array.isArray(y) ? hug(y, indent + 2) : print(y, indent + 2, indent + 2))).join(x.some(y => y && y.id && y.title) ? ',\n\n' : ',\n')}\n${pad(indent)}]`;
  if (Object.keys(x).length === 1) { const k = Object.keys(x)[0]; return `{ ${key(k)}: ${print(x[k], indent, at + k.length + 4)} }`; }
  return `{\n${body(x, indent + 2).map(l => pad(indent + 2) + l).join(',\n')}\n${pad(indent)}}`;
}
function body(x, indent) { const done = new Set(), out = []; for (const k of Object.keys(x)) { if (done.has(k)) continue; const g = LINES.find(l => l.includes(k)), same = g ? g.filter(y => y in x) : [k]; const one = same.map(y => `${key(y)}: ${flat(x[y])}`).join(', '); if (same.length > 1 && indent + one.length <= WIDE - 1) { same.forEach(y => done.add(y)); out.push(one); continue; } done.add(k); out.push(`${key(k)}: ${print(x[k], indent, indent + key(k).length + 2)}`); } return out; }
// { id: 'x',      an object in a list starts on the line of its bracket
const hug = (x, indent) => { if (indent + flat(x).length <= WIDE - 1 && !(x.id && x.title) && !x.check) return flat(x); return `{ ${body(x, indent + 2).join(',\n' + pad(indent + 2))} }`; };

module.exports = { w, R, D, scene, choice, quest, print, problems, textOf, condOf, effect };
if (require.main === module) {
const [, , groupId, id] = process.argv;
if (!groupId) { console.log(D.groups.map(g => `${g.id}  ${g.title} (${g.scenes.length})`).join('\n')); process.exit(0); }
const g = D.groups.find(x => x.id === groupId), sceneOf = k => w.CHAPTERS[D.scenes[k].ch].scenes[k.split('@')[0]], story = { id };
if (g.quests.length) { const [ch, q] = g.quests[0].split('/'); story.quest = quest(q, w.CHAPTERS[ch].quests[q]); }
if (g.hooks.length) { story.addTo = {}; for (const h of g.hooks) { const l = story.addTo[h.scene] = story.addTo[h.scene] || [], c = sceneOf(h.scene).choices[h.choice]; l.push(choice(c, new Set(l.map(y => y.id)))); } }
const fights = new Set(); g.scenes.forEach(k => D.scenes[k].choices.forEach(c => [c.ok, c.fail, c.out].forEach(o => o && o.fight && fights.add(o.fight)))); void fights;
story.scenes = Object.fromEntries(g.scenes.map(k => [k, scene(sceneOf(k))]));
const intro = g.intro.replace(/^(.+?)\. /, ''), wrap = s => { const l = ['//']; for (const word of s.split(' ')) { if (l[l.length - 1].length + word.length + 1 > WIDE) l.push('//'); l[l.length - 1] += ' ' + word; } return l.join('\n'); };
const sect = (t, k) => k in story ? `  // ---------- ${t} ----------\n  ${k}: ` : '';
console.log(`// ${g.title.toUpperCase()}\n${wrap(intro)}\n\nSTORY({\n  id: '${id}',\n\n${story.quest ? sect('The task in the journal', 'quest') + print(story.quest, 2, 99) + ',\n\n' : ''}${story.addTo ? sect('Where the story starts and comes back: extra choices in other scenes', 'addTo') + print(story.addTo, 2, 99) + ',\n\n' : ''}  // ---------- The scenes ----------\n  scenes: {\n\n${Object.keys(story.scenes).map(k => `    ${k}: ${print(story.scenes[k], 4, 99)}`).join(',\n\n')}\n  }\n});`);
if (problems.length) console.error(`${problems.length} TODO:\n` + problems.map(p => '  ' + p).join('\n'));
process.exit(0);
}
