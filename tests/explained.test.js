// What the game tells you, against what the game does: names of tabs and buttons, "your bag", prices, wages, odds.
// Everything a player is told to tap must be there. Run: npm run snel -- explained
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { game } = require('./game');

const ROOT = path.join(__dirname, '..');
const storyFiles = (d = path.join(ROOT, 'data/story'), out = []) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) storyFiles(p, out); else if (f.name.endsWith('.js')) out.push(p); } return out; };
const plain = s => s.replace(/<[^>]+>|\*\*/g, '').replace(/\s+/g, ' ');
const text = g => g.q('#app').textContent.replace(/\s+/g, ' ');

// One game for every test here: a hero in the open world with cooking and crafting open. fresh() clears what a test left.
const g = game().start({ cls: 'fighter' });
const chapter1Tabs = (g.w.__ysmund.part.openView('hero'), g.all('[data-htab]').map(b => b.textContent.replace(/\d+$/, '').trim()));
g.q('[data-htab=mats]').click(); const chapter1Mats = text(g);
g.at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = 300; }); g.q('#toworld').click(); g.settle();
const { w, S } = g, C = w.CRAFT, U = w.LANG.en.ui, part = w.__ysmund.part;
const topic = id => { const t = w.HELP.topics.find(t => t.id === id); return plain(typeof t.body === 'function' ? t.body() : t.body); };
function fresh() { Object.assign(S, { place: 'ysmund', pendingCity: false, mats: {}, made: {}, gathered: {}, crew: [], time: { day: 5, phase: 0 } }); S.flags.craft_open = true; g.at('w_ysmund'); }
const fill = (skip = []) => { S.mats = {}; Object.keys(C.mats).filter(m => !skip.includes(m)).slice(0, w.H.supplyCap(S)).forEach(m => { S.mats[m] = C.bag.stack; }); };
const total = () => Object.values(S.mats).reduce((a, b) => a + b, 0);

test('"Hero → X", "Caravan → X" and "Quests → X" name a tab that is there', () => {
  fresh(); part.openView('hero'); const hero = g.all('[data-htab]').map(b => b.textContent.replace(/\d+$/, '').trim());
  part.openView('caravan'); const caravan = g.all('[data-ctab]').map(b => b.textContent.replace(/\d+$/, '').trim());
  part.openView('quests'); const quests = g.all('[role=tab]').map(b => b.textContent.replace(/\d+$/, '').trim());
  const strings = [...w.HELP.topics.map(t => ['help ' + t.id, topic(t.id)]), ...Object.keys(U).map(k => ['ui ' + k, plain(String(U[k]))]), ...storyFiles().map(f => [f, plain(fs.readFileSync(f, 'utf8'))])];
  let seen = 0;
  for (const [where, s] of strings) for (const [, page, tab] of s.matchAll(/(Hero|Quests|Caravan) → ([A-Z][a-z]+)/g)) {
    seen++; const tabs = page === 'Quests' ? quests : page === 'Caravan' ? caravan : /chapter-1/.test(where) ? chapter1Tabs : hero;
    assert.ok(tabs.includes(tab), `${where}: "${page} → ${tab}", but the tabs are ${tabs.join(', ')}`);
  }
  assert.ok(seen >= 4, 'the check still finds something to check');
});

test('buttons that How to play names in bold are called that', () => {
  const words = Object.values(U).map(v => plain(String(v)));
  for (const b of ['Save and go to the title screen', 'All pictures on this phone', 'Count my heroes', 'What we keep', 'Earlier saves', 'Sign out', 'Delete my account', 'Keep a copy of this hero', 'Bring back a hero from a file', 'Orders', 'Loose', 'Experiment', 'Recipe Book', 'Take apart'])
    assert.ok(words.some(v => v.includes(b)), `"${b}" is not a text in the game`);
  assert.doesNotMatch(w.HELP.topics.map(t => topic(t.id)).join(' '), /Save and quit/);
});

test('your materials are supplies on your cart: no text of the open world calls that a bag', () => {
  for (const k in U) if (!/^(hireDone)$/.test(k)) assert.doesNotMatch(String(U[k]), /\bbag\b/i, 'ui ' + k);
  for (const t of w.HELP.topics) assert.doesNotMatch(topic(t.id), /\bbag\b/i, 'help ' + t.id);
  S.flags.craft_open = false; g.at('w_craft_intro'); assert.match(text(g), /supplies on your cart: Caravan → Cart/); assert.doesNotMatch(text(g), /bag/);
  assert.match(chapter1Mats, /Cooking and crafting begin when the road opens/, 'chapter 1 does not promise a market with supplies');
});

test('How to play tells the rules of today: taking apart, wages, the cart, the workplaces', () => {
  const craft = topic('craft'); assert.match(craft, /what you keep is luck/); assert.doesNotMatch(craft, /good Craft test gives back/);
  assert.match(topic('crew'), /Wages are paid every day/); assert.match(U.hireDone, /every day/);
  // How to play shows how things work, not the numbers behind them (31 December).
  assert.match(craft, /each craft has its own level/); assert.match(craft, /As you grow, the tests get easier/);
  assert.doesNotMatch(w.HELP.topics.map(t => topic(t.id)).join(' '), /[+−-]\d|\d+%|levels? \d|\bxp\b \d/, 'no numbers behind the rules');
  const at = st => Object.keys(C.placeStations).filter(p => C.placeStations[p].includes(st)).sort().join(' ');
  assert.equal(at('forge'), 'greyhold ysmund'); assert.equal(at('workbench'), 'camp ysmund'); assert.equal(at('alchemy'), 'saltmere ysmund'); assert.equal(at('runestone'), 'ruin saltmere');
});

test('a recipe card tells you in crowns what a keeper gives, and that work on your cart is not for sale', () => {
  fresh(); part.openView('recipes');
  assert.equal(part.usualPrice('fish_stew'), Math.round(part.itemValue('fish_stew') * C.sell.share));
  S.recipes.fish_stew = 1; part.openCraft(); g.q('[data-rc="fish_stew"]').click(); assert.match(text(g), /Sells for\s*About \d+ crowns?/); assert.doesNotMatch(text(g), /silver/);
  S.recipes.iron_bound_wheels = 1; part.openCraft(); g.q('[data-st=forge]').click(); g.q('[data-rc="iron_bound_wheels"]').click(); assert.match(text(g), /Not for sale/);
});

test('full supplies: taking apart waits, and nothing is lost', () => {
  fresh(); fill(['iron_bar', 'cured_leather']); S.items.sword = 1; const before = total();
  part.openView('hero'); g.q('[data-htab=pack]').click(); g.q('[data-sel="pack:sword"]').click(); g.q('#tipapart').click();
  assert.equal(S.items.sword, 1); assert.equal(total(), before); assert.match(text(g), /no room in your supplies/);
  S.mats = {}; g.q('#tipapart').click(); assert.ok(!S.items.sword); assert.ok(total() >= 1);
});

test('full supplies: you cannot spend half a day on gathering for nothing; what does not fit is told', () => {
  fresh(); fill(C.gather.ysmund.common); g.at('w_ys_harbour');
  const gather = () => g.all('#app .choice').find(b => /this week|supplies are full/.test(b.textContent));
  assert.ok(gather(), g.choices().join(' | ')); assert.match(gather().textContent, /Your supplies are full/); gather().click(); assert.equal((S.gathered || {}).ysmund, undefined, 'no try used');
  assert.equal(w.H.gather(S, 'ysmund', true), 'nothing, your supplies are full');
  delete S.mats[Object.keys(S.mats)[0]]; const m = C.gather.ysmund.common[0]; S.mats[m] = C.bag.stack - 1;
  assert.match(part.foundMats(S, [m, m, m]), /^2 |^1 |^3 /); fill([m]); S.mats[m] = C.bag.stack - 1; assert.match(part.foundMats(S, [m, m, m]), /^1 .*no room for the rest/);
  fresh(); g.at('w_ys_harbour'); assert.doesNotMatch(gather().textContent, /supplies are full/); assert.deepEqual(g.errors, []);
});

test('an extra piece that does not fit is not counted as made', () => {
  fresh(); fill(['iron_bar']); delete S.mats[Object.keys(S.mats)[0]]; S.mats.iron_bar = C.bag.stack - 1; fillLast();
  part.openCraft(); part.cooked('iron_bar', 1, true, { total: 9, dc: 1, card: 'x2' });
  assert.equal(S.mats.iron_bar, C.bag.stack); assert.match(text(g), /You made Iron bar ×1/);
  function fillLast() { for (const m of Object.keys(C.mats)) { if (part.bagSlots(S) >= w.H.supplyCap(S)) break; if (!S.mats[m]) S.mats[m] = C.bag.stack; } }
});

test('How to play and the texts do not ask for a text that is not there', () => {
  let src = ''; for (const f of fs.readdirSync(path.join(ROOT, 'js'))) if (f.endsWith('.js')) src += fs.readFileSync(path.join(ROOT, 'js', f), 'utf8');
  const asked = new Set([...src.matchAll(/\bui\('(\w+)'\s*[,)]/g)].map(m => m[1]));
  assert.deepEqual([...asked].filter(k => U[k] == null), []);
});
