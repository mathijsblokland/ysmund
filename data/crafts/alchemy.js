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
      unlock: ['start', 'story', 'master', 'experiment'],
      makes: { item: 'healing_draught' },
      sell: { value: 9, likes: ['camp'] },
      known: ['alchemist'],
      learn: {
        where: 'saltmere',
        how: 'Sister Edda in Saltmere teaches it, for crowns. Alchemists know it. The Salt Exchange sells the recipe.',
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
      makes: { mat: 'glass_vial', count: 1 },
      learn: { how: 'Every alchemist starts by blowing glass.', hint: 'Burn the weed of the sea, very hot.' } },

    // Craften v3, step 8: the rest of Alchemy (docs/recepten/alchemy.md). Most come as a choice at a craft level up.
    distilled_spirit: {
      needs: { wine: 1, snowberries: 1 },
      test: 1,
      unlock: ['start'],
      known: ['all'],
      makes: { mat: 'distilled_spirit', count: 1 },
      learn: { how: 'Every alchemist learns to run a still.', hint: 'Wine, boiled down, with something sharp.' } },

    lamp_oil: {
      level: 2,
      needs: { whale_oil: 1, tallow: 1 },
      test: 1,
      unlock: ['level', 'experiment'],
      makes: { mat: 'lamp_oil', count: 1 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Oil and fat, cooked clear.' } },

    smelling_salts: {
      level: 3,
      needs: { salt: 1, distilled_spirit: 1 },
      test: 2,
      unlock: ['level', 'experiment'],
      makes: 2,
      item: {
        name: 'Smelling Salts',
        text: 'Sharp enough to wake the dead, nearly. Heals 2 and cures Exhausted.',
        kind: 'use', heal: 2, cures: ['exhausted'] },
      sell: { value: 6 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Salt and spirit under your nose.' } },

    sulphur_powder: {
      level: 4,
      needs: { sulphur: 2, coal: 1 },
      test: 2,
      unlock: ['level'],
      makes: { mat: 'sulphur_powder', count: 1 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Yellow stone and black, ground together.' } },

    strong_draught: {
      level: 4,
      needs: { bog_herb: 1, distilled_spirit: 1, glass_vial: 1 },
      test: 2,
      unlock: ['level', 'master'],
      makes: 1,
      item: {
        name: 'Strong Draught',
        text: 'A healing draught with a kick. Heals 10.',
        kind: 'use', heal: 10 },
      sell: { value: 14, likes: ['greyhold'] },
      learn: { how: 'Sister Edda in Saltmere teaches it, for crowns. It may come to you as your craft grows.', hint: 'Bog herb in strong spirit.' } },

    alchemists_retort: {
      level: 5,
      needs: { copper_ore: 1, glass_vial: 1, iron_bar: 1 },
      test: 2,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Alchemist\'s Retort',
        text: 'Copper and glass that fold into a case. +1 on Alchemy tests while it is in your Pack.',
        kind: 'tool', craft: { alchemy: 1 } },
      sell: { value: 30 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Copper, glass and an iron frame.' } },

    blinding_dust: {
      level: 5,
      needs: { salt: 1, sulphur_powder: 1 },
      test: 2,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Blinding Dust',
        text: 'Thrown in their eyes: every enemy is Blinded and swings wild.',
        kind: 'use', causes: 'blinded' },
      sell: { value: 9 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Salt and yellow powder, thrown in the eyes.' } },

    calming_tonic: {
      level: 5,
      needs: { honey: 1, bog_herb: 1, glass_vial: 1 },
      test: 2,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Calming Tonic',
        text: 'Sweet and slow. Heals 1, and when you share it round your crew is happier (+2 mood).',
        kind: 'use', heal: 1, crewMood: 2 },
      sell: { value: 9, likes: ['saltmere'] },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Honey and a bog herb.' } },

    acid_flask: {
      level: 6,
      needs: { sulphur_powder: 1, distilled_spirit: 1, glass_vial: 1 },
      test: 3,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Acid Flask',
        text: 'It eats through mail and locks alike. Thrown: it burns every enemy, and leaves them Sundered: the next blow does double.',
        kind: 'use', dmg: 4, aoe: true, causes: 'sundered' },
      sell: { value: 14 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Yellow powder in spirit, in glass.' } },

    night_eyes_draught: {
      level: 6,
      needs: { frostcap: 1, seal_oil: 1, glass_vial: 1 },
      test: 3,
      unlock: ['level', 'story'],
      makes: 2,
      item: {
        name: 'Night Eyes',
        text: 'Your pupils open wide and stay that way. Night eyes for 2 days: the dark is no worse than the day on the road.',
        kind: 'use', cond: 'night_eyes', days: 2 },
      sell: { value: 10 },
      learn: { how: 'It may come to you as your craft grows, or somebody on the road may show you.', hint: 'Frostcap and seal oil.' } },

    ice_flask: {
      level: 7,
      needs: { frost_crystal: 1, glass_vial: 1 },
      test: 3,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Ice Flask',
        text: 'It bursts into rime. A little damage to every enemy, and leaves them Frostbitten: slow and weak.',
        kind: 'use', dmg: 1, aoe: true, causes: 'frostbitten' },
      sell: { value: 18 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A frost crystal, shut in glass.' } },

    greater_firepot: {
      level: 7,
      needs: { whale_oil: 1, sulphur_powder: 1, glass_vial: 1 },
      test: 3,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Greater Firepot',
        text: 'More fire than a firepot, and less patience. Thrown: 6 fire damage to every enemy.',
        kind: 'use', dmg: 6, aoe: true, fire: true },
      sell: { value: 18 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Oil and yellow powder in a vial.' } },

    hares_tonic: {
      level: 8,
      needs: { feather: 1, distilled_spirit: 1 },
      test: 3,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Hare\'s Tonic',
        text: 'Your heart runs ahead of you. Swift for a day: you act sooner in a fight, and blows miss you more often.',
        kind: 'use', cond: 'swift', days: 1 },
      sell: { value: 12 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Something light, in spirit.' } },

    truth_serum: {
      level: 8,
      needs: { nightshade: 1, honey: 1, glass_vial: 1 },
      test: 3,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Truth Serum',
        text: 'A drop in a cup, and people say more than they meant. Silver tongue for a day: +2 Persuasion, +1 Deceit.',
        kind: 'use', cond: 'silver_tongue', days: 1 },
      sell: { value: 16 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Nightshade, made sweet.' } },

    panacea_drops: {
      level: 9,
      needs: { honey: 1, frostcap: 1, bog_herb: 1 },
      test: 4,
      unlock: ['level', 'master'],
      makes: 1,
      item: {
        name: 'Panacea Drops',
        text: 'Bitter, then sweet, then nothing at all. Cures Wounded, Exhausted, Frostbitten, Poisoned, Blinded and a hangover.',
        kind: 'use', heal: 2, cures: ['wounded', 'exhausted', 'frostbitten', 'poisoned', 'hungover', 'drunk', 'blinded'] },
      sell: { value: 18, likes: ['ysmund'] },
      learn: { how: 'Sister Edda in Saltmere teaches it, for crowns. It may come to you as your craft grows.', hint: 'The three herbs every healer keeps, and honey.' } },

    fire_oil: {
      level: 9,
      needs: { lamp_oil: 1, sulphur_powder: 1 },
      test: 4,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Fire Oil',
        text: 'Rub it on your blade and strike a spark. Battle fury for 2 days: +2 Arms.',
        kind: 'use', cond: 'battle_fury', days: 2 },
      sell: { value: 14 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Lamp oil and yellow powder.' } },

    elixir_of_fate: {
      level: 10,
      needs: { pearl: 1, distilled_spirit: 1, glass_vial: 1 },
      test: 4,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Elixir of Fate',
        text: 'The cards seem to wait for you. Fortune for a day: draw two cards on every check, the better one counts.',
        kind: 'use', cond: 'fortune', days: 1 },
      sell: { value: 30 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A pearl, dissolved in spirit.' } },

    sleeping_draught: {
      level: 10,
      needs: { nightshade: 1, wine: 1 },
      test: 4,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Sleeping Draught',
        text: 'Pour it for the guard, and walk past him. Shadowed for a day: +2 Stealth, nobody finds you in the first round.',
        kind: 'use', cond: 'shadowed', days: 1 },
      sell: { value: 14 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Nightshade in a cup of wine.' } },

    bottled_storm: {
      level: 11,
      needs: { frost_crystal: 1, sulphur_powder: 1, glass_vial: 1 },
      test: 4,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Bottled Storm',
        text: 'Thunder in a flask. Thrown: 5 damage to every enemy, and every ordinary one loses its next turn.',
        kind: 'use', dmg: 5, aoe: true, stun: true },
      sell: { value: 26 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Frost and yellow powder, shut in glass.' } },

    seal_oil_lantern: {
      level: 11,
      needs: { lamp_oil: 1, iron_bar: 1, glass_vial: 1 },
      test: 4,
      unlock: ['level', 'blueprint'],
      makes: 1,
      item: {
        name: 'Seal Oil Lantern',
        text: 'Bright enough for a whole cave. In your Pack: the night is no worse on the road, and one more find when you gather in Greyhold and its mines.',
        kind: 'tool', passive: { nightRoad: true }, gather: { greyhold: 1 } },
      sell: { value: 32 },
      learn: { how: 'It may come to you as your craft grows, or from a blueprint.', hint: 'Lamp oil, an iron frame, glass.' } },

    antivenom: {
      level: 12,
      needs: { snake_venom: 1, bog_herb: 1 },
      test: 5,
      unlock: ['level', 'master'],
      makes: 2,
      item: {
        name: 'Antivenom',
        text: 'Venom against venom. Cures Poisoned, and Poison ward for 2 days.',
        kind: 'use', cures: ['poisoned'], cond: 'poison_ward', days: 2 },
      sell: { value: 20 },
      learn: { how: 'Sister Edda in Saltmere teaches it, for crowns. It may come to you as your craft grows.', hint: 'The venom itself, and a bog herb.' } },

    liquid_courage: {
      level: 12,
      needs: { barley: 1, spices: 1, distilled_spirit: 1 },
      test: 5,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Liquid Courage',
        text: 'Spiced barley spirit. Heals 2 and Battle fury for a day: +2 Arms.',
        kind: 'use', heal: 2, cond: 'battle_fury', days: 1 },
      sell: { value: 12, likes: ['camp'] },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Barley, spice and spirit.' } },

    ghostlight_vial: {
      level: 13,
      needs: { sea_glass: 1, rune_chalk: 1, glass_vial: 1 },
      test: 5,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Ghostlight Vial',
        text: 'A pale light the dead do not see past. It lifts a Mark, and you are Warded for a day: the first blow in each fight does nothing, and neither cold nor poison takes hold.',
        kind: 'use', cond: 'warded', cures: ['marked'], days: 1 },
      sell: { value: 30 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Sea glass and rune chalk in a vial.' } },

    iron_salve: {
      level: 13,
      needs: { iron_bar: 1, tallow: 1 },
      test: 5,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Iron Salve',
        text: 'Grey grease that sets hard. Stoneskin for a day: every blow does 2 less.',
        kind: 'use', cond: 'stoneskin', days: 1 },
      sell: { value: 18 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Iron filings in fat.' } },

    restoring_tonic: {
      level: 14,
      needs: { honey: 1, distilled_spirit: 1, bog_herb: 1 },
      test: 5,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Restoring Tonic',
        text: 'You feel as you did this morning. Heals 6, and you are Inspired: +1 on your next check.',
        kind: 'use', heal: 6, cond: 'inspired' },
      sell: { value: 18 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Honey, spirit and a herb.' } },

    smoke_barrel: {
      level: 14,
      needs: { coal: 2, pine_resin: 1, iron_bar: 1 },
      test: 5,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Smoke Barrel',
        text: 'Enough smoke for a whole crew. Escape from a fight that is not a boss fight, and heal 3 once you can breathe again.',
        kind: 'use', escape: true, heal: 3 },
      sell: { value: 22 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A lot of coal and resin, in an iron hoop.' } },

    transmuted_silver: {
      level: 15,
      needs: { lead: 2, quicksilver: 1 },
      test: 6,
      unlock: ['level'],
      makes: { mat: 'silver_blank', count: 1 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Grey lead and running silver.' } },

    philter_of_tongues: {
      level: 15,
      needs: { pearl: 1, honey: 1, distilled_spirit: 1 },
      test: 6,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Philter of Tongues',
        text: 'Old words come easily, and so do strange ones. Clear mind for 2 days: +1 Lore and Arcana.',
        kind: 'use', cond: 'clear_mind', days: 2 },
      sell: { value: 30, likes: ['saltmere'] },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A pearl, honey and spirit.' } },

    fireproof_salve: {
      level: 16,
      needs: { seal_oil: 1, tallow: 1, snowberries: 1 },
      test: 6,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Fireproof Salve',
        text: 'Thick and cool on the skin. Heals 3, and Warm inside for 3 days: no Frostbitten.',
        kind: 'use', heal: 3, cond: 'warm', days: 3 },
      sell: { value: 18, likes: ['camp'] },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Seal oil and fat, with berries.' } },

    dragons_breath: {
      level: 16,
      needs: { lamp_oil: 2, sulphur_powder: 2, glass_vial: 1 },
      test: 6,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Dragon\'s Breath',
        text: 'Do not drop it. Thrown: 8 fire damage to every enemy.',
        kind: 'use', dmg: 8, aoe: true, fire: true },
      sell: { value: 34 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Twice the oil, twice the powder.' } },

    elixir_of_vigor: {
      level: 17,
      needs: { bear_heart: 1, distilled_spirit: 1, glass_vial: 1 },
      test: 6,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Elixir of Vigor',
        text: 'A bear\'s heart beats in you. Heals 5, and Hardy for 2 days: +5 maximum health.',
        kind: 'use', heal: 5, cond: 'hardy', days: 2 },
      sell: { value: 40 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'The heart of a bear, in spirit.' } },

    mind_ward: {
      level: 17,
      needs: { honey: 1, rune_chalk: 1, bog_herb: 1 },
      test: 6,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Mind Ward',
        text: 'Nothing gets in. It lifts a Mark, and you are Warded for 2 days: the first blow in each fight does nothing, and neither cold nor poison takes hold.',
        kind: 'use', cond: 'warded', cures: ['marked'], days: 2 },
      sell: { value: 36 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Honey, chalk and a herb.' } },

    rimewater: {
      level: 18,
      needs: { frost_crystal: 1, honey: 1, bog_herb: 1 },
      test: 7,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Rimewater',
        text: 'Water from under the ice, alive. Heals 8 and cures Wounded, Exhausted, Frostbitten, Poisoned and Blinded.',
        kind: 'use', heal: 8, cures: ['wounded', 'exhausted', 'frostbitten', 'poisoned', 'blinded'] },
      sell: { value: 34 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A frost crystal, honey and a herb.' } },

    grand_firepot: {
      level: 19,
      needs: { lamp_oil: 1, sulphur_powder: 1, iron_bar: 1, glass_vial: 1 },
      test: 7,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Grand Firepot',
        text: 'An iron shell full of fire. Thrown: 10 fire damage to every enemy.',
        kind: 'use', dmg: 10, aoe: true, fire: true },
      sell: { value: 40 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Oil, powder, glass, and an iron shell.' } },

    bottled_fog: {
      level: 19,
      needs: { sea_glass: 1, pine_resin: 1, kelp: 1 },
      test: 7,
      unlock: ['level', 'experiment'],
      makes: 1,
      item: {
        name: 'Bottled Fog',
        text: 'Open it on the road and walk inside it. Quiet road for a day: no road events.',
        kind: 'use', cond: 'quiet_road', days: 1 },
      sell: { value: 24 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Sea glass, resin and kelp.' } },

    elixir_of_fortune: {
      level: 20,
      needs: { gold_leaf: 1, pearl: 1, distilled_spirit: 1 },
      test: 7,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Elixir of Fortune',
        text: 'Gold on your tongue. Fortune for 3 days: draw two cards on every check, the better one counts.',
        kind: 'use', cond: 'fortune', days: 3 },
      sell: { value: 70 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Gold leaf and a pearl.' } },

    masters_alembic: {
      level: 20,
      needs: { copper_ore: 1, gold_leaf: 1, glass_vial: 1 },
      test: 7,
      unlock: ['level', 'master'],
      makes: 1,
      item: {
        name: 'Master\'s Alembic',
        text: 'Gilded glass that never cracks. +1 on Alchemy tests, and your alchemy can be epic without a rare material.',
        kind: 'tool', craft: { alchemy: 1 }, epic: ['alchemy'] },
      sell: { value: 80 },
      learn: { how: 'Sister Edda in Saltmere teaches it, for a favour. It may come to you as your craft grows.', hint: 'Copper, gold and glass.' } },

    alkahest: {
      level: 21,
      needs: { quicksilver: 1, sulphur_powder: 1, glass_vial: 1 },
      test: 8,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Alkahest',
        text: 'The solvent that eats anything, kept stoppered. +2 on Alchemy tests while it is in your Pack.',
        kind: 'tool', craft: { alchemy: 2 } },
      sell: { value: 70 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Quicksilver and yellow powder.' } },

    sun_in_a_bottle: {
      level: 22,
      needs: { gold_leaf: 1, lamp_oil: 1, frost_crystal: 1 },
      test: 8,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Sun in a Bottle',
        text: 'Daylight, kept. Night eyes for 3 days, and your crew is happier (+1 mood).',
        kind: 'use', cond: 'night_eyes', days: 3, crewMood: 1 },
      sell: { value: 60 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Gold, oil and frost.' } },

    phoenix_draught: {
      level: 23,
      needs: { bear_heart: 1, gold_leaf: 1, distilled_spirit: 1 },
      test: 8,
      unlock: ['level', 'blueprint'],
      makes: 1,
      item: {
        name: 'Phoenix Draught',
        text: 'It burns all the way down. Phoenix fire for 3 days: if you fall in a fight, you get up again with half your health. Once.',
        kind: 'use', cond: 'phoenix', days: 3 },
      sell: { value: 80 },
      learn: { how: 'It may come to you as your craft grows, or from a blueprint.', hint: 'A heart, gold and spirit.' } }
  }
});
