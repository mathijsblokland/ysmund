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
      unlock: ['story', 'master', 'experiment'],
      makes: 2,
      item: {
        name: 'Mulled Spiced Wine',
        text: 'Heals 2 and makes you Inspired: +1 on your next check.',
        kind: 'use', food: true, heal: 2, cond: 'inspired' },
      sell: { value: 7, likes: ['camp'] },
      learn: {
        where: 'saltmere',
        how: 'Greta at the Frozen Kettle teaches it, for crowns. Sold in Saltmere, where they drink it every winter.',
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
      makes: { mat: 'tallow', count: 1 },
      learn: { how: 'Every cook knows how to boil fat.', hint: 'Fat, boiled down.' } },

    // Craften v3, step 8: the rest of Cooking (docs/recepten/cooking.md). Most come as a choice at a craft level up.
    flour: {
      needs: { barley: 2 },
      test: 1,
      unlock: ['start'],
      known: ['all'],
      makes: { mat: 'flour', count: 1 },
      learn: { how: 'Every cook knows how to grind grain.', hint: 'Grain, ground fine.' } },

    trail_bread: {
      needs: { flour: 1, salt: 1 },
      test: 1,
      unlock: ['level', 'experiment'],
      makes: { mat: 'trail_bread', count: 3 },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Bread that keeps: flour and something to keep it.' } },

    kelp_broth: {
      needs: { kelp: 2, salt: 1 },
      test: 1,
      unlock: ['experiment', 'level'],
      makes: 2,
      item: {
        name: 'Kelp Broth',
        text: 'Salty and thin, but hot. Heals 2.',
        kind: 'use', food: true, heal: 2 },
      sell: { value: 4 },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Weed from the sea, boiled with something.' } },

    smoked_cod: {
      level: 2,
      needs: { cod: 2, pine_resin: 1 },
      test: 1,
      unlock: ['level', 'experiment', 'story'],
      makes: { mat: 'smoked_cod', count: 2 },
      learn: { how: 'It may come to you as your cooking grows, or somebody on the road may show you.', hint: 'Fish over a smoky fire.' } },

    honey_cakes: {
      level: 2,
      needs: { flour: 1, honey: 1 },
      test: 1,
      unlock: ['level', 'master'],
      makes: 2,
      item: {
        name: 'Honey Cakes',
        text: 'Sticky and sweet. Heals 1, and you are Inspired: +1 on your next test.',
        kind: 'use', food: true, heal: 1, cond: 'inspired' },
      sell: { value: 9, likes: ['saltmere'] },
      learn: { how: 'Greta at the Frozen Kettle teaches it, for crowns. It may come to you as your cooking grows.', hint: 'Something sweet, baked.' } },

    venison_stew: {
      level: 3,
      needs: { venison: 1, snowberries: 1, salt: 1 },
      test: 1,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Venison Stew',
        text: 'Heals 4 and makes you Well-fed for 2 days.',
        kind: 'use', food: true, heal: 4, cond: 'well_fed', days: 2 },
      sell: { value: 9, likes: ['camp'] },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Deer, berries and salt in a pot.' } },

    reindeer_porridge: {
      level: 3,
      needs: { barley: 1, reindeer_milk: 1 },
      test: 1,
      unlock: ['level', 'experiment'],
      makes: 2,
      item: {
        name: 'Reindeer Porridge',
        text: 'Thick and warm. Heals 3 and makes you Well-fed for 1 day.',
        kind: 'use', food: true, heal: 3, cond: 'well_fed', days: 1 },
      sell: { value: 7, likes: ['camp'] },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Grain cooked in milk.' } },

    pemmican: {
      level: 4,
      needs: { venison: 1, tallow: 1, snowberries: 1 },
      test: 2,
      unlock: ['level'],
      makes: { mat: 'pemmican', count: 4 },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Meat, fat and berries, pounded together.' } },

    fried_eggs: {
      level: 4,
      needs: { seabird_eggs: 2, tallow: 1 },
      test: 2,
      unlock: ['experiment', 'level'],
      makes: 2,
      item: {
        name: 'Fried Seabird Eggs',
        text: 'Quick and filling. Heals 3.',
        kind: 'use', food: true, heal: 3 },
      sell: { value: 6 },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Eggs need fat in the pan.' } },

    barley_ale: {
      level: 5,
      needs: { barley: 2, honey: 1 },
      test: 2,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Barley Ale',
        text: 'Brown and strong. Heals 1, and your crew is happier (+1 mood).',
        kind: 'use', heal: 1, crewMood: 1 },
      sell: { value: 10, likes: ['greyhold', 'camp'] },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Grain and something sweet, left to work.' } },

    smoked_cod_crate: {
      level: 5,
      needs: { smoked_cod: 8 },
      test: 2,
      unlock: ['level'],
      makes: { crate: 'salted_fish', count: 2 },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Smoked fish, by the crate.' } },

    hunters_roast: {
      level: 6,
      needs: { venison: 2, spices: 1, tallow: 1 },
      test: 2,
      unlock: ['level', 'master'],
      makes: 2,
      item: {
        name: 'Hunter\'s Roast',
        text: 'Heals 6 and you are Inspired: +1 on your next test.',
        kind: 'use', food: true, heal: 6, cond: 'inspired' },
      sell: { value: 14, likes: ['camp'] },
      learn: { how: 'Greta at the Frozen Kettle teaches it, for crowns. It may come to you as your cooking grows.', hint: 'A big piece of deer, spiced and roasted.' } },

    frostcap_soup: {
      level: 6,
      needs: { frostcap: 2, kelp: 1 },
      test: 2,
      unlock: ['experiment', 'level'],
      makes: 2,
      item: {
        name: 'Frostcap Soup',
        text: 'Warms you through. Heals 2, cures Frostbitten and makes you Warm for 1 day.',
        kind: 'use', food: true, heal: 2, cures: 'frostbitten', cond: 'warm', days: 1 },
      sell: { value: 9 },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Mushrooms from the snow, in broth.' } },

    ship_biscuit: {
      level: 7,
      needs: { flour: 2, kelp: 1 },
      test: 2,
      unlock: ['level', 'blueprint'],
      makes: { mat: 'ship_biscuit', count: 4 },
      learn: { how: 'It may come to you as your cooking grows, or from a blueprint.', hint: 'Hard bread for long voyages. Something salty from the sea in it.' } },

    honey_mead: {
      level: 7,
      needs: { honey: 3, spices: 1 },
      test: 2,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Honey Mead',
        text: 'Golden and warm. Heals 1 and makes you Warm for 2 days. Inns pay well for it.',
        kind: 'use', heal: 1, cond: 'warm', days: 2 },
      sell: { value: 16, likes: ['ysmund', 'greyhold'] },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Honey, spice and time.' } },

    snowberry_tart: {
      level: 7,
      needs: { flour: 1, snowberries: 2, tallow: 1 },
      test: 2,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Snowberry Tart',
        text: 'Heals 3 and you are Inspired: +1 on your next test.',
        kind: 'use', food: true, heal: 3, cond: 'inspired' },
      sell: { value: 11, likes: ['camp'] },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Berries in a crust that needs fat.' } },

    spiced_sausage: {
      level: 8,
      needs: { venison: 1, spices: 1, salt: 1 },
      test: 3,
      unlock: ['level'],
      makes: { mat: 'spiced_sausage', count: 3 },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Meat, salt and southern spice, in a skin.' } },

    crew_feast: {
      level: 8,
      needs: { venison: 2, cod: 2, wine: 1, flour: 1 },
      test: 3,
      unlock: ['level', 'master'],
      makes: 1,
      item: {
        name: 'Feast for the Crew',
        text: 'Heals 7, makes you Well-fed for 3 days, and your crew is happier (+2 mood).',
        kind: 'use', food: true, heal: 7, cond: 'well_fed', days: 3, crewMood: 2 },
      sell: { value: 22 },
      learn: { how: 'Greta at the Frozen Kettle teaches it, for crowns. It may come to you as your cooking grows.', hint: 'Meat, fish, bread and wine: everything at once.' } },

    saltmere_pie: {
      level: 9,
      needs: { cod: 1, salt: 1, flour: 1, wine: 1 },
      test: 3,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Saltmere Pie',
        text: 'Fish and wine under a crust. Heals 6 and makes you Well-fed for 2 days.',
        kind: 'use', food: true, heal: 6, cond: 'well_fed', days: 2 },
      sell: { value: 13, likes: ['saltmere'] },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Fish under a crust, with something from Saltmere.' } },

    smoked_eel: {
      level: 9,
      needs: { eel: 2, pine_resin: 1 },
      test: 3,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Smoked Eel',
        text: 'Black, rich and it keeps. Heals 4.',
        kind: 'use', food: true, heal: 4 },
      sell: { value: 10, likes: ['ysmund'] },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'A long fish over a smoky fire.' } },

    wayfarer_ration: {
      level: 10,
      needs: { pemmican: 1, ship_biscuit: 1, smoked_cod: 1 },
      test: 3,
      unlock: ['level'],
      makes: { mat: 'wayfarer_ration', count: 6 },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Three kinds of road food, packed together.' } },

    herb_tea: {
      level: 10,
      needs: { bog_herb: 1, honey: 1 },
      test: 3,
      unlock: ['experiment', 'level'],
      makes: 2,
      item: {
        name: 'Bog Herb Tea',
        text: 'Bitter, then sweet. Heals 1 and cures Poisoned.',
        kind: 'use', heal: 1, cures: 'poisoned' },
      sell: { value: 10 },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'A marsh herb, sweetened.' } },

    pickled_herring: {
      level: 11,
      needs: { cod: 2, wine: 1, salt: 1 },
      test: 3,
      unlock: ['level'],
      makes: 3,
      item: {
        name: 'Pickled Fish',
        text: 'Sharp and salty, it keeps on any voyage. Heals 3 and makes you Well-fed for 2 days.',
        kind: 'use', food: true, heal: 3, cond: 'well_fed', days: 2 },
      sell: { value: 8 },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Fish in something sour.' } },

    cloudberry_jam: {
      level: 11,
      needs: { snowberries: 3, honey: 1 },
      test: 3,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Cloudberry Jam',
        text: 'A pot of summer. Heals 3, and your crew is happier (+1 mood). Ysmund pays well for it.',
        kind: 'use', food: true, heal: 3, crewMood: 1 },
      sell: { value: 12, likes: ['ysmund'] },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Berries and honey, boiled thick.' } },

    ice_cellar_fish: {
      level: 12,
      needs: { cod: 3, frost_crystal: 1 },
      test: 4,
      unlock: ['level'],
      makes: { mat: 'ice_cellar_fish', count: 6 },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Fish packed in something that never melts.' } },

    hearth_bread: {
      level: 12,
      needs: { flour: 2, tallow: 1, honey: 1 },
      test: 4,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Hearth Bread',
        text: 'Dense and golden. Heals 3 and makes you Well-fed for 3 days.',
        kind: 'use', food: true, heal: 3, cond: 'well_fed', days: 3 },
      sell: { value: 12 },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Bread with fat and something sweet in it.' } },

    whalers_supper: {
      level: 13,
      needs: { whale_fat: 2, barley: 1, cod: 1 },
      test: 4,
      unlock: ['level', 'story'],
      makes: 2,
      item: {
        name: 'Whaler\'s Supper',
        text: 'What the whalers eat after a hunt. Heals 8, and your crew is happier (+1 mood).',
        kind: 'use', food: true, heal: 8, crewMood: 1 },
      sell: { value: 16, likes: ['ysmund'] },
      learn: { how: 'It may come to you as your cooking grows, or somebody on the road may show you.', hint: 'Fat, grain and fish: a whaler\'s meal.' } },

    mushroom_ragout: {
      level: 13,
      needs: { frostcap: 2, venison: 1, wine: 1 },
      test: 4,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Mushroom Ragout',
        text: 'Heals 5 and you are Inspired: +1 on your next test.',
        kind: 'use', food: true, heal: 5, cond: 'inspired' },
      sell: { value: 15 },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Mushrooms and meat, slowly in wine.' } },

    smoked_venison: {
      level: 14,
      needs: { venison: 2, pine_resin: 1, salt: 1 },
      test: 4,
      unlock: ['level'],
      makes: 3,
      item: {
        name: 'Smoked Venison',
        text: 'Dark and chewy, it keeps for weeks. Heals 5.',
        kind: 'use', food: true, heal: 5 },
      sell: { value: 10, likes: ['camp'] },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Deer over a smoky fire.' } },

    bear_steak: {
      level: 14,
      needs: { bear_meat: 1, salt: 1, spices: 1 },
      test: 4,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Bear Steak',
        text: 'Heavy and strong. Heals 8 and you are Inspired: +1 on your next test.',
        kind: 'use', food: true, heal: 8, cond: 'inspired' },
      sell: { value: 18, likes: ['greyhold'] },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'The meat of a great beast, spiced.' } },

    captains_table: {
      level: 15,
      needs: { venison: 2, wine: 2, flour: 1, spices: 1 },
      test: 4,
      unlock: ['level', 'master'],
      makes: 1,
      item: {
        name: 'Captain\'s Table',
        text: 'A meal for a whole crew. Heals 4, makes you Well-fed for 3 days, and your crew is much happier (+3 mood).',
        kind: 'use', food: true, heal: 4, cond: 'well_fed', days: 3, crewMood: 3 },
      sell: { value: 32 },
      learn: { how: 'Greta at the Frozen Kettle teaches it, for a favour. It may come to you as your cooking grows.', hint: 'Meat, wine, bread and spice: a captain\'s spread.' } },

    abbey_cheese: {
      level: 15,
      needs: { reindeer_milk: 3, salt: 1 },
      test: 4,
      unlock: ['level', 'story'],
      makes: 2,
      item: {
        name: 'Abbey Cheese',
        text: 'Pale and sharp, made the way the abbey makes it. Heals 4 and makes you Well-fed for 1 day. Saltmere pays well for it.',
        kind: 'use', food: true, heal: 4, cond: 'well_fed', days: 1 },
      sell: { value: 16, likes: ['saltmere'] },
      learn: { how: 'It may come to you as your cooking grows, or somebody on the road may show you.', hint: 'Milk, left to sour with salt.' } },

    golden_broth: {
      level: 16,
      needs: { eel: 1, bog_herb: 1, spices: 1 },
      test: 5,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Golden Broth',
        text: 'Heals 5 and cures Exhausted.',
        kind: 'use', food: true, heal: 5, cures: 'exhausted' },
      sell: { value: 16 },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'A rich fish broth with a herb from the marsh.' } },

    festival_cake: {
      level: 16,
      needs: { flour: 3, honey: 2, snowberries: 1 },
      test: 5,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Festival Cake',
        text: 'Heals 3, you are Inspired, and your crew is happier (+2 mood).',
        kind: 'use', food: true, heal: 3, cond: 'inspired', crewMood: 2 },
      sell: { value: 20, likes: ['saltmere', 'ysmund'] },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'A big sweet cake with berries.' } },

    feast_crate: {
      level: 17,
      needs: { smoked_cod: 6, salt: 2 },
      test: 5,
      unlock: ['level'],
      makes: { crate: 'salted_fish', count: 3 },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'A lot of smoked fish, salted and packed.' } },

    deepwater_chowder: {
      level: 18,
      needs: { eel: 2, cod: 1, spices: 1, tallow: 1 },
      test: 5,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Deepwater Chowder',
        text: 'Heals 10 and makes you Well-fed for 3 days.',
        kind: 'use', food: true, heal: 10, cond: 'well_fed', days: 3 },
      sell: { value: 20 },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Two fish of the deep, spiced and rich.' } },

    sailors_remedy: {
      level: 18,
      needs: { frostcap: 1, wine: 1, spices: 1 },
      test: 5,
      unlock: ['experiment', 'level'],
      makes: 2,
      item: {
        name: 'Sailor\'s Remedy',
        text: 'Cures Frostbitten and makes you Warm for 3 days.',
        kind: 'use', cures: 'frostbitten', cond: 'warm', days: 3 },
      sell: { value: 14 },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Hot spiced wine with a mushroom from the snow.' } },

    eel_pie: {
      level: 19,
      needs: { eel: 2, flour: 1, tallow: 1 },
      test: 5,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Eel Pie',
        text: 'Heals 7 and makes you Well-fed for 2 days.',
        kind: 'use', food: true, heal: 7, cond: 'well_fed', days: 2 },
      sell: { value: 16, likes: ['ysmund'] },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Eel under a crust.' } },

    banquet: {
      level: 20,
      needs: { venison: 2, eel: 2, wine: 2, honey: 1, flour: 2 },
      test: 6,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Banquet of Ysmund',
        text: 'Heals 10, makes you Well-fed for 3 days, and your crew is much happier (+3 mood).',
        kind: 'use', food: true, heal: 10, cond: 'well_fed', days: 3, crewMood: 3 },
      sell: { value: 48, likes: ['ysmund'] },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Everything the north has to offer, on one table.' } },

    rime_honey: {
      level: 22,
      needs: { honey: 3, frost_crystal: 1 },
      test: 6,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Rime Honey',
        text: 'Honey that never melts its frost. Heals 3 and makes you Warm for 3 days. Rare and much prized.',
        kind: 'use', food: true, heal: 3, cond: 'warm', days: 3 },
      sell: { value: 32, likes: ['saltmere', 'greyhold'] },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Honey and something cold that does not melt.' } },

    heros_breakfast: {
      level: 23,
      needs: { flour: 1, bear_meat: 1, seabird_eggs: 2, tallow: 1 },
      test: 6,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Hero\'s Breakfast',
        text: 'Heals 8, makes you Well-fed for 3 days, and you are Inspired.',
        kind: 'use', food: true, heal: 8, cond: 'well_fed', days: 3 },
      sell: { value: 24 },
      learn: { how: 'It may come to you as your cooking grows.', hint: 'Bread, eggs and a great beast\'s meat.' } }
  }
});
