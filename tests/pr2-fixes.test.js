// Regression tests for the fixes in PR #2.
// Run: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { game, css } = require('./game');

test('notifications: chip text wraps inside the card instead of running out or being cut off', () => {
  const rule = (css.match(/\.chip \.ct\{([^}]*)\}/) || [])[1] || '';
  assert.match(rule, /white-space:normal/);
  assert.doesNotMatch(rule, /ellipsis/);
  assert.match(css, /\.chip\{max-width:100%/);
});

test('notifications: the whole clue is in the chip, nothing cut off', () => {
  // stay on the outcome screen (no settle) to read the chips
  const g2 = game().start().at('shrine_a1');
  g2.all('#app .choice').find(b => b.textContent.includes('Ask her about the failing Beacon')).click();
  const chips = g2.all('.parch .chip').map(c => c.textContent);
  assert.ok(chips.some(c => c === 'New clue: The Pale Silence is no weather. It is looking for something.'), chips.join(' | '));
});

test('memory: a conversation is offered once', () => {
  const g = game().start().at('kettle');
  assert.ok(g.has('Ask Greta why she looks so cross'));
  g.pick('Ask Greta why she looks so cross');
  assert.ok(!g.has('Ask Greta why she looks so cross'));
  g.pick('Leave the inn').pick('Go to the Frozen Kettle');
  assert.ok(!g.has('Ask Greta why she looks so cross'), 'still gone after leaving and coming back');
});

test('memory: shops, rest and gambling stay available (repeat: true)', () => {
  const g = game().start().at('kettle', S => { S.gold = 100; S.skills.arms = 5; });
  g.nextCards('+1').pick('Arm-wrestle the smith');
  g.pick('Buy and sell at the bar'); g.pick('Leave the bar');
  assert.ok(g.has('Arm-wrestle the smith'));
  assert.ok(g.has('Buy and sell at the bar'));
  assert.ok(g.has('Rent a bed and rest'));
});

test('memory: a failed test is not offered again', () => {
  const g = game().start().at('mira', S => { S.act = 2; });
  assert.ok(g.has('Persuade her'));
  g.nextCards('miss').pick('Persuade her');
  assert.equal(g.S.scene, 'mira');
  assert.ok(!g.has('Persuade her'), 'one attempt, like in Gloomhaven');
});

test('memory: with the black shell only that way in is shown', () => {
  const g = game().start().at('quay', S => { S.items.black_shell = 1; });
  assert.deepEqual(g.choices().map(c => c.replace(/^\d+/, '')), ['Show the black shell', 'Leave']);
});

test('memory: once inside, the other approaches disappear and the way back stays', () => {
  for (const [how, setup, card] of [
    ['Charm the doorman', S => { S.skills.persuasion = 3; }, '+1'],
    ['Intimidate the doorman', S => { S.skills.intimidation = 3; }, '+1'],
    ['Sneak in round the back', S => { S.skills.stealth = 3; }, '+1']
  ]) {
    const g = game().start().at('quay', setup);
    g.nextCards(card).pick(how);
    assert.equal(g.S.scene, 'mira_a1', how);
    g.pick('Leave the Quay').pick('Find the Sunken Quay');
    for (const other of ['Charm the doorman', 'Intimidate the doorman', 'Sneak in round the back', 'Fight your way in', 'Show the black shell'])
      assert.ok(!g.has(other), `${how}: "${other}" should be gone`);
    assert.ok(g.has('Go inside') || g.has('Slip in through the melt-hole again'), how);
  }
});

test('memory: fleeing from a fight does not count as getting in', () => {
  const g = game().start().at('quay', S => { S.skills.stealth = 4; });
  g.pick('Fight your way in');
  assert.ok(g.S.fight, 'fight started');
  const flee = g.all('[data-f]').find(b => b.textContent.includes('Run'));
  g.nextCards('+2'); flee.click(); g.settle();
  assert.equal(g.S.fight, null);
  g.pick('Find the Sunken Quay');
  assert.ok(g.has('Charm the doorman'), 'you can still try another way');
});

test('memory: Mira greets you differently when you come back', () => {
  const g = game().start().at('quay', S => { S.items.black_shell = 1; });
  g.pick('Show the black shell');
  assert.match(g.q('.prose').textContent, /A new face/);
  g.pick('Leave the Quay').pick('Find the Sunken Quay').pick('Go inside');
  assert.match(g.q('.prose').textContent, /Back again, love/);
});

test('effects: learning Ember Breath thaws Frostbitten at once', () => {
  const g = game().start({ race: 'drakkin' }).at('town', S => { S.conditions.frostbitten = true; S.talentPts = 3; });
  assert.match(g.q('.hud').textContent, /Frostbitten/);
  (g.q('[data-nav=hero]').click(), g.q('[data-htab=skills]').click());
  g.q('[data-sel="perk:ember_breath"]').click(); g.q('#learn').click();
  assert.equal(g.S.conditions.frostbitten, undefined);
  assert.doesNotMatch(g.q('.hud').textContent, /Frostbitten/);
});

test('effects: Frostblood makes a Rimeborn immune to Frostbitten', () => {
  const g = game().start({ race: 'rimeborn' }).at('town', S => { S.talentPts = 3; });
  (g.q('[data-nav=hero]').click(), g.q('[data-htab=skills]').click()); g.q('[data-sel="perk:frostblood"]').click(); g.q('#learn').click();
  g.w.H.addCondition(g.S, 'frostbitten');
  assert.equal(g.S.conditions.frostbitten, undefined);
});

test('effects: a save from before this fix gets its cure when loaded, once', () => {
  const g = game().start({ race: 'drakkin' });
  g.S.perks.push('ember_breath'); g.S.conditions.frostbitten = true;
  const g2 = g.reload();
  assert.equal(g2.S.conditions.frostbitten, undefined);
  assert.doesNotMatch(g2.q('.hud').textContent, /Frostbitten/);
  // later frostbite is not cured by simply reloading
  g2.S.conditions.frostbitten = true;
  assert.equal(g2.reload().S.conditions.frostbitten, true);
});

test('memory: survives closing and reopening the game', () => {
  const g = game().start().at('kettle');
  g.pick('Ask Greta why she looks so cross');
  const g2 = g.reload();
  g2.at('kettle');
  assert.ok(!g2.has('Ask Greta why she looks so cross'));
});

test('items: the card opens right under the tapped item, not at the bottom of the screen', () => {
  const g = game().start().at('town', S => { S.items.black_shell = 1; });
  g.q('[data-nav=hero]').click(); g.q('[data-htab=pack]').click();
  g.q('[data-sel="pack:black_shell"]').click();
  const pop = g.q('#pop'), tile = g.q('[data-sel="pack:black_shell"]');
  assert.ok(pop, 'card is shown');
  assert.match(pop.textContent, /Black Shell/);
  assert.equal(pop.parentElement, tile.parentElement.parentElement, 'card hangs in the same block as the item');
  assert.equal(tile.getAttribute('aria-expanded'), 'true');
  g.q('#popclose').click();
  assert.equal(g.q('#pop'), null, 'closes with the ✕');
});

test('items: equipment opens its card under the equipment', () => {
  const g = game().start({ cls: 'fighter' }).at('town');
  g.q('[data-nav=hero]').click();
  const key = g.q('[data-sel^="gearmain:"]').dataset.sel; g.q(`[data-sel="${key}"]`).click();
  const again = g.q(`[data-sel="${key}"]`);
  assert.ok(again.closest('div[style*="position:relative"]').contains(g.q('#pop')));
});

test('no errors in the console during these tests', () => {
  const g = game().start().at('kettle');
  g.pick('Listen to the gossip');
  assert.deepEqual(g.errors, []);
});
