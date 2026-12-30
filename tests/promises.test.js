// What a story says you get is what you get: "+4 crowns", "−2 health", "+1 Greyhold Guild", "+2 Sea glass".
// An amount stands in the choice itself, or in the scene that follows it.
const test = require('node:test'), assert = require('node:assert/strict');
const { game } = require('./game');

const parts = x => Array.isArray(x) ? x.flatMap(parts) : typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.entries(x).flatMap(([k, v]) => k === 'if' ? [] : parts(v)) : [];
const pieces = x => Array.isArray(x) ? x.flatMap(pieces) : x && typeof x === 'object' ? [x, ...pieces(x.else), ...pieces(x.first)] : [];
const numbers = v => typeof v === 'number' ? [v] : v && typeof v === 'object' ? Object.entries(v).flatMap(([k, y]) => k === 'if' ? [] : numbers(y)) : [];
const minus = l => l.map(n => -n);

// Every amount in the words of these stories that no effect gives.
function broken(w, stories) {
  const L = w.STORY_LANGUAGE, names = [];      // [name in the text, amounts in an effect]
  names.push(['crowns?', (e, price) => [...numbers(e.gold), ...minus(numbers(price))]], ['health', e => [...numbers(e.health), ...minus(numbers(e.damage))]]);
  for (const [id, name] of Object.entries(w.LANG.en.ui.factions)) names.push([name.replace(/^The /, ''), e => e.rep ? numbers(e.rep[id]) : []]);
const having = (x, id) => typeof x === 'string' ? (x === id ? [1] : []) : Array.isArray(x) ? (x.includes(id) ? [x.filter(y => y === id).length] : []) : x ? numbers(x[id]) : [];   // 'silver', ['silver', 'cod'] or { silver: 2 }
  for (const [word, ids, all] of [['material', w.CRAFT.mats, w.LANG.en.mats], ['item', w.RULES.items, w.LANG.en.items]]) for (const id of Object.keys(ids)) { const n = (all || {})[id]; assert.ok(n, `no name for ${id}`); names.push([Array.isArray(n) ? n[0] : n.name || n, e => having(e[word], id)]); }
  names.push(['trust with the clan', e => e.flag && e.flag.clan ? numbers(e.flag.clan) : []]);
  const told = [], from = {}, wrong = []; let count = 0;
  for (const s of stories) {
    const choice = (c, at) => { if (!c || c.use || c.service || c.shop || c.gather) return;
      for (const r of c.check ? [c.success, c.failure] : [c]) { if (!r) continue; const gives = { effects: [...pieces(c.effect), ...pieces(r.effect)], price: c.price ?? c.bet }; told.push({ at: `${s.id} · ${at} · ${c.id}`, text: r.text, gives: [gives] });
        for (const to of parts(r.go)) (from[to] = from[to] || []).push(gives); } };
    for (const id in s.scenes || {}) (s.scenes[id].choices || []).forEach(c => choice(c, id));
    for (const k in s.shared || {}) s.shared[k].forEach(c => choice(c, k));
    for (const id in s.addTo || {}) for (const x of L.additions(s.addTo[id])) (x.choices || []).forEach(c => choice(c, id));
  }
  for (const s of stories) for (const id in s.scenes || {}) { const sc = s.scenes[id]; told.push({ at: `${s.id} · ${id}`, text: sc.text, gives: [{ effects: pieces(sc.enter) }, ...(from[id] || [])] }); }
  for (const { at, text, gives } of told) { const said = parts(text).join(' ').replace(/\s+/g, ' ').replace(/−/g, '-');
    for (const [name, amounts] of names) for (const m of said.matchAll(new RegExp(`([+-]\\d+) (?:the )?${name}(?![a-z])`, 'gi'))) { count++; if (!gives.some(g => (g.effects.length ? g.effects : [{}]).some(e => amounts(e, g.price).includes(+m[1])))) wrong.push(`${at}: the text says "${m[0]}"`); } }
  return { wrong, count };
}

test('what a story says you get is what you get', () => {
  const w = game().w, { wrong, count } = broken(w, w.STORIES); assert.ok(count > 150, `only ${count} amounts found`); assert.deepEqual(wrong, []);
});

test('and a mistake is found', () => {
  const w = game().w, one = (text, effect, more) => broken(w, [{ id: 'x', scenes: { a: { text: 'A', choices: [Object.assign({ id: 'go', text, effect, go: 'b' }, more)] }, b: { text: 'B', choices: [] } } }]).wrong.length;
  assert.equal(one('It rings. **+4 crowns, in the end.**', { gold: -4 }), 1, "the ship's bell"); assert.equal(one('**+4 crowns.**', { gold: 4 }), 0); assert.equal(one('**−3 crowns.**', undefined, { price: 3 }), 0);
  assert.equal(one('**−2 health, +1 Greyhold Guild.**', { damage: 2, rep: { guild: 2 } }), 1); assert.equal(one('**+2 Sea glass.**', { material: { sea_glass: 2 } }), 0); assert.equal(one('**+2 Sea glass.**', { material: 'sea_glass' }), 1); assert.equal(one('**+1 Silver, +1 Cod.**', { material: ['silver', 'cod'] }), 0);
});
