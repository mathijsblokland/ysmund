// Lantern Night waits from day 3, with growing pressure, and begins by itself on day 15 (GAME-ISSUES BAL-02). Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

test('Lantern Night: not before day 3, restless after day 10, and on day 15 the town takes you along', () => {
  const g = game().start(), S = g.S;
  S.day = 2; g.at('town');
  assert.ok(g.all('button[data-c]').find(b => /Lantern Night/.test(b.textContent)).disabled, 'not before day 3');
  S.day = 5; g.at('town'); assert.ok(g.q('#app').textContent.includes('do not keep them waiting too long')); assert.ok(!g.all('button[data-c]').find(b => /Lantern Night/.test(b.textContent)).disabled);
  S.day = 11; g.at('town'); assert.ok(g.q('#app').textContent.includes('getting restless'));
  S.day = 14; g.at('town'); assert.ok(g.q('#app').textContent.includes('with you or without you'));
  S.day = 15; g.at('watch_a1'); g.pick('Back into town'); assert.equal(S.scene, 'lantern_called');
  g.pick('Go up to the cliff'); assert.equal(S.scene, 'lantern1');
});

test('Lantern Night on day 15: Rurik comes to find you if you know him, a Watchman if you do not', () => {
  const g = game().start(), S = g.S, text = () => g.q('#app').textContent;
  S.day = 15; S.flags.rurik = true; g.at('watch_a1'); g.pick('Back into town');
  assert.equal(S.scene, 'lantern_called'); assert.ok(text().includes('Rurik finds you')); assert.ok(!text().includes('Watchman'));
  delete S.flags.rurik; g.at('watch_a1'); g.pick('Back into town');
  assert.equal(S.scene, 'lantern_called'); assert.ok(text().includes('Watchman')); assert.ok(!text().includes('Rurik finds you'));
  // Before day 15 the square is still the square.
  S.day = 14; g.at('watch_a1'); g.pick('Back into town'); assert.equal(S.scene, 'town');
});
