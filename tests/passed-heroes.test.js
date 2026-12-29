// After chapter 1 you arrive in Greyhold; heroes whose story has ended stay on the home screen and can roam.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');
const text = g => g.q('#app').textContent.replace(/\s+/g, ' ');
const slots = g => Object.keys(g.w.localStorage).filter(k => /slot/.test(k)).sort();

test('"Set out for Greyhold" brings you to Greyhold, with the way to chapter 2 in front of you', () => {
  const g = game(undefined, { realStart: true }).start().at('farewell', S => { S.flags.outcome = 'The True Light'; });
  g.pick('Begin the journey'); assert.match(g.q('#toworld').textContent, /On to Greyhold/); g.q('#toworld').click();
  assert.match(text(g), /Two days over the pass/); g.settle();
  assert.equal(g.S.place, 'greyhold'); assert.equal(g.S.scene, 'w_greyhold'); assert.equal(g.S.time.day, 3);
  g.pick('Foreman Brann is asking for you'); assert.equal(g.S.scene, 'w_gh_seam');
  g.at('w_greyhold'); g.q('[data-nav=map]').click(); g.q('[data-sel="place:ysmund"]').click(); assert.ok(g.q('#mapgo'), 'and you can go back');
});

test('a hero whose story ends stays on the home screen, in grey, and leaves room for a new one', () => {
  const g = game().start({ name: 'Brenna' }).at('end_silence', S => { S.flags.outcome = 'The Pale Silence'; });
  assert.match(text(g), /Brenna stays on your home screen/); g.q('#restart').click();
  assert.deepEqual(slots(g), ['ysmund_slot_100']); assert.equal(g.q('[data-load]'), null); assert.ok(g.q('[data-new="0"]'));
  const b = g.q('[data-gone="100"]'); assert.match(b.textContent, /Brenna.*Passed away · The Pale Silence/); assert.ok(b.querySelector('.greyface'));
  b.click(); assert.match(text(g), /How it ended.*The Pale Silence.*The Beacon stayed dark/); g.q('#pback').click(); assert.ok(g.q('[data-gone]'));
});

test('they can roam the Rimewild, without the main story, and you find them where you left them', () => {
  const g = game().start({ name: 'Brenna' }).at('end_silence', S => { S.flags.outcome = 'The Pale Silence'; S.hp = 1; }); g.q('#restart').click();
  g.q('[data-gone]').click(); g.q('#roam').click(); assert.match(text(g), /starts walking/); g.settle();
  assert.equal(g.S.scene, 'w_ysmund'); assert.equal(g.S.hp, g.w.H.maxhp(g.S)); assert.match(text(g), /very quiet in Ysmund/);
  g.S.place = 'greyhold'; g.S.cityIn = 0; g.at('w_greyhold'); assert.equal(g.has('Foreman Brann is asking'), false); g.q('[data-nav=quests]').click(); assert.doesNotMatch(text(g), /The Hollow Below/);
  g.q('[data-nav=story]').click(); g.q('#hMenu').click(); g.q('#menuquit').click(); assert.match(g.q('[data-gone]').textContent, /Roaming/);
  g.q('[data-gone]').click(); g.q('#roam').click(); g.settle(); assert.equal(g.S.scene, 'w_greyhold');
});

test('the Cold Heart: lost in chapter 2, and Ysmund remembers chapter 1 as it was', () => {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle(); g.S.pendingCity = false; g.S.place = 'greyhold'; g.S.quests.q_hollow = 'active';
  g.at('c2_heart'); g.pick('take its light'); g.pick('Yes. Take the light'); g.q('#restart').click(); assert.match(g.q('[data-gone]').textContent, /Lost to the light · The Cold Heart/);
  g.q('[data-gone]').click(); g.q('#roam').click(); g.settle(); assert.equal(g.S.place, 'greyhold'); assert.equal(g.S.flags.outcome, 'The True Light');
});

test('a journal from before, left on such an ending, moves over too; the living are untouched', () => {
  const a = game().start({ name: 'Old' }).at('end_frostlord'), old = JSON.parse(JSON.stringify(a.S)); delete old.passed; old.slot = 1;
  const alive = JSON.parse(JSON.stringify(game().start({ name: 'Alive' }).S));
  const g = game({ 0: alive, 1: old }); assert.match(g.q('[data-load="0"]').textContent, /Alive/); assert.equal(g.q('[data-load="1"]'), null); assert.match(g.q('[data-gone]').textContent, /Old.*The Frost Lord/);
});

test('deleting: No keeps the hero and can be read, Yes removes them', () => {
  const g = game().start({ name: 'Brenna' }).at('end_silence'); g.q('#restart').click();
  g.q('[data-del]').click(); assert.ok(g.q('#dy').classList.contains('btn-paper') && g.q('#dn').classList.contains('btn-dark'), 'both can be read on parchment'); assert.equal([...g.q('#overlay').querySelectorAll('button')].at(-1).id, 'dn', 'the safe answer comes last');
  g.q('#dn').click(); assert.ok(!g.q('#overlay').classList.contains('on')); assert.ok(g.q('[data-gone]'));
  g.q('[data-del]').click(); g.q('#dy').click(); assert.equal(g.q('[data-gone]'), null); assert.deepEqual(slots(g), []);
});
