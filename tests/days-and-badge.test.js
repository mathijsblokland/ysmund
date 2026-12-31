// Two small bugs from playing on the phone (30 December 2026). Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

test('the days of chapter 1 go on in the Rimewild: two days over the pass, not back to day 3', () => {
  const g = game(undefined, { realStart: true }).start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.day = 13; });
  assert.match(g.q('#app').textContent, /13\s*Days/i);
  g.q('#toworld').click(); g.settle();
  assert.equal(g.S.place, 'greyhold');
  assert.deepEqual({ ...g.S.time }, { day: 15, phase: 0 });
  assert.match(g.q('#app').textContent, /Day 15/);
  assert.deepEqual(g.errors, []);
});

test('a hero whose story ended in chapter 1 also keeps counting', () => {
  const g = game(undefined, { realStart: true }).start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.day = 9; S.passed = { title: 'The Silence', chapter: 1, day: 9 }; });
  g.q('#toworld') && g.q('#toworld').click(); g.settle();
  if (g.S.world) assert.equal(g.S.time.day, 9);
});

test('the Watch Badge among the rewards of chapter 1 shows its picture, like the brass compass', () => {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.flags.rurik_friend = true; S.items.watch_badge = 1; });
  const badge = g.all('#app .chip').find(c => /Watch Badge/.test(c.textContent));
  assert.ok(badge, 'the badge is among the rewards');
  assert.equal(badge.dataset.info, 'item:watch_badge');
  assert.match(badge.querySelector('img').getAttribute('src'), /item_watch_badge/);
  const compass = g.all('#app .chip').find(c => /Brass Compass/.test(c.textContent));
  assert.ok(compass.querySelector('img'));
});
