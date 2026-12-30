// Leatherwork: at a workbench (Ysmund, Hvitmark). The test is Craft; a Ranger may use Survival.
// One recipe is one block: what it needs, what it makes, what that does, what it is worth and how you learn it.
// The words are explained in js/crafts.js. Where a story teaches a recipe, it says so itself (recipe: 'fish_stew').
// The order counts: an experiment that comes close gets the hint of the first recipe here that shares a material.

RECIPES({
  craft: 'leatherwork',
  recipes: {
    cart_harness: {
      needs: { cured_leather: 2, tallow: 1 },
      test: 3,
      unlock: ['story', 'experiment'],
      makes: { effect: 'harness' },
      learn: {
        where: 'ysmund',
        how: 'Hallvard the wainwright in Ysmund teaches it, for a price.',
        hint: 'More leather, and something to make it supple.' } },

    hunters_snare: {
      needs: { hide: 1, pine_resin: 1 },
      test: 2,
      unlock: ['start', 'story', 'apart', 'experiment'],
      makes: 1,
      item: {
        name: 'Hunter\'s Snare',
        text: 'One more find every time you gather successfully.',
        kind: 'key' },
      sell: { value: 7 },
      known: ['hunter', 'ranger'],
      takeApart: 'hunters_snare',
      learn: {
        where: 'camp',
        how: 'Hunters know it. So do the hunters at Hvitmark, if you sit at their fire.',
        hint: 'One hide, and something sticky.' } },

    resin_bandage: {
      needs: { hide: 1, pine_resin: 1, frostcap: 1 },
      test: 2,
      unlock: ['story', 'experiment'],
      makes: { item: 'resin_bandage', count: 2 },
      sell: { value: 5, likes: ['camp'] },
      learn: {
        where: 'camp',
        how: 'The hunters at Hvitmark bind their wounds with strips of hide and pine resin. Ask them.',
        hint: 'A strip of something tough, something sticky from a tree, and a herb that soothes.' } },

    fur_bundle: {
      needs: { hide: 3 },
      test: 2,
      unlock: ['story', 'experiment'],
      makes: { crate: 'furs' },
      learn: {
        where: 'saltmere',
        how: 'The fur dealer on Saltmere market packs crates for the ships going south. Lend a hand.',
        hint: 'Only hides. More of them.' } },

    fur_cloak: {
      level: 3,
      needs: { cured_leather: 1, hide: 1, tallow: 1 },
      test: 4,
      unlock: ['story', 'experiment', 'level'],
      makes: 1,
      item: {
        name: 'Rimeborn Fur Cloak',
        text: 'Sealed with resin and fat, made for the long hunts. +1 armour and +1 Survival while you wear it.',
        kind: 'gear', slot: 'body', armour: 1, skills: { survival: 1 } },
      sell: { value: 30, likes: ['greyhold', 'saltmere'] },
      learn: {
        where: 'camp',
        how: 'Elder Siv\'s people wear them on the long hunts. Become a true friend of the clans and ask her.',
        hint: 'Hide, made supple, and sealed against the wet.' } },

    oilskin_coat: {
      level: 2,
      needs: { cured_leather: 2, whale_oil: 1 },
      test: 3,
      unlock: ['story', 'experiment', 'level', 'blueprint'],
      makes: 1,
      item: {
        name: 'Oilskin Coat',
        text: 'Two hides worked with whale oil until they shine. +1 Survival and +1 Stealth while you wear it.',
        kind: 'gear', slot: 'body', armour: 0, skills: { survival: 1, stealth: 1 } },
      sell: { value: 24, likes: ['ysmund'] },
      learn: {
        how: 'The old wreckers of Skerry Point wore them on the flats. Someone in Saltmere still remembers.',
        hint: 'Two hides, made to shine with something from a lamp.' } },

    // Class work: only this class can make it, and knows how from the start. What you make, anyone can wear.
    knife_harness: {
      class: 'rogue',
      needs: { cured_leather: 1, iron_bar: 1 },
      test: 3,
      unlock: ['class', 'rogue'],
      makes: 1,
      item: {
        name: 'Knife Harness',
        text: 'Six small blades, all within reach. +1 damage on Stealth attacks.',
        kind: 'gear', slot: 'trinket', skillDmg: { stealth: 1 } },
      sell: { value: 30 },
      rogue: true },

    night_cloak: {
      class: 'rogue',
      level: 3,
      needs: { cured_leather: 2, coal: 1, pearl: 1 },
      test: 5,
      unlock: ['class', 'rogue'],
      makes: 1,
      item: {
        name: 'Night Cloak',
        text: 'Black as a harbour at midnight. Armour 1, +1 Stealth and +1 Deceit.',
        kind: 'gear', slot: 'body', armour: 1, skills: { stealth: 1, deceit: 1 } },
      sell: { value: 55 },
      rogue: true },

    fletched_quiver: {
      class: 'ranger',
      needs: { cured_leather: 1, pine_resin: 1, iron_bar: 1 },
      test: 3,
      unlock: ['class'],
      makes: 1,
      item: {
        name: 'Fletched Quiver',
        text: 'Every arrow cut by your own hand. +1 Arms.',
        kind: 'gear', slot: 'trinket', skills: { arms: 1 } },
      sell: { value: 28 } },

    storm_bow: {
      class: 'ranger',
      level: 3,
      needs: { hide: 1, pine_resin: 2, frost_crystal: 1 },
      test: 5,
      unlock: ['class'],
      makes: 1,
      item: {
        name: 'Storm Bow',
        text: 'It hums before the wind turns. Needs both hands. +3 damage and +1 Arms.',
        kind: 'gear', slot: 'main', weaponDmg: 3, bow: true, twoHanded: true, skills: { arms: 1 } },
      sell: { value: 58 } },
    // Made materials (craften v3): every crafter knows these, and the work above needs them.
    cured_leather: {
      needs: { hide: 2, salt: 1 },
      test: 1,
      unlock: ['start'],
      known: ['all'],
      makes: { mat: 'cured_leather', count: 2 },
      learn: { how: 'Every leatherworker starts here.', hint: 'Hide that will not rot: rub something into it.' } }
  }
});
