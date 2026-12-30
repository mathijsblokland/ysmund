const test = require('node:test'),
  assert = require('node:assert/strict');
const { player, random } = require('./apf/player');
const { outcomes, diagnose } = require('./apf/outcomes');
const { memory } = require('./apf/learning');
const { analyze } = require('./apf/health');
const action = (label, kind = 'story', nav) => ({ label, kind, nav, choice: !nav, id: '' });
test('opens the actual main card after a side quest, remembers objective and protects the last night', () => {
  const p = player('merchant', random(42));
  const choose = (visible, ...actions) =>
    p.choose({ place: 'square', actions, hp: 12, day: 44, visible, body: '' });
  const story = action('Story', 'return', 'story'),
    journal = action('Quests', 'menu', 'quests');
  assert.equal(choose({ nights: 6 }, action('Other'), journal).i, 1);
  assert.equal(choose({ journal: true, openMain: 0 }, action('Main quest'), story).i, 0);
  const objective = 'Find a way to light it again';
  assert.equal(choose({ journal: true, openMain: -1, objective }, action('Main quest'), story).i, 1);
  const d = choose(
    { nights: 1 },
    action('Rent a bed 1 night', 'heal'),
    action('Go to the Sunken Quay1 night'),
    journal,
  );
  assert.equal(d.i, 1);
  assert.equal(d.intent.objective, objective);
  assert.equal(d.intent.nights, 1);
  assert.equal(choose({ nights: 1 }, action('Climb to the Beacon'), action('Rent a bed 1 night')).i, 0);
});
test('a calendar day is not an active countdown; visible profit matters', () => {
  const p = player('merchant', random(6));
  const actions = [action('One more Cod', 'quantity'), action('One more Salt', 'quantity')];
  const d = p.choose({ place: 'town', actions, hp: 12, day: 99, body: '' });
  assert.equal(d.intent.nights, null);
  assert.equal(
    p.choose({
      world: true,
      place: 'town',
      actions,
      hp: 12,
      visible: { offers: [{ margin: -4 }, { margin: 5 }] },
    }).i,
    1,
  );
});
test('gold delta includes overnight costs and links a payout to the bet', () => {
  const r = {
    options: { persona: 'farmer' },
    research: { milestones: {} },
    journey: {},
    metrics: { events: [] },
    log: [],
    notes: [],
  };
  const state = { cls: 'mage', day: 1, gold: 20 };
  const update = outcomes(r, state);
  function step(action, day, gold) {
    const e = { step: r.log.length + 1, action, place: 'inn', reward: 0 };
    r.log.push(e);
    update({ ...state, day, gold }, e);
  }
  for (let i = 0; i < 3; i++) {
    const day = 1 + 7 * i,
      g = 20 + 35 * i;
    step('Arm-wrestle (10 crowns)', day, g);
    step('Draw a card', day, g);
    step('Continue', day, g + 70);
    step('Rent a bed', day + 7, g + 35);
  }
  diagnose(r);
  assert.equal(r.audit.perDay, 5);
  assert.equal(r.audit.bestCycle.gold, 35);
  assert.equal(r.notes[0].choice, 9);
  assert.equal(r.notes[0].category, 'Economie onderzoeken');
});
test('defeat memory is updated only in training', () => {
  const state = { q: {}, pool: [], trained: 0, generation: 0 };
  memory({ mode: 'train', out: '.' }, state).finish({
    log: [
      { state: 'attack|low', reward: 2 },
      { failureState: 'attack|low', state: 'result|low', reward: -30 },
    ],
  });
  assert.equal(state.q['attack|low'].losses, 1);
  const before = JSON.stringify(state);
  memory({ mode: 'veteran', out: '.' }, state).finish({ log: [{ failureState: 'attack|low' }] });
  assert.equal(JSON.stringify(state), before);
});
test('paired learning report distinguishes score and completion', () => {
  const rows = Array.from({ length: 20 }, (_, seed) =>
    ['baseline', 'veteran'].map((mode) => ({
      seed,
      mode,
      persona: 'farmer',
      journey: {},
      score: mode === 'baseline' ? 0 : 80,
      notes: [],
    })),
  ).flat();
  assert.match(analyze(rows, {}).comparisons[0].assessment, /zonder H1-winst/);
});
