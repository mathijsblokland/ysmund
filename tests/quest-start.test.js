// The golden mark on a choice that starts a quest, and the picture of your class in the skill tree.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game, css } = require('./game');
function world() {
  const g = game().start({ cls: 'rogue' }).at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = 200; });
  g.q('#toworld').click(); g.settle(); g.S.pendingCity = false; return g;
}
const button = (g, re) => { const b = g.all('button[data-c]').find(x => re.test(x.textContent)); assert.ok(b, 'choice ' + re); return b; };

test('a choice that starts a quest has the mark, until you have the quest', () => {
  const g = world(); g.at('w_ys_kettle');
  assert.match(button(g, /empty chair/).textContent, /New quest/);
  g.pick('empty chair');
  assert.match(button(g, /whose chair/).textContent, /New quest/);
  g.pick('whose chair'); g.at('w_ys_kettle');
  assert.ok(!g.has('New quest'));
});

test('a test that starts a quest keeps its numbered shield and says both', () => {
  const g = world(); g.at('st_bill');
  const b = button(g, /real one/);
  assert.match(b.textContent, /Persuasion · New quest/); assert.ok(b.querySelector('.shield'));
});

// A new story: mark the choice with starts, or put the quest here when it should be a surprise.
const SURPRISE = ['q_ilvi', 'q_leak', 'q_ruin'];
const CHAPTER = ['q_hollow', 'q_crown'];               // these have the mark of a new chapter
test('every quest in the game has a marked start, except the surprises', () => {
  const g = world(), marked = new Set();
  const known = new Set(Object.values(g.w.CHAPTERS).flatMap(C => Object.keys(C.quests || {})));
  for (const C of Object.values(g.w.CHAPTERS)) for (const sc of Object.values(C.scenes)) for (const c of sc.choices || []) {
    if (c.starts) { assert.ok(known.has(c.starts), c.starts + ' does not exist'); marked.add(c.starts); }
    for (const fx of [c.fx, c.ok && c.ok.fx, c.fail && c.fail.fx]) {
      // In code, or in the words of a story file.
      const said = fx && g.w.STORY_LANGUAGE.told(fx), m = said ? /"quest":\{[^}]*"(\w+)":"active"/.exec(JSON.stringify(said.x) || '') : /H\.quest\(S, '(\w+)', 'active'\)/.exec(String(fx || ''));
      if (m && !SURPRISE.includes(m[1])) assert.equal(c.starts, m[1], String(c.t));
    }
  }
  for (const id of known) assert.equal(marked.has(id), !SURPRISE.includes(id) && !CHAPTER.includes(id), id);
});

test('the picture of every class fits inside the stone in the skill tree, with room around it', async t => {
  let sharp; try { sharp = require('sharp'); } catch (e) { return t.skip('sharp is not installed'); }
  const fit = game().w.H.coreFit(), W = +/\.tcore\.pic\{[^}]*width:(\d+)px/.exec(css)[1], edge = (W - 8 - 8) / Math.SQRT2;    // the box, and the inner line of the stone: |x| + |y| = edge
  for (const cls of Object.keys(fit)) {
    const { data, info } = await sharp(require('path').join(__dirname, '..', 'images', `class_${cls}.webp`)).resize(200, 200, { fit: 'contain', background: '#0000' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const px = W * fit[cls] / 100 / 200; let far = 0;
    for (let y = 0; y < 200; y++) for (let x = 0; x < 200; x++) if (data[(y * 200 + x) * info.channels + 3] > 60) far = Math.max(far, (Math.abs(x - 99.5) + Math.abs(y - 99.5)) * px);
    const room = (edge - far) / Math.SQRT2;
    assert.ok(room >= 6, `${cls}: ${room.toFixed(1)} px of room`); assert.ok(room <= 13, `${cls} is too small: ${room.toFixed(1)}`);
  }
});

// The ? in the journal opens the page about quests, and every page of How to play can be opened.
test('How to play knows the quest mark, and the journal opens the page about quests', () => {
  const g = world(); g.q('[data-nav=quests]').click();
  assert.equal(g.q('.hbtn[data-help]').dataset.help, 'quests');
  g.q('.hbtn[data-help]').click(); assert.match(g.q('#app').textContent, /golden badge with New quest/);
});

test('the skill tree shows the picture of your class, or its icon without one', () => {
  const g = world();
  g.q('[data-nav=skills]').click();
  assert.match(g.q('.tcore img').getAttribute('src'), /class_rogue/);
  g.w.IMAGES.class_rogue = ''; g.q('[data-nav=story]').click(); g.q('[data-nav=skills]').click();
  assert.equal(g.q('.tcore img'), null); assert.ok(g.q('.tcore svg'));
});
