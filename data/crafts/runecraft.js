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
      makes: { mat: 'rune_chalk', count: 1 },
      learn: { how: 'Every rune carver starts by making chalk.', hint: 'Something white from the sea, pressed hard.' } },

    // Craften v3, step 8: the rest of Runecraft (docs/recepten/runecraft.md). Most come as a choice at a craft level up.
    rune_stone: {
      needs: { stone: 1, rune_chalk: 1 },
      test: 1,
      unlock: ['start'],
      known: ['all'],
      makes: { mat: 'rune_stone', count: 1 },
      learn: { how: 'Every rune carver starts with a stone.', hint: 'A flat stone and chalk.' } },

    spark_rune: {
      needs: { rune_chalk: 1, coal: 1 },
      test: 1,
      unlock: ['level', 'experiment'],
      makes: 2,
      item: {
        name: 'Spark Rune',
        text: 'Breathe on it and it glows, warm as a coal. Heals 1, and Warm inside for a day: no Frostbitten.',
        kind: 'use', heal: 1, cond: 'warm', days: 1 },
      sell: { value: 5 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Chalk on coal.' } },

    reading_rune: {
      level: 2,
      needs: { rune_stone: 1, parchment: 1 },
      test: 1,
      unlock: ['level', 'story'],
      makes: 1,
      item: {
        name: 'Reading Rune',
        text: 'Faded writing comes back while you hold it. +1 Lore.',
        kind: 'gear', slot: 'trinket', skills: { lore: 1 } },
      sell: { value: 20 },
      learn: { how: 'It may come to you as your craft grows, or somebody on the road may show you.', hint: 'A rune stone and something to read.' } },

    homing_rune: {
      level: 3,
      needs: { rune_stone: 1, wood: 1 },
      test: 2,
      unlock: ['level'],
      makes: { cart: { name: 'Homing Rune', text: 'A rune burned into your cart: whoever wanders off finds it again. Fewer road events.', passive: { roadSafe: 0.1 } } },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A rune, set in wood.' } },

    warmth_rune: {
      level: 4,
      needs: { rune_stone: 1, whale_fat: 1 },
      test: 2,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Warmth Rune',
        text: 'Hold it close in the night. Warm inside for 3 days: no Frostbitten.',
        kind: 'use', cond: 'warm', days: 3 },
      sell: { value: 12, likes: ['camp'] },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A rune and something that burns slow.' } },

    glow_rune: {
      level: 4,
      needs: { rune_stone: 1, sea_glass: 1 },
      test: 2,
      unlock: ['level', 'master'],
      makes: 2,
      item: {
        name: 'Glow Rune',
        text: 'A soft light that does not flicker. Night eyes for 3 days: the dark is no worse than the day on the road.',
        kind: 'use', cond: 'night_eyes', days: 3 },
      sell: { value: 14 },
      learn: { how: 'Brother Tomas in Saltmere teaches it, for crowns. It may come to you as your craft grows.', hint: 'A rune behind sea glass.' } },

    rune_inlay: {
      level: 5,
      needs: { rune_stone: 1, silver_blank: 1 },
      test: 2,
      unlock: ['level', 'master'],
      makes: { mat: 'rune_inlay', count: 1 },
      learn: { how: 'Brother Tomas in Saltmere teaches it, for crowns. It may come to you as your craft grows.', hint: 'Silver laid into a carved rune.' } },

    camp_ward: {
      level: 5,
      needs: { rune_stone: 1, salt: 1, pine_resin: 1 },
      test: 2,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Camp Ward',
        text: 'A ring of salt and runes round your camp. Quiet road for 2 days: no road events.',
        kind: 'use', cond: 'quiet_road', days: 2 },
      sell: { value: 18 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A rune, salt and resin.' } },

    tide_charm: {
      level: 6,
      needs: { rune_inlay: 1, pearl: 1 },
      test: 3,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Tide Charm',
        text: 'The sea knows it. +1 Survival, and a coast road takes a day less.',
        kind: 'gear', slot: 'neck', skills: { survival: 1 }, passive: { coastRoad: 1 } },
      sell: { value: 40, likes: ['ysmund'] },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Silver runes round a pearl.' } },

    fire_rune: {
      level: 6,
      needs: { rune_stone: 1, coal: 1, whale_oil: 1 },
      test: 3,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Fire Rune',
        text: 'Speak its name and throw. 4 fire damage to every enemy, and its heat stays with you: Warm inside for a day.',
        kind: 'use', dmg: 4, aoe: true, fire: true, cond: 'warm', days: 1 },
      sell: { value: 14 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A rune that wants to burn.' } },

    runed_dagger: {
      level: 7,
      needs: { rune_inlay: 1, iron_bar: 1 },
      test: 3,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Runed Dagger',
        text: 'A short blade with a rune on it. +1 damage on weapon attacks, and +1 damage on Arcana spells.',
        kind: 'gear', slot: 'main', weaponDmg: 1, skillDmg: { arcana: 1 } },
      sell: { value: 34 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Iron, with a silver rune.' } },

    seeing_stone: {
      level: 7,
      needs: { rune_stone: 1, sea_glass: 1, silver_blank: 1 },
      test: 3,
      unlock: ['level', 'apart'],
      takeApart: 'seeing_stone',
      makes: 1,
      item: {
        name: 'Seeing Stone',
        text: 'Look through it before you choose. In your Pack: on a check you may look at the next card first.',
        kind: 'tool', passive: { foresight: true } },
      sell: { value: 40 },
      learn: { how: 'It may come to you as your craft grows, or you may see it when you take one apart.', hint: 'A rune, glass and silver.' } },

    rune_chisel: {
      level: 8,
      needs: { iron_bar: 1, rune_stone: 1 },
      test: 3,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Rune Chisel',
        text: 'A fine iron point. +1 on Runecraft tests while it is in your Pack.',
        kind: 'tool', craft: { runecraft: 1 } },
      sell: { value: 22 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'An iron point and a stone to try it on.' } },

    runed_vest: {
      level: 8,
      needs: { rune_inlay: 1, cured_leather: 1 },
      test: 3,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Runed Vest',
        text: 'Leather with runes stitched in silver. Armour 1 and +1 Arcana.',
        kind: 'gear', slot: 'body', armour: 1, skills: { arcana: 1 } },
      sell: { value: 36 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Leather and a silver rune.' } },

    listening_rune: {
      level: 8,
      needs: { rune_stone: 1, honey: 1 },
      test: 3,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Listening Rune',
        text: 'Under the table at the inn, it hears everything. Silver tongue for 2 days: +2 Persuasion, +1 Deceit.',
        kind: 'use', cond: 'silver_tongue', days: 2 },
      sell: { value: 20 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A rune, made sweet.' } },

    frost_staff: {
      level: 9,
      needs: { rune_inlay: 1, wood: 1, frost_crystal: 1 },
      test: 4,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Frost Staff',
        text: 'Rime grows along it. Two hands. +2 damage on Arcana spells. A good spell leaves them Frostbitten.',
        kind: 'gear', slot: 'main', twoHanded: true, skillDmg: { arcana: 2 }, causes: { frostbitten: 'good' } },
      sell: { value: 50 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Wood, a rune, a frost crystal.' } },

    rune_paper: {
      level: 9,
      needs: { parchment: 1, rune_chalk: 1 },
      test: 4,
      unlock: ['level', 'master'],
      makes: { mat: 'rune_paper', count: 1 },
      learn: { how: 'Brother Tomas in Saltmere teaches it, for crowns. It may come to you as your craft grows.', hint: 'Runes on parchment.' } },

    mending_rune: {
      level: 10,
      needs: { rune_paper: 1, sinew: 1 },
      test: 4,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Mending Rune',
        text: 'What was torn knits. Heals 5, and cures Wounded and Exhausted.',
        kind: 'use', heal: 5, cures: ['wounded', 'exhausted'] },
      sell: { value: 14 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A paper rune and a thread.' } },

    luck_rune: {
      level: 10,
      needs: { rune_inlay: 1, bone: 1 },
      test: 4,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Luck Rune',
        text: 'A knucklebone with a rune. Once in a fight, you may draw your card again.',
        kind: 'gear', slot: 'trinket', passive: { swapCard: true } },
      sell: { value: 40 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A rune on a knucklebone.' } },

    weatherglass: {
      level: 11,
      needs: { rune_stone: 1, glass_vial: 1, feather: 1 },
      test: 4,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Weatherglass',
        text: 'It tells you tomorrow\'s weather. In your Pack: fewer road events.',
        kind: 'tool', passive: { roadSafe: 0.15 } },
      sell: { value: 34 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A rune, glass and a feather.' } },

    spirit_rune: {
      level: 11,
      needs: { rune_paper: 1, bone: 1 },
      test: 4,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Spirit Rune',
        text: 'The dead come closer when you hold it, and talk. +1 Lore and +1 Arcana.',
        kind: 'gear', slot: 'trinket', skills: { lore: 1, arcana: 1 } },
      sell: { value: 38 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A paper rune round a bone.' } },

    silent_rune: {
      level: 12,
      needs: { rune_paper: 1, tallow: 1 },
      test: 5,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Silent Rune',
        text: 'Doors open without a sound. Shadowed for 2 days: +2 Stealth, nobody finds you in the first round.',
        kind: 'use', cond: 'shadowed', days: 2 },
      sell: { value: 18 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A paper rune and grease.' } },

    flame_staff: {
      level: 12,
      needs: { rune_inlay: 1, wood: 1, coal: 1 },
      test: 5,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Flame Staff',
        text: 'It smoulders at the tip. Two hands. +2 damage on Arcana spells, and +2 more against the Silence.',
        kind: 'gear', slot: 'main', twoHanded: true, skillDmg: { arcana: 2 }, passive: { spellSilence: 2 } },
      sell: { value: 56 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Wood, a rune, a coal.' } },

    wayfinder_rune: {
      level: 13,
      needs: { rune_stone: 1, feather: 1, silver_blank: 1 },
      test: 5,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Wayfinder Rune',
        text: 'It always points the short way. In your Pack: every journey takes a day less.',
        kind: 'tool', passive: { fastRoad: 1 } },
      sell: { value: 50 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A rune, silver and a feather.' } },

    frostbrand: {
      level: 14,
      needs: { rune_inlay: 1, steel_bar: 1 },
      test: 5,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Frostbrand',
        text: 'A sword with a rune of cold. +2 damage on weapon attacks, +1 more against beasts, and +1 Arcana. A good cut leaves them Frostbitten.',
        kind: 'gear', slot: 'main', weaponDmg: 2, vs: { beast: 1 }, skills: { arcana: 1 }, causes: { frostbitten: 'good' } },
      sell: { value: 58 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Steel and a silver rune.' } },

    shield_rune: {
      level: 14,
      needs: { rune_paper: 1, iron_bar: 1 },
      test: 5,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Shield Rune',
        text: 'Read it aloud and your skin turns to slate. Stoneskin for 2 days: every blow does 2 less.',
        kind: 'use', cond: 'stoneskin', days: 2 },
      sell: { value: 26 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A paper rune and iron.' } },

    courage_rune: {
      level: 15,
      needs: { rune_paper: 1, honey: 1 },
      test: 6,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Courage Rune',
        text: 'Nothing gets in. It lifts a Mark, and you are Warded for 3 days: the first blow in each fight does nothing, and neither cold nor poison takes hold.',
        kind: 'use', cond: 'warded', cures: ['marked'], days: 3 },
      sell: { value: 40 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A paper rune, made sweet.' } },

    cart_rune: {
      level: 15,
      needs: { rune_inlay: 1, wood: 1 },
      test: 6,
      unlock: ['level'],
      makes: { cart: { name: 'Mending Rune on the Cart', text: 'Much of what wears on your cart mends in the night: it wears half as fast on the road. With iron-bound wheels too, it is no better.', sturdy: 0.5 } },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A silver rune in the wood of your cart.' } },

    spirit_bell: {
      level: 16,
      needs: { rune_paper: 1, silver_blank: 1, bone: 1 },
      test: 6,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Spirit Bell',
        text: 'Ring it and something answers. A spirit fights with you: whenever you hit, it strikes for 2.',
        kind: 'gear', slot: 'trinket', passive: { companion: 2 } },
      sell: { value: 60 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Silver, bone and a paper rune.' } },

    arcane_band: {
      level: 16,
      needs: { rune_inlay: 1, gold_leaf: 1 },
      test: 6,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Arcane Band',
        text: 'A gold ring with a silver rune. +1 Arcana and +1 Survival.',
        kind: 'gear', slot: 'neck', skills: { arcana: 1, survival: 1 } },
      sell: { value: 64 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Gold and a silver rune.' } },

    water_staff: {
      level: 17,
      needs: { rune_inlay: 1, wood: 1, pearl: 1 },
      test: 6,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Tide Staff',
        text: 'Water moves when it moves. Two hands. +3 damage on Arcana spells.',
        kind: 'gear', slot: 'main', twoHanded: true, skillDmg: { arcana: 3 } },
      sell: { value: 72 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Wood, a rune, a pearl.' } },

    null_rune: {
      level: 17,
      needs: { rune_paper: 1, sea_glass: 1, iron_bar: 1 },
      test: 6,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Null Rune',
        text: 'The first blow in each fight does nothing.',
        kind: 'gear', slot: 'trinket', passive: { ward: true } },
      sell: { value: 60 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Glass, iron and a paper rune.' } },

    cart_ward: {
      level: 18,
      needs: { rune_paper: 2, silver_blank: 1, wood: 1 },
      test: 7,
      unlock: ['level'],
      makes: { cart: { name: 'Cart Ward', text: 'Runes on every board of your cart. Fewer road events.', passive: { roadSafe: 0.2 } } },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Paper runes and silver, in the wood.' } },

    echo_rune: {
      level: 18,
      needs: { rune_paper: 1, pearl: 1 },
      test: 7,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Echo Rune',
        text: 'Everything you try, you seem to have tried before. Fortune for 2 days: draw two cards on every check, the better one counts.',
        kind: 'use', cond: 'fortune', days: 2 },
      sell: { value: 44 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A paper rune and a pearl.' } },

    storm_rune: {
      level: 19,
      needs: { rune_paper: 1, frost_crystal: 1, copper_wire: 1 },
      test: 7,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Storm Rune',
        text: 'Lightning on a scrap of paper. 7 damage to every enemy, and every ordinary one loses its next turn.',
        kind: 'use', dmg: 7, aoe: true, stun: true },
      sell: { value: 40 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A paper rune, frost and copper.' } },

    mirror_rune: {
      level: 19,
      needs: { rune_paper: 1, sea_glass: 1, silver_blank: 1 },
      test: 7,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Mirror Rune',
        text: 'What is sent at you goes back. The first blow against you each fight earns 2 back.',
        kind: 'gear', slot: 'trinket', passive: { riposte: 2 } },
      sell: { value: 60 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A paper rune behind silvered glass.' } },

    seers_circlet: {
      level: 20,
      needs: { rune_inlay: 1, gold_leaf: 1, sea_glass: 1 },
      test: 7,
      unlock: ['level', 'master'],
      makes: 1,
      item: {
        name: 'Seer\'s Circlet',
        text: 'You see what a choice will ask of you. +1 Lore and Arcana, and on a check you may look at the next card first.',
        kind: 'gear', slot: 'head', skills: { lore: 1, arcana: 1 }, passive: { foresight: true } },
      sell: { value: 80 },
      learn: { how: 'Brother Tomas in Saltmere teaches it, for a favour. It may come to you as your craft grows.', hint: 'Gold, glass and a silver rune.' } },

    light_staff: {
      level: 20,
      needs: { rune_inlay: 1, wood: 1, gold_leaf: 1 },
      test: 7,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Staff of Light',
        text: 'It burns white. Two hands. +3 damage on Arcana spells, and +2 more against the Silence. A good spell leaves them Blinded.',
        kind: 'gear', slot: 'main', twoHanded: true, skillDmg: { arcana: 3 }, passive: { spellSilence: 2 }, causes: { blinded: 'good' } },
      sell: { value: 90 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Wood, gold and a rune.' } },

    watch_seal: {
      level: 21,
      needs: { rune_stone: 1, gold_leaf: 1, lead: 1 },
      test: 8,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Watch Seal',
        text: 'The Watch\'s own mark, in lead and gold. +1 Persuasion and +1 Intimidation.',
        kind: 'gear', slot: 'trinket', skills: { persuasion: 1, intimidation: 1 } },
      sell: { value: 70, likes: ['ysmund'] },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A rune in lead and gold.' } },

    aegis_rune: {
      level: 21,
      needs: { rune_paper: 1, steel_bar: 1 },
      test: 8,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Aegis Rune',
        text: 'Your skin turns to steel. Stoneskin for 3 days: every blow does 2 less.',
        kind: 'use', cond: 'stoneskin', days: 3 },
      sell: { value: 44 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A paper rune and steel.' } },

    spell_glass: {
      level: 22,
      needs: { sea_glass: 1, quicksilver: 1 },
      test: 8,
      unlock: ['level'],
      makes: { mat: 'spell_glass', count: 1 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Sea glass with running silver inside.' } },

    dawn_rune: {
      level: 22,
      needs: { spell_glass: 1, rune_paper: 1 },
      test: 8,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Dawn Rune',
        text: 'The night turns grey, then gold. Night eyes for 5 days.',
        kind: 'use', cond: 'night_eyes', days: 5 },
      sell: { value: 50 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Spell glass and a paper rune.' } },

    runed_mail: {
      level: 23,
      needs: { rune_inlay: 1, mail_rings: 1, steel_bar: 1 },
      test: 8,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Runed Mail',
        text: 'Every ring carries a rune. Armour 3 and +1 Arcana.',
        kind: 'gear', slot: 'body', armour: 3, skills: { arcana: 1 } },
      sell: { value: 100 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Mail, steel and silver runes.' } },

    elder_script: {
      level: 23,
      needs: { rune_paper: 1, gold_leaf: 1, spell_glass: 1 },
      test: 8,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Elder Script',
        text: 'You can read any old writing now. +2 Lore.',
        kind: 'gear', slot: 'trinket', skills: { lore: 2 } },
      sell: { value: 90 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Paper, gold and spell glass.' } },

    gate_key: {
      level: 24,
      needs: { spell_glass: 1, rune_stone: 1, frost_crystal: 1 },
      test: 8,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Gate Key',
        text: 'It opens the old roads between the gate stones. In your Pack: every journey takes a day less, and fewer road events.',
        kind: 'tool', passive: { fastRoad: 1, roadSafe: 0.2 } },
      sell: { value: 110 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Spell glass, a rune and frost.' } },

    sages_torc: {
      level: 24,
      needs: { spell_glass: 1, gold_leaf: 1, silver_blank: 1 },
      test: 8,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Sage\'s Torc',
        text: 'Gold round your neck, and the old knowledge with it. +2 Lore and +1 Arcana.',
        kind: 'gear', slot: 'neck', skills: { lore: 2, arcana: 1 } },
      sell: { value: 110 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Spell glass, gold and silver.' } },

    rune_masters_chisel: {
      level: 25,
      needs: { spell_glass: 1, steel_bar: 1, gold_leaf: 1 },
      test: 8,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Rune Master\'s Chisel',
        text: 'A chisel that has cut a thousand runes. +2 on Runecraft tests, and your runecraft can be epic without a rare material.',
        kind: 'tool', craft: { runecraft: 2 }, epic: ['runecraft'] },
      sell: { value: 120 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Steel, gold and spell glass.' } }
  }
});
