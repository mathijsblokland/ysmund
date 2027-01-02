const test = require('node:test'),
  assert = require('node:assert/strict');
const { notebook } = require('./apf/notebook');
test('Private knowledge expires, revises prices, links conversations and distinguishes city/day', () => {
  const see = notebook(),
    page = {
      goal: 'Find amber',
      facts: {
        city: 'Bay',
        side: 'Buy',
        clock: 'Day 2',
        prose: 'Mara says find amber.',
        locks: ['Need key'],
      },
      actions: [{ label: 'Tea', price: 3 }],
      ingredients: [{ name: 'Tin', have: 0, need: 1 }],
    };
  assert.equal(see(page).notes[0].npc, 'Mara');
  page.actions[0].price = 7;
  assert.equal(see(page).notes.at(-1).replaces, 'Tea 3');
  assert.equal(notebook()({}).notes.length, 0);
  assert.equal(
    see({ facts: { clock: 'Day 3' } }).notes.some((n) => n.kind === 'price'),
    false,
  );
  assert.equal(see({ facts: { clock: '2 nights left' } }).remaining, 2);
  assert.equal(see({}, 1).notes.length, 0);
});
