// Tests for the changes after the first demo: intro, creation in 4 steps, a required name,
// the Quest Journal, Gear and Pack, the skill tree per branch, tooltips, skill colours,
// the way-back icon and the shrinking scene picture.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game } = require('./game');

const newJourney = () => { const g = game(); g.q('[data-new]').click(); return g; };

test('intro: four screens about the world, then character creation', () => {
  const g = newJourney();
  const titles = [];
  for (let i = 0; i < 4; i++) { titles.push(g.q('h1').textContent); g.q('#inext').click(); }
  assert.deepEqual(titles, ['The Frostsea', 'The Pale Silence', 'The Beacon of Ysmund', 'You']);
  assert.equal(g.q('h1').textContent, 'Choose your folk');
});

test('intro: Skip goes straight to character creation', () => {
  const g = newJourney(); g.q('#iskip').click();
  assert.equal(g.q('h1').textContent, 'Choose your folk');
});

test('creation: four steps, each explains the choice', () => {
  const g = newJourney(); g.q('#iskip').click();
  const steps = [];
  for (let i = 0; i < 3; i++) {
    const t = g.q('.main').textContent;
    for (const part of i ? ['Your hero so far', 'Your story'] : ['Racial branch', 'Who they are']) assert.match(t, new RegExp(part, 'i'), `step ${i + 1}: ${part}`);
    steps.push(g.q('h1').textContent); g.q('#cnext').click();
  }
  steps.push(g.q('h1').textContent);
  assert.deepEqual(steps, ['Choose your folk', 'Choose your origin', 'Choose your class', 'Name your hero']);
});

test('creation: Back goes to the previous step and keeps your choice', () => {
  const g = newJourney(); g.q('#iskip').click();
  g.q('[data-r="drakkin"]').click(); g.q('#cnext').click(); g.q('#cback').click();
  assert.equal(g.q('[data-r="drakkin"]').getAttribute('aria-pressed'), 'true');
});

test('creation: you cannot start without a name', () => {
  const g = newJourney(); g.q('#iskip').click();
  g.q('#cnext').click(); g.q('#cnext').click(); g.q('#cnext').click();
  assert.equal(g.q('#go').getAttribute('aria-disabled'), 'true');
  g.q('#go').click();
  assert.equal(g.S, null, 'no hero was made');
  assert.match(g.q('#nmerr').textContent, /name/i);
  g.type('   '); g.q('#go').click(); assert.equal(g.S, null, 'only spaces is no name');
  g.type('A'); g.q('#go').click(); assert.equal(g.S, null, 'one letter is too short');
  g.type('  Ylva  '); g.q('#go').click();
  assert.equal(g.S.name, 'Ylva', 'spaces around the name are trimmed');
});

test('navigation: Story, Hero, Quests and Deck; Skills is a tab under Hero (Gear, Skills, Pack)', () => {
  const g = game().start();
  assert.deepEqual(g.all('[data-nav]').map(b => b.dataset.nav), ['story', 'hero', 'quests', 'deck']);
  g.q('[data-nav=hero]').click(); assert.deepEqual(g.all('[data-htab]').map(b => b.dataset.htab), ['gear', 'skills', 'pack']);
  g.q('[data-nav=quests]').click(); assert.equal(g.q('h1').textContent, 'Quest Journal');
  g.q('[data-nav=story]').click(); assert.ok(g.q('#scroll'), 'back in the story');
});

test('quest journal: active and done quests in one list, active first; reputation and achievements in tabs; clues in their quest', () => {
  const g = game().start().at('town', S => { S.quests = { q_wolves: 'active', q_lies: 'done' }; S.flags.wolves_cleared = true; S.flags.rurik = true; });
  g.q('[data-nav=quests]').click();
  assert.match(g.q('.main').textContent, /The Dark Beacon/);
  g.q('[data-qopen=q_wolves]').click();
  const card = g.q('.qcard.open').textContent;
  assert.match(card, /Drive off the frost wolves/);
  assert.match(card, /Report to Commander Hedda/, 'the next step shows once the one before is done');
  assert.match(card, /Your choices shaped this/);
  assert.deepEqual(g.all('[data-qtab]').map(b => b.dataset.qtab), ['quests', 'rep', 'achieve']);
  const t = g.q('.main').textContent;
  assert.ok(t.indexOf('Wolves on the Road') < t.indexOf("Lies's Debt"), 'done quests come after active ones');
  assert.match(t, /Done · 1/);
  g.q('[data-qtab=rep]').click();
  const rep = g.q('.main').textContent;
  assert.match(rep, /The Ysmund Watch/, 'the Watch you meet on your first night');
  assert.ok(!/The Greyhold Guild|The Saltmere Merchants|The Rimeborn Clans/.test(rep), 'factions you have not met stay hidden');
  g.S.rep.rimeborn = 1; g.q('[data-qtab=quests]').click(); g.q('[data-qtab=rep]').click();
  assert.match(g.q('.main').textContent, /The Rimeborn Clans/, 'shown once your standing changes');
  g.S.rep.rimeborn = 0; g.q('[data-qtab=quests]').click(); g.q('[data-qtab=rep]').click();
  assert.match(g.q('.main').textContent, /The Rimeborn Clans/, 'and it stays once met');
  g.q('[data-qtab=quests]').click(); g.q('[data-qopen=main]').click();
  assert.match(g.q('.qcard.open').textContent, /Clues · 1/, 'the clue about Rurik sits with the main quest');
});

test('hero: Gear and Pack tabs; the journal is no longer on the hero page', () => {
  const g = game().start({ cls: 'fighter' }).at('town', S => { S.items.black_shell = 1; });
  g.q('[data-nav=hero]').click();
  assert.ok(g.q('[data-htab=gear]') && g.q('[data-htab=pack]'));
  assert.doesNotMatch(g.q('.main').textContent, /Journal|Reputation/);
  assert.equal(g.all('.gslot').length, 8, 'eight equipment slots around the portrait');
  g.q('[data-htab=pack]').click();
  assert.ok(g.q('[data-sel="pack:black_shell"]'));
  g.q('[data-pf=use]').click(); assert.equal(g.q('[data-sel="pack:black_shell"]'), null, 'filter hides keepsakes');
});

test('hero: unequip moves the item to your pack, equip puts it back', () => {
  const g = game().start({ cls: 'fighter' }).at('town');
  g.q('[data-nav=hero]').click();
  const weapon = g.S.gear.main;
  g.q(`[data-sel="gearmain:${weapon}"]`).click(); g.q('#tipact').click();
  assert.equal(g.S.gear.main, undefined); assert.equal(g.S.items[weapon], 1);
  g.q('[data-htab=pack]').click(); g.q(`[data-sel="pack:${weapon}"]`).click(); g.q('#tipact').click();
  assert.equal(g.S.gear.main, weapon);
});

test('tooltips: abilities, skills, the origin skill and fate cards open a card under them', () => {
  const g = game().start().at('town', S => { S.abilityPts = 1; });
  g.q('[data-nav=hero]').click(); g.q('[data-sel="abil:lore"]').click();
  assert.match(g.q('#pop').textContent, /Lore/); g.q('#tipact').click();
  assert.equal(g.S.abilityPts, 0, 'raise from the tooltip');
  (g.q('[data-nav=hero]').click(), g.q('[data-htab=skills]').click());
  g.q('[data-sel^="perk:"]').click(); assert.ok(g.q('#pop'), 'skill tooltip');
  g.q('[data-sel^="origin:"]').click(); assert.match(g.q('#pop').textContent, /Origin skill/i);
  g.q('[data-nav=deck]').click(); g.q('[data-sel="card:miss"]').click();
  assert.match(g.q('#pop').textContent, /fails/);
});

test('skill tree: one page with your three paths, your folk and your origin', () => {
  const g = game().start({ cls: 'mage', race: 'frogfolk', bg: 'acolyte' });
  (g.q('[data-nav=hero]').click(), g.q('[data-htab=skills]').click());
  assert.equal(g.q('[data-ttab]'), null, 'no tabs');
  const t = g.q('.main').textContent;
  for (const b of ['Flame', 'Frost', 'Runelore']) assert.match(t, new RegExp(b));
  for (const id of ['firebolt', 'frostbind', 'rune_sight', 'long_leap', 'bog_remedy']) assert.ok(g.q(`[data-sel="perk:${id}"]`), id);
  assert.ok(g.q('[data-sel^="origin:"]'));
  g.q('[data-sel="perk:firebolt"]').click(); g.q('#learn').click();
  assert.ok(g.S.perks.includes('firebolt'));
});

test('choices: a choice without a label or chips has its text centred next to the shield', () => {
  const g = game().start().at('town');
  const plain = g.all('#app .choice').find(b => b.textContent.includes('Go to the Watchtower'));
  assert.ok(plain.classList.contains('plain'));
  const withChip = g.all('#app .choice').find(b => b.textContent.includes('Walk the Icewood road'));
  assert.ok(!withChip.classList.contains('plain'));
});

test('skill colours: the test chip has the colour of its skill shield', () => {
  const g = game().start().at('kettle');
  const choices = g.all('#app .choice').filter(b => b.querySelector('.shield') && b.textContent.includes('Test ·'));
  assert.ok(choices.length > 0);
  for (const b of choices) {
    const fill = b.querySelector('.shield path').getAttribute('fill').toLowerCase();
    const chipStyle = [...b.querySelectorAll('.chip')].find(c => c.textContent.includes('Test ·')).getAttribute('style').toLowerCase();
    assert.ok(chipStyle.includes(`background:${fill}`), `${b.textContent.trim().slice(0, 30)}: ${fill}`);
  }
});

test('way back: leaving a place has its own icon instead of a numbered shield', () => {
  const g = game().start().at('kettle');
  const leave = g.all('#app .choice').find(b => b.textContent.includes('Leave'));
  assert.ok(leave.querySelector('.backbadge'));
  assert.equal(leave.querySelector('.shield'), null);
});

test('scene: the picture shrinks when you scroll the story text, and comes back', () => {
  const g = game().start().at('town');
  const sc = g.q('#scroll'), art = g.q('#sceneart'), box = g.q('#scenebox');
  Object.defineProperty(sc, 'scrollTop', { configurable: true, writable: true, value: 120 });
  sc.dispatchEvent(new g.w.Event('scroll'));
  assert.equal(art.style.height, '208px');
  assert.equal(box.style.top, '6px', 'the box itself never changes size or place');
  assert.equal(box.style.transform, `translateY(${254 - 120}px)`);
  sc.scrollTop = 0; sc.dispatchEvent(new g.w.Event('scroll'));
  assert.equal(art.style.height, '328px'); assert.equal(box.style.transform, 'translateY(254px)');
});

test('top bar: no fixed 50px gap above it, only the device safe area plus a small margin', () => {
  const g = game().start();
  const hud = g.q('.hud').getAttribute('style');
  assert.match(hud, /padding:var\(--top\)/);
  assert.match(require('./game').css, /--top:calc\(env\(safe-area-inset-top, 0px\) \+ 14px\)/);
});
