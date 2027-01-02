// The story map (npm run verhaalkaart): does it know the whole story, and does it say the right thing?
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const { game } = require('./game'), { collect } = require('../tools/storymap/collect');
const w = game().w, D = collect();
const choice = (scene, text) => D.scenes[scene].choices.find(c => JSON.stringify(c.text).includes(text));

test('every scene, choice, task and fight is on the map', () => {
  let scenes = 0, choices = 0, quests = 0; const own = new Set();   // an event of chapter 1 that comes in the open world too brings the same fight
  for (const C of Object.values(w.CHAPTERS)) { scenes += Object.keys(C.scenes).length; choices += Object.values(C.scenes).reduce((n, s) => n + (s.choices || []).length, 0); quests += Object.keys(C.quests).length; Object.keys(C.encounters).forEach(id => own.add(id)); }
  assert.equal(Object.keys(D.scenes).length, scenes); assert.equal(D.stats.choices, choices); assert.equal(Object.keys(D.quests).length, quests); assert.equal(Object.keys(D.fights).length, own.size); assert.ok(D.scenes['ev_peddler@world'].in.some(x => x.deck === 'city_camp') && D.scenes.ev_peddler.in.every(x => x.deck === 'city'), 'an event that both know stands there twice');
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

// Is it true what the map says? The language of the story files (js/story.js) reads every condition back, for the heroes of the recording.
test('what the map says about a condition is true', () => {
  const R = require('./story-record'), rec = JSON.parse(fs.readFileSync(R.FILE, 'utf8')), st = R.stage(), truth = st.w.STORY_LANGUAGE.condition, wrong = []; let checked = 0, all = 0;
  for (const part of R.parts(st.w)) { if (!part.scene) continue; const r = rec.parts[part.key], bases = rec.bases[part.chapter], s = D.scenes[part.chapter !== '1' && st.w.CHAPTERS['1'].scenes[part.scene] ? `${part.scene}@${part.chapter}` : part.scene], list = [];
    if (part.value.req) list.push([part.value.req, s.req]); part.value.choices && part.value.choices.forEach((c, i) => { if (c.show) list.push([c.show, s.choices[i].show, i]); if (c.need) list.push([c.need, s.choices[i].need, i]); });
    all += list.length; const ok = list.filter(([, t]) => { try { truth(t)(st.S); return true; } catch (e) { return false; } }); checked += ok.length; if (!ok.length) continue;
    let n = 0; for (const h of R.heroes(part.key, r.vary, bases, r.clicks)) { if (n++ > 400) break; st.put(R.heroJson(bases, h)); for (const [f, t, i] of ok) { let real; try { real = !!f(st.S); } catch (e) { continue; } if (truth(t)(st.S) !== real && !wrong.some(x => x.startsWith(`${part.key} choice ${i}:`))) wrong.push(`${part.key} choice ${i}: "${t}" is ${!real}, the game says ${real} with ${JSON.stringify(h.set).slice(0, 160)}`); } } }
  assert.deepEqual(wrong, []); assert.ok(checked / all > 0.7, `only ${checked} of ${all} conditions can be checked`);
});

test('the story map knows every effect word of the story language (it broke on crime)', () => {
  const block = (file, start) => { const s = fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), i = s.indexOf(start), j = s.indexOf('\n  };', i); return new Set([...s.slice(i, j).matchAll(/^\s+(?:\/\/.*\n\s+)*([a-zA-Z]+): (?:x|\(\)|\(x\)) =>/gm)].map(m => m[1])); };
  const story = block('js/story.js', 'const EFFECT = {'), map = block('tools/storymap/words.js', 'const DO = {');
  // Words on one line in words.js
  const line = fs.readFileSync(path.join(__dirname, '..', 'tools/storymap/words.js'), 'utf8').match(/const DO = \{([\s\S]*?)\n  \};/)[1];
  for (const m of line.matchAll(/([a-zA-Z]+): (?:x|\(\)) =>/g)) map.add(m[1]);
  assert.ok(story.size > 20, 'found the effect words of js/story.js');
  assert.deepEqual([...story].filter(w => !map.has(w)), [], 'add these words to DO in tools/storymap/words.js');
});
