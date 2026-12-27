// The small stories (data/stories.js): each one can be finished, in every way, and leaves something behind.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');
function world(setup, o) {
  const g = game().start(o).at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = 50; });
  g.q('#toworld').click(); g.settle(); g.w.Math.random = () => 0.99;
  Object.assign(g.S, { pendingCity: false, cityIn: 0, level: 6, baseHp: 40, hp: 40 }); g.S.visited = { ysmund: 1, camp: 1, greyhold: 1, saltmere: 1 };
  if (setup) setup(g.S); return g;
}
const at = (g, place, scene, phase) => { g.S.place = place; if (phase != null) g.S.time.phase = phase; g.S.cityIn = 0; g.at(scene); return g; };
const ok = (g, t) => { g.nextCards('+2').pick(t); g.settle(); return g; }, bad = (g, t) => { g.nextCards('miss').pick(t); g.settle(); return g; };
const text = g => g.q('#app').textContent.replace(/\s+/g, ' ');

function chair(g) { at(g, 'ysmund', 'w_ys_kettle', 0); g.pick('Sit down in the empty chair'); g.pick('Stay where you are');
  at(g, 'saltmere', 'w_sm_tavern', 0); g.pick('Look into the kitchen'); g.pick('Say it plainly'); g.pick('"Your mother keeps your chair free"');
  at(g, 'ysmund', 'w_ys_kettle', 0); g.pick('Tell Greta that you found Signe'); return g; }

test('The Empty Chair: the truth brings Signe home, and there is a place at the table once a week', () => {
  const g = chair(world()), xp = g.S.xp; g.pick('Offer to carry the letters');
  at(g, 'saltmere', 'w_sm_tavern'); g.pick('Look into the kitchen'); ok(g, 'Tell her the truth');
  assert.equal(g.S.flags.chair_end, 'home'); at(g, 'ysmund', 'w_ys_kettle'); assert.equal(g.S.quests.q_chair, 'active');
  g.pick('Follow the shouting'); assert.equal(g.S.quests.q_chair, 'done'); assert.ok(g.S.xp > xp + 10);
  g.pick('Leave them to it'); assert.match(text(g), /Signe waves a ladle/);
  g.S.hp = 5; g.pick('Eat at the family table'); assert.ok(g.S.hp > 40); assert.ok(g.S.conditions.well_fed); g.at('w_ys_kettle');
  assert.ok(g.all('button[data-c]').find(b => /family table/.test(b.textContent)).disabled, 'once a week');
});
test('The Empty Chair: when it goes wrong she sends a pot; or Greta lets the chair go', () => {
  const g = chair(world()); g.pick('Tell her that she has to say it herself');
  at(g, 'saltmere', 'w_sm_tavern'); g.pick('Look into the kitchen'); bad(g, 'Lie: say the letters'); assert.equal(g.S.scene, 'st_chair_pot');
  at(g, 'ysmund', 'w_ys_kettle'); g.pick('Give Greta the pot'); assert.equal(g.S.quests.q_chair, 'done');
  const h = chair(world()); h.pick('Tell her to let the chair go'); assert.equal(h.S.flags.chair_end, 'yours'); assert.equal(h.S.quests.q_chair, 'done');
  at(h, 'saltmere', 'w_sm_tavern'); assert.equal(h.has('Look into the kitchen'), false);
});

function leak(g) { at(g, 'ysmund', 'w_ys_harbour', 3); g.pick('Somebody whistles'); g.pick('Promise to find the leak'); return g; }
test('Honest Smugglers: the tin leads to Harke; the truth, a kept secret, a wrong name, or the Watch', () => {
  let g = leak(world()); ok(g, 'Ask Tobbe'); ok(g, 'Help Harke'); assert.ok(g.S.flags.leak_tin); g.pick('Take Harke aside'); g.pick('Back to Mira');
  assert.equal(g.has('it is young Tobbe'), false, 'not once you know better'); const q = g.S.rep.quay || 0, gold = g.S.gold;
  g.pick('Tell Mira: it is Harke'); assert.equal(g.S.flags.leak_end, 'truth'); assert.equal(g.S.rep.quay, q + 2); assert.equal(g.S.gold, gold + 40);
  at(g, 'ysmund', 'w_ys_harbour', 3); assert.equal(g.has('Sunken Quay'), false, 'done');
  g = leak(world(S => { S.items.healing_draught = 1; })); bad(g, 'Ask Tobbe'); bad(g, 'Ask Siska'); bad(g, 'Help Harke'); g.pick('Take Harke aside');
  g.pick('Give Harke a healing draught'); g.pick('Back to Mira'); ok(g, 'Lie: say the Watch'); assert.equal(g.S.flags.leak_end, 'kept');
  g = leak(world()); bad(g, 'Ask Tobbe'); bad(g, 'Ask Siska'); g.pick('Back to Mira'); g.pick('Tell Mira: it is young Tobbe'); assert.equal(g.S.flags.leak_end, 'tobbe');
  g = leak(world()); at(g, 'ysmund', 'w_ys_watch', 0); g.pick('Tell Hedda the night'); assert.equal(g.S.flags.leak_end, 'watch'); g.pick('Back to the square');
});

const ch2 = extra => S => { S.quests.q_hollow = 'done'; Object.assign(S.flags, { ch2_done: true, outcome2: 'The Sealed Deep' }, extra); };
test("Supper's Cold, if Pell came home: the voice in the night, and three ways to end it", () => {
  for (const [t, end] of [['Let Hesk sing it out', 'sung'], ['Let him keep it', 'kept'], ['Tell Orsa Vane', 'guild']]) {
    const g = world(ch2({ pell_saved: true, doran_up: true })); at(g, 'greyhold', 'w_gh_inn', 0); g.pick("Pell's mother wants to talk"); g.pick('Promise to sit with Pell');
    g.pick('Wait for nightfall'); g.pick('Sit with Pell'); ok(g, 'Listen to what it means'); g.pick('Wake Pell'); g.pick(t);
    assert.equal(g.S.flags.supper_end, end); assert.equal(g.S.quests.q_supper, 'done'); assert.equal(g.S.time.phase, 0, 'morning'); g.pick('Back to the inn');
    if (end === 'kept') assert.equal(g.w.CHAPTERS.world.scenes.w_gh_mine.choices.find(c => c.id === 'gather_greyhold').bonus(g.S), 1);
  }
  const l = world(ch2({ pell_saved: true, outcome2: 'The Light Returned' })); l.S.quests.q_supper = 'active'; at(l, 'greyhold', 'st_pell_night', 3); ok(l, 'Listen'); l.pick('Give it the word'); assert.ok(l.S.flags.supper_word);
});
test("Supper's Cold, if he did not: Doran or Runa goes down with a pot, and there are six more", () => {
  for (const [extra, who] of [[{ doran_up: true }, 'Doran'], [{ doran_left: true }, 'Runa']]) for (const o2 of ['The Sealed Deep', 'The Light Returned', 'The Blue Rush', 'The Hollow Wakes']) {
    const g = world(ch2(Object.assign({ outcome2: o2 }, extra))); g.S.items.fish_stew = who === 'Doran' ? 1 : 0; at(g, 'greyhold', 'w_gh_inn', 3);
    g.pick(who === 'Doran' ? 'Sit down with Doran' : "Pell's mother"); g.pick(`Promise to go down with ${who}`); g.pick(`Go down into the mine with ${who}`);
    if (who === 'Doran') g.pick('Give him something hot'); else bad(g, 'Call him together');
    if (o2 === 'The Blue Rush') g.pick('Take Pell up now'); else if (o2 === 'The Hollow Wakes') bad(g, 'Go in and bring them out'); else ok(g, 'Go in and bring them out');
    assert.equal(g.S.flags.supper_end, { 'The Blue Rush': 'one', 'The Hollow Wakes': 'four' }[o2] || 'all'); assert.doesNotMatch(text(g), /undefined|function|=>/);
  }
});

const ch3 = extra => S => { ch2()(S); S.quests.q_crown = 'done'; Object.assign(S.flags, { ch3_done: true, outcome3: 'The Dark Tower' }, extra); };
function letter(g, how) { at(g, 'saltmere', 'w_saltmere', 0); g.pick('A clerk in Corvane grey'); g.pick('Take the job');
  if (how === 'ada') { at(g, 'saltmere', 'w_sm_abbey', 0); g.pick('Go to the reading room'); ok(g, 'Tell Sister Ada'); } else { at(g, 'saltmere', 'w_saltmere', 3); g.pick('Climb in through the abbey window'); ok(g, 'Take the letter in the dark'); }
  assert.equal(g.S.scene, 'st_letter'); return g; }
test('A Matter of Business: sealed, read aloud, on the shelf, or on the quay', () => {
  let g = letter(world(ch3()), 'dark'); g.pick('Keep it with you'); at(g, 'saltmere', 'w_saltmere', 0); g.pick('Go up to House Corvane'); g.pick('Give her the letter, sealed'); assert.equal(g.S.flags.biz_end, 'burned');
  g = letter(world(ch3({ outcome3: "The Watch's Light" })), 'ada'); g.pick('Break the seal'); assert.match(text(g), /She is called Ismay/); g.pick('Keep it with you'); at(g, 'saltmere', 'st_ismay', 0); ok(g, 'Read it to her'); assert.equal(g.S.flags.biz_end, 'read');
  g = letter(world(ch3({ outcome3: "The Crown's Bargain" })), 'ada'); g.pick('Break the seal'); g.pick('Leave the letter with Sister Ada'); assert.equal(g.S.flags.biz_end, 'shelf');
  g = letter(world(ch3()), 'ada'); g.pick('Break the seal'); at(g, 'ysmund', 'w_ys_watch', 0); g.pick("Give Hedda Ysolde Corvane's letter"); assert.equal(g.S.flags.biz_end, 'hedda');
});
test('A Matter of Business: if you accused her it is a trap, and Jorik can warn you', () => {
  const g = world(ch3({ c3_accused: true, c3_jorik_ally: true })); at(g, 'saltmere', 'w_saltmere', 0); g.pick('A clerk in Corvane grey'); assert.match(text(g), /slip once/); g.pick('Take the job');
  at(g, 'saltmere', 'w_sm_tavern', 3); g.pick('Jorik Flint nods'); assert.ok(g.S.flags.biz_warned);
  at(g, 'saltmere', 'w_saltmere', 3); g.pick('Climb in'); bad(g, 'Take the letter in the dark'); assert.ok(g.S.fight, 'two men in Corvane grey');
  g.S.fight.enemies.forEach(e => { e.hp = 1; }); for (let i = 0; i < 12 && g.S.fight; i++) { g.nextCards('+2'); const a = g.all('#app [data-f]'); if (a.length) a[0].click(); g.settle(); }
  assert.ok(g.S.flags.biz_letter);
});
test('the journal shows every story, before and after', () => {
  const g = world(ch3({ pell_saved: true })), Q = g.w.CHAPTERS.world.quests;
  for (const id of ['q_chair', 'q_leak', 'q_supper', 'q_business']) for (const st of ['active', 'done']) { g.S.quests[id] = st; const v = x => typeof x === 'function' ? x(g.S) : x; if (st === 'active') assert.ok(v(Q[id].text).length > 40); Q[id].steps.forEach(s => assert.equal(typeof v(s[0]), 'string')); Q[id].choices.forEach(c => c[0](g.S)); }
});
