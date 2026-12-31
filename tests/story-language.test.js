// The language of the story files (js/story.js) and the check that reads them (npm run verhaalcontrole).
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const { game } = require('./game'), { check, show } = require('../tools/storycheck/check'), { world, storyFiles } = require('../tools/storycheck/world');
const NAME = 'data/story/lost-glove.js', SOURCE = fs.readFileSync(path.join(__dirname, 'story-examples', 'lost-glove.js'), 'utf8'), copy = o => JSON.parse(JSON.stringify(o));
const BUN = fs.readFileSync(path.join(__dirname, 'story-examples', 'warm-bun.js'), 'utf8');
const COAT = fs.readFileSync(path.join(__dirname, 'story-examples', 'warm-coat.js'), 'utf8');
const HAT = fs.readFileSync(path.join(__dirname, 'story-examples', 'warm-hat.js'), 'utf8');
const SCARF = fs.readFileSync(path.join(__dirname, 'story-examples', 'warm-scarf.js'), 'utf8');
// A hero in the open world, in a game that has the example story in it.
function hero(setup) {
  const g = game(); g.w.eval(SOURCE); g.w.eval(SCARF); g.start({ name: 'Wren', cls: 'fighter', bg: 'hunter' }).at('chapter_end', S => { S.flags.outcome = 'The True Light'; }); g.q('#toworld').click(); g.settle();
  Object.assign(g.S, { place: 'ysmund', gold: 20, pendingCity: false, visited: { ysmund: 1 } }); g.S.time = { day: 3, phase: 1 }; if (setup) setup(g.S); g.at('w_ysmund'); return g;
}
const L = game().w.STORY_LANGUAGE;

test('conditions', () => {
  const g = hero(S => { Object.assign(S.flags, { a: true, end: 'up', n: 2, light: 'The True Light', later: 5 }); S.quests = { q_x: 'active', q_y: 'done' }; S.items = { firepot: 2 }; S.perks.push('velvet_purse'); S.rep.watch = 2; S.stats.journeys = 4; S.crew = [{ id: 'rurik', role: 'guard' }, { id: 'h1', role: 'cook', away: { back: 9 } }]; });
  const yes = ['flag.a', 'not flag.b', 'flag.a and not flag.b', 'flag.b or flag.a', 'flag.b and flag.a or flag.a', 'not (flag.a and flag.b)', 'flag.end is up', 'flag.end is not gone', 'flag.n is 2', 'flag.b is 0', 'flag.n >= 2', 'flag.light is "The True Light"',
    'quest.q_x is active', 'quest.q_y is done', 'quest.q_x is started', 'quest.q_z is not started', 'quest.q_y is not active', 'item.firepot', 'item.firepot >= 2', 'not item.smokebomb', 'learned.velvet_purse', 'rep.watch >= 1', 'gold >= 20', 'gold < 21', 'journeys >= 3', 'day is 3', 'day < flag.later', 'day >= flag.b', 'flag.n > flag.b',
    'midday', 'not night', 'time >= midday', 'time < evening', 'class is fighter', 'background is hunter', 'place is ysmund', 'rurik in crew', 'cook in crew', 'not cook is here', 'guard is here', 'crew is here', 'number of [flag.a, flag.b, item.firepot] >= 2', 'number of [flag.a, flag.b] is 1', 'chapter 3 exists', 'always', 'not never'];
  for (const t of yes) { assert.equal(L.condition(t)(g.S), true, t); assert.equal(L.condition(`not (${t})`)(g.S), false, t); }
});

test('a condition that is wrong is refused, never guessed', () => {
  for (const [t, code] of [['flag.a && flag.b', 'sign'], ['flag.a || flag.b', 'sign'], ['!flag.a', 'sign'], ["flag.a is 'up'", 'sign'], ['flag.a = up', 'sign'], ['flag.a and', 'unfinished'], ['flag.a is', 'unfinished'], ['', 'no-condition'], ['(flag.a', 'expected'], ['flag.a flag.b', 'left-over'], ['flag.end is The True Light', 'left-over'], ['glod >= 5', 'word'], ['flags.a', 'word'], ['coffin_open', 'word'], ['quest.q_x', 'quest-is'], ['gold', 'compare'], ['class', 'compare'], ['gold is many', 'number'], ['quest.q_x >= 2', 'no-number'], ['and flag.a', 'place'], ['number of [flag.a] >=', 'unfinished']])
    assert.throws(() => L.condition(t), e => e.code === code || assert.fail(`${t}: ${e.code}`), t);
});

test('texts: marks, paragraphs, pieces and what is filled in', () => {
  const g = hero(), page = x => L.page(x)(g.S), S = g.S; S.flags.a = true; S.name = 'Wren <b>';
  assert.equal(page(['One **two** *three*\n     four.', { if: 'flag.a', text: 'Yes.' }, { if: 'flag.b', text: 'No.' }]), '<p>One <b>two</b> <i>three</i> four.</p><p>Yes.</p>');
  assert.equal(page([[{ if: 'flag.b', text: 'No.', else: 'Else.' }, 'And more.']]), '<p>Else. And more.</p>'); assert.equal(page([{ if: 'flag.a', text: ['One.', 'Two.'] }]), '<p>One.</p><p>Two.</p>');
  const f = x => L.line(x)(S); assert.equal(f({ first: [{ if: 'flag.b', text: 'b' }, { if: 'flag.a', text: 'a' }, 'rest'] }), 'a'); assert.equal(f({ first: [{ if: 'flag.b', text: 'b' }, 'rest'] }), 'rest');
  assert.doesNotMatch(f('{name}'), /<b>/, 'the name of a hero is never code'); assert.equal(L.words('Leave'), 'Leave', 'a text that never changes stays a string');
  for (const [t, code] of [['a *b', 'stars'], ['a <b>b</b>', 'html'], ['{nmae}', 'slot'], ['{price}', 'slot'], [5, 'text']]) assert.throws(() => L.line(t), e => e.code === code, String(t));
});

test('numbers and effects', () => {
  const g = hero(), S = g.S, does = x => { const T = g.w.JSON.parse(JSON.stringify(S)); L.effect.call(null, x); g.w.STORY_LANGUAGE.effect(x)(T); return T; }; Object.assign(S.flags, { a: true, n: 2 }); S.hp = 5;
  assert.equal(L.amount([{ if: 'flag.a', is: 2 }, { if: 'flag.b', is: 9 }, 1])(S), 3);
  assert.equal(does({ gold: 5 }).gold, 25); assert.equal(does({ gold: -50 }).gold, 0, 'never below zero'); assert.equal(does({ gold: { if: 'flag.a', is: 30, else: 20 } }).gold, 50);
  assert.equal(does({ health: -9 }).hp, 1, 'losing health never kills'); assert.equal(does({ health: 'full' }).hp, g.w.H.maxhp(S));
  const T = does({ flag: { a: false, end: 'up', n: { add: 1 }, m: { add: 1 } } }).flags; assert.deepEqual([T.a, T.end, T.n, T.m], [undefined, 'up', 3, 1]); assert.equal(does({ flag: ['x', 'y'] }).flags.y, true);
  assert.equal(does({ item: { firepot: 2 } }).items.firepot, (S.items.firepot || 0) + 2); assert.equal(does({ rep: { watch: -1 } }).rep.watch, S.rep.watch - 1);
  assert.equal(does([{ gold: 1 }, { if: 'flag.b', gold: 10, else: { gold: 2 } }]).gold, 23); assert.equal(does({ time: 'next morning' }).time.day, 4);
  for (const [x, code] of [[{ glod: 5 }, 'effect'], [{ gold: '5' }, 'number'], [{ do: 'nothing-like-it' }, 'do'], [{ time: 'later' }, 'time'], [5, 'effect-value']]) assert.throws(() => g.w.STORY_LANGUAGE.effect(x), e => e.code === code);
});

test('a story file can be played: from the town, through the test, to the end of the task', () => {
  const g = hero(); assert.ok(g.has('Something red lies in the snow')); const last = g.choices(); g.pick('Something red'); assert.match(last[last.length - 1], /road|travel/i, 'the way out still stands last');
  assert.equal(g.S.quests.q_glove, 'active'); assert.match(g.q('#app').textContent, /frozen stiff\. You look round/); assert.ok(!g.has('Mend it'));
  g.nextCards('miss'); g.pick('Dig it out'); assert.equal(g.S.flags.glove_torn, true); assert.ok(g.has('Mend it (10 crowns)')); const gold = g.S.gold; g.S.rep.watch = 0; g.at('sx_glove'); g.pick('Mend it'); assert.equal(g.S.gold, gold - 10 + 1); assert.equal(g.S.flags.glove_care, 1);
  g.pick('Give it back'); assert.equal(g.S.quests.q_glove, 'done'); assert.equal(g.S.scene, 'w_ys_kettle'); assert.equal(g.S.mem['sx_glove#give-it-back'], 1); assert.deepEqual(g.errors, []);
  const poor = hero(S => { S.quests = { q_glove: 'active' }; Object.assign(S.flags, { glove_found: true, glove_torn: true }); S.gold = 3; }); poor.at('sx_glove'); const b = poor.all('#app .choice').find(x => /Mend it/.test(x.textContent)); assert.ok(b.disabled); assert.match(b.textContent, /Needs 10 crowns/);
});

test('materials come and go: { salt: 2 } and { salt: -1 }', () => {
  const g = hero(), f = x => g.w.STORY_LANGUAGE.effect(x)(g.S); f({ material: { salt: 2 } }); f({ material: { salt: -1 } }); assert.equal(g.w.H.mat(g.S, 'salt'), 1); f({ material: { salt: -5 } }); assert.equal(g.w.H.mat(g.S, 'salt'), 0, 'never below nothing');
});

test('names of your own, a fight, a line in the town, days and "the first that fits"', () => {
  const g = hero(S => { S.items = { miners_pie: 1 }; S.hp = 5; }), page = () => g.q('#app').textContent;
  assert.doesNotMatch(page(), /scarf hangs/); g.pick('Give a stranger a scarf'); assert.match(page(), /belongs to a stranger/); assert.equal(g.w.CHAPTERS.world.scenes.sx_scarf.art(g.S), 'scene_harbour');
  g.pick('Share your pie'); assert.ok(!g.S.items.miners_pie); assert.equal(g.S.time.phase, 3); assert.equal(g.S.hp, g.w.H.maxhp(g.S)); assert.ok(g.S.conditions.well_fed); assert.equal(g.S.flags.scarf_day, 5);
  g.at('sx_scarf'); assert.match(page(), /belongs to Old Berit/); assert.equal(g.w.CHAPTERS.world.scenes.sx_scarf.art(g.S), 'scene_ysmund_square'); assert.match(page(), /On day 5/); assert.ok(!g.has('Share your'));
  g.S.time = { day: 5, phase: 1 }; g.at('sx_scarf'); g.pick('Come back later'); assert.match(page(), /A scarf hangs over the well/);
  const e = g.w.CHAPTERS.world.encounters.sx_moths; assert.equal(e.win, 'w_ysmund'); e.winFx(g.S); assert.equal(g.S.flags.scarf_safe, true); assert.deepEqual(g.errors, []);
  const both = hero(S => { S.items = { fish_stew: 1, miners_pie: 1 }; }); both.at('sx_scarf'); both.pick('Share your stew'); assert.ok(!both.S.items.fish_stew); assert.equal(both.S.items.miners_pie, 1, 'only the first that fits');
});

test('an event: drawn from its deck, only when it fits, and then on to where you were going', () => {
  const g = hero(), C = g.w.CHAPTERS.world, H = g.w.H, S = g.S, ev = C.scenes.ev_moths; assert.ok(C.decks.road.includes('ev_moths')); assert.equal(ev.starts, true); assert.equal(ev.req(S), false);
  S.decks.road = ['ev_moths']; const other = H.drawEvent(S, 'road', 'w_ysmund'); assert.ok(other && other !== 'ev_moths', 'nothing left that can happen now: the others are shuffled in again'); assert.ok(S.decks.road.includes('ev_moths')); S.decks.road = ['ev_moths']; S.flags.scarf_red = true; assert.equal(H.drawEvent(S, 'road', 'w_ys_kettle'), 'ev_moths'); assert.deepEqual([...S.decks.road], []);
  g.at('ev_moths'); S.after = 'w_ys_kettle'; S.hp = 9; g.pick('Wave them off'); assert.equal(S.hp, 7); assert.equal(S.scene, 'w_ys_kettle'); assert.deepEqual([...S.decks.road], ['ev_moths'], 'it can come again');
  assert.equal(C.encounters.sx_road_moths.win(S), 'w_ys_kettle'); S.after = null; assert.equal(C.encounters.sx_road_moths.win(S), 'w_ysmund');
  g.at('ev_moths'); S.hp = 1; g.pick('Wave them off'); assert.equal(S.scene, 'ko', 'damage can knock you down');
  const one = game().start(), c1 = one.w.CHAPTERS[1]; assert.equal(c1.deal.city.length, 14); assert.equal(c1.deal.road.length, 10); assert.deepEqual([...one.S.decks.road].sort(), [...c1.deal.road].sort()); assert.equal(c1.decks, undefined, 'chapter 1 deals each event once');
});

test('a chapter: shared choices, places in a scene, a bet, a shop, tasks that stay open, days and nights', () => {
  const g = game(); g.w.eval(BUN); g.start({ cls: 'fighter' }); const C = g.w.CHAPTERS[1], S = g.S, ids = s => C.scenes[s].choices.map(c => c.id || c.badge), page = () => g.q('#app').textContent;
  assert.deepEqual([...ids('kettle').slice(0, 2)], ['smell-bun', 'finish-bun']); assert.deepEqual([...ids('kettle').slice(-2)], ['to-bakery', 'leave']); assert.deepEqual([...ids('harbour').slice(-3)], ['smell-bun', 'finish-bun', 'leave']);
  assert.ok(C.clues.includes('bun_smell') && C.clues.includes('rurik')); assert.equal(C.echoes.at(-1).when(S), false);
  S.act = 1; S.quests = { q_bun: 'active', q_lies: 'active', q_compass: 'done' }; S.pendingCity = false; g.at('town'); g.pick('Go to the Frozen Kettle'); assert.match(page(), /It smells of buns/); assert.equal(S.flags.bun_seen, true); g.pick('Smell the bun'); assert.equal(S.scene, 'kettle', '@here'); assert.equal(C.echoes.at(-1).when(S), true);
  const start = C.encounters.sb_baker.start(S); assert.equal(start.dmg, 2); assert.deepEqual([...start.log], ['A bun hits him.']); assert.equal(C.encounters.sb_baker.boss, true);
  S.gold = 20; S.nights = 0; S.pendingCity = false; g.pick('Go to the bakery'); assert.match(page(), /6 nights, 20 crowns\. Open: Lies's Debt, The Warm Bun\.\s*So many tasks/); S.items.firepot = 1; g.at('sb_bakery'); assert.match(page(), /Open: Lies's Debt\./); assert.doesNotMatch(page(), /So many/);
  assert.ok(g.has('Bet 3 crowns')); g.nextCards('+2'); g.pick('Bet 3 crowns'); assert.equal(S.gold, 23); g.at('sb_bakery'); assert.ok(g.has('Bet 6 crowns')); g.pick('Buy and sell at the bar'); assert.equal(S.scene, 'sb_bakery_shop');
  g.at('sb_bakery'); const day = S.day; g.pick('Sleep in the flour'); assert.equal(S.act, 2); assert.equal(S.nights, 1); assert.equal(S.day, day + 1); assert.equal(S.scene, 'square', '@town in act 2');
  S.pendingCity = true; S.cityEv = null; assert.match(C.scenes.sb_bakery.redirect(S), /^ev_/); assert.equal(S.pendingCity, false); assert.equal(S.after, 'sb_bakery'); S.flags.bakery_closed = true; assert.equal(C.scenes.sb_bakery.redirect(S), 'sb_end'); assert.deepEqual(g.errors, []);
});

test('the open world: a town, hiring, gathering, the cart, the crew and a task that finishes itself', () => {
  const g = hero(S => { S.place = 'camp'; }), w = g.w, S = g.S; w.eval(HAT); const C = w.CHAPTERS.world, s = C.scenes.sh_square, c = id => s.choices.find(x => x.id === id), page = () => g.q('#app').textContent;
  assert.equal(s.art(S), C.scenes.w_camp.art); assert.equal(s.open, s.enter); delete S.visited.camp; s.enter(S); assert.equal(S.visited.camp, 1); S.pendingCity = true; assert.equal(s.redirect(S), undefined); assert.ok(S.cityIn >= 1, 'an event waits until you have looked round');
  S.flags.parted = { rurik: 'fell' }; S.pendingCity = false; S.cityIn = 0; g.at('sh_square'); assert.match(page(), /A red one/); assert.equal(g.all('#app ul li b')[0].textContent, 'red'); assert.match(page(), /His hat hangs here/); assert.match(page(), /You know this place/); assert.ok(!g.has('Ask Rurik'));
  assert.equal(s.choices[0].t, 'Look for people to hire'); s.choices[0].fx(S); assert.equal(S.hireBack, 'sh_square'); assert.ok(g.has('Sleep until morning'));
  const pick = c('gather_camp'); assert.equal(pick.t(S), 'Pick hats (3 of 3 left this week)'); assert.equal(pick.bonus(S), 0); S.flags.hat_seen = true; assert.equal(pick.bonus(S), 2); for (let i = 0; i < 3; i++) pick.fail.fx(S); assert.equal(pick.need(S), false); assert.match(pick.needTxt(S), /^The hats are gone\. Again on day 8/);
  g.pick('Break it'); assert.equal(w.H.cartDamaged(S), true); assert.equal(S.sore.hats, 1); assert.ok('lost_cargo' in S.flags); g.pick('Repair it'); assert.equal(w.H.cartDamaged(S), false); g.pick('Buy a mule'); assert.equal(S.cart.kind, 'mule_cart');
  S.flags.parted = {}; g.at('sh_square'); g.pick('Ask Rurik'); assert.ok(S.crew.some(m => m.id === 'rurik'));
  assert.equal(C.clueQuest.hat_smell, 'q_hat'); const gold = S.gold; C.quests.q_hat.done(S); assert.equal(S.gold, gold + 4); assert.equal(C.quests.q_hat.doneText, 'You have a hat.'); C.scenes.w_ys_watch.enter(S); assert.equal(S.flags.hat_seen, true); assert.deepEqual(g.errors, []);
});

test('a chapter in the open world: conditions with a name, the main card, somebody who does not come back', () => {
  const g = hero(S => { S.crew = [{ id: 'lies', role: 'trader', name: 'Lies' }, { id: 'rurik', role: 'guard', name: 'Rurik' }]; }), w = g.w, S = g.S; w.eval(COAT); const C = w.CHAPTERS.world, s = C.scenes.sk_coat, page = () => g.q('#app').textContent;
  assert.throws(() => w.STORY_LANGUAGE.condition('coat_fits'), e => e.code === 'word', 'a fact belongs to its own story'); assert.equal(C.quests.q_coat.steps[0][1](S), false);
  g.at('sk_coat'); assert.match(page(), /Rurik cheers\. Lies laughs\./); assert.doesNotMatch(page(), /It fits/); assert.equal(g.choices().filter(t => /Try it/.test(t)).length, 1);
  g.pick('Try it'); assert.match(page(), /It fits/); assert.equal(C.quests.q_coat.steps[0][1](S), true); const mine = C.mainStages.slice(-2); assert.equal(mine[0].when(S), true); assert.equal(mine[0].quest.title, 'Find a coat'); assert.equal(mine[1].quest, null);
  s.choices[0].fx(S); assert.equal(S.flags.old_coat, 2); assert.equal(C.clueQuest.coat_smell, 'q_coat'); assert.equal(C.clueQuest.coat_label, undefined); assert.ok(C.clues.includes('coat_label'));
  assert.ok(g.has('Let Rurik hold it, not Lies')); g.pick('Let Rurik'); assert.deepEqual(S.crew.map(m => m.id), ['lies']); assert.equal(S.flags.parted.rurik, 'fell'); assert.equal(S.flags.coat_lost, 'Rurik'); assert.equal(s.choices[2].txt(S), 'Rurik is gone.');
  S.flags.coat_end = "The Sheep's Gift"; assert.equal(C.quests.q_coat.text(S), "A coat: The Sheep's Gift", 'the journal makes its own texts safe'); assert.equal(C.encounters.sk_moths.title, 'The Moths'); assert.equal(w.H.written(9), true); assert.equal(w.H.written(8), false);
  S.lastPatched = 'watch'; assert.match(C.scenes.wv_sk_wind.choices[0].txt(S), /^The Ysmund Watch would know/); const old = { flags: {}, quests: {}, decks: { coast: [] } }; for (let i = 0; i < 2; i++) C.migrate.forEach(f => f(old)); assert.equal(old.decks.coast.filter(x => x === 'wv_sk_wind').length, 1, 'a hero from before gets the event, once');
  S.flags.coat_end = 'Warm'; g.pick('Finish'); const done = S.chapters.find(c => c.title === 'The Coat'); assert.equal(done.stars, 4); assert.equal(done.outcome, 'Warm'); assert.deepEqual(g.errors, []);
});

// ---------- the check ----------
const W = world(), among = (name, src) => { const r = check(Object.assign({}, storyFiles(), { [name]: src }), W), mine = l => l.filter(e => e.file === name); return { errors: mine(r.errors), hints: mine(r.hints), stories: r.stories }; }, run = src => among(NAME, src), change = (a, b) => { assert.ok(SOURCE.includes(a), a); return SOURCE.replace(a, () => b); };
test('the check: the example is right, and so is every story in the game', () => { const r = run(SOURCE); assert.equal(show(r.errors), ''); assert.equal(r.stories, Object.keys(storyFiles()).length + 1); const all = check(storyFiles(), W); assert.equal(show(all.errors), '', 'npm run verhaalcontrole'); });

test('the check: every mistake gives the file, the line, the scene and the choice, in plain words', () => {
  const cases = [
    ["show: 'not flag.glove_found',", "show: 'not flag.glove_fuond',", 'keuze "dig-it-out"', /De vlag "glove_fuond" wordt nergens gezet\. Bedoelde je "glove_found"/],
    ["show: 'flag.glove_torn',", "show: 'flag.glove_torn && night',", 'keuze "buy-thread"', /Schrijf "and"/],
    ["show: 'flag.glove_torn',", "show: 'glove_torn',", 'keuze "buy-thread"', /Een vlag schrijf je als flag\.glove_torn/],
    ["go: 'sx_glove' },", "go: 'sx_glvoe' },", 'keuze "dig-it-out"', /De scène "sx_glvoe" bestaat niet\. Bedoelde je "sx_glove"/],
    ["art: 'scene_ysmund_square'", "art: 'scene_ysmund_sqare'", 'sx_glove', /Het beeld "scene_ysmund_sqare" bestaat niet.*Bedoelde je "scene_ysmund_square"/],
    ["skill: 'survival'", "skill: 'survivel'", 'keuze "dig-it-out"', /De ability "survivel" bestaat niet\. Bedoelde je "survival"/],
    ["{ id: 'sell-it',\n", '{\n', 'keuze 4', /"id" mist/],
    ["id: 'sell-it'", "id: 'give-it-back'", 'keuze "give-it-back"', /staat twee keer/],
    ["title: 'Leave it'", "titel: 'Leave it'", 'keuze "leave"', /"titel" ken ik hier niet\. Bedoelde je "title"/],
    ["text: 'Two crowns for one glove.'", "text: S => 'Two crowns'", 'keuze "sell-it"', /"text" mag geen code zijn/],
    ["'Two crowns for one glove.'", "'Two *crowns for one glove.'", 'keuze "sell-it"', /De sterretjes kloppen niet/],
    ["effect: { gold: 2,", "effect: { glod: 2,", 'keuze "sell-it"', /Het effect "glod" ken ik niet.*Bedoelde je "gold"/],
    ["item: 'fish_stew'", "item: 'fish_stw'", 'keuze "give-it-back"', /Het voorwerp "fish_stw" bestaat niet\. Bedoelde je "fish_stew"/],
    ["failure: { text: 'You tear a finger.', effect: { flag: ['glove_found', 'glove_torn'], health: -3 }, xp: 1, go: 'sx_glove' } },", "failure: { text: 'You tear a finger.', effect: { flag: 'glove_torn' }, xp: 1 } },", 'keuze "dig-it-out"', /Waar kom je na "failure"/],
    ["quest: { q_glove: 'done' }, item", "quest: { q_golve: 'done' }, item", 'keuze "give-it-back"', /De taak "q_golve" bestaat niet\. Bedoelde je "q_glove"/],
    ["w_ysmund: [", "w_ysmnud: [", 'addTo w_ysmnud', /De scène "w_ysmnud" bestaat niet\. Bedoelde je "w_ysmund"/],
    ["done: 'quest.q_glove is done'", "done: 'quest.q_glove'", 'taak', /is active/],
    ["level: 2,", "level: 9,", 'keuze "dig-it-out"', /van 1 tot 6/],
    ["id: 'lost-glove'", "id: 'found-glove'", '', /moet found-glove\.js heten/]
  ];
  for (const [a, b, at, text] of cases) { const src = change(a, b), r = run(src), hit = r.errors.find(e => text.test(e.text)); assert.ok(hit, `${b}\n${show(r.errors) || 'no error at all'}`); assert.equal(hit.file, NAME); assert.ok(hit.at.endsWith(at), `${b}: ${hit.at}`);
    const line = SOURCE.slice(0, SOURCE.indexOf(a)).split('\n').length; assert.ok(Math.abs(hit.line - line) <= 6, `${b}: line ${hit.line}, not ${line}`); }
  const comma = run(change("title: 'Dig it out',", "title: 'Dig it out'")); assert.equal(comma.errors.length, 1); assert.match(comma.errors[0].text, /niet te lezen.*komma/); assert.ok(comma.errors[0].line > 40);
  assert.match(run('const x = 1;').errors[0].text, /geen STORY/); assert.match(run("STORY({ id: 'lost-glove', scenes: { a: S } });").errors[0].text, /"S" is hier niet bekend/);
});

test('the check: names, fights and lines in a town', () => {
  const file = 'data/story/warm-scarf.js', run2 = src => among(file, src); assert.equal(show(run2(SCARF).errors), '');
  for (const [a, b, text] of [["to {owner}.", "to {onwer}.", /onwer/], ["fight: 'sx_moths'", "fight: 'sx_moth'", /Bedoelde je "sx_moths"/], ["['frost_wolf']", "['frost_wolff']", /De vijand "frost_wolff" bestaat niet\. Bedoelde je "frost_wolf"/], ["else: 'scene_harbour'", "else: 'scene_harbuor'", /Het beeld "scene_harbuor" bestaat niet/],
    ["{ fish_stew: -1 }", "{ fish_stw: -1 }", /Het voorwerp "fish_stw" bestaat niet/], ["text: 'stew' }", "txet: 'stew' }", /"txet" kan niet in een stukje van "dish"/], ["win: { go: 'w_ysmund'", "win: { go: 'w_ysmnud'", /De scène "w_ysmnud" bestaat niet/], ["{ well_fed: 3 }", "{ wel_fed: 3 }", /wel_fed/],
    ["deck: 'road',", "deck: 'raod',", /De stapel "raod" bestaat niet\. Bedoelde je "road"/], ["{ road: 'ev_moths' }", "{ road: 'ev_mots' }", /De scène "ev_mots" bestaat niet/]]) {
    assert.ok(SCARF.includes(a), a); const r = run2(SCARF.replace(a, () => b)); assert.ok(r.errors.some(e => text.test(e.text)), `${b}\n${show(r.errors) || 'no error at all'}`); }
});

test('the check: the words of a chapter', () => {
  const file = 'data/story/warm-bun.js', run3 = src => check(Object.assign({}, storyFiles(), { [file]: src }), W); assert.equal(show(run3(BUN.replace("'flag.never_set'", "'flag.bun_seen'")).errors), '');
  for (const [a, b, text] of [["{ use: 'buns' }", "{ use: 'bun' }", /Er staat geen "bun" in shared\. Bedoelde je "buns"/], ["before: 'leave'", "before: 'leav'", /geen keuze met de id "leav"\. Bedoelde je "leave"/], ["shop: 'greta1'", "shop: 'greta'+'x'", /De winkel "gretax" bestaat niet/], ["at: 'first'", "at: 'top'", /'first' of 'last'/],
    ["'{nights_left} nights", "'{nights_lft} nights", /nights_lft/], ["'flag.never_set'", "'flag.never_set'", /De vlag "never_set" wordt nergens gezet/], ["go: '@town' },", "go: '@twon' },", /"@twon" bestaat niet/], ["later: 'item.firepot'", "later: 'item.firept'", /Het voorwerp "firept" bestaat niet/]]) {
    assert.ok(BUN.includes(a), a); const r = run3(BUN.replace(a, () => b)); assert.ok(r.errors.some(e => text.test(e.text)), `${b}\n${show(r.errors) || 'no error at all'}`); }
});

test('the check: the words of the open world', () => {
  const file = 'data/story/warm-hat.js', run4 = src => check(Object.assign({}, storyFiles(), { [file]: src }), W); assert.equal(show(run4(HAT).errors), '');
  for (const [a, b, text] of [["service: 'hire'", "service: 'hier'", /De dienst "hier" bestaat niet\. Bedoelde je "hire"/], ["town: 'camp'", "town: 'camq'", /De plaats "camq" bestaat niet/], ["'market.camp'", "'market.kamp'", /De plaats "kamp" bestaat niet/], ["cart: 'mule_cart'", "cart: 'mule'", /Bij cart kan/], ["found: 'A hat tree!', ", '', /"found" mist/],
    ["skill: 'survival'", "skill: 'survivel'", /De ability "survivel"/], ["id: 'gather_camp'", "id: 'pick-hats'", /gather_ en de plaats/], ["'A blue one'", "'A *blue one'", /sterretjes/]]) { assert.ok(HAT.includes(a), a); const r = run4(HAT.replace(a, () => b)); assert.ok(r.errors.some(e => text.test(e.text)), `${b}\n${show(r.errors) || 'no error at all'}`); }
});

test('the check: the words of a chapter in the open world', () => {
  const file = 'data/story/warm-coat.js'; assert.equal(show(among(file, COAT).errors), '');
  for (const [a, b, text] of [["show: 'coat_ok'", "show: 'coat_okk'", /Het woord "coat_okk" ken ik niet\. Bedoelde je "coat_ok"/], ["coat_ok: 'flag.coat >= 1'", "coat_ok: 'flag.coat >> 1'", /coat|>/], ["card: false", "card: true", /"title" mist/], ["title: 'Try it', show: 'not coat_ok'", "title: 'Try again', show: 'not coat_ok'", /staat twee keer/], ["{cheer}", "{cheers}", /cheers/]]) {
    assert.ok(COAT.includes(a), a); const r = among(file, COAT.replace(a, () => b)); assert.ok(r.errors.some(e => text.test(e.text)), `${b}\n${show(r.errors) || 'no error at all'}`); }
});

test('the check: a story is only data, never code', () => {
  const file = 'data/story/warm-coat.js', put = (a, b) => { assert.ok(COAT.includes(a), a); return among(file, COAT.replace(a, () => b)).errors; };
  for (const [a, b] of [["number: 2,", "number: 1 + 1,"], ["'The Coat'", "'The Coat'.trim()"], ["text: 'A cold wind.'", "text: ['A cold', 'wind'].join(' ')"], ["text: 'A cold wind.'", "text: `A ${'cold'} wind.`"], ["['frost_wolf']", "[...['frost_wolf']]"], ["repeat: true, text:", "['repeat']: true, text:"], ['STORY({', 'const x = 5;\nSTORY({']]) {
    const e = put(a, b); assert.ok(e.some(x => /Hier staat code/.test(x.text) && x.line === COAT.slice(0, COAT.indexOf(a)).split('\n').length), `${b}\n${show(e) || 'no error at all'}`); }
  assert.ok(put("text: 'A cold wind.'", "text: S => 'Wind'").some(e => /geen code zijn|Hier staat code/.test(e.text)));
});

test('the whole story stands in story files: what is left in code are the rules of the game', () => {
  const w = game().w, own = new Set(w.STORIES.flatMap(s => Object.keys(s.scenes || {}).flatMap(k => [`${s.chapter || 'world'}/${k}`, ...(s.scenes[k].openWorld ? [`world/${k}`] : [])])));
  const RULES = /^(1\/\w+_shop|world\/(w_travel|ko|w_hire|w_exped|w_exped_site|w_pool|w_pool_sure|w_game_end|w_peace|\w+_shop|w_(th|drink|eye|dice|arm)(_\w+)?))$/;
  for (const ch in w.CHAPTERS) { const C = w.CHAPTERS[ch];
    for (const id in C.scenes) assert.ok(own.has(`${ch}/${id}`) || RULES.test(`${ch}/${id}`), `${id} belongs in data/story`);
    for (const id in C.quests) assert.ok(w.STORIES.some(s => s.quest && s.quest.id === id), `${id} belongs in data/story`);
    for (const id in C.encounters) assert.ok(/^th_/.test(id) || w.STORIES.some(s => (s.fights || {})[id]), `${id} belongs in data/story`); }
});

test('every story stands in the folder of its chapter, and side quests and events in folders of their own', () => {
  const { storyPaths } = require('../tools/storycheck/world'), w = game().w, html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), paths = storyPaths();
  assert.equal(new Set(paths.map(f => path.basename(f))).size, paths.length, 'a name is used once');
  assert.deepEqual([...html.matchAll(/<script src="(data\/story\/[^"]+)"/g)].map(m => m[1]).sort(), [...paths].sort(), 'index.html has them all');
  for (const def of w.STORIES) { const f = paths.find(p => p.endsWith(`/${def.id}.js`)); assert.ok(f, def.id); const [, , where, kind] = f.split('/');
    assert.match(where, /^(chapter-\d+|open-world)$/, f); assert.equal(where === 'chapter-1', def.chapter === 1, `${f}: chapter: 1 belongs in chapter-1`); if (def.part) assert.equal(where, 'chapter-' + def.part, f);
    const deck = Object.values(def.scenes || {}).filter(s => s.deck).length; assert.equal(kind === 'events', deck > 0, `${f}: events belong in a folder events`); if (kind === 'side-quests') assert.ok(def.quest || def.id === 'compass-for-rurik', `${f}: no quest`);
    if (kind === 'events') for (const [id, s] of Object.entries(def.scenes)) if (id !== 'wv_rd_breakdown') assert.equal([].concat(s.deck).every(d => d.startsWith('city')), /-city-events$/.test(def.id), `${f}: ${typeof s.title === 'string' ? s.title : ''}`); }
});

test('the check: loose ends are a hint, not a mistake', () => {
  const r = run(change("effect: { gold: 2, flag: { glove_end: 'sold' }", "effect: { gold: 2, flag: { glove_end: 'sold', glove_shame: true }")); assert.equal(r.errors.length, 0); assert.match(show(r.hints), /"glove_shame" wordt onthouden, maar niets kijkt ernaar/);
  assert.match(show(run(change("go: 'sx_glove' }\n    ]", "go: 'w_ys_kettle' }\n    ]").replace(/go: 'sx_glove'/g, "go: 'w_ysmund'")).hints), /Geen enkele keuze leidt naar deze scène/);
});
