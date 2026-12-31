// Games at the inns (js/tavern.js, data/story/open-world/places/inn-games.js): the drinking contest at the Frozen Kettle.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');
function kettle(o) {
  const g = game().start(o).at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = 100; });
  g.q('#toworld').click(); g.settle(); g.S.pendingCity = false; g.at('w_ys_kettle'); return g;
}
const text = g => g.q('#app').textContent.replace(/\s+/g, ' ');
const cont = g => { for (let i = 0; i < 4 && !g.q('[data-c]'); i++) { const b = g.q('#app button'); if (!b) break; b.click(); g.settle(); } };
const sit = g => { g.pick('Join the drinking contest'); g.pick('Put down'); };
const lose = g => { g.S.pile = ['miss']; g.S.needShuffle = false; g.pick('Drink'); cont(g); };

test('the drinking contest: the stake goes on the table, and doubles every game', () => {
  const g = kettle(); sit(g);
  assert.equal(g.S.gold, 95); assert.equal(g.S.drink.rivalSk, 1); assert.match(text(g), /At stake: 10 crowns/);
  lose(g); g.pick('Double the stake (10 crowns)'); g.pick('Put down 10 crowns'); assert.equal(g.S.gold, 85); assert.equal(g.S.drink.rivalSk, 2);
  lose(g); g.pick('Double the stake (20 crowns)'); g.pick('Put down 20 crowns'); assert.equal(g.S.gold, 65);
});

test('you win when the rival cannot finish: both stakes, a win in the stats, and you are tipsy all the same', () => {
  const g = kettle(); sit(g); g.w.TAVERN.rivalDrinks = () => false; g.S.pile = ['+2']; g.S.needShuffle = false; g.pick('Drink'); cont(g);
  assert.equal(g.S.scene, 'w_drink_end'); assert.equal(g.S.gold, 105); assert.equal(g.S.stats.drinkWins, 1);
  assert.ok(g.S.conditions.tipsy); g.pick('Back to the bar'); assert.ok(g.q('.drunkrim'), 'the haze stays when you leave the table');
  g.q('[data-nav=hero]').click(); assert.ok(g.q('.drunkrim')); assert.match(text(g), /Tipsy/); assert.match(text(g), /Everyone is your friend/);
});

test('every mug and every game closes in further; the third game ends on the floor, and a hangover of two days', () => {
  const g = kettle(); g.w.TAVERN.rivalDrinks = () => true; let last = 0; const haze = () => +(g.q('.drunkrim') ? g.q('.drunkrim').dataset.haze : 0);
  sit(g); for (let i = 0; i < 2; i++) { g.S.pile = ['x2']; g.S.needShuffle = false; g.pick('Drink'); cont(g); assert.ok(haze() > last, 'mug ' + i); last = haze(); }
  lose(g); g.pick('Double the stake'); g.pick('Put down'); lose(g); assert.ok(haze() > last, 'second game'); last = haze(); assert.ok(g.S.conditions.drunk && !g.S.conditions.tipsy);
  g.pick('Double the stake'); g.pick('Put down'); lose(g); assert.ok(haze() > last, 'third game'); assert.ok(!g.has('Back to the bar') && !g.has('Double'));
  const day = g.S.time.day; g.S.pile = ['miss']; g.S.needShuffle = false; g.pick('Try to stand up'); cont(g);
  assert.equal(g.S.scene, 'w_drink_out'); g.q('#wake').click(); g.settle(); assert.equal(g.S.scene, 'w_drink_morning');
  assert.equal(g.S.time.day, day + 1); assert.ok(g.S.conditions.hungover && !g.S.conditions.drunk); assert.ok(g.q('.screen.fx-hangover .drunkrim'));
  g.w.H.passTime(g.S, 4); assert.ok(g.reload().S.conditions.hungover, 'the next day too'); g.w.H.passTime(g.S, 4); assert.ok(!g.reload().S.conditions.hungover, 'then it is over');
});

test('you wake up, also when the night brought news: that waits until the morning', () => {
  const g = kettle();
  g.w.IMAGES.scene_blackout = 'images/title.webp';
  g.at('w_drink_out', S => { S.drinks = 9; S.notes = ['<p>The night was not free.</p>']; });
  assert.ok(g.q('.blackout #wake') && g.q('.blackout .darkart img'), 'a picture over the whole page'); assert.equal(g.S.notes.length, 1);
  g.q('#wake').click(); assert.equal(g.S.scene, 'w_drink_morning'); assert.ok(!g.q('.blackout')); assert.match(text(g), /The night was not free/); g.settle();
  assert.match(text(g), /9 mugs/); g.pick('Get up, slowly'); assert.equal(g.S.scene, 'w_ys_kettle'); assert.deepEqual(g.errors, []);
});

test('stay on your feet after the third game: no lost night, but drunk for two days', () => {
  const g = kettle(); sit(g); lose(g); g.pick('Double the stake'); g.pick('Put down'); lose(g); g.pick('Double the stake'); g.pick('Put down'); lose(g);
  const day = g.S.time.day; g.S.pile = ['x2']; g.S.needShuffle = false; g.pick('Try to stand up'); cont(g);
  assert.equal(g.S.scene, 'w_ys_kettle'); assert.equal(g.S.time.day, day); assert.ok(g.S.conditions.drunk);
  g.w.H.passTime(g.S, 8); assert.ok(g.reload().S.conditions.drunk); g.w.H.passTime(g.S, 4); assert.ok(!g.reload().S.conditions.drunk);
});

test('one evening a week in every inn, and no xp', () => {
  const g = kettle(), xp = g.S.xp; sit(g); lose(g); g.pick('Back to the bar');
  g.w.H.passTime(g.S, 4); g.at('w_ys_kettle'); g.pick('Join the drinking contest');
  assert.ok(g.all('button[data-c]').find(b => /Put down/.test(b.textContent)).disabled, 'tomorrow is too soon'); assert.match(text(g), /closed to you until day/);
  g.w.H.passTime(g.S, 24); g.at('w_ys_kettle'); g.pick('Join the drinking contest'); g.pick('Put down 5 crowns'); assert.equal(g.S.scene, 'w_drink_round'); assert.equal(g.S.xp, xp);
});

test('a Rimeborn holds their drink better', () => {
  const g = kettle({ race: 'rimeborn' }); sit(g);
  const c = g.w.CHAPTERS.world.scenes.w_drink_round.choices[0];
  assert.equal(c.bonus(g.S), 1);
});

function inn(place, scene, o) {
  const g = game().start(o).at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = 100; });
  g.q('#toworld').click(); g.settle(); g.S.pendingCity = false; g.S.place = place; g.at(scene); return g;
}
const card = (g, c) => { g.S.pile = [c]; g.S.needShuffle = false; };

test("Goblin's Eye: three throws, you choose the ring; the eye is never made easier", () => {
  const g = inn('greyhold', 'w_gh_inn', { cls: 'ranger' }); g.pick("Play Goblin's Eye at the back"); g.pick('Put down 5 crowns');
  g.w.TAVERN.rivalCard = () => false;
  const eye = g.all('button[data-c]').find(b => /goblin's eye/.test(b.textContent));
  assert.match(eye.textContent, /vs 7/, 'the eye keeps 7');
  card(g, '+2'); g.pick('Aim for the outer ring (worth 1)'); cont(g);
  card(g, '+2'); g.pick('Aim for the inner ring (worth 2)'); cont(g);
  card(g, 'miss'); g.pick("Aim for the goblin's eye (worth 4)"); cont(g);
  assert.equal(g.S.scene, 'w_game_end'); assert.equal(g.S.gold, 105); assert.match(text(g), /\+5 crowns/);
});

const dice = (g, ...n) => { let i = 0; g.w.Math.random = () => (n[i++ % n.length] - 0.5) / 6; };
test("Dragon's Dice: a bet, the first die, then the second; a changed bet pays less", () => {
  let g = inn('saltmere', 'w_sm_tavern'); assert.equal(g.all('button[data-c]').filter(b => /dice/i.test(b.textContent)).length, 1, 'one dice game, not two');
  g.pick("Sit down at the Dragon's Dice table"); g.pick('Put down 5 crowns'); dice(g, 4, 1);
  g.pick('Bet on low (2 to 6)'); assert.match(text(g), /first die stops on 4/); g.pick('Let it roll'); cont(g); assert.equal(g.S.gold, 105);
  g.pick('Double the stake (10 crowns)'); g.pick('Put down 10 crowns'); dice(g, 1, 2); g.pick('Bet on high'); card(g, 'x2'); g.pick('Read the spin'); cont(g); dice(g, 2); g.pick('Change to low'); cont(g);
  assert.equal(g.S.gold, 105 - 10 + 15);
});

test("Dragon's Dice: a loaded die pays double, once an evening; caught, it costs the stake, goodwill and the table", () => {
  let g = inn('saltmere', 'w_sm_tavern'); g.S.skills.deceit = 5; g.pick("Sit down at the Dragon's Dice table"); g.pick('Put down 5 crowns');
  card(g, 'x2'); g.pick('Swap in a loaded die'); cont(g); assert.equal(g.S.gold, 105); g.pick('Double the stake'); g.pick('Put down'); assert.ok(!g.has('Swap in a loaded die'));
  g = inn('saltmere', 'w_sm_tavern'); const rep = g.S.rep.merchants || 0; g.pick("Sit down at the Dragon's Dice table"); g.pick('Put down 5 crowns');
  card(g, 'miss'); g.pick('Swap in a loaded die'); cont(g);
  assert.equal(g.S.gold, 95); assert.equal(g.S.rep.merchants, rep - 1); assert.ok(!g.has('Double the stake'));
});

test('the dice are a gamble: the house wins in the long run, however you bet', () => {
  const B = game().w.TAVERN.dice, p = f => { let n = 0; for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) n += f(a, b) ? 1 : 0; return n / 36; };
  for (const k in B.pays) assert.ok(p(B.wins[k]) * B.pays[k] < 1, k);
  let read = 0; for (let a = 1; a < 7; a++) read += Math.max(...['low', 'high'].map(k => [1, 2, 3, 4, 5, 6].filter(b => B.wins[k](a, b)).length / 6)) / 6; assert.ok(read * B.changed <= 1.001, 'also when you read the first die');
});

test('arm wrestling: best of three, and a stare that loosens their grip', () => {
  const g = inn('camp', 'w_camp_fire', { cls: 'fighter' }); g.pick('Arm-wrestle a hunter'); g.pick('Put down 5 crowns');
  card(g, '+2'); g.pick('Stare them down first'); cont(g);
  assert.equal(g.S.game.grip, -1);
  card(g, '+2'); g.pick('Wrestle'); cont(g); card(g, 'miss'); g.pick('Wrestle'); cont(g); card(g, '+2'); g.pick('Wrestle'); cont(g);
  assert.equal(g.S.scene, 'w_game_end'); assert.equal(g.S.gold, 105); assert.equal(g.S.stats.tavernWins, 1);
});

test('sleeping it off: a bed always takes you to a new morning, also when it is morning already, and says how long your head hurts', () => {
  const g = kettle(), lie = t => g.all('#app .choice').find(b => b.textContent.includes(t)).click();   // without clicking the outcome away
  g.S.time = { day: 5, phase: 0 }; g.w.H.addTimed(g.S, 'hungover', 1); g.at('w_ys_kettle');
  lie('Take a room until tomorrow morning (5 crowns)'); assert.match(text(g), /Your head still hurts: −1 on every check today\. Tomorrow it is over/); g.settle();
  assert.deepEqual({ ...g.S.time }, { day: 6, phase: 0 }); assert.equal(g.S.gold, 95);
  lie('Take a room until tomorrow morning'); assert.doesNotMatch(text(g), /still hurts/); g.settle(); assert.equal(g.S.time.day, 7); assert.ok(!g.S.conditions.hungover, 'slept off');
  g.S.time = { day: 9, phase: 2 }; g.w.H.addTimed(g.S, 'drunk', 2); g.at('w_ys_kettle'); lie('Take a room until morning (5 crowns)');
  assert.match(text(g), /still a little drunk: −1 on every check until the end of day 11/); assert.deepEqual({ ...g.S.time }, { day: 10, phase: 0 });
});

test('every bed on the coast works while you are drunk or hungover, morning or evening', () => {
  const beds = { w_ys_kettle: ['ysmund', /Take a room/], w_camp: ['camp', /Sleep by the fire/], w_gh_inn: ['greyhold', /Take a room/], w_sm_tavern: ['saltmere', /Take a room/] };
  for (const [scene, [place, re]] of Object.entries(beds)) for (const phase of [0, 2]) for (const c of ['drunk', 'hungover']) {
    const g = kettle(); g.S.place = place; g.S.rep.rimeborn = 1; g.S.time = { day: 5, phase }; g.w.H.addTimed(g.S, c, 1); g.at(scene);
    if (!g.all('#app .choice').some(b => re.test(b.textContent))) { const s = Object.keys(g.w.CHAPTERS.world.scenes).find(k => k !== scene && /camp/.test(k) && g.w.CHAPTERS.world.scenes[k].choices.some && g.w.CHAPTERS.world.scenes[k].choices.some(x => re.test(typeof x.t === 'function' ? x.t(g.S) : x.t))); g.at(s); }
    const b = g.all('#app .choice').find(x => re.test(x.textContent)); assert.ok(b && !b.disabled, scene); b.click(); g.settle();
    assert.deepEqual({ ...g.S.time }, { day: 6, phase: 0 }, `${scene} ${phase} ${c}`);
  }
});

test('words of the rules in a story: they say something, and the check knows a typing error', () => {
  const { check } = require('../tools/storycheck/check'), { world, storyFiles } = require('../tools/storycheck/world'), files = storyFiles(), W = world(), f = 'data/story/open-world/places/inn-games.js';
  const wrong = (a, b, re) => { assert.ok(files[f].includes(a), a); const e = check(Object.assign({}, files, { [f]: files[f].replace(a, b) }), W).errors; assert.ok(e.some(x => x.file === f && re.test(x.text)), JSON.stringify(e.slice(0, 2))); };
  wrong('{game.rival} shrugs', '{game.rivall} shrugs', /\{game\.rivall\} ken ik niet/); wrong("show: 'game.on and not game.read'", "show: 'game.on and not game.red'", /game\.red/);
  wrong("price: 'game.stake'", "price: 'game.steak'", /game\.steak/); wrong("level: 'game.grip_level'", "level: 'game.grip'+'x'", /./); wrong("do: 'bet low'", "do: 'bett low'", /De code "bett"/);
});
