// Every enemy is one block in data/enemies.js (js/enemies.js reads it).
const test = require('node:test'), assert = require('node:assert/strict'); const { game } = require('./game');
const w = game().w, plain = x => JSON.parse(JSON.stringify(x));

test('an enemy block lands where the game looks: numbers, name, what it leaves behind', () => {
  w.ENEMIES({ marsh_hound: { name: 'Marsh Hound', kind: 'beast', health: 5, damage: 2, difficulty: 3, causes: { poisoned: 'often' }, unique: true, phase: { below: 0.5, heals: 2, damage: 1 }, drops: { bone: 0.5, sinew: { count: 2, chance: 1 } } } });
  assert.deepEqual(plain(w.RULES.enemies.marsh_hound), { type: 'beast', hp: 5, dmg: 2, dc: 3, hit: { poisoned: 'often' }, phase: { at: 0.5, heal: 2, dmg: 1 } });
  assert.equal(w.LANG.en.enemies.marsh_hound, 'Marsh Hound'); assert.ok(w.RULES.unique.includes('marsh_hound'));
  assert.deepEqual(plain(w.CRAFT.drops.marsh_hound), [['bone', 1, 0.5], ['sinew', 2, 1]]);
  for (const k of ['enemies', 'unique']) { const o = w.RULES[k]; Array.isArray(o) ? o.pop() : delete o.marsh_hound; } delete w.CRAFT.drops.marsh_hound; delete w.LANG.en.enemies.marsh_hound;
});

test('a typing error in an enemy is told at once', () => {
  const ok = { name: 'X', kind: 'beast', health: 1, damage: 1, difficulty: 1 }, bad = (o, msg) => assert.throws(() => w.ENEMIES({ x_test: { ...ok, ...o } }), msg);
  bad({ helth: 3 }, /"helth" is not a word here/); bad({ kind: 'dragon' }, /kind is one of/); bad({ health: '4' }, /health must be a number/);
  bad({ causes: { sleepy: 'often' } }, /condition "sleepy" does not exist/); bad({ causes: 'poisoned' }, /causes is \{ condition/); bad({ causes: { poisoned: 'always' } }, /how often "poisoned"/); bad({ name: '' }, /needs a name/); bad({ phase: { at: 1 } }, /"at" is not a word/);
  assert.throws(() => w.ENEMIES({ frost_wolf: ok }), /written twice/); assert.throws(() => w.ENEMY_VARIANTS({ beast: { big: { name: 'Big', hp: 1 } } }), /"hp" is not a word/);
});

test('what enemies leave behind exists, and every enemy has a picture', () => {
  for (const [id, list] of Object.entries(w.CRAFT.drops)) for (const [m, n, chance] of list) { assert.ok(w.CRAFT.mats[m], `${id}: ${m}`); assert.ok(n >= 1 && chance > 0 && chance <= 1, `${id}: ${m}`); }
  const TO_DRAW = ['hollow_miner'];   // still without a picture: take it off this list when it has one
  assert.deepEqual(Object.keys(w.RULES.enemies).filter(id => !w.IMAGES['enemy_' + id]), TO_DRAW);
});
