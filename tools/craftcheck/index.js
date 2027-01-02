// Is all crafting right?   npm run receptcontrole
// Reads every craft, material and story, and says what is wrong before anyone plays it: FOUT must be fixed, LET OP
// may be so on purpose. The crafts live in data/crafts/ (docs/crafting-plan.md), the rules of the workshop in data/crafting.js.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..');
const { storyPaths } = require('../storycheck/world');

function check() {
  const errors = [], hints = [];
  let w; try { w = require('../../tests/game').game().w; } catch (e) { return { errors: [{ where: 'js/crafts.js', text: String(e.message).replace(/^Error: /, '') }], hints, recipes: 0 }; }
  const C = w.CRAFT, R = w.RULES, L = w.LANG.en, own = new Set((w.CRAFT_FILES.crafts || []).map(d => d.craft));
  const fileOf = r => own.has(r.craft) ? `data/crafts/${r.craft}.js` : 'data/crafting.js';
  const bad = (r, id, text) => errors.push({ where: `${fileOf(r)}  ${id}`, text }), look = (r, id, text) => hints.push({ where: `${fileOf(r)}  ${id}`, text });

  // Where a material comes from.
  const from = {};
  const add = (m, how) => (from[m] = from[m] || []).push(how);
  for (const [p, G] of Object.entries(C.gather)) { G.common.forEach(m => add(m, `verzamelen in ${p}`)); G.rare.forEach(m => add(m, `zeldzaam in ${p}`)); }
  for (const [k, list] of Object.entries(C.roads)) list.forEach(m => add(m, `onderweg (${k})`));
  for (const [p, s] of Object.entries(C.supplies)) Object.keys(s).forEach(m => add(m, `markt in ${p}`));
  for (const [id, r] of Object.entries(C.recipes)) if (r.mat) add(r.mat, `gemaakt met ${id}`);
  for (const [e, list] of Object.entries(C.drops || {})) list.forEach(([m]) => add(m, `van ${e}`));
  for (const [id, site] of Object.entries((w.EXPED || {}).sites || {})) [...site.common, ...site.rare].forEach(m => add(m, `zoektocht ${id}`));
  for (const [e, list] of Object.entries(C.drops || {})) { if (!R.enemies[e]) errors.push({ where: 'crafting.js, drops', text: `"${e}" is geen vijand.` }); list.forEach(([m]) => { if (!C.mats[m]) errors.push({ where: 'crafting.js, drops', text: `"${m}" (${e}) is geen materiaal.` }); }); }
  for (const m of Object.keys(from)) if (!C.mats[m]) errors.push({ where: 'materialen', text: `"${m}" is te vinden, maar het materiaal bestaat niet.` });
  for (const [m, M] of Object.entries(C.mats)) {
    if (!from[m]) hints.push({ where: `materialen  ${m}`, text: 'Dit materiaal is nergens te vinden of te koop.' });
    if (!(L.mats || {})[m]) errors.push({ where: `materialen  ${m}`, text: 'Het materiaal heeft geen naam (lang-en.js, mats).' });
    if (M.made && !(from[m] || []).some(h => h.startsWith('gemaakt'))) errors.push({ where: `materialen  ${m}`, text: 'Het materiaal heeft made: true, maar geen recept maakt het.' });
    if (!M.icon) errors.push({ where: `materialen  ${m}`, text: 'Het materiaal heeft geen icoon.' });
  }

  // Where a recipe is learned: the stories, the story code, the start, taking apart, the class, the Rogue's tricks.
  const taught = new Set(), stories = [...storyPaths(), 'js/story-code.js'].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n');
  for (const m of stories.matchAll(/recipe:\s*'(\w+)'/g)) taught.add(m[1]);
  for (const m of stories.matchAll(/unknownRecipe\(S, \[([^\]]*)\]/g)) for (const n of m[1].matchAll(/'(\w+)'/g)) taught.add(n[1]);
  const start = new Set(Object.values(C.start).flat()), apart = new Set(Object.values(C.dismantle)), stations = new Set(Object.values(C.stations).map(s => s.craft));
  const worth = m => C.matSale.rare[m] || Math.max(0, ...Object.values(C.supplies).map(s => s[m] || 0));
  const maxLevel = C.levels.at.length;

  for (const [id, r] of Object.entries(C.recipes)) {
    for (const [m, n] of Object.entries(r.needs)) {
      if (!C.mats[m]) bad(r, id, `"${m}" is geen materiaal.`);
      else if (n > C.bag.stack) bad(r, id, `${n} ${m} past niet in de tas: daar gaan er ${C.bag.stack} van één soort in.`);
    }
    if (!C.crafts[r.craft]) bad(r, id, `Het vak "${r.craft}" bestaat niet.`);
    else if (!stations.has(r.craft)) bad(r, id, `Er is geen werkplek voor ${r.craft}.`);
    if (r.cls && !R.classes[r.cls]) bad(r, id, `"${r.cls}" is geen klasse.`);
    if (r.level && r.level > maxLevel) bad(r, id, `Craftlevel ${r.level} bestaat niet: het hoogste is ${maxLevel}.`);
    if (typeof r.dc !== 'number' || r.dc < 1) bad(r, id, 'De test heeft geen moeilijkheid.');
    if (r.makes) {
      if (!R.items[r.makes]) bad(r, id, `Het voorwerp "${r.makes}" bestaat niet.`);
      if (!L.items[r.makes]) bad(r, id, `Het voorwerp "${r.makes}" heeft geen naam.`);
      if (!w.IMAGES['item_' + r.makes] && !(w.PICTURE_TEXT || {})['item_' + r.makes]) look(r, id, `"${r.makes}" heeft nog geen beeld.`);
      const value = C.sell.value[r.makes];
      if (!value) look(r, id, `"${r.makes}" is niets waard: niemand koopt het.`);
      else { const cost = Object.entries(r.needs).reduce((t, [m, n]) => t + worth(m) * n, 0); if (cost > value * r.n) look(r, id, `De materialen zijn ${cost} kronen waard, wat je maakt ${value * r.n}.`); }
    }
    if (r.mat && !C.mats[r.mat]) bad(r, id, `"${r.mat}" is geen materiaal.`);
    else if (r.mat && !C.mats[r.mat].made) bad(r, id, `"${r.mat}" wordt gemaakt, maar heeft geen made: true in materials.js.`);
    if (r.crate && !(w.TRADE.goods || {})[r.crate]) bad(r, id, `"${r.crate}" is geen handelswaar.`);
    if (!r.makes && !r.crate && !r.fx && !r.mat) bad(r, id, 'Het recept maakt niets.');
    // unlock (craften v3): klopt wat het recept zegt over hoe je het leert?
    const ways = { start: start.has(id), class: !!r.cls, rogue: (C.home.rogue.recipes || []).includes(id), story: taught.has(id), master: taught.has(id), apart: apart.has(id) };
    if (!r.unlock) look(r, id, 'Het recept zegt niet hoe je het leert (unlock).');
    else for (const u of r.unlock) if (ways[u] === false) bad(r, id, `unlock zegt "${u}", maar dat klopt niet: ${({ start: 'niemand kent het bij de start', class: 'het hoort bij geen klasse', rogue: 'het is geen truc van de Rogue', master: 'geen meester leert het', story: 'geen verhaal leert het', apart: 'geen voorwerp geeft het als je het uit elkaar haalt' })[u]}.`);
    const learned = r.cls || start.has(id) || apart.has(id) || taught.has(id) || (C.home.rogue.recipes || []).includes(id) || (r.unlock || []).some(u => ['level', 'blueprint'].includes(u));   // a level up or a blueprint teaches it too (craften v3)
    if (!learned) look(r, id, 'Geen verhaal leert dit recept. Je vindt het alleen door te experimenteren, of als geschenk van je crew.');
    if (!r.cls && !C.hints[id]) look(r, id, 'Geen hint als een experiment in de buurt komt.');
    if (!r.cls && !r.how) look(r, id, 'Het Recipe Book zegt niet waar je het leert (learn.how).');
  }
  return { errors, hints, recipes: Object.keys(C.recipes).length };
}

const show = list => list.map(e => `${e.where}\n    ${e.text}`).join('\n');
if (require.main === module) {
  const r = check(), n = (k, one, more) => `${k} ${k === 1 ? one : more}`;
  if (r.errors.length) console.log(`\nFOUT\n${show(r.errors)}`);
  if (r.hints.length) console.log(`\nLET OP (mag, maar kijk even)\n${show(r.hints)}`);
  console.log(`\n${n(r.recipes, 'recept', 'recepten')} gelezen: ${r.errors.length ? n(r.errors.length, 'fout', 'fouten') : 'geen fouten'}, ${n(r.hints.length, 'keer', 'keer')} "let op".`);
  process.exit(r.errors.length ? 1 : 0);
}
module.exports = { check, show };
