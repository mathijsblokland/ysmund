// Somebody's Egg (data/story/somebodys-egg.js), and how to begin a story of your own (npm run nieuw-verhaal).
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), os = require('os');
const { spawnSync } = require('child_process');
const { game } = require('./game'), root = path.join(__dirname, '..');
function world(setup) {
  const g = game().start({ cls: 'fighter', bg: 'hunter' }).at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = 50; });
  g.q('#toworld').click(); g.settle(); g.w.Math.random = () => 0.99;
  Object.assign(g.S, { pendingCity: false, cityIn: 0, level: 6, baseHp: 40, hp: 40 }); g.S.visited = { ysmund: 1, camp: 1, greyhold: 1, saltmere: 1 };
  g.S.stats = Object.assign(g.S.stats || {}, { journeys: 5 }); if (setup) setup(g.S); return g;
}
const at = (g, place, scene, phase) => { g.S.place = place; g.S.time.phase = phase; g.S.cityIn = 0; g.S.pendingCity = false; g.at(scene); return g; };
const text = g => g.q('#app').textContent.replace(/\s+/g, ' '), off = (g, t) => g.all('button[data-c]').find(b => b.textContent.includes(t)).disabled;
const total = g => { let x = g.S.xp; for (let l = 6; l < g.S.level; l++) x += g.w.RULES.xpToNext(l); return x; };
// With an egg in your hood, and then with somebody at your feet.
const egg = setup => { const g = at(world(setup), 'camp', 'w_camp', 0); g.pick('Seven children'); g.pick('Put the egg in your hood'); return g; };
const chick = (setup, name = 'Call it Pudding') => { const g = egg(setup); g.S.time.day += 2; at(g, 'greyhold', 'w_greyhold', 0).pick('Your hood is moving'); g.pick(name); return at(g, 'ysmund', 'w_ys_harbour', 0); };

test("Somebody's Egg: who gets to carry it, and when it hatches", () => {
  let g = at(world(S => { S.stats.journeys = 1; }), 'camp', 'w_camp', 0); assert.equal(g.has('Seven children'), false, 'not when you have just set out');
  g = at(world(), 'camp', 'w_camp', 3); assert.equal(g.has('Seven children'), false, 'children sleep at night');
  g = at(world(), 'camp', 'w_camp', 0); g.pick('Seven children'); g.pick('Ask why nobody has eaten it'); assert.equal(g.S.scene, 'st_egg'); g.pick('Put the egg in your hood'); assert.equal(g.S.quests.q_auk, 'active');
  for (const [place, hub] of [['camp', 'w_camp'], ['ysmund', 'w_ysmund'], ['greyhold', 'w_greyhold'], ['saltmere', 'w_saltmere']]) { assert.equal(at(g, place, hub, 0).has('Your hood is moving'), false, 'two days first'); }
  at(g, 'ysmund', 'w_ys_harbour', 0); assert.equal(g.has('to the edge of the quay'), false); at(g, 'ysmund', 'w_ys_kettle', 0).pick('Ask Greta how to keep an egg warm');
  g.S.time.day += 2; for (const [place, hub] of [['camp', 'w_camp'], ['ysmund', 'w_ysmund'], ['greyhold', 'w_greyhold'], ['saltmere', 'w_saltmere']]) assert.ok(at(g, place, hub, 0).has('Your hood is moving'), hub);
  g.pick('Your hood is moving'); assert.match(text(g), /ready for anything/); g.pick('I am not giving you a name'); assert.equal(g.S.flags.auk_name, 'Not Now'); assert.equal(g.has('Your hood is moving'), false);
  assert.ok(at(g, 'ysmund', 'w_ys_harbour', 0).has('Take Not Now to the edge')); assert.ok(off(at(g, 'ysmund', 'w_ys_harbour', 3), 'Take Not Now'), 'by day'); assert.deepEqual(g.errors, []);
});

test("Somebody's Egg: jump, throw a cod, or a place by the stove", () => {
  const tell = g => { at(g, 'camp', 'w_camp', 0).pick('Tell the children'); assert.equal(at(g, 'camp', 'w_camp', 0).has('Tell the children'), false); assert.deepEqual(g.errors, []); };
  const fair = (g, x0, end) => { const d = total(g) - x0; assert.ok(d >= 8 && d <= 34, `${end}: ${d} xp`); assert.equal(g.S.flags.auk_end, end); assert.equal(g.S.quests.q_auk, 'done'); };
  let g = chick(), glass = g.w.H.mat(g.S, 'sea_glass'), x0 = total(g); g.pick('Take Pudding to the edge'); g.pick('Give it a small push'); assert.match(text(g), /standing behind you/); g.pick('Take off your boots'); fair(g, x0, 'jump');
  assert.ok(g.S.conditions.frostbitten); assert.equal(g.w.H.mat(g.S, 'sea_glass'), glass + 1); assert.match(text(g), /forty black coats/); g.pick('Back to the harbour'); assert.match(text(g), /forgotten your coat/); tell(g);
  g = chick(S => { S.items.frostward_charm = 1; }); g.pick('Take Pudding'); const jump = g.w.CHAPTERS.world.scenes.st_edge.choices.find(c => c.id === 'jump-in'); assert.doesNotMatch(jump.txt(g.S), /Frostbitten/); g.pick('Take off your boots'); assert.ok(!g.S.conditions.frostbitten);
  g = chick(S => { S.mats = { cod: 2 }; }, 'Call it Commander'); x0 = total(g); g.pick('Take Commander'); g.nextCards('+2').pick('Throw a cod'); g.settle(); fair(g, x0, 'fish'); assert.equal(g.w.H.mat(g.S, 'cod'), 1); assert.match(text(g), /tailor/); tell(g);
  // It does not work: there is always another way.
  g = chick(S => { S.mats = { cod: 1 }; }); x0 = total(g); g.pick('Take Pudding'); g.nextCards('miss').pick('Throw a cod'); g.settle(); assert.equal(g.S.scene, 'st_edge'); assert.equal(g.w.H.mat(g.S, 'cod'), 0); assert.ok(g.has('Take off your boots'));
  g.pick('Not everybody has to jump'); fair(g, x0, 'stove'); assert.ok(g.S.items.fish_stew); g.pick('Back to the taproom'); assert.match(text(g), /very round stands behind the stove/); tell(g);
});

test('npm run nieuw-verhaal: a story that is right from the start, and never over one that is there', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'story-')), env = Object.assign({}, process.env, { STORY_ROOT: dir }), tool = path.join(root, 'tools', 'newstory.mjs');
  try {
    fs.cpSync(path.join(root, 'data', 'story'), path.join(dir, 'data', 'story'), { recursive: true }); fs.copyFileSync(path.join(root, 'index.html'), path.join(dir, 'index.html'));
    const run = (...a) => spawnSync('node', [tool, ...a], { env, encoding: 'utf8' });
    assert.match(run('The Frozen Bell').stdout, /data\/story\/frozen-bell\.js/); assert.match(run("Greta's Letter").stdout, /gretas-letter\.js/);
    assert.match(run('The Wrong Coffin').stderr, /bestaat al/); assert.match(run().stderr, /Hoe heet het verhaal/); assert.match(run('A `bell`').stderr, /leestekens/);
    const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'); assert.equal(html.split('data/story/frozen-bell.js').length, 2); assert.ok(html.indexOf('data/story/frozen-bell.js') > html.indexOf('js/story.js') && html.indexOf('data/story/frozen-bell.js') < html.indexOf('js/engine.js'));
    const { check, show } = require('../tools/storycheck/check'), { world: known, storyFiles } = require('../tools/storycheck/world'), W = known();
    for (const f of ['frozen-bell.js', 'gretas-letter.js']) { const file = 'data/story/' + f, src = fs.readFileSync(path.join(dir, file), 'utf8'), r = check(Object.assign(storyFiles(), { [file]: src }), W), mine = l => l.filter(e => e.file === file); assert.equal(show(mine(r.errors)), ''); assert.equal(show(mine(r.hints)), ''); }
    // It plays, too.
    const g = game(); g.w.eval(fs.readFileSync(path.join(dir, 'data/story/frozen-bell.js'), 'utf8')); g.start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle(); at(g, 'ysmund', 'w_ysmund', 0);
    g.pick('What catches your eye'); g.pick('Say that you will help'); g.nextCards('+2').pick('Take a closer look'); g.settle(); g.pick('Do what you promised'); assert.equal(g.S.quests.q_bell, 'done'); assert.equal(g.S.scene, 'w_ysmund'); assert.equal(g.has('What catches your eye'), false); assert.deepEqual(g.errors, []);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
