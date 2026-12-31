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
      learn: { how: 'Every alchemist starts by blowing glass.', hint: 'Burn the weed of the sea, very hot.' } },

    distilled_spirit: {
      needs: { wine: 1, snowberries: 1 },
      test: 1,
      unlock: ['start'],
      known: ['all'],
      makes: { mat: 'distilled_spirit', count: 2 },
      learn: { how: 'Every alchemist knows how to boil wine and catch the steam.', hint: 'Boil something from the south, and catch the steam in the snow.' } },

    lamp_oil: {
      level: 2,
      needs: { whale_oil: 1, tallow: 1 },
      test: 2,
      unlock: ['level', 'experiment'],
      makes: { mat: 'lamp_oil', count: 2 },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'Two fats, one from the sea and one from the fire, made clear.' } },

    sulphur_powder: {
      level: 4,
      needs: { sulphur: 2, coal: 1 },
      test: 2,
      unlock: ['level', 'experiment'],
      makes: { mat: 'sulphur_powder', count: 3 },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'Yellow and black, ground very carefully.' } },

    transmuted_silver: {
      level: 15,
      needs: { lead: 2, quicksilver: 1 },
      test: 6,
      unlock: ['story'],
      makes: { mat: 'silver_blank', count: 3 },
      learn: { where: 'saltmere', how: 'Sister Runa teaches it in the still-room of Saltmere Abbey, to someone who is good enough.', hint: 'A dull grey metal, and a bright one that runs.' } },

    // Craften v3, step 9: bottles for every craft level. What a bottle does (burn, ward, restore...): data/rules.js, items.
    smelling_salts: {
      level: 3,
      needs: { salt: 1, distilled_spirit: 1 },
      test: 2,
      unlock: ['experiment', 'level'],
      makes: 2,
      item: {
        name: 'Smelling Salts',
        text: 'One breath, and your eyes water and your head clears. Heals 1 and cures Exhausted.',
        kind: 'use', heal: 1, cures: 'exhausted' },
      sell: { value: 8, likes: ['greyhold'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'Something white and something strong, right under the nose.' } },

    strong_draught: {
      level: 4,
      needs: { bog_herb: 2, distilled_spirit: 1, glass_vial: 1 },
      test: 3,
      unlock: ['level', 'story'],
      makes: 1,
      item: {
        name: 'Strong Draught',
        text: 'The herb-seller\'s draught, twice as strong. Heals 12.',
        kind: 'use', heal: 12 },
      sell: { value: 18, likes: ['camp'] },
      learn: { where: 'saltmere', how: 'Sister Runa teaches it in the still-room of Saltmere Abbey. It may also come to you as your alchemy grows.', hint: 'A healing herb, drawn out with something strong.' } },

    bruise_ointment: {
      level: 4,
      needs: { tallow: 1, bog_herb: 1 },
      test: 2,
      unlock: ['experiment', 'level'],
      makes: 2,
      item: {
        name: 'Bruise Ointment',
        text: 'Green, and it smells of the marsh. Heals 3 and cures Wounded.',
        kind: 'use', heal: 3, cures: 'wounded' },
      sell: { value: 9, likes: ['greyhold', 'camp'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'A marsh herb, worked into fat.' } },

    blinding_dust: {
      level: 5,
      needs: { salt: 1, sulphur_powder: 1 },
      test: 3,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Blinding Dust',
        text: 'A handful in the wind. Every enemy is Blinded for 3 rounds: half of the blows that would hit you miss.',
        kind: 'use', foe: { blinded: 3 } },
      sell: { value: 10 },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'White and yellow, ground fine, and never into the wind.' } },

    calming_tonic: {
      level: 5,
      needs: { honey: 1, bog_herb: 1, glass_vial: 1 },
      test: 3,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Calming Tonic',
        text: 'A spoonful for everyone who has been on the road too long. Heals 2, and your crew is happier (+2 mood).',
        kind: 'use', heal: 2, crewMood: 2 },
      sell: { value: 11, likes: ['greyhold'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'A bitter herb, sweetened, in glass.' } },

    night_eye_drops: {
      level: 6,
      needs: { frostcap: 1, seal_oil: 1, glass_vial: 1 },
      test: 3,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Night Eye Drops',
        text: 'They sting, and then the dark has edges. +1 Stealth and +1 Survival for 2 days.',
        kind: 'use', cond: 'night_eyes', days: 2 },
      sell: { value: 12, likes: ['greyhold'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'A pale mushroom in the oil of an animal that hunts in black water.' } },

    acid_flask: {
      level: 6,
      needs: { sulphur_powder: 1, distilled_spirit: 1, glass_vial: 1 },
      test: 3,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Acid Flask',
        text: 'It eats buckles, leather and courage. 3 damage to every enemy, and they are Weakened for 3 rounds: they hit half as hard.',
        kind: 'use', dmg: 3, foe: { weakened: 3 } },
      sell: { value: 14, likes: ['greyhold'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'Yellow powder in strong spirit. Do not spill it.' } },

    pitch_pot: {
      level: 6,
      needs: { pine_resin: 1, lamp_oil: 1 },
      test: 3,
      unlock: ['experiment', 'level'],
      makes: 2,
      item: {
        name: 'Pitch Pot',
        text: 'It sticks, and it goes on burning. 1 damage to every enemy, and 1 more in each of the next 4 rounds.',
        kind: 'use', dmg: 1, burn: 4, fire: true },
      sell: { value: 12 },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'Lamp oil, and something that sticks.' } },

    ice_flask: {
      level: 7,
      needs: { frost_crystal: 1, glass_vial: 1 },
      test: 4,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Ice Flask',
        text: 'Break it at their feet. 2 damage to every enemy, and ordinary enemies lose their next turn.',
        kind: 'use', dmg: 2, stun: true },
      sell: { value: 16, likes: ['camp'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'Something that never melts, locked in glass.' } },

    greater_firepot: {
      level: 7,
      needs: { lamp_oil: 1, sulphur_powder: 1, glass_vial: 1 },
      test: 4,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Greater Firepot',
        text: 'Bigger, louder and much less safe. 6 damage to every enemy.',
        kind: 'use', dmg: 6, fire: true },
      sell: { value: 17, likes: ['greyhold'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'A firepot with better oil and a yellow powder in it.' } },

    silver_tongue_drops: {
      level: 8,
      needs: { nightshade: 1, honey: 1, glass_vial: 1 },
      test: 4,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Silver Tongue Drops',
        text: 'A drop on the tongue, no more. +1 Persuasion and +1 Deceit for 2 days.',
        kind: 'use', cond: 'silver_tongue', days: 2 },
      sell: { value: 15, likes: ['saltmere'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'A little of the berry that puts you to sleep, and a lot of something sweet.' } },

    poison_bait: {
      level: 8,
      needs: { nightshade: 1, tallow: 1 },
      test: 4,
      unlock: ['experiment', 'level'],
      makes: 2,
      item: {
        name: 'Poison Smoke',
        text: 'Lumps that smoulder and stink. Every enemy is Envenomed for 4 rounds: each time you hurt them, it is 1 more. They also lose 1 health in each of the next 2 rounds.',
        kind: 'use', burn: 2, foe: { envenomed: 4 } },
      sell: { value: 13 },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'Dark berries, rolled in fat.' } },

    panacea_drops: {
      level: 9,
      needs: { frostcap: 1, bog_herb: 1, honey: 1 },
      test: 4,
      unlock: ['level', 'story'],
      makes: 2,
      item: {
        name: 'Panacea Drops',
        text: 'Three old cures in one bottle. Heals 3 and cures Poisoned, Wounded, Frostbitten and Exhausted.',
        kind: 'use', heal: 3, cures: ['poisoned', 'wounded', 'frostbitten', 'exhausted'] },
      sell: { value: 17, likes: ['camp', 'saltmere'] },
      learn: { where: 'saltmere', how: 'Sister Runa teaches it in the still-room of Saltmere Abbey. It may also come to you as your alchemy grows.', hint: 'The mushroom, the herb, and honey to keep them friends.' } },

    fire_oil: {
      level: 9,
      needs: { lamp_oil: 1, sulphur_powder: 1 },
      test: 4,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Fire Oil',
        text: 'Wipe it on your weapon and strike a spark. +1 damage with your weapon for 3 days.',
        kind: 'use', cond: 'fire_blade', days: 3 },
      sell: { value: 20, likes: ['greyhold'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'Good oil and yellow powder, for an edge.' } },

    whalers_liniment: {
      level: 9,
      needs: { whale_fat: 1, spices: 1 },
      test: 4,
      unlock: ['experiment', 'level'],
      makes: 2,
      item: {
        name: 'Whaler\'s Liniment',
        text: 'It burns, and then it does not hurt any more. Heals 5 and cures Exhausted.',
        kind: 'use', heal: 5, cures: 'exhausted' },
      sell: { value: 14, likes: ['ysmund'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'Fat from the sea and heat from the south.' } },

    elixir_of_fate: {
      level: 10,
      needs: { pearl: 1, distilled_spirit: 1, glass_vial: 1 },
      test: 4,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Elixir of Fate',
        text: 'For one breath you see which way the coin will fall. +3 on your next check.',
        kind: 'use', cond: 'fated' },
      sell: { value: 24, likes: ['saltmere'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'A tear of the sea, dissolved in something strong.' } },

    sleeping_smoke: {
      level: 10,
      needs: { nightshade: 1, wine: 1 },
      test: 4,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Sleeping Vapour',
        text: 'Sweet, heavy, and hard to fight in. Ordinary enemies lose their next turn, and every enemy is Weakened for 3 rounds: they hit half as hard.',
        kind: 'use', stun: true, foe: { weakened: 3 } },
      sell: { value: 16 },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'The sleepy berry, steeped in wine.' } },

    bottled_storm: {
      level: 11,
      needs: { frost_crystal: 1, sulphur_powder: 1, glass_vial: 1 },
      test: 5,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Bottled Storm',
        text: 'You can hear it scratching at the cork. 5 damage to every enemy, and they are Blinded for 2 rounds: half of the blows that would hit you miss.',
        kind: 'use', dmg: 5, foe: { blinded: 2 } },
      sell: { value: 22, likes: ['greyhold'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'Cold and thunder in one bottle.' } },

    miners_lantern: {
      level: 11,
      needs: { lamp_oil: 1, iron_bar: 1, glass_vial: 1 },
      test: 4,
      unlock: ['level', 'blueprint'],
      makes: 1,
      item: {
        name: 'Everburning Lamp',
        text: 'No bigger than your fist, and it does not go out. +1 Stealth and +1 Survival for 6 days.',
        kind: 'use', cond: 'night_eyes', days: 6 },
      sell: { value: 22, likes: ['greyhold'] },
      learn: { how: 'It may come to you as your alchemy grows, or from a blueprint.', hint: 'Oil, glass, and something to hold them.' } },

    sea_fire: {
      level: 11,
      needs: { seal_oil: 2, sulphur_powder: 1 },
      test: 5,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Sea Fire',
        text: 'It burns on water. 4 damage to every enemy, and 1 more in each of the next 3 rounds.',
        kind: 'use', dmg: 4, burn: 3, fire: true },
      sell: { value: 19, likes: ['ysmund'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'The oil of a swimmer, and yellow powder.' } },

    antivenom: {
      level: 12,
      needs: { snake_venom: 1, bog_herb: 1, glass_vial: 1 },
      test: 5,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Antivenom',
        text: 'Made from the thing it stops. Cures Poisoned, and no poison can touch you for 6 days.',
        kind: 'use', cures: 'poisoned', cond: 'venomproof', days: 6 },
      sell: { value: 20, likes: ['greyhold'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'The poison itself, tamed by a herb.' } },

    liquid_courage: {
      level: 12,
      needs: { distilled_spirit: 1, spices: 1, barley: 1 },
      test: 4,
      unlock: ['experiment', 'level'],
      makes: 2,
      item: {
        name: 'Liquid Courage',
        text: 'You are taller than you were. +2 Arms and +1 Intimidation today and tomorrow.',
        kind: 'use', cond: 'bold', days: 1 },
      sell: { value: 17, likes: ['ysmund'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'Spirit, spice and a handful of grain.' } },

    ghostlight_vial: {
      level: 13,
      needs: { sea_glass: 1, rune_chalk: 1, glass_vial: 1 },
      test: 5,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Ghostlight Vial',
        text: 'It glows, and yet nobody looks at you. +2 Stealth for 2 days.',
        kind: 'use', cond: 'unseen', days: 2 },
      sell: { value: 22, likes: ['saltmere'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'Glass from the sea and dust from a rune.' } },

    iron_salve: {
      level: 13,
      needs: { iron_bar: 1, tallow: 1 },
      test: 5,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Iron Salve',
        text: 'Grey, cold and heavy on the skin. Enemies hit you for 1 less for 3 days.',
        kind: 'use', cond: 'iron_skin', days: 3 },
      sell: { value: 19, likes: ['greyhold'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'Metal filings in fat.' } },

    restoring_tonic: {
      level: 14,
      needs: { bog_herb: 2, honey: 1, distilled_spirit: 1 },
      test: 5,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Restoring Tonic',
        text: 'Heals 6. In a fight you can use your skills again as if it had just begun.',
        kind: 'use', heal: 6, restore: true },
      sell: { value: 20, likes: ['camp'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'Herb, honey and spirit, in that order.' } },

    smoke_screen: {
      level: 14,
      needs: { pine_resin: 2, coal: 1, sulphur_powder: 1 },
      test: 5,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Smoke Screen',
        text: 'A wall you can walk through. The next 3 blows miss you, also in a final battle.',
        kind: 'use', ward: 3 },
      sell: { value: 18 },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'What a smokebomb has, with yellow powder in place of the white.' } },

    philter_of_tongues: {
      level: 15,
      needs: { pearl: 1, honey: 1, distilled_spirit: 1 },
      test: 5,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Philter of Tongues',
        text: 'Every word comes out the way you meant it. +1 Persuasion and +1 Deceit for 6 days.',
        kind: 'use', cond: 'silver_tongue', days: 6 },
      sell: { value: 26, likes: ['saltmere'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'A pearl, sweetened, in strong spirit.' } },

    clear_mind_tea: {
      level: 15,
      needs: { frostcap: 1, rune_chalk: 1, spices: 1 },
      test: 5,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Clear Mind Tea',
        text: 'Your thoughts stand in a row and wait their turn. +1 Lore and +1 Arcana for 3 days.',
        kind: 'use', cond: 'clear_mind', days: 3 },
      sell: { value: 19, likes: ['saltmere'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'A mushroom, a spice, and the chalk of the old stones.' } },

    dragons_breath: {
      level: 16,
      needs: { lamp_oil: 1, sulphur_powder: 1, distilled_spirit: 1 },
      test: 5,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Dragon\'s Breath',
        text: 'Light it, throw it, and do not stay to look. 8 damage to every enemy.',
        kind: 'use', dmg: 8, fire: true },
      sell: { value: 26, likes: ['greyhold'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'Everything on your shelf that burns.' } },

    elixir_of_vigor: {
      level: 17,
      needs: { bear_heart: 1, distilled_spirit: 1, bog_herb: 1 },
      test: 6,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Elixir of Vigour',
        text: 'Your heart beats like something much bigger. +5 maximum health for 4 days.',
        kind: 'use', heal: 5, cond: 'vigorous', days: 4 },
      sell: { value: 30, likes: ['camp'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'The heart of the greatest beast in the north.' } },

    great_draught: {
      level: 17,
      needs: { bog_herb: 3, snowberries: 1, glass_vial: 1 },
      test: 5,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Great Draught',
        text: 'Thick and dark green. Heals 22.',
        kind: 'use', heal: 22 },
      sell: { value: 32, likes: ['camp', 'saltmere'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'A healing draught, with three times the herb.' } },

    rimewater: {
      level: 18,
      needs: { frost_crystal: 1, bog_herb: 1, snowberries: 1 },
      test: 6,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Rimewater',
        text: 'So cold and clean that it hurts. Heals 10 and cures Poisoned, Wounded, Frostbitten and Exhausted.',
        kind: 'use', heal: 10, cures: ['poisoned', 'wounded', 'frostbitten', 'exhausted'] },
      sell: { value: 30, likes: ['camp'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'Ice that never melts, a herb, and berries from the snow.' } },

    grand_firepot: {
      level: 19,
      needs: { lamp_oil: 2, sulphur_powder: 2, iron_bar: 1 },
      test: 6,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Grand Firepot',
        text: 'An iron pot with a very short fuse. 10 damage to every enemy, and 1 more in each of the next 2 rounds.',
        kind: 'use', dmg: 10, burn: 2, fire: true },
      sell: { value: 42, likes: ['greyhold'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'A great firepot, in iron.' } },

    bottled_fog: {
      level: 19,
      needs: { sea_glass: 1, kelp: 2, distilled_spirit: 1 },
      test: 6,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Bottled Fog',
        text: 'Open it at the city gate, and walk. Nothing meets you on the road today or tomorrow.',
        kind: 'use', cond: 'fogbound', days: 1 },
      sell: { value: 26, likes: ['ysmund'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'The sea, in three ways, in one bottle.' } },

    elixir_of_fortune: {
      level: 20,
      needs: { gold_leaf: 1, pearl: 1, distilled_spirit: 1 },
      test: 6,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Elixir of Fortune',
        text: 'Gold turns slowly in it, like snow. +2 on your next 3 checks.',
        kind: 'use', cond: 'fortunate' },
      sell: { value: 42, likes: ['saltmere'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'Gold and a pearl, in strong spirit.' } },

    alkahest: {
      level: 21,
      needs: { quicksilver: 1, sulphur_powder: 1, glass_vial: 1 },
      test: 6,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Alkahest',
        text: 'It dissolves everything, so nobody knows how to keep it for long. 9 damage to every enemy, and they are Weakened for 5 rounds: they hit half as hard.',
        kind: 'use', dmg: 9, foe: { weakened: 5 } },
      sell: { value: 44, likes: ['greyhold'] },
      learn: { how: 'It may come to you as your alchemy grows.', hint: 'Living silver and yellow powder.' } },

    phoenix_draught: {
      level: 23,
      needs: { bear_heart: 1, gold_leaf: 1, lamp_oil: 1 },
      test: 7,
      unlock: ['level', 'blueprint'],
      makes: 1,
      item: {
        name: 'Phoenix Draught',
        text: 'It is warm, and it stays warm. The first time you fall in a fight, you stand up again with half your health. Works for 9 days.',
        kind: 'use', cond: 'phoenix', days: 9 },
      sell: { value: 80, likes: ['saltmere'] },
      learn: { how: 'It may come to you as your alchemy grows, or from a blueprint.', hint: 'A great heart, gold, and a flame.' } }
  }
});
