// A picture is one <img> for as long as the game is open; and blows are visible, the last one included.
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game.js');
const fight = () => { const g = game().start(); g.w.H.startFight('wolves'); g.settle(); g.at(g.S.scene); g.S.fight.enemies.forEach(e => { e.hp = e.max = 30; }); g.S.hp = 60; return g; };
const pics = g => g.all('#app .foeart img');
const strike = (g, card) => { g.S.pile = [card, card, card]; g.q('[data-f="0"]').click(); g.q('#flipcard').click(); g.q('#ckgo').click(); };

test('fight, test card, fight: the same enemy pictures come back', () => {
  const g = fight(), was = pics(g); assert.equal(was.length, 3);
  strike(g, '+2'); const now = pics(g);
  assert.equal(now.length, 3); now.forEach(i => assert.ok(was.includes(i)));
  assert.equal(new Set(now).size, 3); assert.deepEqual(g.errors, []);
});
test('to every tab and back: the same picture above the story', () => {
  const g = game().start().at('harbour'), art = g.q('#sceneart img'); assert.ok(art);
  for (const t of ['quests', 'hero', 'skills', 'deck']) { g.q(`[data-nav=${t}]`).click(); g.q('[data-nav=story]').click(); assert.ok(g.q('#sceneart img') === art, t); }
});
test('walking to another place and back: the picture of the first place is still the same one', () => {
  const g = game().start().at('harbour'), art = g.q('#sceneart img');
  g.at('kettle'); assert.notEqual(g.q('#sceneart img'), art); assert.match(g.q('#sceneart img').getAttribute('src'), /kettle/);
  g.at('harbour'); assert.ok(g.q('#sceneart img') === art);
});
test('back from a tab you are where you left the story', () => {
  const g = game().start().at('harbour'); g.q('#scroll').scrollTop = 90;
  g.q('[data-nav=quests]').click(); g.q('[data-nav=story]').click(); assert.equal(g.q('#scroll').scrollTop, 90);
});
test('a blow shows a red edge and the damage on the enemy; a miss says so', () => {
  let g = fight(); strike(g, '+2');
  const foe = g.q('.foe.struck'); assert.ok(foe); assert.ok(foe.querySelector('.hitring')); assert.match(foe.querySelector('.dmgpop').textContent, /^−\d+$/);
  g = fight(); strike(g, 'miss'); assert.equal(g.q('.foe.struck'), null); assert.match(g.q('.dmgpop.miss').textContent, /Miss/);
});
test('the last blow is shown before the victory, and leaving at that moment does not lock the fight', () => {
  const g = fight(); const wait = []; g.w.setTimeout = f => { wait.push(f); return wait.length; };
  g.S.fight.enemies.forEach((e, i) => { e.hp = i ? 0 : 1; });
  strike(g, '+2');
  assert.ok(!/Infinity/.test(g.q('.acts').textContent)); assert.ok(g.S.fight); assert.ok(g.q('.foe.struck.falls .dmgpop')); assert.equal(g.q('#repgo'), null);
  const saved = JSON.parse(JSON.stringify(g.S));
  g.q('[data-nav=hero]').click(); wait.splice(0).forEach(f => f()); assert.equal(g.q('#repgo'), null, 'no jump while you look at another tab');
  g.q('[data-nav=story]').click(); assert.ok(g.q('#repgo'), 'then the victory');
  const r = game({ 0: saved }); r.q('[data-load="0"]').click(); assert.ok(r.q('#repgo'), 'and after closing the game');
});
