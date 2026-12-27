// After a fall with an empty purse there is always a way on: a bed for a night of work, and a puzzle to open a market
// that shut you out. Neither is a way to earn, and a market does not open by pushing a button. Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');
const TOWNS = { ysmund: ['w_ys_kettle', 'quay', /Scrub pots/, 'w_ysmund'], greyhold: ['w_gh_inn', 'guild', /Carry coal/, 'w_greyhold'], camp: ['w_camp', 'rimeborn', /Haul ice/, 'w_camp'], saltmere: ['w_sm_tavern', 'merchants', /Gut fish/, 'w_saltmere'] };
function hero(place, setup) {
  const g = game().start({ cls: 'fighter' }).at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle();
  Object.assign(g.S, { pendingCity: false, place, gold: 0, items: {}, cityIn: 99 }); if (setup) setup(g.S); return g;
}
const button = (g, re) => g.all('#app .choice').find(b => re.test(b.textContent));

const put = (g, order) => order.forEach(x => g.q(`[data-put="${x}"]`).click());
const right = g => g.w.PEACE.fits(g.S.peace.hints)[0];
const wrong = g => { const o = [...right(g)]; [o[0], o[4]] = [o[4], o[0]]; return g.w.PEACE.fits(g.S.peace.hints).some(p => p.join() === o.join()) ? null : o; };
const shut = (place, rep) => { const g = hero(place); if (rep) g.S.rep[TOWNS[place][1]] = rep; else { g.w.H.knockedOut(g.S); g.w.H.knockedOut(g.S); } g.S.time.phase = 0; g.at(TOWNS[place][3]); return g; };

for (const [place, [inn, folk, work, hub]] of Object.entries(TOWNS)) {
  test(`${place}: two falls close the market, and only the right order opens it again, just`, () => {
    const g = shut(place); assert.equal(g.S.rep[folk], -4); const market = button(g, /Trade at/); assert.ok(market.disabled); assert.match(market.textContent, /trust/);
    button(g, /Make your peace/).click(); assert.equal(g.S.scene, 'w_peace'); assert.ok(button(g, /This is the order/).disabled); put(g, wrong(g)); const xp = g.S.xp, phase = g.S.time.phase;
    button(g, /This is the order/).click(); g.settle(); assert.equal(g.S.rep[folk], -4, 'a wrong order wins nothing'); assert.equal(g.S.scene, hub); assert.equal(g.S.time.phase, phase + 2, 'and costs half a day');
    g.S.time.phase = 1; g.at(hub); assert.ok(button(g, /Make your peace/).disabled, 'one try a day'); const old = JSON.stringify(g.S.peace.hints);
    g.S.time.day++; g.at(hub); button(g, /Make your peace/).click(); assert.notEqual(JSON.stringify(g.S.peace.hints), old, 'a new puzzle'); put(g, right(g)); button(g, /This is the order/).click(); g.settle();
    assert.equal(g.S.rep[folk], -2); assert.equal(g.w.H.tradeClosed(g.S, place), false); assert.equal(g.S.xp, xp); assert.equal(g.S.gold, 0); g.S.time.phase = 0; g.at(hub); assert.equal(button(g, /Make your peace/), undefined);
  });
  test(`${place}: work gives a bed, but no money and no trust`, () => {
    const g = hero(place, S => { S.rep[folk] = -1; S.hp = 1; }).at(inn), day = g.S.time.day; button(g, work).click(); g.settle();
    assert.equal(g.S.hp, g.w.H.maxhp(g.S)); assert.equal(g.S.time.day, day + 1); assert.equal(g.S.gold, 0); assert.equal(g.S.rep[folk], -1);
    g.S.gold = 50; g.S.rep[folk] = 0; g.at(inn); assert.equal(button(g, work), undefined, 'who can pay, pays');
  });
}

test('you can find it: under the closed market with a handshake, at the harbour in Ysmund, under Reputation and in How to play', () => {
  for (const place in TOWNS) { const g = shut(place), list = g.all('#app .choice').map(b => b.textContent), i = list.findIndex(t => /Trade at/.test(t)); assert.match(list[i + 1], /^PuzzleMake your peace/, place);
    const path = b => b.querySelector('.actbadge path').getAttribute('d'); const hand = path(button(g, /Make your peace/)); assert.match(hand, /^M11 17l2 2/);
    g.w.eval("openView('quests')"); g.q('[data-qtab="rep"]').click(); assert.equal((g.q('#app').textContent.match(/market is closed to you/g) || []).length, 1); assert.match(g.q('#app').textContent, new RegExp('Go to ' + g.w.WORLD.places[place].name)); }
  const g = shut('ysmund'); g.at('w_ys_harbour'); button(g, /Make your peace/).click(); assert.equal(g.S.scene, 'w_peace');
  const h = hero('ysmund').at('w_ys_harbour'); assert.equal(button(h, /Make your peace/), undefined, 'only when the market is closed');
  assert.match(g.w.eval("HELP.topics.find(t => t.id === 'choices').body()"), /M11 17l2 2[^]*<b>Puzzle/);
});

test('the way back is always the last choice: under the puzzle, and on every page in town', () => {
  const g = shut('ysmund'); button(g, /Make your peace/).click(); const last = () => g.all('#app .choice').map(b => b.textContent.trim());
  assert.match(last()[0], /This is the order/); assert.match(last().at(-1), /^Leave it for now/); put(g, right(g)); assert.match(last().at(-1), /^Leave it for now/);
  const C = g.w.CHAPTERS.world.scenes, back = /^(Leave it for now|Leave$|Back\b)/;
  for (const id in C) { if (!/^w_(ys|gh|sm|camp)_/.test(id) || C[id].end) continue; g.S.place = { ys: 'ysmund', gh: 'greyhold', sm: 'saltmere', ca: 'camp' }[id.slice(2, 4)]; g.at(id); const t = last(), i = t.findIndex(x => back.test(x)); if (i > -1) assert.ok(t.slice(i).every(x => back.test(x)), `${id}: ${t.join(' | ')}`); }
});

test('every puzzle has one answer, and needs every hint', () => {
  const P = game().w.PEACE; for (let i = 0; i < 200; i++) { const h = P.make(); assert.equal(P.fits(h).length, 1); assert.ok(h.length >= 4 && h.length <= 5); h.forEach(x => assert.ok(P.fits(h.filter(y => y !== x)).length > 1)); }
});

test('a name you ruined yourself takes more than one good day', () => {
  const g = shut('greyhold', -7); for (const rep of [-5, -3, -2]) { button(g, /Make your peace/).click(); put(g, right(g)); button(g, /This is the order/).click(); g.settle(); assert.equal(g.S.rep.guild, rep); g.S.time.day++; g.S.time.phase = 0; g.at('w_greyhold'); }
  assert.equal(button(g, /Make your peace/), undefined);
});

test('the puzzle waits for you: leaving it or closing the game changes nothing, and you can take things out', () => {
  let g = shut('saltmere'); button(g, /Make your peace/).click(); const hints = JSON.stringify(g.S.peace.hints); put(g, [2, 0, 4]); g.q('[data-unput="1"]').click(); assert.deepEqual([...g.S.peace.put], [2, null, 4]);
  g = game({ 0: JSON.parse(g.w.localStorage.getItem('ysmund_slot_0')) }); g.q('[data-load="0"]').click(); g.settle(); assert.equal(g.S.scene, 'w_peace'); assert.deepEqual([...g.S.peace.put], [2, null, 4]); assert.equal(JSON.stringify(g.S.peace.hints), hints);
  put(g, [1]); assert.deepEqual([...g.S.peace.put], [2, 1, 4], 'the empty place first'); button(g, /Leave it/).click(); button(g, /Make your peace/).click(); assert.equal(JSON.stringify(g.S.peace.hints), hints);
});

test('bad luck alone takes no more than the floor; a worse name you made yourself stays', () => {
  const g = hero('greyhold'); for (let i = 0; i < 6; i++) g.w.H.knockedOut(g.S); assert.equal(g.S.rep.guild, -4);
  g.S.rep.guild = -7; g.w.H.knockedOut(g.S); assert.equal(g.S.rep.guild, -7);
});

test('a hero with a free room has no need to scrub', () => { assert.equal(button(hero('ysmund', S => { S.flags.free_rooms = true; }).at('w_ys_kettle'), /Scrub pots/), undefined); });

test('chapter 1: an empty purse still gets a bed, and it costs a night like any bed', () => {
  const g = game().start({ cls: 'fighter' }); Object.assign(g.S, { hp: 1, gold: 4 }); g.at('kettle'); const day = g.S.day; button(g, /Scrub pots/).click(); g.settle();
  assert.equal(g.S.hp, g.w.H.maxhp(g.S)); assert.equal(g.S.day, day + 1); assert.equal(g.S.gold, 4); g.S.gold = 5; g.at('kettle'); assert.equal(button(g, /Scrub pots/), undefined);
});
