// Every choice shows what kind it is: an icon (story, visit, rest, crew…) or the numbered shield for tests and fights.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');
function world() {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = 200; });
  g.q('#toworld').click(); g.settle(); g.S.pendingCity = false; return g;
}
const badgeOf = (g, re) => { const b = g.all('button[data-c]').find(x => re.test(x.textContent)); assert.ok(b, 'choice ' + re); return b; };

test('choices in town get the icon and label of their kind', () => {
  const g = world(); g.at('w_ysmund');
  assert.match(badgeOf(g, /Go to the Frozen Kettle/).textContent, /Visit/);
  g.at('w_ys_kettle');
  assert.match(badgeOf(g, /Look for people to hire/).textContent, /Crew/);
  assert.match(badgeOf(g, /Join the drinking contest/).textContent, /Tavern game/);
  g.at('w_gh_inn');
  assert.match(badgeOf(g, /Take a room/).textContent, /Rest/);
  g.S.flags.craft_open = true; g.at('w_ys_kettle');
  assert.match(badgeOf(g, /Ask Greta to show you her kitchen/).textContent, /Learn/);
});

test('story and talk get the speech bubble without a label; tests keep their numbered shield', () => {
  const g = world(); g.at('w_ys_beacon');
  const k = g.w.eval('choiceKind');
  const sc = g.w.CHAPTERS.world.scenes.w_ys_kettle;
  assert.equal(k(sc.choices.find(c => c.t === 'Ask Greta what the roads are like')), '@talk');
  assert.equal(k({ t: 'Read the runes', check: ['lore', 3] }), null);
  assert.equal(k({ t: 'Charge', fight: 'road_wolves' }), null);
  g.at('w_ys_kettle');
  const talk = badgeOf(g, /Ask Greta what the roads are like/);
  assert.ok(talk.querySelector('.actbadge')); assert.equal(talk.querySelector('.lab'), null);
});

test('every choice in every chapter has a kind the badges know', () => {
  const g = world(); const k = g.w.eval('choiceKind'), known = g.w.H.kindNames();
  for (const [cid, C] of Object.entries(g.w.CHAPTERS)) { g.S.world = cid === 'world';
    for (const [id, sc] of Object.entries(C.scenes)) { g.S.scene = id;
      for (const c of sc.choices || []) { const kind = k(c); assert.ok(kind === null || known[kind], `${cid} ${id}: ${kind}`); } } }
});

test('How to play explains the badges, and the ? in the story opens it', () => {
  const g = world(); g.at('w_ysmund');
  assert.equal(g.q('.hbtn[data-help]').dataset.help, 'choices');
  g.q('.hbtn[data-help]').click();
  const t = g.q('#app').textContent;
  assert.match(t, /Reading your choices/); assert.match(t, /Tavern game/); assert.match(t, /A test/);
});
