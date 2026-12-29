// Every choice the game remembers has a name of its own (id), and heroes from before that keep what they did.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const { game } = require('./game');
const w = game().w, dir = path.join(__dirname, 'saves'), copy = o => JSON.parse(JSON.stringify(o));
const remembered = c => !c.repeat && !c.cooldown && !c.fight && !!(c.check || c.txt);
const each = f => { for (const ch in w.CHAPTERS) for (const id in w.CHAPTERS[ch].scenes) (w.CHAPTERS[ch].scenes[id].choices || []).forEach((c, i) => f(id, c, i, ch)); };
const opened = s => { const g = game({ 0: s }); g.q('[data-load="0"]').click(); g.settle(); return g; };

test('every choice that is remembered has a short name, used once in its scene', () => {
  const seen = {}; let n = 0;
  each((scene, c) => { if (!remembered(c)) return; n++; assert.ok(c.id, `${scene}: "${c.t}" needs an id`); assert.match(c.id, /^[a-z]+(-[a-z]+){0,4}$/, `${scene}: ${c.id}`);
    // The same question in two versions (Hesk, in the Hollow) is one choice for the game.
    const k = scene + '#' + c.id; assert.ok(!(k in seen) || seen[k] === String(c.t), `${k} is used twice`); seen[k] = String(c.t); });
  assert.ok(n > 380);
});

test('the list with old texts is complete and never changes', () => {
  const O = w.OLD_CHOICES, names = Object.keys(O).flatMap(s => Object.keys(O[s]).map(k => `${s}#${k}=${O[s][k]}`));
  assert.equal(names.length, 767);
  assert.equal(require('crypto').createHash('sha1').update(names.sort().join('\n')).digest('hex').slice(0, 12), '52c353fe43ee', 'old heroes need this list as it was: add new choices with an id in the story, not here');
});

test('heroes from every release still see the same choices, in every scene', () => {
  let scenes = 0, heroes = 0;
  for (const v of fs.readdirSync(dir)) for (const f of fs.readdirSync(path.join(dir, v))) {
    const old = JSON.parse(fs.readFileSync(path.join(dir, v, f), 'utf8')); if (old.memV === 3) continue;
    const g = opened(copy(old)), O = g.w.OLD_CHOICES, ch = g.S.world ? 'world' : '1'; heroes++; assert.equal(g.S.memV, 3); assert.equal(g.S.v, 4);
    // What the old game would hide: everything the old save remembers by text or by place.
    const did = new Set(Object.keys(old.mem || {}).map(k => { const i = k.indexOf('#'); return i < 0 ? k : `${k.slice(0, i)}#${(O[k.slice(0, i)] || {})[k.slice(i + 1)] || k.slice(i + 1)}`; }));
    for (const id in g.w.CHAPTERS[ch].scenes) { scenes++; g.S.scene = id;
      const now = g.w.CHAPTERS[ch].scenes[id].choices || []; let shown; try { shown = new Set(g.w.visibleChoices(g.w.CHAPTERS[ch].scenes[id]).map(c => c._i)); } catch (e) { continue; }   // a scene that needs a hero in a special place (a duel, a search)
      now.forEach((c, i) => { if (remembered(c) && did.has(`${id}#${c.id}`)) assert.ok(!shown.has(i), `${v}/${f}: ${id} offers "${c.id}" again`); }); }
    assert.equal(Object.keys(g.S.mem).filter(k => k.includes('#')).length >= Object.keys(old.mem || {}).filter(k => k.includes('#')).length, true, `${v}/${f}: nothing is forgotten`);
    if (Object.keys(old.mem || {}).length) for (const k in old.mem) assert.equal(g.S.memOld[k], old.mem[k]);
  }
  assert.ok(heroes >= 58 && scenes > 7000, `${heroes} heroes, ${scenes} scenes`);
});

test('a hero in the middle of chapter 2 or 3 plays on after the change', () => {
  for (const f of fs.readdirSync(path.join(dir, '0.1.3')).filter(f => /chapter-[23]/.test(f))) { const g = opened(JSON.parse(fs.readFileSync(path.join(dir, '0.1.3', f), 'utf8'))); for (let i = 0; i < 12; i++) { const b = g.all('#app .choice, #app .evopt, #app [data-f]').find(x => !x.disabled); if (!b) break; b.click(); g.settle(); } assert.deepEqual(g.errors, [], f); assert.doesNotMatch(g.q('#app').textContent, /undefined|NaN/, f); }
});

test('the text of a choice can change without the choice coming back', () => {
  const g = game().start().at('kettle'); g.pick('Listen to the gossip'); assert.equal(g.S.mem['kettle#listen-to-gossip'], 1);
  const c = g.w.CHAPTERS['1'].scenes.kettle.choices.find(x => x.id === 'listen-to-gossip'); c.t = 'Listen to what people say'; g.at('kettle'); assert.ok(!g.has('Listen to what people say'));
  g.w.CHAPTERS['1'].scenes.kettle.choices.unshift({ t: 'A new choice', go: 'square' }); g.at('kettle'); assert.ok(g.has('A new choice')); assert.ok(!g.has('Listen to what people say'));
});

test('a test and an outcome that were on the screen go on, and a second try stays a second try', () => {
  const old = JSON.parse(fs.readFileSync(path.join(dir, '0.1.3', 'fighter-new.json'), 'utf8')), key = 'kettle#Play knucklebones with a smuggler and bluff';
  Object.assign(old, { scene: 'kettle', mem: { [key]: 1 }, lastTry: key, tried: { [key]: 1 }, step: { at: { i: 6, key }, part: 'ok' } });
  const g = game({ 0: old }); g.q('[data-load="0"]').click(); const to = 'kettle#play-knucklebones';
  assert.deepEqual(copy(g.S.mem), { [to]: 1 }); assert.deepEqual(copy(g.S.tried), { [to]: 1 }); assert.deepEqual(copy(g.S.memOld), { [key]: 1 });
  assert.equal(g.w.OLD_CHOICES.kettle[6], 'play-knucklebones');
});

test('an older game leaves a new hero alone, and a file of an old hero still opens', () => {
  assert.equal(w.SAVEFILE.SAVE_V, 4); const hero = JSON.parse(fs.readFileSync(path.join(dir, '0.1.0', 'rogue-world.json'), 'utf8')), file = h => JSON.stringify({ game: 'ysmund', format: 1, hero: h });
  assert.ok(w.SAVEFILE.read(file(hero)).hero); assert.ok(w.SAVEFILE.read(file({ ...hero, v: 4 })).hero); assert.equal(w.SAVEFILE.read(file({ ...hero, v: 5 })).error, 'newer');
  const g = game({ 0: { ...hero, v: 5 } }); assert.ok(!g.q('[data-load="0"]')); assert.match(g.q('#app').textContent, /made by a newer version/);
});
