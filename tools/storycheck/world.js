// What the game knows, for the check of the stories: scenes, tasks, things, fights... Without the new stories themselves.
const path = require('path'), fs = require('fs');
const root = path.join(__dirname, '..', '..'), DIR = 'data/story';
// Every story file, in all folders of data/story: ['data/story/chapter-1/dark-beacon.js', ...].
const storyPaths = (base = root) => { const out = [], look = d => { for (const e of fs.readdirSync(path.join(base, d), { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1)) if (e.isDirectory()) look(`${d}/${e.name}`); else if (e.name.endsWith('.js')) out.push(`${d}/${e.name}`); }; if (fs.existsSync(path.join(base, DIR))) look(DIR); return out; };
const storyFiles = () => Object.fromEntries(storyPaths().map(f => [f, fs.readFileSync(path.join(root, f), 'utf8')]));
function world() {
  const { game } = require('../../tests/game'), w = game().w, R = w.RULES, L = w.LANG.en, keys = o => new Set(Object.keys(o || {}));
  const ownFights = new Set(w.STORIES.flatMap(s => Object.keys(s.fights || {})));
  const own = new Set(w.STORIES.flatMap(s => Object.keys(s.scenes || {}))), mine = new Set(w.STORIES.map(s => s.quest && s.quest.id)), scenes = new Set(), quests = new Set(), fights = new Set(), ids = new Set(), leads = new Set(), added = new Set(w.STORIES.flatMap(s => Object.entries(s.addTo || {}).flatMap(([k, l]) => w.STORY_LANGUAGE.additions(l).flatMap(x => w.STORY_LANGUAGE.open(x.choices, s)).map(c => `${k}#${c.id}`))));
  for (const C of Object.values(w.CHAPTERS)) { for (const id in C.scenes) { if (own.has(id)) continue; scenes.add(id); for (const c of C.scenes[id].choices || []) { if (c.id && !added.has(`${id}#${c.id}`)) ids.add(`${id}#${c.id}`); } } for (const id in C.quests) if (!mine.has(id)) quests.add(id); for (const id in C.encounters) if (!ownFights.has(id)) fights.add(id); }
  // Flags and names in the code: what is set there, and what looks at them.
  let src = ''; for (const d of ['data', 'js']) for (const f of fs.readdirSync(path.join(root, d)).filter(f => f.endsWith('.js') && f !== 'choice-names.js')) src += fs.readFileSync(path.join(root, d, f), 'utf8') + '\n';
  const flags = new Set(), set = new Set(); for (const m of src.matchAll(/flags\.(\w+)/g)) flags.add(m[1]); for (const m of src.matchAll(/flags\.(\w+)\s*(?:=(?!=)|\+=|-=|\+\+|--)/g)) set.add(m[1]);
  for (const m of src.matchAll(/(?:once: |finish\('\w+', |\bf\()'(\w+)'/g)) { flags.add(m[1]); set.add(m[1]); } for (const m of src.matchAll(/Object\.assign\(S\.flags, \{([^}]*)\}/g)) for (const n of m[1].matchAll(/(\w+):/g)) set.add(n[1]);
  leads.add('ko'); for (const C of Object.values(w.CHAPTERS)) if (C.start) leads.add(C.start);   // where a hero falls, and where a chapter starts
  for (const id of own) if (new RegExp(`go: '${id}'|win: '${id}'|meetEvent\\('${id}'`).test(src)) leads.add(id);
  return { language: w.STORY_LANGUAGE, scenes, quests, fights, ids, leads, flags, set, questStates: new Set(), code: keys(w.STORY_CODE), enemies: keys(R.enemies), shops: keys(w.SHOPS), services: keys(w.SERVICES), carts: keys(w.CARAVAN.carts), decks: new Set(Object.values(w.CHAPTERS).flatMap(C => [...Object.keys(C.decks || {}), ...Object.keys(C.deal || {})])),
    items: keys(R.items), materials: keys(w.CRAFT.mats), recipes: keys(w.CRAFT.recipes), crafts: keys(w.CRAFT.crafts), learned: keys(R.perks), skills: new Set(R.skills), factions: new Set(R.factions), conditions: keys(L.conditions), cards: keys(L.cards), places: keys(w.WORLD.places),
    crew: new Set([...Object.keys(w.CARAVAN.named), ...Object.keys(w.CARAVAN.roles)]), classes: keys(R.classes), races: keys(R.races), backgrounds: keys(R.backgrounds), art: new Set([...Object.keys(w.IMAGES), ...Object.keys(w.PICTURE_TEXT)]),
    badges: new Set([...src.matchAll(/'(@[a-z]+)'/g)].map(m => m[1]).filter(b => b !== '@after')), pages: new Set(['@map', '@craft', '@market', '@wright', '@store', '@search', '@after', '@here', '@town']) };
}
module.exports = { world, storyFiles, storyPaths };
