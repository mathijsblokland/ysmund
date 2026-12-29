// The story map (npm run verhaalkaart): does it know the whole story, and does it say the right thing?
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const { game } = require('./game'), { collect } = require('../tools/storymap/collect');
const w = game().w, D = collect();
const choice = (scene, text) => D.scenes[scene].choices.find(c => JSON.stringify(c.text).includes(text));

test('every scene, choice, task and fight is on the map', () => {
  let scenes = 0, choices = 0, quests = 0, fights = 0;
  for (const C of Object.values(w.CHAPTERS)) { scenes += Object.keys(C.scenes).length; choices += Object.values(C.scenes).reduce((n, s) => n + (s.choices || []).length, 0); quests += Object.keys(C.quests).length; fights += Object.keys(C.encounters).length; }
  assert.equal(Object.keys(D.scenes).length, scenes); assert.equal(D.stats.choices, choices); assert.equal(Object.keys(D.quests).length, quests); assert.equal(Object.keys(D.fights).length, fights);
  const shown = D.groups.flatMap(g => g.scenes); assert.equal(shown.length, scenes); assert.equal(new Set(shown).size, scenes);
});

test('conditions, tests and effects are told in the words of the new story files', () => {
  const rurik = choice('st_mourners', 'Ask Rurik');
  assert.deepEqual(rurik.check, { skill: 'persuasion', level: 3 }); assert.equal(rurik.bonus, '1 if flag.rurik_friend or quest.q_compass is done');
  assert.deepEqual([...rurik.ok.effects], ['flag.coffin_asked', 'flag.coffin_honest', 'xp +3']); assert.deepEqual(rurik.ok.go, [{ to: 'st_mourners' }]);
  assert.equal(choice('w_ysmund', 'Ask who is coming').show, "quest.q_coffin is active and flag.coffin_open");
  assert.equal(choice('w_ysmund', 'Ask who is coming').from, 'st-thewrongcoffin');
  assert.deepEqual([...D.quests['world/q_coffin'].steps].map(s => s.done), ['flag.coffin_open', 'flag.coffin_asked', 'quest.q_coffin is done']);
});

test('almost everything can be said in words', () => { assert.ok(D.stats.code / D.stats.functions < 0.1, `${D.stats.code} of ${D.stats.functions} stay code`); });

test('no choice leads nowhere, and every scene can be reached', () => { assert.deepEqual(D.loose.missing, []); assert.deepEqual(D.loose.unreachable, []); });

test('the page draws every story, and every link on it works', () => {
  const page = fs.readFileSync(path.join(__dirname, '..', 'tools', 'storymap', 'page.html'), 'utf8').replace('__DATA__', () => JSON.stringify(D).replace(/</g, '\\u003c'));
  const errors = [], dom = new JSDOM(page, { runScripts: 'dangerously', url: 'https://map.test/', beforeParse(x) { x.scrollTo = () => {}; x.Element.prototype.scrollIntoView = () => {}; x.addEventListener('error', e => errors.push(e.message)); } }), d = dom.window.document;
  const at = h => { dom.window.location.hash = h; dom.window.dispatchEvent(new dom.window.Event('hashchange')); return d.querySelector('main'); };
  assert.match(d.querySelector('main').textContent, /Het hele verhaal/);
  for (const h of [...D.groups.map(g => 'g/' + g.id), 'loose', 'flags', 'tasks', 'q/Rurik', ...Object.keys(D.quests).map(k => 't/' + k), ...Object.keys(D.flags).map(k => 'f/' + k)]) {
    const m = at(h); assert.doesNotMatch(m.textContent, /undefined|\[object|NaN|\u0001|\u0002/, h);
    for (const a of m.querySelectorAll('a[href^="#"]')) { const [k, x, ...r] = decodeURIComponent(a.getAttribute('href').slice(1)).split('/'); assert.ok({ s: D.scenes[x], g: D.groups.some(g => g.id === x), f: D.flags[x], t: D.quests[x + '/' + r.join('/')] }[k], `${h}: ${a.getAttribute('href')}`); } }
  assert.deepEqual(errors, []);
});

test('the map gives everything away: on github.io, but never on ysmund.app or in the game', () => {
  const flow = f => fs.readFileSync(path.join(__dirname, '..', '.github', 'workflows', f), 'utf8');
  assert.match(flow('pages.yml'), /storymap/); assert.doesNotMatch(flow('cloudflare.yml'), /storymap|verhaalkaart/); assert.doesNotMatch(flow('app.yml'), /storymap|verhaalkaart/);
  assert.match(fs.readFileSync(path.join(__dirname, '..', 'tools', 'storymap', 'page.html'), 'utf8'), /name="robots" content="noindex"/);
  assert.match(fs.readFileSync(path.join(__dirname, '..', '.gitignore'), 'utf8'), /^verhaalkaart\.html$/m);
  assert.doesNotMatch(fs.readFileSync(path.join(__dirname, '..', 'tools', 'build.mjs'), 'utf8'), /storymap|verhaalkaart/);
});

// Is it true what the map says? Read every condition back and compare it with the game, for the heroes of the recording.
const TIME = ['morning', 'midday', 'evening', 'night'];
function truth(text, S) {
  const tokens = text.match(/\(|\)|[^\s()]+/g); let i = 0;
  const get = p => { const [a, ...r] = p.split('.'), b = r.join('.'); const from = { flag: S.flags, quest: S.quests, item: S.items, material: S.mats, rep: S.rep, skill: S.skills, recipe: S.recipes }[a]; if (from || ['flag', 'quest', 'item', 'material', 'rep', 'skill', 'recipe'].includes(a)) { let v = from; for (const k of r) v = v == null ? undefined : v[k]; return v; }
    if (a === 'learned') return S.perks.includes(b); if (p === 'class') return S.cls; if (p === 'race') return S.race; if (p === 'background') return S.bg; if (p === 'gold') return S.gold; if (p === 'act') return S.act; if (p === 'day' && S.time) return S.time.day; if (p === 'journeys') return (S.stats || {}).journeys; if (p === 'place') return S.place; if (p === 'health') return S.hp; if (p === 'nights') return S.nights; if (p === 'always') return true; if (p === 'never') return false; if (TIME.includes(p)) return !!S.world && !!S.time && S.time.phase === TIME.indexOf(p); throw new Error('?' + p); };
  const atom = () => { if (tokens[i] === '(') { i++; const v = or(); if (tokens[i++] !== ')') throw new Error('?)'); return v; }
    let name = tokens[i++], v;
    if (name === 'number' && tokens[i] === 'of' && tokens[i + 1][0] === '[') { i++; let l = ''; do l += tokens[i] + ' '; while (!tokens[i++].endsWith(']')); v = l.trim().slice(1, -1).split(', ').filter(x => truth(x, S)).length; }
    else if (tokens[i] === 'in' && tokens[i + 1] === 'crew') { i += 2; return (S.crew || []).some(m => (m.id === name || m.role === name) && !m.away); }
    else v = get(name); const next = tokens[i];
    if (next === 'is') { i++; if (tokens[i] === 'started') { i++; return v != null && v !== ''; } if (tokens[i] === 'not') { i += 2; return v == null || v === ''; } const words = []; while (i < tokens.length && !['and', 'or', ')'].includes(tokens[i])) words.push(tokens[i++]); return /^\d+$/.test(words[0]) ? v !== true && +(v || 0) === +words[0] : String(v) === words.join(' '); }
    if (['>', '<', '>=', '<='].includes(next)) { const op = next, n = tokens[i + 1]; if (!/^-?\d+$/.test(n) || !(i + 2 >= tokens.length || ['and', 'or', ')'].includes(tokens[i + 2]))) throw new Error('?' + n); i += 2; const x = +(v || 0); return op === '>' ? x > +n : op === '<' ? x < +n : op === '>=' ? x >= +n : x <= +n; }
    if (next && !['and', 'or', ')'].includes(next)) throw new Error('?' + next); return !!v; };
  const not = () => { if (tokens[i] === 'not') { i++; return !not(); } return atom(); };
  const and = () => { let v = not(); while (tokens[i] === 'and') { i++; const x = not(); v = v && x; } return v; };
  const or = () => { let v = and(); while (tokens[i] === 'or') { i++; const x = and(); v = v || x; } return v; };
  const v = or(); if (i < tokens.length) throw new Error('?' + tokens[i]); return v;
}
test('what the map says about a condition is true', () => {
  const R = require('./story-record'), rec = JSON.parse(fs.readFileSync(R.FILE, 'utf8')), st = R.stage(), wrong = []; let checked = 0, all = 0;
  for (const part of R.parts(st.w)) { if (!part.scene) continue; const r = rec.parts[part.key], bases = rec.bases[part.chapter], s = D.scenes[part.chapter !== '1' && st.w.CHAPTERS['1'].scenes[part.scene] ? `${part.scene}@${part.chapter}` : part.scene], list = [];
    if (part.value.req) list.push([part.value.req, s.req]); part.value.choices && part.value.choices.forEach((c, i) => { if (c.show) list.push([c.show, s.choices[i].show, i]); if (c.need) list.push([c.need, s.choices[i].need, i]); });
    all += list.length; const ok = list.filter(([, t]) => { try { truth(t, st.S); return true; } catch (e) { return false; } }); checked += ok.length; if (!ok.length) continue;
    let n = 0; for (const h of R.heroes(part.key, r.vary, bases, r.clicks)) { if (n++ > 400) break; st.put(R.heroJson(bases, h)); for (const [f, t, i] of ok) { let real; try { real = !!f(st.S); } catch (e) { continue; } if (truth(t, st.S) !== real && !wrong.some(x => x.startsWith(`${part.key} choice ${i}:`))) wrong.push(`${part.key} choice ${i}: "${t}" is ${!real}, the game says ${real} with ${JSON.stringify(h.set).slice(0, 160)}`); } } }
  assert.deepEqual(wrong, []); assert.ok(checked / all > 0.7, `only ${checked} of ${all} conditions can be checked`);
});
