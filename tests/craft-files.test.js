// Crafts in files of their own (js/crafts.js): a recipe written in words becomes what the engine reads, and a
// mistake is named at once, with the craft and the recipe. Run: node --test tests/craft-files.test.js
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), vm = require('vm');
const plain = x => JSON.parse(JSON.stringify(x));   // objects made inside the small workshop come from another realm
const code = fs.readFileSync(path.join(__dirname, '..', 'js', 'crafts.js'), 'utf8');
// A small workshop of its own, without the game: the rules of data/crafting.js, empty.
const workshop = () => {
  const window = {}; vm.runInNewContext(code, { window });
  const C = { recipes: {}, hints: {}, start: {}, dismantle: {}, home: { rogue: { recipes: [] } }, mats: {}, crafts: { cooking: { skill: 'survival' }, smithing: { skill: 'craft' } },
    gather: { ysmund: { skill: 'survival', common: [], rare: [] }, greyhold: { skill: 'arms', common: [], rare: [] } }, roads: {}, supplies: {}, matSale: { rare: {} },
    sell: { value: {}, likes: {} } };
  return { F: window.CRAFT_FILES, window, C, R: { items: { firepot: { kind: 'use' } } }, L: { items: {}, mats: {} } };
};

test('a recipe in words becomes the recipe, the item, its name, its worth and where it is liked', () => {
  const { F, window, C, R, L } = workshop();
  window.RECIPES({ craft: 'cooking', recipes: {
    fish_stew: { needs: { cod: 2, salt: 1 }, test: 2, makes: 2, known: ['hunter'],
      item: { name: 'Hearty Fish Stew', text: 'Heals 4.', kind: 'use', food: true, heal: 4, cond: 'well_fed', days: 3 },
      sell: { value: 5, likes: ['ysmund'] }, learn: { how: 'Greta knows it.', hint: 'Something to keep it.' } },
    salted_crate: { needs: { cod: 3 }, test: 2, makes: { crate: 'salted_fish', count: 2 } } } });
  window.RECIPES({ craft: 'smithing', recipes: {
    firepot: { needs: { coal: 1 }, test: 3, makes: { item: 'firepot' }, takeApart: 'firepot', rogue: true },
    cart_harness: { needs: { hide: 3 }, test: 3, makes: { effect: 'harness' } },
    spiked_shield: { class: 'fighter', level: 3, needs: { iron_ore: 2 }, test: 5, makes: 1, item: { name: 'Spiked Shield', text: 'Hits back.', kind: 'gear', slot: 'off' } } } });
  window.MATERIALS({ cod: { name: 'Cod', text: 'Fresh.', icon: 'fish', picture: 'mat_cod', gather: { ysmund: 2 }, road: ['coast'], market: { ysmund: 2 } },
    silver: { name: 'Silver', text: 'Rare.', icon: 'amulet', rare: true, gather: { greyhold: 'rare' }, sellsFor: 12 } });
  F.build(C, R, L);
  assert.deepEqual(plain(C.recipes.fish_stew), { craft: 'cooking', needs: { cod: 2, salt: 1 }, dc: 2, makes: 'fish_stew', n: 2, how: 'Greta knows it.' });
  assert.deepEqual(plain(R.items.fish_stew), { kind: 'use', food: true, heal: 4, cond: 'well_fed', days: 3 });
  assert.deepEqual(plain(L.items.fish_stew), ['Hearty Fish Stew', 'Heals 4.']);
  assert.equal(C.hints.fish_stew, 'Something to keep it.'); assert.equal(C.sell.value.fish_stew, 5); assert.deepEqual(plain(C.sell.likes.ysmund), ['fish_stew']);
  assert.deepEqual(plain(C.start.hunter), ['fish_stew']);
  assert.deepEqual(plain(C.recipes.salted_crate), { craft: 'cooking', needs: { cod: 3 }, dc: 2, crate: 'salted_fish', n: 2 });
  assert.deepEqual(plain(C.recipes.firepot), { craft: 'smithing', needs: { coal: 1 }, dc: 3, makes: 'firepot', n: 1 });
  assert.equal(C.dismantle.firepot, 'firepot'); assert.deepEqual(plain(C.home.rogue.recipes), ['firepot']);
  assert.deepEqual(plain(C.recipes.cart_harness), { craft: 'smithing', needs: { hide: 3 }, dc: 3, fx: 'harness', n: 1 });
  assert.deepEqual(plain(C.recipes.spiked_shield), { craft: 'smithing', needs: { iron_ore: 2 }, dc: 5, cls: 'fighter', level: 3, makes: 'spiked_shield', n: 1 });
  assert.deepEqual(plain(C.mats.cod), { icon: 'fish', img: 'mat_cod' }); assert.deepEqual(plain(C.mats.silver), { icon: 'amulet', img: 'mat_silver', rare: true });   // every material looks for mat_<id>
  assert.deepEqual(plain(L.mats.cod), ['Cod', 'Fresh.']);
  assert.deepEqual(plain(C.gather.ysmund.common), ['cod', 'cod']); assert.deepEqual(plain(C.gather.greyhold.rare), ['silver']);
  assert.deepEqual(plain(C.roads.coast), ['cod']); assert.equal(C.supplies.ysmund.cod, 2); assert.equal(C.matSale.rare.silver, 12);
});

test('a mistake names the craft and the recipe, and what is wrong', () => {
  const fails = (craft, recipes, why) => { const { F, window, C, R, L } = workshop(); window.RECIPES({ craft, recipes }); assert.throws(() => F.build(C, R, L), why); };
  fails('cooking', { stew: { needs: { cod: 1 }, test: 2, makes: 1, item: { name: 'S', text: 'T' }, tset: 3 } }, /cooking, stew: "tset" is not a word of a recipe/);
  fails('cooking', { stew: { needs: { cod: 1 }, makes: 1 } }, /cooking, stew: a recipe needs needs, test and makes/);
  fails('cooking', { stew: { needs: { cod: 1 }, test: 2, makes: 2 } }, /makes: a number needs an item/);
  fails('cooking', { stew: { needs: { cod: 1 }, test: 2, makes: 1, item: { text: 'T' } } }, /the item needs a name and a text/);
  fails('cooking', { firepot: { needs: { cod: 1 }, test: 2, makes: 1, item: { name: 'F', text: 'T' } } }, /the item "firepot" also stands in data\/rules.js/);
  fails('baking', { bread: { needs: { cod: 1 }, test: 2, makes: { item: 'firepot' } } }, /baking: this craft is not in data\/crafting.js/);
  const { F, window, C, R, L } = workshop(); window.MATERIALS({ cod: { name: 'Cod', text: 'Fresh.', icon: 'fish', gather: { ruin: 1 } } });
  assert.throws(() => F.build(C, R, L), /materials, cod: "ruin" has no gathering/);
});

test('the game has the story words made.<recipe> and craft.<craft>', () => {
  const { game } = require('./game'); const g = game().start(); const S = g.S;
  S.made = { lockpicks: 3 }; S.craftXp = { smithing: 7 };
  assert.equal(g.w.STORY_LANGUAGE.condition('made.lockpicks >= 3')(S), true);
  assert.equal(g.w.STORY_LANGUAGE.condition('craft.smithing >= 3')(S), true);
  assert.equal(g.w.STORY_LANGUAGE.condition('craft.cooking >= 2')(S), false);
});
