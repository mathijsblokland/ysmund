// Runecraft: at a runestone (Saltmere Abbey, the Drowned Spire). The test is Arcana.
// One recipe is one block: what it needs, what it makes, what that does, what it is worth and how you learn it.
// The words are explained in js/crafts.js. Where a story teaches a recipe, it says so itself (recipe: 'fish_stew').
// The order counts: an experiment that comes close gets the hint of the first recipe here that shares a material.

RECIPES({
  craft: 'runecraft',
  recipes: {
    frostward_charm: {
      needs: { frost_crystal: 1, silver_blank: 1 },
      test: 4,
      unlock: ['story', 'experiment', 'blueprint'],
      makes: 1,
      item: {
        name: 'Frostward Charm',
        text: 'A Vael rune in silver and frost crystal. While you carry it, you cannot be frostbitten. The Rimeborn know this sign.',
        kind: 'key', immune: ['frostbitten'] },
      sell: { value: 30, likes: ['greyhold', 'saltmere'] },
      learn: {
        how: 'The Vael carved it. Something in the Drowned Spire may still show how.',
        hint: 'The crystal wants a metal that holds a rune.' } },

    rune_of_light: {
      needs: { rune_chalk: 1, frost_crystal: 1, pearl: 1 },
      test: 4,
      unlock: ['experiment', 'level'],
      makes: 1,
      item: {
        name: 'Rune of Light',
        text: 'In a fight: light on every enemy (3), more against the Silence.',
        kind: 'use', dmg: 3, aoe: true, fire: true },
      sell: { value: 26, likes: ['ysmund'] },
      learn: {
        how: 'Only by experimenting at a runestone. Light and the sea belong together.',
        hint: 'The crystal wants something born in the sea.' } },

    tide_amulet: {
      level: 2,
      needs: { pearl: 1, silver_blank: 1 },
      test: 4,
      unlock: ['story', 'experiment', 'level'],
      makes: 1,
      item: {
        name: 'Tide Amulet',
        text: 'A pearl in silver, carved with a Vael rune for the sea. +1 Persuasion and +1 Lore while you wear it.',
        kind: 'gear', slot: 'neck', skills: { persuasion: 1, lore: 1 } },
      sell: { value: 36, likes: ['saltmere'] },
      learn: {
        where: 'saltmere',
        how: 'Sister Ada has seen one in the abbey\'s oldest book. Or try it at a runestone: the sea and a metal that holds a rune.',
        hint: 'The sea\'s own gem, set in a metal that holds a rune.' } },

    clear_lens: {
      needs: { sea_glass: 2, silver_blank: 1 },
      test: 4,
      unlock: ['story', 'experiment'],
      makes: 1,
      item: {
        name: 'Clear Lens',
        text: 'Sea glass polished into a lens and set in silver, on a chain. You see what is really there. +1 Lore and +1 Arcana while you wear it.',
        kind: 'gear', slot: 'neck', skills: { lore: 1, arcana: 1 } },
      sell: { value: 32, likes: ['saltmere'] },
      learn: {
        how: 'Sister Ada at Saltmere Abbey polishes sea glass into lenses for the star-charts. Bring her sea glass.',
        hint: 'Glass from the sea, more than one piece, and a metal that holds a rune.' } },

    // Class work: only this class can make it, and knows how from the start. What you make, anyone can wear.
    ember_rune: {
      class: 'mage',
      needs: { rune_chalk: 1, coal: 1, silver_blank: 1 },
      test: 3,
      unlock: ['class'],
      makes: 1,
      item: {
        name: 'Ember Rune',
        text: 'A silver rune that never quite cools. +1 damage on Arcana attacks.',
        kind: 'gear', slot: 'trinket', skillDmg: { arcana: 1 } },
      sell: { value: 32 } },

    frostglass_staff: {
      class: 'mage',
      level: 3,
      needs: { rune_chalk: 1, frost_crystal: 2, sea_glass: 1 },
      test: 5,
      unlock: ['class'],
      makes: 1,
      item: {
        name: 'Frostglass Staff',
        text: 'Needs both hands. +2 Arcana in a fight, and +1 damage on Arcana attacks.',
        kind: 'gear', slot: 'main', weaponDmg: 0, arcana: 2, skillDmg: { arcana: 1 }, twoHanded: true },
      sell: { value: 60 } },
    // Made materials (craften v3): every crafter knows these, and the work above needs them.
    rune_chalk: {
      needs: { salt: 1, kelp: 1 },
      test: 1,
      unlock: ['start'],
      known: ['all'],
      makes: { mat: 'rune_chalk', count: 2 },
      learn: { how: 'Every rune carver starts by making chalk.', hint: 'Something white from the sea, pressed hard.' } }
  }
});
