// Five more small stories (data/stories2.js): every ending can be reached, and none retells what the game already had.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');
function world(setup, o) {
  const g = game().start(o).at('chapter_end', S => { S.flags.outcome = 'The True Light'; S.gold = 50; });
  g.q('#toworld').click(); g.settle(); g.w.Math.random = () => 0.99;
  Object.assign(g.S, { pendingCity: false, cityIn: 0, level: 6, baseHp: 40, hp: 40 }); g.S.visited = { ysmund: 1, camp: 1, greyhold: 1, saltmere: 1 };
  g.S.stats = Object.assign(g.S.stats || {}, { journeys: 5 }); g.S.rep.rimeborn = 2; g.S.quests.q_mine = 'done';
  if (setup) setup(g.S); return g;
}
const at = (g, place, scene, phase) => { g.S.place = place; if (phase != null) g.S.time.phase = phase; g.S.cityIn = 0; g.S.pendingCity = false; g.at(scene); return g; };
const ok = (g, t) => { g.nextCards('+2').pick(t); g.settle(); return g; }, bad = (g, t) => { g.nextCards('miss').pick(t); g.settle(); return g; };
const text = g => g.q('#app').textContent.replace(/\s+/g, ' ');
const total = g => { let x = g.S.xp; for (let l = 6; l < g.S.level; l++) x += g.w.RULES.xpToNext(l); return x; };
const fair = (g, x0, id) => { const d = total(g) - x0; assert.ok(d >= 8 && d <= 34, `${id}: ${d} xp`); };

test('The Second Shadow: the bill, the show, and three ways to share a name', () => {
  for (const [t, end] of [['Take the bigger heap', 'share'], ['Tell him how it really was', 'truth'], ['Take your name back', 'stop']]) {
    const g = at(world(), 'saltmere', 'w_sm_tavern', 0), x0 = total(g); g.pick('The landlady wants a word'); g.pick('Pay the bill'); assert.equal(g.S.gold, 39);
    assert.ok(g.all('button[data-c]').find(b => /Take your seat/.test(b.textContent)).disabled, 'only at night');
    at(g, 'saltmere', 'w_sm_tavern', 3); g.pick('Take your seat'); ok(g, 'Slip his script'); assert.match(text(g), /Were you afraid/); g.pick(t); assert.equal(g.S.flags.double_end, end); assert.equal(g.S.quests.q_double, 'done'); g.pick('Back to the taproom'); fair(g, x0, end);
    assert.equal(g.has('Take your seat'), false);
  }
  const g = at(world(), 'saltmere', 'w_sm_tavern', 0); g.pick('The landlady wants a word'); bad(g, 'Explain that you are'); at(g, 'saltmere', 'w_sm_tavern', 3); g.pick('Take your seat'); bad(g, 'Climb on the table'); assert.equal(g.S.scene, 'st_oomba');
});
test("The Stranger's Verdict: hear them, speak once; the dog has a side too", () => {
  const judge = dog => { const g = at(world(), 'camp', 'w_camp', 0); g.pick('Somebody is sawing a pot'); g.pick('Agree to judge'); g.pick('Sit with Vinna'); g.pick('Sit with Eivin'); dog(g, 'Sit down with the dog'); g.pick('Give your verdict'); return g; };
  let g = judge(ok); g.pick('Cut the dog in half'); assert.equal(g.S.scene, 'st_judge'); assert.equal(g.has('Cut the dog in half'), false); g.pick('Nobody moves away'); assert.equal(g.S.flags.verdict_end, 'line'); assert.ok(g.S.items.fur_hat || Object.values(g.S.gear).includes('fur_hat')); g.pick('Back to the camp'); assert.match(text(g), /crooked seam/);
  g = judge(bad); assert.equal(g.has('Nobody moves away'), false, 'you must have seen it'); g.pick('The dog goes with Vinna'); assert.equal(g.S.flags.verdict_end, 'vinna'); assert.equal(g.S.items.smoked_whale, 1);
  judge(ok).pick('The dog goes with Eivin'); g = judge(bad); bad(g, 'If you cannot share'); assert.equal(g.S.flags.verdict_end, 'camp');
});
test('The Quietest Night: three of four noises, then the powder or the frost', () => {
  const night = (...how) => { const g = at(world(), 'greyhold', 'w_greyhold', 0); g.pick('Everybody is whispering'); g.pick('Whisper: "What do you need?"'); assert.equal(g.S.time.phase, 3); ['The forge', 'The mine: tie', 'The cellar'].forEach((t, i) => how[i](g, t)); assert.equal(g.has('The inn: the night shift'), false, 'time for three'); return g; };
  let g = night(ok, ok, ok), x0 = total(g); assert.equal(g.has('not been quiet enough'), false); g.pick('Wait for the frost'); assert.equal(g.S.flags.quiet_end, 'held'); assert.equal(g.S.time.phase, 0); g.pick('Back to the street'); assert.match(text(g), /Your sock hangs/);
  g = night(ok, bad, bad); g.pick('Wait for the frost. It has not been quiet enough'); assert.equal(g.S.flags.quiet_end, 'fell'); assert.ok(g.S.hp > 0);
  g = night(bad, bad, bad); g.pick('Bring it down now'); assert.equal(g.S.flags.quiet_end, 'powder'); g.pick('Back to the street'); assert.match(text(g), /new beams/);
  g = at(world(S => { S.quests.q_hollow = 'active'; }), 'greyhold', 'w_greyhold', 0); assert.equal(g.has('Everybody is whispering'), false, 'not in the middle of chapter 2');
});
test('The Wrong Coffin: from Saltmere to his own funeral', () => {
  const go = () => { const g = at(world(), 'saltmere', 'w_saltmere', 0); g.pick('Somebody is measuring your cart'); g.pick('Take the coffin'); assert.equal(g.S.gold, 60); at(g, 'ysmund', 'w_ysmund', 0); g.pick('Your coffin is snoring'); g.pick('Ask him why'); g.pick('Put the lid back'); return g; };
  let g = go(); g.pick('Ask who is coming'); ok(g, 'Ask Rurik'); g.pick('That will have to do'); assert.ok(g.all('button[data-c]').find(b => /Go to the funeral/.test(b.textContent)).disabled); g.pick('Lift the lid'); g.pick('Tell him the truth'); g.pick('Put the lid back');
  at(g, 'ysmund', 'w_ysmund', 2); g.pick('Go to the funeral'); assert.match(text(g), /Anders/); ok(g, 'Say a few words'); g.pick('Knock on the lid'); assert.equal(g.S.flags.coffin_end, 'up'); assert.match(text(g), /new pair of boots/); g.pick('Back to the square'); assert.equal(g.has('Lift the lid'), false);
  g = go(); g.pick('Ask who is coming'); bad(g, 'Ask Rurik'); g.pick('Pay three fishermen'); assert.equal(g.S.gold, 50); at(g, 'ysmund', 'w_ysmund', 3); g.pick('Go to the funeral'); assert.match(text(g), /So generous/); g.pick('Bury the box'); assert.equal(g.S.flags.coffin_end, 'gone');
  g = go(); g.pick('Ask who is coming'); g.pick('That will have to do'); at(g, 'ysmund', 'w_ysmund', 2); g.pick('Go to the funeral'); assert.match(text(g), /The gull leaves first/);
});
test('Salt and Snow: the place, the food, the vow, and the day itself', () => {
  const wed = (a, b, c, day) => { const g = at(world(), 'ysmund', 'w_ys_harbour', 0); g.pick('Two families are smiling'); g.pick('Promise to run'); g.pick(a); b(g); g.pick(c); g.pick('Back to the harbour');
    assert.ok(g.all('button[data-c]').find(x => /Go to the wedding/.test(x.textContent)).disabled, 'in two days'); g.S.time.day += 2; at(g, 'ysmund', 'w_ys_harbour', 0); g.pick('Go to the wedding'); day(g); assert.equal(g.S.quests.q_wedding, 'done'); return g; };
  let g = wed('On the harbour ice', g => ok(g, 'Each family cooks'), 'They walk until sunrise, and carry', g => ok(g, 'Spread them out')); assert.equal(g.S.flags.wed_end, 'both'); g.pick('Go and find your bed'); assert.match(text(g), /Salt and Snow/);
  g = wed('In the Frozen Kettle', g => g.pick("Greta's fish stew"), 'They break the bread', g => bad(g, 'Put the flat hat')); assert.equal(g.S.flags.wed_end, 'salt');
  g = wed('Under the open sky', g => g.pick('Frozen seal'), 'They walk in silence', g => ok(g, 'Put the flat hat')); assert.equal(g.S.flags.wed_end, 'snow');
  g = wed('In the Frozen Kettle', g => g.pick('Frozen seal'), 'They walk until sunrise, and carry', g => bad(g, 'Put the flat hat')); assert.equal(g.S.flags.wed_end, 'both', 'one of each, and a loaf');
});
test('short enough for a phone, a picture described, and nothing told twice', () => {
  const g = world(), C = g.w.CHAPTERS.world, S = g.S, ids = ['st_bill', 'st_show', 'st_oomba', 'st_verdict', 'st_judge', 'st_snow', 'st_hush', 'st_undertaker', 'st_brask', 'st_mourners', 'st_funeral', 'st_wedding', 'st_wed_day'];
  const plain = id => { const t = C.scenes[id].text; return (typeof t === 'function' ? t(S) : t).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); };
  const titles = {}; for (const id in C.scenes) { const t = C.scenes[id].title; (titles[t] = titles[t] || []).push(id); }
  for (const id of ids) { const n = plain(id).split(' ').length; assert.ok(n <= 135, `${id}: ${n} words`); const a = C.scenes[id].art; assert.ok(g.w.IMAGES[a] || g.w.PICTURE_TEXT[a], a); assert.equal(titles[C.scenes[id].title].length, 1, C.scenes[id].title); }
  const names = Object.values(C.quests).map(x => x.title); assert.equal(new Set(names).size, names.length);
});
test('the stories remember what you really did: the boots, the sock and the mourners', () => {
  const box = ask => { const g = at(world(), 'saltmere', 'w_saltmere', 0); g.pick('Somebody is measuring your cart'); g.pick('Take the coffin'); at(g, 'ysmund', 'w_ysmund', 0); g.pick('Your coffin is snoring'); g.pick('Ask him why'); g.pick('Put the lid back'); g.pick('Ask who is coming'); ask(g); g.pick('That will have to do'); g.pick('Lift the lid'); return g; };
  const says = (g, t) => { const c = g.w.CHAPTERS.world.scenes.st_brask.choices.find(x => x.id === 'coffin_truth'); assert.equal(c.t(g.S), t); return c.txt(g.S); };
  assert.doesNotMatch(says(box(() => {}), 'Tell him the truth: nobody'), /boots/, 'nobody told you about the boots');
  assert.match(says(box(g => bad(g, 'Ask Rurik')), 'Tell him the truth: nobody'), /boots/); assert.match(says(box(g => ok(g, 'Ask Rurik')), 'Tell him the truth: one man'), /"One,"/);
  says(box(g => g.pick('Pay three fishermen')), 'Tell him the truth: three men, and you paid them');
  const night = bell => { const g = at(world(), 'greyhold', 'w_greyhold', 0); g.pick('Everybody is whispering'); g.pick('Whisper: "What do you need?"'); ok(g, 'The forge'); bell(g, 'The mine: tie'); ok(g, 'The cellar'); g.pick('Wait for the frost'); g.pick('Back to the street'); return text(g); };
  assert.match(night(ok), /Your sock hangs/); assert.doesNotMatch(night(bad), /sock/);
});
