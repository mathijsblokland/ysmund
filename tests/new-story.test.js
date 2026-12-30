// How to begin a story of your own: npm run nieuw-verhaal (tools/newstory.mjs).
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), os = require('os');
const { spawnSync } = require('child_process');
const { game } = require('./game'), root = path.join(__dirname, '..');
const at = (g, place, scene, phase) => { g.S.place = place; g.S.time.phase = phase; g.S.cityIn = 0; g.S.pendingCity = false; g.at(scene); return g; };

test('npm run nieuw-verhaal: a story that is right from the start, and never over one that is there', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'story-')), env = Object.assign({}, process.env, { STORY_ROOT: dir }), tool = path.join(root, 'tools', 'newstory.mjs');
  try {
    fs.cpSync(path.join(root, 'data', 'story'), path.join(dir, 'data', 'story'), { recursive: true }); fs.copyFileSync(path.join(root, 'index.html'), path.join(dir, 'index.html'));
    const run = (...a) => spawnSync('node', [tool, ...a], { env, encoding: 'utf8' });
    assert.match(run('The Frozen Bell').stdout, /data\/story\/open-world\/side-quests\/frozen-bell\.js/); assert.match(run("Greta's Letter", '--bij', 'chapter-2').stdout, /chapter-2\/side-quests\/gretas-letter\.js/);
    assert.match(run('The Wrong Coffin').stderr, /bestaat al/); assert.match(run('A Bell', '--bij', 'chapter-1').stderr, /hoofdstuk 1 werkt anders/); assert.match(run().stderr, /Hoe heet het verhaal/); assert.match(run('A `bell`').stderr, /leestekens/);
    const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'); assert.equal(html.split('data/story/open-world/side-quests/frozen-bell.js').length, 2); assert.ok(html.indexOf('data/story/open-world/side-quests/frozen-bell.js') > html.indexOf('js/story.js') && html.indexOf('data/story/open-world/side-quests/frozen-bell.js') < html.indexOf('js/engine.js'));
    const { check, show } = require('../tools/storycheck/check'), { world: known, storyFiles } = require('../tools/storycheck/world'), W = known();
    for (const f of ['open-world/side-quests/frozen-bell.js', 'chapter-2/side-quests/gretas-letter.js']) { const file = 'data/story/' + f, src = fs.readFileSync(path.join(dir, file), 'utf8'), r = check(Object.assign(storyFiles(), { [file]: src }), W), mine = l => l.filter(e => e.file === file); assert.equal(show(mine(r.errors)), ''); assert.equal(show(mine(r.hints)), ''); }
    // It plays, too.
    const g = game(); g.w.eval(fs.readFileSync(path.join(dir, 'data/story/open-world/side-quests/frozen-bell.js'), 'utf8')); g.start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle(); at(g, 'ysmund', 'w_ysmund', 0);
    g.pick('What catches your eye'); g.pick('Say that you will help'); g.nextCards('+2').pick('Take a closer look'); g.settle(); g.pick('Do what you promised'); assert.equal(g.S.quests.q_bell, 'done'); assert.equal(g.S.scene, 'w_ysmund'); assert.equal(g.has('What catches your eye'), false); assert.deepEqual(g.errors, []);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
