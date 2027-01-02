// Reputation in the Quest Journal: the list, the pale mark where you stood, why it moved, and the sheet per faction
// (data/reputation.js). And the two ways to win the Watch again and again: a night watch and the reaver bounty.
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

test('reputation: the list shows why a standing moved, and a sheet says what wins and costs them', () => {
  const g = game().start().at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle();
  const S = g.S, H = g.w.H;
  for (const f of g.w.RULES.factions) S.rep[f] = 0;
  S.repPart = {}; S.repGrudge = {}; S.repLog = []; S.place = 'ysmund'; S.time.phase = 1;

  // A night on the walls: a good turn with the Watch, remembered with the choice you made.
  g.at('w_ys_watch'); g.nextCards('+2').pick('Stand a night watch on the walls');
  assert.equal(S.rep.watch, 1);
  const e = S.repLog.find(x => x.f === 'watch'); assert.ok(e, 'the change is in the log');
  assert.equal(e.w, 'Stand a night watch on the walls'); assert.equal(e.from, 0); assert.equal(e.to, 1);
  g.at('w_ys_watch'); const again = [...g.w.document.querySelectorAll('#app .choice')].find(b => /night watch/.test(b.textContent));
  assert.ok(!again || again.disabled, 'not every night');

  // Reavers you beat on the road: Hedda pays for each of them.
  S.flags.reaver_bounty = 3; const gold = S.gold;
  g.at('w_ys_watch'); g.pick('Claim the bounty on road reavers');
  assert.equal(S.gold, gold + 12); assert.equal(S.flags.reaver_bounty, undefined); assert.equal(S.rep.watch, 2);
  assert.match(S.lastFind, /\+12 crowns/);

  // The rival noticed: a Quay line with the reason.
  assert.ok(S.rep.quay < 0); assert.ok(S.repLog.some(x => x.f === 'quay' && x.k === 'rival' && x.w === 'watch'));

  // The journal: each faction a card you can tap, with a pale mark and the reason.
  g.w.document.querySelector('[data-nav=quests]').click(); g.q('[data-qtab=rep]').click();
  const row = g.q('[data-rep=watch]'); assert.ok(row, 'a card per faction');
  assert.ok(row.querySelector('.repwas'), 'where you stood a few days ago'); assert.ok(row.querySelector('.reptrail.up'));
  assert.match(row.textContent, /Warmer:/);
  assert.match(g.q('[data-rep=quay]').textContent, /Colder:\s*you grew closer to The Ysmund Watch/);

  // The sheet: the same sheet as elsewhere, with a close button.
  row.click(); const sh = g.q('.csheet'); assert.ok(sh && g.q('.repsheet'));
  const t = sh.textContent.replace(/\s+/g, ' ');
  assert.match(t, /Wins them.*Stand a night watch on the walls/);
  assert.match(t, /Costs you.*Growing closer to The Sunken Quay.*A theft that is noticed/);
  assert.match(t, /all they can, for now/, 'nothing more to win at Friendly'); assert.match(t, /Lately.*Claim the bounty on road reavers · today.*Stand a night watch on the walls · yesterday/);
  assert.doesNotMatch(t, /\d+ crowns|\+\d/, 'no numbers on the sheet');
  g.q('#shx').click(); assert.equal(g.q('.csheet'), null);
});

test('every sheet in the game has a close button', () => {
  const g = game().start();
  const html = g.w.sheet({ label: 'x', body: '<p>hi</p>' });
  assert.match(html, /id="shx"/); assert.match(html, /id="shclose"/);
});
