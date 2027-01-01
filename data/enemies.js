// ENEMIES: everything you can fight, each one whole block. The words are explained in js/enemies.js.
//   health, damage and difficulty are for level 1; fights grow with the place and your level (data/rules.js: scale)
//   drops: the chance of one piece (0.4 = 4 in 10), or { count, chance }; the materials stand in data/crafts/materials.js
// Which enemies stand together in a fight is decided by the stories (fights) and data/threats.js.
// A new enemy: a block here, and its picture enemy_<name of the block> in data/images.js.

ENEMIES({
  frost_wolf: {
    name: 'Frost Wolf',
    kind: 'beast',
    health: 4, damage: 2, difficulty: 3,
    causes: { wounded: 'sometimes' },
    drops: { wolf_pelt: 0.7, bone: 0.4, sinew: 0.4 } },

  quay_thug: {
    name: 'The Doorman',
    kind: 'human',
    health: 7, damage: 2, difficulty: 3,
    drops: { iron_bar: 0.3, cured_leather: 0.3 } },

  mira_crew: {
    name: "Mira's Crew",
    kind: 'human',
    health: 6, damage: 2, difficulty: 3,
    drops: { iron_bar: 0.3, cured_leather: 0.3 } },

  rimeborn_spear: {
    name: 'Rimeborn Spear',
    kind: 'human',
    health: 6, damage: 3, difficulty: 4,
    causes: { wounded: 'sometimes' },
    drops: { iron_bar: 0.3, wolf_pelt: 0.3 } },

  jorik: {
    name: 'Jorik Flint, knife drawn',
    kind: 'human', unique: true,
    health: 6, damage: 2, difficulty: 2 },

  road_reaver: {
    name: 'Road Reaver',
    kind: 'human',
    health: 7, damage: 2, difficulty: 3,
    causes: { wounded: 'sometimes' },
    drops: { iron_bar: 0.4, cured_leather: 0.4 } },

  drowned_thug: {
    name: 'Tunnel Smuggler',
    kind: 'human',
    health: 6, damage: 2, difficulty: 3,
    drops: { cured_leather: 0.3, seal_oil: 0.3 } },

  hollowed: {
    name: 'Hollowed',
    kind: 'silence',
    health: 8, damage: 3, difficulty: 4,
    causes: { frostbitten: 'sometimes' },
    drops: { bone: 0.5, frost_crystal: 0.1 } },

  pale_silence: {
    name: 'The Pale Silence',
    kind: 'silence', boss: true, unique: true,
    health: 30, damage: 3, difficulty: 3,
    causes: { frostbitten: 'sometimes', marked: 'sometimes' },
    phase: { below: 0.5, heals: 5, damage: 1 } },

  ice_bear: {
    name: 'Great White Bear',
    kind: 'beast',
    health: 12, damage: 3, difficulty: 4,
    causes: { wounded: 'often' },
    drops: { bear_meat: { count: 2, chance: 1 }, bear_hide: 0.6, ice_bear_pelt: 0.25, bear_heart: 0.3 } },

  deepcrawler: {
    name: 'Deepcrawler',
    kind: 'beast',
    health: 5, damage: 2, difficulty: 3,
    causes: { poisoned: 'often' },
    drops: { snake_venom: 0.6, bone: 0.3 } },

  // The Restless Barrow: a Hollowed that is easier to hit, for the first threat near Ysmund.
  barrow_shade: {
    name: 'Barrow Shade',
    kind: 'silence',
    health: 8, damage: 3, difficulty: 3,
    causes: { frostbitten: 'sometimes' },
    drops: { bone: 0.6, gold_leaf: 0.05 } },

  hollow_miner: {
    name: 'Hollowed Miner',
    kind: 'silence',
    health: 7, damage: 2, difficulty: 4,
    causes: { frostbitten: 'sometimes' },
    drops: { bone: 0.4, copper_ore: 0.3, lead: 0.2 } },

  // Chapter 3: House Corvane's men on Skerry Point.
  lampwarden: {
    name: 'Lampwarden',
    kind: 'human',
    health: 6, damage: 2, difficulty: 3,
    drops: { iron_bar: 0.3, seal_oil: 0.4 } },

  // Chapter 3: the keeper of the black lamp.
  lamplighter: {
    name: 'The Lamplighter',
    kind: 'human', boss: true, unique: true,
    health: 20, damage: 3, difficulty: 3,
    phase: { below: 0.5, heals: 4, damage: 1 } }
});

// Enemies of the same kind are not all alike. Each ordinary enemy has a chance (data/rules.js: variantChance) to be a
// variant of its kind; two of the same enemy in one fight are never the same variant. Bosses and unique enemies never are.
//   health: part of its health added or taken (0.3 = +30%)   damage, difficulty: added   rare: comes up less often
ENEMY_VARIANTS({
  beast: {
    young: { name: 'Young', health: -0.3, damage: -1 },
    scarred: { name: 'Scarred', health: 0.3 },
    savage: { name: 'Savage', damage: 1 },
    alpha: { name: 'Alpha', health: 0.2, damage: 1, difficulty: 1, rare: true }
  },
  human: {
    green: { name: 'Green', health: -0.3, difficulty: -1 },
    veteran: { name: 'Veteran', health: 0.3, difficulty: 1 },
    brutal: { name: 'Brutal', damage: 1 }
  },
  silence: {
    faded: { name: 'Faded', health: -0.3 },
    deep: { name: 'Deep-frozen', health: 0.2, damage: 1 }
  }
});
