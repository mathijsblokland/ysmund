// Collects the whole story as plain data: every scene, choice, test, effect and condition, and what hangs loose.
const fs = require('fs'), path = require('path');
const { reader } = require('./read');
const root = path.join(__dirname, '..', '..');

function collect() {
  const { game } = require('../../tests/game');
  const w = game().w, R = reader(w), files = {};
  for (const f of fs.readdirSync(path.join(root, 'data')).filter(f => f.endsWith('.js') && f !== 'choice-names.js')) files['data/' + f] = fs.readFileSync(path.join(root, 'data', f), 'utf8');
  // The stories in files of their own (data/story): what they say is read from the file, not from code.
  const L = w.STORY_LANGUAGE, say = require('./words')(L), story = {}, storyAt = (file, word, from = 0) => { const s = story[file].src, i = s.indexOf(word, from); return { file, line: lineOf(s, Math.max(0, i)) }; };
  // The names a story gives to its own pieces of text: only for the texts of that story.
  const inside = (x, y) => x === y || (x && typeof x === 'object' && Object.values(x).some(z => inside(z, y)));
  const namesOf = t => { if (!w.STORIES.some(d => d.names)) return null; const d = w.STORIES.find(s => s.names && inside(s, t.x)); return d && d.names; };
  for (const def of w.STORIES) { const file = `data/story/${def.id}.js`; story[file] = { def, src: fs.readFileSync(path.join(root, file), 'utf8') }; }
  const engine = {}; for (const f of fs.readdirSync(path.join(root, 'js')).filter(f => f.endsWith('.js'))) engine['js/' + f] = fs.readFileSync(path.join(root, 'js', f), 'utf8');
  const lineOf = (t, i) => t.slice(0, i).split('\n').length, tidy = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '');

  // ---------- the stories: which piece of which file ----------
  const groups = [], group = (id, title, part, intro) => groups.find(g => g.id === id) || (groups.push({ id, title, part, intro: intro || '', scenes: [], quests: [], hooks: [] }), groups[groups.length - 1]);
  const sections = {};      // file -> [[from line, group id]]
  group('ch1-1', 'Deel 1: aankomst', 'Hoofdstuk 1'); group('ch1-2', 'Deel 2: drie nachten', 'Hoofdstuk 1'); group('ch1-3', 'Deel 3: daarna', 'Hoofdstuk 1'); group('ch1-events', 'Gebeurtenissen van hoofdstuk 1', 'Hoofdstuk 1');
  sections['data/chapter1.js'] = [[1, 'ch1-1'], [2, 'ch1-2']];
  sections['data/chapter1-more.js'] = files['data/chapter1-more.js'].split('\n').flatMap((l, i) => /ACT III/.test(l) ? [[i + 1, 'ch1-3']] : /Lantern Night: the turn/.test(l) ? [[i + 1, 'ch1-2']] : i === 0 ? [[1, 'ch1-1']] : []);
  sections['data/chapter1-events.js'] = [[1, 'ch1-events']];
  const heads = (file, re, make) => { const list = sections[file] = [], lines = files[file].split('\n'); lines.forEach((l, i) => { const m = l.match(re); if (!m) return; const intro = []; for (let j = i + 1; /^\s*\/\/ /.test(lines[j]); j++) intro.push(lines[j].replace(/^\s*\/\/ /, '')); const id = make(m, intro.join(' ')); if (id) list.push([i + 1, id]); }); };
  const nice = s => s.toLowerCase().replace(/(^|\s|-)(\w)/g, (_, a, b) => a + b.toUpperCase());
  heads('data/world.js', /^\s*\/\/ -{6,} ([A-Z ]+) -{6,}/, m => m[1] === 'EVENTS' ? group('world-events', 'Gebeurtenissen onderweg en in de stad', 'Open wereld').id : group('world-' + tidy(m[1]), m[1] === 'HVITMARK CAMP' ? 'Hvitmark Camp' : nice(m[1]), 'Open wereld').id);
  group('world', 'Overal in de open wereld', 'Open wereld'); sections['data/world.js'].unshift([1, 'world']);
  { const at = files['data/world.js'].split('\n').findIndex(l => /^\s*(sc|C|scenes)\.w_pool = /.test(l)); if (at > -1) sections['data/world.js'].push([at + 1, 'world']); }
  sections['data/chapter2.js'] = [[1, group('ch2', 'The Hollow Below', 'Hoofdstuk 2').id]];
  group('ch3', "The Crown's Bargain", 'Hoofdstuk 3'); sections['data/chapter3.js'] = [[1, 'ch3']];
  { const at = files['data/chapter3.js'].split('\n').findIndex(l => /-{6,} new events/.test(l)); if (at > -1) sections['data/chapter3.js'].push([at + 1, 'world-events']); }

  for (const file in story) { const { def, src } = story[file], head = src.split('\n').filter((l, i, a) => l.startsWith('//') && a.slice(0, i).every(x => x.startsWith('//'))).map(l => l.slice(3));
    story[file].group = group('st-' + tidy(def.quest ? def.quest.title : def.id), def.quest ? def.quest.title : def.id, 'Kleine verhalen', head.slice(1).join(' ')).id; }
  group('rules', 'Winkels, spelletjes en dreigingen', 'Spelregels', 'Deze scènes horen bij de regels van het spel en blijven code.');
  const groupAt = (file, line) => { if (story[file]) return story[file].group; let g = 'rules'; for (const [l, id] of sections[file] || []) if (l <= line) g = id; return g; };

  // ---------- one scene ----------
  const scenes = {}, flags = {}, stats = { functions: 0, words: 0, code: 0 };
  const flag = (kind, name, at) => { const f = flags[name] = flags[name] || { set: [], read: [] }; const s = JSON.stringify(at); if (!f[kind].some(x => JSON.stringify(x) === s)) f[kind].push(at); };
  const ask = (kind, f, at) => { if (typeof f !== 'function') return f; const t = L.told(f), r = t ? say(t, was => text(was, at) || [], namesOf(t)) : R[kind](f); stats.functions++; if (r.raw || r.value === null) stats.code++; else stats.words++; r.reads.forEach(x => flag('read', x, at)); r.sets.forEach(x => flag('set', x, at)); return r.value; };
  const text = (f, at) => { const v = ask('text', f, at); return v == null || v === '' ? null : Array.isArray(v) ? v : [String(v)]; };
  const effect = (f, at) => f ? ask('effect', f, at) || [] : [];
  const allScenes = {}, keyOf = (ch, id) => ch !== '1' && w.CHAPTERS['1'].scenes[id] ? `${id}@${ch}` : id; let now = '1';   // two scenes can share a name (ko)
  for (const ch in w.CHAPTERS) for (const id in w.CHAPTERS[ch].scenes) allScenes[keyOf(ch, id)] = ch;
  const goOf = (go, at) => { if (go == null) return []; const v = typeof go === 'function' ? ask('text', go, at) || [] : [go], out = [];
    const walk = (list, when) => { for (const x of list) { if (typeof x === 'string') out.push(when ? { to: x, if: when } : { to: x }); else if (x.if) { const c = when ? `${when} and ${x.if}` : x.if; walk(x.then, c); if (x.else) walk(x.else, when ? `${when} and otherwise` : 'otherwise'); } else out.push(Object.assign({ slot: x.slot }, when ? { if: when } : {})); } };
    walk(v, ''); for (const x of out) if (x.to && w.CHAPTERS[now].scenes[x.to]) x.to = keyOf(now, x.to); return out.some(x => x.slot) ? out.filter(x => !x.to || allScenes[x.to]) : out; };
  const literal = f => typeof f === 'function' ? [...String(f).matchAll(/'(\w+)'/g)].map(m => m[1]).filter(x => allScenes[x]) : [];
  const esc = s => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  // Where a choice stands in the files. Its functions know; else look for its text.
  const placeOf = (c, near) => { const mine = L.told(c); if (mine) for (const f in story) { const { def, src } = story[f]; for (const [part, l] of [...Object.entries(def.scenes || {}).map(([k, s]) => [k, s.choices || []]), ...Object.entries(def.addTo || {})]) if ((Array.isArray(l) ? l : l.choices || []).includes(mine)) return storyAt(f, `'${mine.id}'`, src.search(new RegExp(`\\b${part}\\s*:`))); } for (const k of ['show', 'need', 'fx', 'txt', 'go', 'bonus', 't']) if (typeof c[k] === 'function') { const a = R.where(c[k]); const hit = typeof c.t === 'string' ? find(c.t, a.file) : a; if (hit) return hit; }
    if (typeof c.t !== 'string') return near; const own = find(c.t, near.file, near.line); if (own) return own; for (const f in files) { const h = find(c.t, f); if (h) return h; } return near; };
  const find = (t, file, after = 0) => { const s = files[file]; if (!s) return null; const lines = s.split('\n'); let first = 0; for (let i = 0; i < lines.length; i++) if (lines[i].includes(`t: '${esc(t)}'`) || lines[i].includes(`t: "${t.replace(/"/g, '\\"')}"`) || lines[i].includes(`'${esc(t)}'`)) { if (i + 1 >= after) return { file, line: i + 1 }; first = first || i + 1; } return first ? { file, line: first } : null; };
  const outcome = (o, at) => { if (!o) return null; const r = { text: text(o.txt, at), effects: effect(o.fx, at), go: goOf(o.go, at) }; if (o.xp) r.effects.push(`xp +${o.xp}`); if (o.fight) r.fight = o.fight; return r; };

  for (const ch in w.CHAPTERS) { const C = w.CHAPTERS[ch]; now = ch;
    for (const own in C.scenes) { const s = C.scenes[own], id = keyOf(ch, own); let here = null;
      for (const f in story) if ((story[f].def.scenes || {})[own] && L.told(s) === story[f].def.scenes[own]) here = { file: f, line: lineOf(story[f].src, Math.max(0, story[f].src.search(new RegExp(`\\b${own}\\s*:`)))) };
      if (!here) for (const f in files) { if (/^data\/chapter1/.test(f) !== (ch === '1')) continue; const m = files[f].match(new RegExp(`^[ \\t{]*(?:(?:sc|C\\.scenes|scenes|S)\\.)?${own}(?:: | = )\\{`, 'm')); if (m) { here = { file: f, line: lineOf(files[f], m.index) }; break; } }
      if (!here) { const f = [s.text, ...(s.choices || []).map(c => c.fx || c.show)].find(x => typeof x === 'function'); here = f ? R.where(f) : { file: '', line: 0 }; if (here.file && !/^data\/(tavern|shops|threats|peace|expeditions|trade)/.test(here.file) && /_shop$/.test(id)) here = { file: 'data/shops.js', line: 1 }; }
      const g = own === 'intro' ? 'ch1-1' : /_shop$|^w_(hire|exped|exped_site|th_\w+|peace|game_end)$/.test(id) ? 'rules' : groupAt(here.file, here.line);
      const o = scenes[id] = { id, ch, title: typeof s.title === 'string' ? s.title : id, group: g, file: here.file, line: here.line, art: typeof s.art === 'string' ? s.art : '', text: text(s.text, { scene: id }), choices: [], in: [] };
      const start = effect(s.enter, { scene: id }); for (const x of effect(s.open, { scene: id })) if (!start.some(y => JSON.stringify(y) === JSON.stringify(x))) start.push(x); if (start.length) o.enter = start;
      if (s.redirect) { const go = goOf(s.redirect, { scene: id }).filter(x => allScenes[x.to]), lit = literal(s.redirect).filter(x => !go.some(y => y.to === x)).map(to => ({ to })); o.redirect = [...go, ...lit]; if (/drawEvent|arrive|cityIn/.test(String(s.redirect))) o.events = true; }
      if (s.req) o.req = ask('condition', s.req, { scene: id });
      for (const k of ['shop', 'end', 'fatal', 'order', 'dark']) if (s[k]) o[k] = true;
      if (s.next) o.next = goOf(s.next, { scene: id }); if (s.starts) o.starts = s.starts;
      (s.choices || []).forEach((c, i) => { const at = { scene: id, choice: i }, p = placeOf(c, here), x = { text: text(c.t, at) || [''] }; if (c.id) x.id = c.id;
        const from = groupAt(p.file, p.line); if (from !== g && !/^(rules|world|ch1-\d)$/.test(from)) x.from = from;
        if (c.show) x.show = ask('condition', c.show, at); if (c.need) x.need = ask('condition', c.need, at); if (c.needTxt) x.needText = text(c.needTxt, at);
        const check = c.check; if (check) x.check = { skill: check[0], level: check[1] }; if (c.bonus) x.bonus = ask('amount', c.bonus, at);
        for (const k of ['once', 'starts', 'crew', 'cooldown', 'limit', 'cost', 'time', 'repeat', 'day', 'stay', 'badge', 'main']) if (c[k]) x[k] = c[k];
        if (c.once) { flag('set', c.once, at); flag('read', c.once, at); }
        if (check) { x.ok = outcome(c.ok, at); x.fail = outcome(c.fail, at); const before = effect(c.fx, at); if (before.length) x.before = before; }
        else x.out = outcome(c, at);
        o.choices.push(x); });
    } }

  // ---------- fights, tasks and what else looks at the hero ----------
  const fights = {}, quests = {};
  for (const ch in w.CHAPTERS) { const C = w.CHAPTERS[ch]; now = ch;
    for (const id in C.encounters || {}) { const e = C.encounters[id], at = { fight: id }; fights[id] = { id, enemies: e.enemies.map(x => (w.LANG.en.enemies && (w.LANG.en.enemies[x] || {}).name) || (w.LANG.en.enemies && Array.isArray(w.LANG.en.enemies[x]) && w.LANG.en.enemies[x][0]) || x.replace(/_/g, ' ')), win: goOf(e.win, at), lose: goOf(e.lose, at), winEffects: effect(e.winFx, at), loseEffects: effect(e.loseFx, at) }; }
    for (const id in C.quests || {}) { const q = C.quests[id], at = { quest: id, ch }; if (quests[id]) id;
      const o = { id, ch, title: q.title, type: q.type, where: typeof q.where === 'function' ? text(q.where, at) : q.where && [q.where], text: text(q.text, at), reward: text(q.reward, at) };
      o.steps = (q.steps || []).map(s => ({ text: text(s[0], at), done: ask('condition', s[1], at) })); o.choices = (q.choices || []).map(c => ({ if: ask('condition', c[0], at), text: text(c[1], at), note: text(c[2], at) }));
      quests[ch + '/' + id] = o; }
    const other = (x, name, key) => { if (!x) return; if (typeof x === 'function') { ask(key === 'fx' || key === 'init' ? 'effect' : /^(when|show|need|if)$/.test(key) ? 'condition' : 'text', x, { other: name }); return; } if (typeof x === 'object') for (const k in x) other(x[k], name, k); };
    for (const [k, name] of [['clues', 'aanwijzingen in het dagboek'], ['clueQuest', 'aanwijzingen in het dagboek'], ['echoes', 'keuzes aan het einde van het hoofdstuk'], ['main', 'hoofdtaak in het dagboek'], ['mainStages', 'hoofdtaak in het dagboek']]) other(C[k], name, k); }

  // ---------- who leads where ----------
  const lead = (to, from) => { if (scenes[to] && !scenes[to].in.some(x => JSON.stringify(x) === JSON.stringify(from))) scenes[to].in.push(from); };
  const missing = [];
  const out = (o, from, scene) => { if (!o) return; for (const g of o.go) if (g.to) { if (!allScenes[g.to] && !/^@/.test(g.to)) missing.push({ scene, choice: from.choice, to: g.to }); lead(g.to, from); } if (o.fight && fights[o.fight]) for (const how of ['win', 'lose']) for (const g of fights[o.fight][how]) if (g.to) lead(g.to, Object.assign({ fight: o.fight, how }, from)); };
  for (const id in scenes) { const s = scenes[id]; s.choices.forEach((c, i) => { const from = { scene: id, choice: i }; out(c.out, from, id); out(c.ok, from, id); out(c.fail, from, id); }); for (const g of [...(s.redirect || []), ...(s.next || [])]) if (g.to) lead(g.to, { scene: id }); }
  for (const ch in w.CHAPTERS) { const D = w.CHAPTERS[ch].decks || {}; for (const d in D) if (Array.isArray(D[d])) D[d].forEach(id => lead(id, { deck: d })); }
  for (const [d, re] of [['city', /city: sh\(\[([^\]]+)/], ['road', /road: sh\(\[([^\]]+)/]]) { const m = files['data/chapter1-more.js'].match(re); if (m) for (const x of m[1].matchAll(/'(\w+)'/g)) lead(x[1], { deck: d }); }
  const everything = Object.assign({}, files, engine);   // not the story files: what they say about a flag is known already
  const places = (word, list = everything) => { const hits = []; for (const f in list) list[f].split('\n').forEach((l, i) => { if (new RegExp(`(^|[^\\w])${word}(?!\\w)`).test(l.replace(/\s\/\/ .*$/, '').replace(/^\s*\/\/.*/, ''))) hits.push({ file: f, line: i + 1, text: l }); }); return hits; };

  const links = id => { const s = scenes[id], l = [], o = x => { if (!x) return; x.go.forEach(y => y.to && l.push(y.to)); if (x.fight && fights[x.fight]) for (const h of ['win', 'lose']) fights[x.fight][h].forEach(y => y.to && l.push(y.to)); };
    [...(s.redirect || []), ...(s.next || [])].forEach(x => x.to && l.push(x.to)); s.choices.forEach(c => { o(c.out); o(c.ok); o(c.fail); }); return [...new Set(l)]; };

  // ---------- to the groups ----------
  for (const id in scenes) group(scenes[id].group).scenes.push(id);
  for (const id in scenes) scenes[id].choices.forEach((c, i) => { if (c.from) group(c.from).hooks.push({ scene: id, choice: i }); });
  for (const k in quests) { const q = quests[k], n = {}; { const own = q.ch !== '1' && groups.find(g => g.part === 'Kleine verhalen' && tidy(g.title) === tidy(q.title)); if (own) q.group = own.id; else if (q.id === 'q_hollow') q.group = 'ch2'; else if (q.id === 'q_crown') q.group = 'ch3'; else { for (const id in scenes) if ((scenes[id].ch === '1') === (q.ch === '1')) scenes[id].choices.forEach(c => { if (JSON.stringify(c).includes(`"starts":"${q.id}"`) || JSON.stringify(c).includes(`quest.${q.id} →`)) n[scenes[id].group] = (n[scenes[id].group] || 0) + 1; }); q.group = Object.keys(n).sort((a, b) => n[b] - n[a])[0] || (q.ch === '1' ? 'ch1-1' : 'world'); } } group(q.group).quests.push(k); }
  // The order of the file is the order in which the story was written. How far a scene is from the start of its story: for the drawing.
  for (const g of groups) { const own = new Set(g.scenes);
    const order = { 'data/chapter1-more.js': 1, 'data/chapter1.js': 0 }; g.scenes.sort((a, b) => { const x = scenes[a], y = scenes[b]; return x.file === y.file ? x.line - y.line : (order[x.file] ?? 2) - (order[y.file] ?? 2) || x.file.localeCompare(y.file); });
    if (g.id === 'ch1-2') g.scenes.sort((a, b) => /^lantern/.test(b) - /^lantern/.test(a));   // that night opens part 2
    // A story often goes on somewhere else: you do A, and that opens a choice in the town that leads to B. Then B comes after A.
    const does = id => JSON.stringify([scenes[id].enter, scenes[id].choices.map(c => [c.out, c.ok, c.fail, c.once && 'flag.' + c.once, c.starts && `quest.${c.starts} → active`])]);
    const direct = new Set(g.scenes.flatMap(a => links(a).filter(b => own.has(b) && b !== a && g.scenes.indexOf(b) > g.scenes.indexOf(a)))); g.later = [];
    if (/^(st-|ch2|ch3)/.test(g.id)) g.scenes.forEach((b, i) => { if (direct.has(b)) return; const wants = new Set(); for (const x of scenes[b].in) if (x.scene && !own.has(x.scene)) { const c = scenes[x.scene].choices[x.choice] || {}; for (const m of `${c.show || ''} ${c.need || ''}`.replace(/not (flag|quest)\.\w+( is \w+)?/g, '').matchAll(/(flag|quest)\.\w+/g)) wants.add(m[0]); }
      for (let j = i - 1; j >= 0; j--) if ([...wants].some(k => new RegExp(`${k.replace('.', '\\.')}(?!\\w)`).test(does(g.scenes[j])))) { g.later.push([g.scenes[j], b]); return; } });
    const next = id => scenes[id] ? [...links(id).filter(x => own.has(x) && x !== id), ...g.later.filter(l => l[0] === id).map(l => l[1])] : [];
    const level = {}, visit = (s, at) => { const q = [[s, at]]; level[s] = at; while (q.length) { const [id, l] = q.shift(); for (const x of next(id)) if (!(x in level)) { level[x] = l + 1; q.push([x, l + 1]); } } };
    const inside = new Set(g.scenes.flatMap(next)), first = g.scenes.filter(id => !inside.has(id));
    if (g.scenes.length) visit(g.scenes[0], 0); for (const s of first) if (!(s in level)) visit(s, 0); for (const s of g.scenes) if (!(s in level)) visit(s, 0);
    g.level = level; }

  // ---------- loose ends ----------
  const loose = { neverRead: [], neverSet: [], unreachable: [], missing, questNeverDone: [] };
  const writes = name => new RegExp(`flags\\.${name}\\s*(=[^=]|\\+=|-=|\\+\\+|--)|delete S\\.flags\\.${name}|S\\.flags\\.${name} = `);
  for (const name of Object.keys(flags).sort()) { const f = flags[name], hits = places(name);
    // Places we did not understand can still use it: look at the files themselves too.
    const rest = hits.filter(h => { let l = h.text.replace(new RegExp(`(?:\\w+\\.)?flags\\.${name}(?:\\s*(?:=(?!=)|\\+=|-=)|\\+\\+|--)`, 'g'), '').replace(new RegExp(`delete S\\.flags\\.${name}\\b`, 'g'), ''); l = l.replace(new RegExp(`(finish|lean)\\([^)]*'${name}'`, 'g'), ''); return new RegExp(`(^|[^\\w])${name}(?!\\w)`).test(l) && !new RegExp(`(set|mark)\\([^)]*'${name}'`).test(l); });
    if (!f.read.length && f.set.length) { if (rest.length) f.code = rest.map(h => ({ file: h.file, line: h.line })); else loose.neverRead.push(name); }
    if (!f.set.length && f.read.length) { const set = hits.filter(h => writes(name).test(h.text) || new RegExp(`'${name}'`).test(h.text) || new RegExp(`[{,]\\s*${name}:`).test(h.text)); if (set.length) f.code = set.map(h => ({ file: h.file, line: h.line })); else loose.neverSet.push(name); } }
  for (const id in scenes) if (!scenes[id].in.some(x => x.scene !== id)) { const used = places(id.split('@')[0]).filter(h => new RegExp(`'${id.split('@')[0]}'`).test(h.text)); if (used.length) scenes[id].inCode = used.slice(0, 4).map(h => ({ file: h.file, line: h.line })); else if (scenes[id].group !== 'rules') loose.unreachable.push(id); }
  const all = JSON.stringify(scenes) + JSON.stringify(fights); for (const k in quests) if (!all.includes(`quest.${quests[k].id} → done`) && !places(quests[k].id, engine).length) loose.questNeverDone.push(k);
  R.close();
  const count = Object.values(scenes).reduce((a, s) => a + s.choices.length, 0);
  return { version: w.VERSION, made: new Date().toISOString().slice(0, 10), groups: groups.filter(g => g.scenes.length || g.quests.length), scenes, quests, fights, flags, loose, stats: Object.assign(stats, { scenes: Object.keys(scenes).length, choices: count }) };
}
module.exports = { collect };
