// Cooking: at a campfire, anywhere. The test is Survival.
// One recipe is one block: what it needs, what it makes, what that does, what it is worth and how you learn it.
// The words are explained in js/crafts.js. Where a story teaches a recipe, it says so itself (recipe: 'fish_stew').
// The order counts: an experiment that comes close gets the hint of the first recipe here that shares a material.

RECIPES({
  craft: 'cooking',
  recipes: {
    fish_stew: {
      needs: { cod: 2, salt: 1 },
      test: 2,
      unlock: ['story', 'experiment'],
      makes: 2,
      item: {
        name: 'Hearty Fish Stew',
        text: 'Heals 4 and makes you Well-fed: +3 maximum health for 3 days.',
        kind: 'use', food: true, heal: 4, cond: 'well_fed', days: 3 },
      sell: { value: 5, likes: ['ysmund'] },
      learn: {
        where: 'ysmund',
        how: 'Greta at the Frozen Kettle knows the best fish stew in the north.',
        hint: 'It smells like the harbour. Something to keep it needs to go in.' } },

    smoked_whale: {
      needs: { whale_fat: 1, pine_resin: 1 },
      test: 3,
      unlock: ['story', 'experiment'],
      makes: 2,
      item: {
        name: 'Smoked Whale',
        text: 'Heals 2. Warm inside for 3 days: the cold cannot frostbite you.',
        kind: 'use', food: true, heal: 2, cond: 'warm', days: 3, cures: 'frostbitten' },
      sell: { value: 7, likes: ['greyhold', 'saltmere'] },
      learn: {
        where: 'camp',
        how: 'A Rimeborn recipe. Eat with the hunters at Hvitmark, or earn Elder Siv\'s trust.',
        hint: 'Fat alone is not enough. Smoke needs something that burns slowly.' } },

    mulled_wine: {
      needs: { wine: 1, spices: 1, snowberries: 1 },
      test: 2,
      unlock: ['story', 'experiment'],
      makes: 2,
      item: {
        name: 'Mulled Spiced Wine',
        text: 'Heals 2 and makes you Inspired: +1 on your next check.',
        kind: 'use', food: true, heal: 2, cond: 'inspired' },
      sell: { value: 7, likes: ['camp'] },
      learn: {
        where: 'saltmere',
        how: 'Sold in Saltmere, where they drink it every winter.',
        hint: 'Something warm and sweet is still missing.' } },

    miners_pie: {
      level: 2,
      needs: { cod: 1, whale_fat: 1, frostcap: 1 },
      test: 3,
      unlock: ['story', 'experiment', 'level'],
      makes: 2,
      item: {
        name: 'Miner\'s Pie',
        text: 'A pie big enough for a whole crew. +6 health, Well fed for 3 days, and everyone in your crew is happier (+2 mood).',
        kind: 'use', food: true, heal: 6, cond: 'well_fed', days: 3, crewMood: 2 },
      sell: { value: 8, likes: ['greyhold'] },
      learn: {
        where: 'greyhold',
        how: 'The cook at the Lamp and Pick in Greyhold bakes them for the night shift. Taste one.',
        hint: 'Fish and fat, and something from under the snow to make it last a shift.' } },

    salted_crate: {
      needs: { cod: 8, salt: 2, kelp: 1 },
      test: 2,
      unlock: ['story', 'experiment'],
      makes: { crate: 'salted_fish', count: 2 },
      learn: {
        where: 'ysmund',
        how: 'Ysmund harbour salts its catch by the barrel. Help out on the quay and watch.',
        hint: 'A lot of fish, a lot of salt, and something from the sea to pack it in.' } },

    spiced_chowder: {
      needs: { cod: 1, kelp: 1, spices: 1 },
      test: 3,
      unlock: ['story', 'experiment'],
      makes: 2,
      item: {
        name: 'Spiced Chowder',
        text: 'Cod, kelp and southern spice. +5 health, cures Exhausted, and Well fed for 2 days.',
        kind: 'use', food: true, heal: 5, cures: 'exhausted', cond: 'well_fed', days: 2 },
      sell: { value: 6, likes: ['camp'] },
      learn: {
        how: 'The cook of the Striped Sail in Saltmere makes it for sailors who come in half-dead. Ask her.',
        hint: 'Fish and something green from the sea, and a warmth from the south.' } },
    // Made materials (craften v3): every crafter knows these, and the work above needs them.
    tallow: {
      needs: { whale_fat: 2 },
      test: 1,
      unlock: ['start'],
      known: ['all'],
      makes: { mat: 'tallow', count: 2 },
      learn: { how: 'Every cook knows how to boil fat.', hint: 'Fat, boiled down.' } }
  }
});
