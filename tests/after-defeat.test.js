// After a fall with an empty purse there is always a way on: a bed, and a way to win back a market that shut you out.
// Defeat stays a setback, and the work is no way to earn. Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');
const TOWNS = { ysmund: ['w_ys_kettle', 'quay', /Scrub pots/, 'w_ysmund'], greyhold: ['w_gh_inn', 'guild', /Carry coal/, 'w_greyhold'], camp: ['w_camp', 'rimeborn', /Haul ice/, 'w_camp'], saltmere: ['w_sm_tavern', 'merchants', /Gut fish/, 'w_saltmere'] };
function hero(place, setup) {
  const g = game().start({ cls: 'fighter' }).at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle();
  Object.assign(g.S, { pendingCity: false, place, gold: 0, items: {}, cityIn: 99 }); if (setup) setup(g.S); return g;
}
const button = (g, re) => g.all('#app .choice').find(b => re.test(b.textContent));

for (const [place, [inn, folk, work, hub]] of Object.entries(TOWNS)) {
  test(`${place}: two falls close the market, and work at the place you wake up opens it again`, () => {
    const g = hero(place); g.w.H.knockedOut(g.S); g.w.H.knockedOut(g.S); assert.equal(g.w.H.tradeClosed(g.S, place), true, 'a fall still costs you');
    g.S.time.phase = 0; g.at(hub); const market = button(g, /^\s*(?!Walk).*Trade at/); assert.ok(market.disabled); assert.match(market.textContent, /trust you/);
    let nights = 0; while (g.w.H.illFavoured(g.S, place)) { g.S.hp = 1; g.S.time.phase = nights % 2 ? 0 : 3; const day = g.S.time.day, max = g.w.H.maxhp(g.S); g.at(inn); button(g, work).click(); g.settle(); nights++; assert.equal(g.w.H.tradeClosed(g.S, place), nights < 2, 'two nights open the market'); assert.equal(g.S.time.day, day + 1); assert.ok(g.S.hp >= max, 'rested'); assert.equal(g.S.gold, 0, 'it pays nothing'); assert.ok(nights < 9); }
    assert.equal(nights, 4); assert.equal(g.S.rep[folk], 0, 'no better than a stranger'); assert.equal(g.w.H.tradeClosed(g.S, place), false);
    Object.assign(g.S, { gold: 50 }); g.at(inn); assert.equal(button(g, work), undefined, 'who can pay and is welcome, pays');
  });
}

test('bad luck alone takes no more than the floor; a worse name you made yourself stays', () => {
  const g = hero('greyhold'); for (let i = 0; i < 6; i++) g.w.H.knockedOut(g.S); assert.equal(g.S.rep.guild, -4);
  g.S.rep.guild = -7; g.w.H.knockedOut(g.S); assert.equal(g.S.rep.guild, -7);
});

test('a hero with a free room has no need to scrub, unless the harbour is cross', () => {
  const g = hero('ysmund', S => { S.flags.free_rooms = true; }).at('w_ys_kettle'); assert.equal(button(g, /Scrub pots/), undefined);
  g.S.rep.quay = -1; g.at('w_ys_kettle'); assert.ok(button(g, /Scrub pots/));
});

test('chapter 1: an empty purse still gets a bed, and it costs a night like any bed', () => {
  const g = game().start({ cls: 'fighter' }); Object.assign(g.S, { hp: 1, gold: 4 }); g.at('kettle'); const day = g.S.day; button(g, /Scrub pots/).click(); g.settle();
  assert.equal(g.S.hp, g.w.H.maxhp(g.S)); assert.equal(g.S.day, day + 1); assert.equal(g.S.gold, 4); g.S.gold = 5; g.at('kettle'); assert.equal(button(g, /Scrub pots/), undefined);
});
