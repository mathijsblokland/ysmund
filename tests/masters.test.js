// The masters in the towns: crowns for ordinary lessons, a favour for the finest. Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

const button = (g, text) => [...g.w.document.querySelectorAll('#app .choice')].find(b => b.textContent.includes(text));

test('the smith in Greyhold teaches for crowns once you are good enough, and the finest for a favour', () => {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle();
  const S = g.S; S.place = 'greyhold'; S.flags.craft_open = true;
  g.at('w_gh_forge'); g.pick('Ask the smith what she teaches'); assert.equal(S.scene, 'w_gh_master');
  // Too new at the anvil: the lesson waits, whatever you have in your purse.
  S.gold = 200; S.craftXp = {}; g.at('w_gh_master');
  assert.ok(button(g, 'Learn Balanced Sword').disabled, 'locked without craft');
  // Good enough: the lesson costs crowns.
  S.craftXp = { smithing: 1e6 }; g.at('w_gh_master'); g.pick('Learn Balanced Sword');
  assert.ok(S.recipes['balanced_sword']); assert.equal(S.gold, 140); assert.ok(!g.has('Learn Balanced Sword'));
  // The favour: three steel bars of your own.
  assert.ok(button(g, 'Bring her three steel bars').disabled, 'locked without the bars');
  S.mats = Object.assign({}, S.mats, { steel_bar: 3 }); g.at('w_gh_master'); g.pick('Bring her three steel bars');
  assert.ok(S.recipes['masters_toolkit']); assert.equal(S.mats.steel_bar || 0, 0);
  // The recipes that used to be sold loose in the market are with the masters now.
  S.gold = 100; S.craftXp = { cooking: 1e6, alchemy: 1e6 }; S.place = 'ysmund'; g.at('w_ys_greta_kitchen'); g.pick('Learn Mulled Spiced Wine'); assert.ok(S.recipes['mulled_wine']);
  S.place = 'saltmere'; g.at('w_sm_infirmary'); if (!S.recipes['healing_draught']) { g.pick('Learn Healing Draught'); assert.ok(S.recipes['healing_draught']); }
  g.at('w_sm_market'); assert.ok(!g.has('Buy the recipe'), 'no loose recipes in the market');
});

test('every master can be reached from the place where they live', () => {
  const g = game(), C = g.w.CHAPTERS.world.scenes;
  for (const [home, master] of [['w_gh_forge', 'w_gh_master'], ['w_ys_kettle', 'w_ys_greta_kitchen'], ['w_camp_fire', 'w_camp_bowyer'], ['w_sm_abbey', 'w_sm_infirmary'], ['w_sm_abbey', 'w_sm_stones']]) {
    assert.ok(C[home].choices.some(c => c.go === master), `${home} leads to ${master}`);
    assert.ok(C[master].choices.some(c => c.go === home && !c.show && !c.need), `${master} has a way back`);
  }
});
