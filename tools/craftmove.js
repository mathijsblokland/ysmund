// Moves one craft out of data/crafting.js into data/crafts/<craft>.js, for the move of crafting (docs/craft-plan.md).
//   node tools/craftmove.js cooking
// Writes the craft file from what the game knows now, so that no number or word is typed over by hand, and takes the
// craft's recipes, hints, prices and starting knowledge out of data/crafting.js, and the things only it makes out of
// data/rules.js and data/lang-en.js. Afterwards the recording (tests/craft-record.test.js) must be the same.
// Only for the move: once every craft has a file of its own (PR 8), this tool goes.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), at = (...p) => path.join(root, ...p);
const craft = process.argv[2];
const ABOUT = {
  cooking: 'Cooking: at a campfire, anywhere. The test is Survival.',
  alchemy: 'Alchemy: at an alchemy table (Ysmund, Saltmere), or anywhere for an Alchemist. The test is Craft.',
  smithing: 'Smithing: at a forge (Ysmund, Greyhold). The test is Craft; a Fighter may use Arms.',
  leatherwork: 'Leatherwork: at a workbench (Ysmund, Hvitmark). The test is Craft; a Ranger may use Survival.',
  runecraft: 'Runecraft: at a runestone (Saltmere Abbey, the Drowned Spire). The test is Arcana.'
};
if (!ABOUT[craft]) { console.error(`Use: node tools/craftmove.js ${Object.keys(ABOUT).join('|')}`); process.exit(1); }

const { game } = require('../tests/game');
const g = game().start(), w = g.w, C = w.CRAFT, R = w.RULES, L = w.LANG.en;
const ids = Object.keys(C.recipes).filter(id => C.recipes[id].craft === craft);
if (!ids.length) { console.error(`${craft} has no recipes left in data/crafting.js`); process.exit(1); }
// A thing moves with its recipe when nobody else offers it: no shop sells it and no class starts with it.
const sold = new Set(Object.values(w.SHOPS).flatMap(s => Object.keys(s.stock || {})));
const starts = new Set(Object.values(R.classes).flatMap(c => [...Object.values(c.gear || {}).flat(), ...Object.keys(c.items || {})]));
const moves = k => k && !sold.has(k) && !starts.has(k);

const q = s => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
const val = v => typeof v === 'string' ? q(v) : Array.isArray(v) ? `[${v.map(val).join(', ')}]` : v && typeof v === 'object' ? `{ ${Object.entries(v).map(([k, x]) => `${k}: ${val(x)}`).join(', ')} }` : String(v);
const block = (id, r) => {
  const lines = [];
  if (r.cls) lines.push(`class: ${q(r.cls)},`);
  if (r.level) lines.push(`level: ${r.level},`);
  lines.push(`needs: ${val(r.needs)},`, `test: ${r.dc},`);
  if (r.makes && moves(r.makes)) {
    lines.push(`makes: ${r.n},`);
    const { ...rule } = R.items[r.makes], [name, text] = L.items[r.makes];
    lines.push(`item: {`, `  ${r.makes !== id ? `id: ${q(r.makes)}, ` : ''}name: ${q(name)},`, `  text: ${q(text)},`, `  ${Object.entries(rule).map(([k, x]) => `${k}: ${val(x)}`).join(', ')} },`);
  } else if (r.makes) lines.push(`makes: { item: ${q(r.makes)}${r.n !== 1 ? `, count: ${r.n}` : ''} },`);
  else if (r.crate) lines.push(`makes: { crate: ${q(r.crate)}${r.n !== 1 ? `, count: ${r.n}` : ''} },`);
  else if (r.fx) lines.push(`makes: { effect: ${q(r.fx)} },`);
  const value = r.makes && C.sell.value[r.makes], likes = r.makes ? Object.keys(C.sell.likes).filter(t => C.sell.likes[t].includes(r.makes)) : [];
  if (value || likes.length) lines.push(`sell: { ${[value ? `value: ${value}` : '', likes.length ? `likes: ${val(likes)}` : ''].filter(Boolean).join(', ')} },`);
  const known = Object.keys(C.start).filter(k => C.start[k].includes(id));
  if (known.length) lines.push(`known: ${val(known)},`);
  const apart = Object.keys(C.dismantle).filter(k => C.dismantle[k] === id);
  if (apart.length) lines.push(`takeApart: ${q(apart[0])},`);
  if ((C.home.rogue.recipes || []).includes(id)) lines.push('rogue: true,');
  const learn = [r.how ? `how: ${q(r.how)}` : '', C.hints[id] ? `hint: ${q(C.hints[id])}` : ''].filter(Boolean);
  if (learn.length) lines.push(`learn: {`, ...learn.map((x, i) => `  ${x}${i < learn.length - 1 ? ',' : ' }'}`));
  lines[lines.length - 1] = lines[lines.length - 1].replace(/,$/, '');
  return `    ${id}: {\n${lines.map(l => '      ' + l).join('\n')} }`;
};
const plain = ids.filter(id => !C.recipes[id].cls), own = ids.filter(id => C.recipes[id].cls);
const file = `// ${ABOUT[craft]}
// One recipe is one block: what it needs, what it makes, what that does, what it is worth and how you learn it.
// The words are explained in js/crafts.js. Where a story teaches a recipe, it says so itself (recipe: 'fish_stew').
// The order counts: an experiment that comes close gets the hint of the first recipe here that shares a material.

RECIPES({
  craft: ${q(craft)},
  recipes: {
${plain.map(id => block(id, C.recipes[id])).join(',\n\n')}${own.length ? `,

    // Class work: only this class can make it, and knows how from the start. What you make, anyone can wear.
${own.map(id => block(id, C.recipes[id])).join(',\n\n')}` : ''}
  }
});
`;
fs.writeFileSync(at('data', 'crafts', `${craft}.js`), file);

// ---------- out of the old files ----------
// Removes `key: <value>` from inside the object that starts at `from` in a file's text, with the comma around it.
function cut(text, key, start, end) {
  const re = new RegExp(`(^|[\\s{,])(${key}): `, 'g'); re.lastIndex = start;
  let m; while ((m = re.exec(text)) && m.index < end) {
    const k0 = m.index + m[1].length; let i = re.lastIndex, depth = 0, quote = null;
    for (; i < text.length; i++) { const c = text[i];
      if (quote) { if (c === '\\') { i++; continue; } if (c === quote) quote = null; continue; }
      if (c === "'" || c === '"' || c === '`') { quote = c; continue; }
      if ('{['.includes(c)) depth++; else if ('}]'.includes(c)) { if (!depth) break; depth--; if (!depth) { i++; break; } }
      else if (c === ',' && !depth) break; }
    let a = k0, b = i; while (b > k0 && text[b - 1] === ' ') b--; while (text[b] === ' ' && text[b + 1] !== '}' && text[b + 1] !== ']') b++;
    if (text[b] === ',') { b++; while (text[b] === ' ') b++; if (text[b] === '\n') { b++; while (a > 0 && text[a - 1] === ' ') a--; } }
    else { while (a > 0 && /[ ,]/.test(text[a - 1])) a--; }
    let out = text.slice(0, a) + text.slice(b);
    out = out.replace(/^[ \t]*\n/gm, s => s);   // keep empty lines as they were
    return out;
  }
  throw new Error(`${key} not found`);
}
const span = (text, opener) => { const s = text.indexOf(opener); if (s < 0) throw new Error(opener + ' not found'); let i = s + opener.length, d = 1, quote = null;
  for (; i < text.length && d; i++) { const c = text[i]; if (quote) { if (c === '\\') { i++; continue; } if (c === quote) quote = null; continue; } if ("'\"`".includes(c)) quote = c; else if (c === '{' || c === '[') d++; else if (c === '}' || c === ']') d--; }
  return [s, i]; };
const edit = (file, f) => { const p = at(file); fs.writeFileSync(p, f(fs.readFileSync(p, 'utf8'))); };

// Tidies the gaps a cut leaves: '12,        lockpicks' and an empty line where a block of recipes stood.
const tidy = s => s.replace(/,[ ]{2,}(?=\w)/g, ', ').replace(/(recipes: \{\n)\s*\n/, '$1').replace(/\n[ \t]*\n([ \t]*\})/g, '\n$1');
edit('data/crafting.js', s => tidy((s => {
  for (const id of ids) { let [a, b] = span(s, '    recipes: {'); s = cut(s, id, a, b); }
  for (const id of ids) if (C.hints[id]) { const [a, b] = span(s, '    hints: {'); s = cut(s, id, a, b); }
  for (const id of ids) { const r = C.recipes[id];
    if (r.makes && C.sell.value[r.makes]) { const [a, b] = span(s, '      value: {'); s = cut(s, r.makes, a, b); }
    if (r.makes) for (const t of Object.keys(C.sell.likes)) if (C.sell.likes[t].includes(r.makes)) { const [a, b] = span(s, `        ${t}: [`); s = s.slice(0, a) + s.slice(a, b).replace(new RegExp(`'${r.makes}'(, )?|, '${r.makes}'`), '') + s.slice(b); }
    for (const k of Object.keys(C.start)) if (C.start[k].includes(id)) { const [a, b] = span(s, '    start: {'); s = s.slice(0, a) + s.slice(a, b).replace(new RegExp(`'${id}'(, )?|, '${id}'`), '').replace(new RegExp(`(, )?\\b${k}: \\[\\]`), '').replace('{ , ', '{ ') + s.slice(b); }
    for (const k of Object.keys(C.dismantle)) if (C.dismantle[k] === id) { const [a, b] = span(s, '    dismantle: {'); s = cut(s, k, a, b); }
    if ((C.home.rogue.recipes || []).includes(id)) { const [a, b] = span(s, "rogue: { recipes: ["); s = s.slice(0, a) + s.slice(a, b).replace(new RegExp(`'${id}'(, )?|, '${id}'`), '') + s.slice(b); }
  }
  return s;
})(s)));
const things = ids.map(id => C.recipes[id].makes).filter(moves);
edit('data/rules.js', s => { for (const k of things) { const [a, b] = span(s, '  items: {'); s = cut(s, k, a, b); } return s; });
edit('data/lang-en.js', s => { for (const k of things) { const [a, b] = span(s, '  items: {'); s = cut(s, k, a, b); } return s; });
edit('index.html', s => s.includes(`data/crafts/${craft}.js`) ? s : s.replace('<script src="data/crafting.js"></script>', `<script src="data/crafts/${craft}.js"></script>\n<script src="data/crafting.js"></script>`));
console.log(`${craft}: ${ids.length} recipes to data/crafts/${craft}.js, ${things.length} things with them (${things.join(', ')})`);
