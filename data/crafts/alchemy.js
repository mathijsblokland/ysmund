// Alchemy: at an alchemy table (Ysmund, Saltmere), or anywhere for an Alchemist. The test is Craft.
// One recipe is one block: what it needs, what it makes, what that does, what it is worth and how you learn it.
// The words are explained in js/crafts.js. Where a story teaches a recipe, it says so itself (recipe: 'fish_stew').
// The order counts: an experiment that comes close gets the hint of the first recipe here that shares a material.

RECIPES({
  craft: 'alchemy',
  recipes: {
    healing_draught: {
      needs: { bog_herb: 1, snowberries: 1 },
      test: 2,
      unlock: ['start', 'story', 'experiment'],
      makes: { item: 'healing_draught' },
      sell: { value: 9, likes: ['camp'] },
      known: ['alchemist'],
      learn: {
        where: 'saltmere',
        how: 'Alchemists know it. The Salt Exchange sells the recipe.',
        hint: 'The herb wants something sweet from the snow.' } },

    antidote: {
      needs: { frostcap: 1, bog_herb: 1, glass_vial: 1 },
      test: 3,
      unlock: ['story', 'experiment'],
      makes: { item: 'antidote' },
      sell: { value: 11 },
      learn: {
        where: 'saltmere',
        how: 'The sisters of Saltmere Abbey keep the old herbals.',
        hint: 'A cold mushroom would bind it.' } },

    firepot: {
      needs: { whale_oil: 1, glass_vial: 1 },
      test: 3,
      unlock: ['start', 'story', 'apart', 'experiment'],
      makes: { item: 'firepot' },
      sell: { value: 11, likes: ['greyhold'] },
      known: ['alchemist'],
      takeApart: 'firepot',
      learn: {
        how: 'Alchemists know it. Or take a firepot apart to see how it works.',
        hint: 'It needs fuel and something that burns hot.' } },

    frost_salve: {
      needs: { tallow: 1, frostcap: 1 },
      test: 3,
      unlock: ['story', 'experiment'],
      makes: { item: 'frost_salve', count: 2 },
      sell: { value: 9, likes: ['camp'] },
      learn: {
        where: 'ysmund',
        how: 'Commander Hedda\'s patrols carry it in tins. Earn the Watch\'s trust and ask at the Watchtower.',
        hint: 'Fat that keeps the cold out, and something from under the snow that heals.' } },

    smokebomb: {
      needs: { coal: 1, pine_resin: 1, salt: 1 },
      test: 3,
      unlock: ['rogue', 'story', 'apart', 'experiment'],
      makes: { item: 'smokebomb' },
      sell: { value: 9 },
      takeApart: 'smokebomb',
      rogue: true,
      learn: {
        where: 'ysmund',
        how: 'Smugglers on Ysmund harbour sell the trick at night. Or take a smokebomb apart.',
        hint: 'Fuel, something sticky that smokes, and a pinch of something white.' } },

    signal_flare: {
      needs: { whale_oil: 1, spices: 1, glass_vial: 1 },
      test: 3,
      unlock: ['story', 'experiment'],
      makes: 2,
      item: {
        name: 'Signal Flare',
        text: 'Burns red, brighter than anything on the coast. In a fight it blinds: 1 damage to every enemy, and ordinary enemies lose a turn.',
        kind: 'use', dmg: 1, stun: true, aoe: true },
      sell: { value: 8 },
      learn: {
        how: 'The Watch makes them. Commander Hedda shows you, if you are working for her.',
        hint: 'Oil that burns, and a powder that burns red.' } },

    // Class work: only this class can make it, and knows how from the start. What you make, anyone can wear.
    vial_launcher: {
      class: 'alchemist',
      needs: { iron_bar: 1, pine_resin: 1, glass_vial: 1 },
      test: 3,
      unlock: ['class'],
      makes: 1,
      item: {
        name: 'Vial Launcher',
        text: 'A brass tube, a spring and a bad idea. +1 Craft, and +1 damage on Craft attacks.',
        kind: 'gear', slot: 'main', weaponDmg: 0, skillDmg: { craft: 1 }, skills: { craft: 1 } },
      sell: { value: 34 } },

    quicksilver_coat: {
      class: 'alchemist',
      level: 3,
      needs: { silver_blank: 1, cured_leather: 1, frostcap: 1 },
      test: 5,
      unlock: ['class'],
      makes: 1,
      item: {
        name: 'Quicksilver Coat',
        text: 'Hide treated until it shines like water. Armour 1, +1 Craft and +1 Lore.',
        kind: 'gear', slot: 'body', armour: 1, skills: { craft: 1, lore: 1 } },
      sell: { value: 55 } },
    // Made materials (craften v3): every crafter knows these, and the work above needs them.
    glass_vial: {
      needs: { kelp: 1, coal: 1 },
      test: 1,
      unlock: ['start'],
      known: ['all'],
      makes: { mat: 'glass_vial', count: 2 },
      learn: { how: 'Every alchemist starts by blowing glass.', hint: 'Burn the weed of the sea, very hot.' } }
  }
});
