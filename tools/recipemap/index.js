// The recipe map: one page with every craft, recipe and material of the game, and where you learn and find them.
//   npm run receptenkaart              makes receptenkaart.html and opens it in your browser
//   npm run receptenkaart -- <file>    puts it somewhere else and does not open it
// Like the story map it gives everything away, so it stays on your own computer: git ignores the file.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const root = path.join(__dirname, '..', '..');
const { storyPaths } = require('../storycheck/world');

function collect() {
  const w = require('../../tests/game').game().w, C = w.CRAFT, R = w.RULES, L = w.LANG.en, P = w.WORLD.places;
  const place = p => (P[p] && P[p].name) || p, name = k => (L.items[k] || L.mats[k] || L.goods[k] || [k])[0];
  const who = k => (L.classes[k] || L.backgrounds[k] || { name: k }).name;
  // Which story teaches which recipe: a story file that says recipe: 'x'.
  const taught = {};
  for (const f of [...storyPaths(), 'js/story-code.js']) {
    const text = fs.readFileSync(path.join(root, f), 'utf8');
    for (const m of text.matchAll(/recipe:\s*'(\w+)'/g)) (taught[m[1]] = taught[m[1]] || new Set()).add(f.replace(/^data\/story\//, '').replace(/\.js$/, ''));
  }
  const where = {};
  for (const [p, list] of Object.entries(C.placeStations)) list.forEach(s => { const c = C.stations[s].craft; (where[c] = where[c] || []).push(place(p)); });
  const crafts = Object.keys(C.crafts).map(c => ({
    id: c, skill: C.crafts[c].skill, where: where[c] || [],
    home: Object.keys(C.home).filter(k => C.home[k].craft === c).map(who),
    recipes: Object.entries(C.recipes).filter(([, r]) => r.craft === c).map(([id, r]) => ({
      id, cls: r.cls ? who(r.cls) : '', level: r.level || 1, test: r.dc,
      needs: Object.entries(r.needs).map(([m, n]) => [name(m), n]),
      makes: r.makes ? `${r.n} × ${name(r.makes)}` : r.crate ? `${r.n} × kist ${name(r.crate)}` : r.fx ? `effect: ${r.fx}` : '',
      does: r.makes ? (L.items[r.makes] || [])[1] || '' : '',
      value: r.makes ? C.sell.value[r.makes] || 0 : 0,
      likes: r.makes ? Object.keys(C.sell.likes).filter(t => C.sell.likes[t].includes(r.makes)).map(place) : [],
      known: Object.keys(C.start).filter(k => C.start[k].includes(id)).map(who),
      apart: Object.keys(C.dismantle).filter(k => C.dismantle[k] === id).map(name),
      rogue: (C.home.rogue.recipes || []).includes(id),
      stories: [...(taught[id] || [])],
      how: r.how || '', hint: C.hints[id] || ''
    }))
  }));
  const mats = Object.keys(C.mats).map(m => {
    const found = [];
    for (const [p, G] of Object.entries(C.gather)) { const n = G.common.filter(x => x === m).length; if (n) found.push(`verzamelen in ${place(p)}${n > 1 ? ` (${n}×)` : ''}`); if (G.rare.includes(m)) found.push(`zeldzaam in ${place(p)}`); }
    for (const [k, list] of Object.entries(C.roads)) if (list.includes(m)) found.push(`onderweg (${k})`);
    for (const [p, s] of Object.entries(C.supplies)) if (s[m]) found.push(`markt ${place(p)}: ${s[m]} zilver`);
    return { id: m, name: name(m), text: (L.mats[m] || [])[1] || '', found, used: Object.entries(C.recipes).filter(([, r]) => r.needs[m]).map(([id]) => id) };
  });
  return { crafts, mats, stats: { recipes: Object.keys(C.recipes).length, mats: mats.length } };
}

const data = collect(), file = process.argv[2] ? path.resolve(process.argv[2]) : path.join(root, 'receptenkaart.html');
fs.writeFileSync(file, fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8').replace('__DATA__', () => JSON.stringify(data).replace(/</g, '\\u003c')));
console.log(`${data.stats.recipes} recepten, ${data.stats.mats} materialen. De kaart staat in ${file}`);
if (!process.argv[2]) { const [cmd, ...a] = process.platform === 'darwin' ? ['open'] : process.platform === 'win32' ? ['cmd', '/c', 'start', ''] : ['xdg-open']; const p = spawn(cmd, [...a, file], { detached: true, stdio: 'ignore' }); p.on('error', () => {}); p.unref(); }
setTimeout(() => process.exit(0), 300);
