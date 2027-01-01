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
      unlock: ['blueprint', 'experiment'],
      makes: { effect: 'harness' },
      learn: {
        where: 'ysmund',
        how: 'A blueprint for it is sold at the bar of the Frozen Kettle. Hallvard the wainwright in Ysmund teaches it, for a price.',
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
      makes: { mat: 'cured_leather', count: 1 },
      learn: { how: 'Every leatherworker starts here.', hint: 'Hide that will not rot: rub something into it.' } },

    // Craften v3, step 8: the rest of Leatherwork (docs/recepten/leatherwork.md). Most come as a choice at a craft level up.
    leather_straps: {
      needs: { cured_leather: 1, sinew: 1 },
      test: 1,
      unlock: ['start'],
      known: ['all'],
      makes: { mat: 'leather_straps', count: 1 },
      learn: { how: 'Every leatherworker cuts straps.', hint: 'Leather, cut and stitched with sinew.' } },

    bowstring: {
      level: 2,
      needs: { sinew: 2, tallow: 1 },
      test: 1,
      unlock: ['level', 'story'],
      makes: { mat: 'bowstring', count: 1 },
      learn: { how: 'It may come to you as your craft grows, or somebody on the road may show you.', hint: 'Sinew, twisted and greased.' } },

    pelt_bale: {
      level: 3,
      needs: { wolf_pelt: 2, salt: 1 },
      test: 2,
      unlock: ['level'],
      makes: { crate: 'furs', count: 2 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Wolf pelts, salted and bound.' } },

    field_dressing: {
      level: 4,
      needs: { leather_straps: 1, bog_herb: 1 },
      test: 2,
      unlock: ['level'],
      makes: 2,
      item: {
        name: 'Field Dressing',
        text: 'A pad of herbs, strapped on tight. Heals 4 and cures Wounded.',
        kind: 'use', heal: 4, cures: ['wounded'] },
      sell: { value: 9 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A strap and a healing herb.' } },

    hidden_sheath: {
      level: 5,
      needs: { leather_straps: 1, cured_leather: 1, bone: 1 },
      test: 2,
      unlock: ['level', 'apart'],
      takeApart: 'hidden_sheath',
      makes: 1,
      item: {
        name: 'Hidden Sheath',
        text: 'A second knife where nobody looks. +1 Stealth, and your attack does 1 more in the first round.',
        kind: 'gear', slot: 'trinket', skills: { stealth: 1 }, passive: { twinBlades: 1 } },
      sell: { value: 26 },
      learn: { how: 'It may come to you as your craft grows, or you may see it when you take one apart.', hint: 'A strap, a pocket of leather, a bone clasp.' } },

    cart_canopy: {
      level: 5,
      needs: { cured_leather: 3, wood: 2 },
      test: 2,
      unlock: ['level'],
      makes: { cart: { name: 'Cart Canopy', text: 'A leather roof on hoops. Room for 2 more crates on your cart.', passive: { cartRoom: 2 } } },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A lot of leather on wooden hoops.' } },

    rangers_bracer: {
      level: 6,
      needs: { cured_leather: 1, bowstring: 1 },
      test: 3,
      unlock: ['level', 'master'],
      makes: 1,
      item: {
        name: 'Ranger\'s Bracer',
        text: 'It keeps the string off your arm. +1 Survival, and +1 damage on Arms attacks.',
        kind: 'gear', slot: 'hands', skills: { survival: 1 }, skillDmg: { arms: 1 } },
      sell: { value: 28 },
      learn: { how: 'Old Hakon in Hvitmark teaches it, for crowns. It may come to you as your craft grows.', hint: 'Leather and a spare string.' } },

    waxed_cord: {
      level: 6,
      needs: { leather_straps: 1, pine_resin: 1 },
      test: 3,
      unlock: ['level'],
      makes: { mat: 'waxed_cord', count: 1 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Straps, waxed with resin.' } },

    leatherworkers_awl: {
      level: 7,
      needs: { bone: 1, iron_bar: 1 },
      test: 3,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Leatherworker\'s Awl',
        text: 'A sharp point in a bone handle. +1 on Leatherwork tests while it is in your Pack.',
        kind: 'tool', craft: { leatherwork: 1 } },
      sell: { value: 22 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'An iron point in bone.' } },

    craftsmans_apron: {
      level: 7,
      needs: { cured_leather: 2, leather_straps: 1 },
      test: 3,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Craftsman\'s Apron',
        text: 'Pockets for everything. +1 Craft.',
        kind: 'gear', slot: 'body', skills: { craft: 1 } },
      sell: { value: 26 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Leather and straps, with pockets.' } },

    sealskin_boots: {
      level: 7,
      needs: { seal_hide: 1, tallow: 1 },
      test: 3,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Sealskin Boots',
        text: 'Water runs off them. +1 Stealth, and a coast road takes a day less.',
        kind: 'gear', slot: 'feet', skills: { stealth: 1 }, passive: { coastRoad: 1 } },
      sell: { value: 30, likes: ['ysmund'] },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Seal hide and fat.' } },

    soft_jerkin: {
      level: 8,
      needs: { cured_leather: 2, seal_hide: 1 },
      test: 3,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Soft Jerkin',
        text: 'Leather that does not creak. Armour 1 and +1 Stealth.',
        kind: 'gear', slot: 'body', armour: 1, skills: { stealth: 1 } },
      sell: { value: 32 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Two leathers, one soft.' } },

    sling: {
      level: 8,
      needs: { leather_straps: 1, stone: 1 },
      test: 3,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Sling',
        text: 'A strap and a stone, and a good eye. +1 damage on weapon attacks and +1 Survival. A good shot to the head leaves them Blinded.',
        kind: 'gear', slot: 'main', weaponDmg: 1, skills: { survival: 1 }, causes: { blinded: 'good' } },
      sell: { value: 18 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A strap, and something to throw.' } },

    parchment: {
      level: 8,
      needs: { seal_hide: 1, salt: 1 },
      test: 3,
      unlock: ['level'],
      makes: { mat: 'parchment', count: 1 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Thin hide, scraped and salted.' } },

    hard_leather: {
      level: 9,
      needs: { cured_leather: 2, bone: 1, tallow: 1 },
      test: 4,
      unlock: ['level', 'master'],
      makes: { mat: 'hard_leather', count: 1 },
      learn: { how: 'Old Hakon in Hvitmark teaches it, for crowns. It may come to you as your craft grows.', hint: 'Leather boiled in fat, with bone glue.' } },

    fur_mittens: {
      level: 9,
      needs: { wolf_pelt: 1, leather_straps: 1 },
      test: 4,
      unlock: ['level', 'story'],
      makes: 1,
      item: {
        name: 'Fur Mittens',
        text: 'Wolf fur inside, leather out. No Frostbitten.',
        kind: 'gear', slot: 'hands', immune: ['frostbitten'] },
      sell: { value: 26, likes: ['camp'] },
      learn: { how: 'It may come to you as your craft grows, or somebody on the road may show you.', hint: 'A pelt and straps.' } },

    snowshoes: {
      level: 10,
      needs: { sinew: 1, wood: 1, cured_leather: 1 },
      test: 4,
      unlock: ['level', 'master'],
      makes: 1,
      item: {
        name: 'Snowshoes',
        text: 'You walk on the snow, not in it. +1 Survival, and the night on the road is no worse than the day.',
        kind: 'gear', slot: 'feet', skills: { survival: 1 }, passive: { nightRoad: true } },
      sell: { value: 28, likes: ['camp'] },
      learn: { how: 'Old Hakon in Hvitmark teaches it, for crowns. It may come to you as your craft grows.', hint: 'Bent wood, sinew and leather.' } },

    cargo_netting: {
      level: 10,
      needs: { waxed_cord: 1, leather_straps: 1 },
      test: 4,
      unlock: ['level', 'story'],
      makes: { cart: { name: 'Cargo Netting', text: 'Nets on the sides of your cart. Room for 1 more crate.', passive: { cartRoom: 1 } } },
      learn: { how: 'It may come to you as your craft grows, or somebody on the road may show you.', hint: 'Waxed cord and straps, knotted.' } },

    shadow_boots: {
      level: 11,
      needs: { seal_hide: 1, sinew: 1, wolf_pelt: 1 },
      test: 4,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Shadow Boots',
        text: 'Fur soles that hush every step. +2 Stealth.',
        kind: 'gear', slot: 'feet', skills: { stealth: 2 } },
      sell: { value: 36 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Seal hide with fur soles.' } },

    brigandine: {
      level: 11,
      needs: { hard_leather: 1, rivets: 1 },
      test: 4,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Brigandine',
        text: 'Plates riveted inside soft leather. Armour 2 and +1 Stealth.',
        kind: 'gear', slot: 'body', armour: 2, skills: { stealth: 1 } },
      sell: { value: 48 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Hard leather and rivets.' } },

    recurve_bow: {
      level: 12,
      needs: { bowstring: 1, wood: 1, bone: 1 },
      test: 5,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Recurve Bow',
        text: 'Short and fierce. Two hands. +2 damage on weapon attacks, more in the first round. A good shot leaves them Wounded.',
        kind: 'gear', slot: 'main', weaponDmg: 2, twoHanded: true, bow: true, passive: { firstRoundDmg: 1 }, causes: { wounded: 'good' } },
      sell: { value: 44 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Wood and bone, and a good string.' } },

    fur_bedroll: {
      level: 12,
      needs: { wolf_pelt: 1, cured_leather: 1, waxed_cord: 1 },
      test: 5,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Fur Bedroll',
        text: 'You sleep warm anywhere. In your Pack: the night on the road is no worse than the day.',
        kind: 'tool', passive: { nightRoad: true } },
      sell: { value: 28 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A pelt rolled in leather and tied.' } },

    trackers_hood: {
      level: 13,
      needs: { wolf_pelt: 1, cured_leather: 1, sinew: 1 },
      test: 5,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Tracker\'s Hood',
        text: 'A wolf\'s face over yours. +1 Survival and +1 Stealth.',
        kind: 'gear', slot: 'head', skills: { survival: 1, stealth: 1 } },
      sell: { value: 36, likes: ['camp'] },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A wolf pelt, cut to a hood.' } },

    mule_blanket: {
      level: 13,
      needs: { wolf_pelt: 2, leather_straps: 2, tallow: 1 },
      test: 5,
      unlock: ['level'],
      makes: { cart: { name: 'Fur Mule Blanket', text: 'Whatever pulls your cart goes on in the cold. Every journey takes a day less.', passive: { fastRoad: 1 } } },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Two pelts, straps, and fat against the frost.' } },

    sealskin_cloak: {
      level: 14,
      needs: { seal_hide: 2, hard_leather: 1 },
      test: 5,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Sealskin Cloak',
        text: 'The sea cannot get in. Armour 1, and no Frostbitten.',
        kind: 'gear', slot: 'body', armour: 1, immune: ['frostbitten'] },
      sell: { value: 46 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Seal hides on hard leather.' } },

    archers_vest: {
      level: 14,
      needs: { hard_leather: 1, feather: 1 },
      test: 5,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Archer\'s Vest',
        text: 'Stiff where it should be, free at the arms. Armour 1, and +1 damage on Arms attacks.',
        kind: 'gear', slot: 'body', armour: 1, skillDmg: { arms: 1 } },
      sell: { value: 44 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Hard leather with a feather badge.' } },

    trappers_gloves: {
      level: 15,
      needs: { seal_hide: 1, leather_straps: 1 },
      test: 6,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Trapper\'s Gloves',
        text: 'Thin enough for a snare, warm enough for a trap. +1 Craft and +1 Survival.',
        kind: 'gear', slot: 'hands', skills: { craft: 1, survival: 1 } },
      sell: { value: 34 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Seal hide and straps.' } },

    bear_hide_coat: {
      level: 15,
      needs: { bear_hide: 1, hard_leather: 1 },
      test: 6,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Bear Hide Coat',
        text: 'People step aside. Armour 2 and +1 Intimidation.',
        kind: 'gear', slot: 'body', armour: 2, skills: { intimidation: 1 } },
      sell: { value: 58 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A bear\'s hide on hard leather.' } },

    hunters_longbow: {
      level: 16,
      needs: { bowstring: 1, hard_leather: 1, wood: 1 },
      test: 6,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Hunter\'s Longbow',
        text: 'Made for the long hunt. Two hands. +3 damage on weapon attacks, +2 more against beasts.',
        kind: 'gear', slot: 'main', weaponDmg: 3, twoHanded: true, bow: true, vs: { beast: 2 } },
      sell: { value: 66 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Wood, a string, a hard leather grip.' } },

    potion_belt: {
      level: 16,
      needs: { leather_straps: 1, glass_vial: 1, cured_leather: 1 },
      test: 6,
      unlock: ['level', 'apart'],
      takeApart: 'potion_belt',
      makes: 1,
      item: {
        name: 'Potion Belt',
        text: 'Five loops, five vials, always at hand. The first draught you drink in a fight costs you no turn.',
        kind: 'gear', slot: 'trinket', passive: { quickSip: true } },
      sell: { value: 40 },
      learn: { how: 'It may come to you as your craft grows, or you may see it when you take one apart.', hint: 'Straps with loops for vials.' } },

    ranger_coat: {
      level: 17,
      needs: { hard_leather: 2, wolf_pelt: 1 },
      test: 6,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Ranger Coat',
        text: 'For months in the wild. Armour 2 and +1 Survival.',
        kind: 'gear', slot: 'body', armour: 2, skills: { survival: 1 } },
      sell: { value: 62 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Hard leather lined with fur.' } },

    battle_harness: {
      level: 17,
      needs: { hard_leather: 1, rivets: 1, leather_straps: 1 },
      test: 6,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Battle Harness',
        text: 'Everything where your hands expect it. You always act first in a fight.',
        kind: 'gear', slot: 'trinket', passive: { actFirst: true } },
      sell: { value: 54 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Hard leather, straps and rivets.' } },

    masterwork_bow: {
      level: 18,
      needs: { bowstring: 2, wood: 1, gold_leaf: 1 },
      test: 7,
      unlock: ['level', 'master'],
      makes: 1,
      item: {
        name: 'Masterwork Bow',
        text: 'Every curve is right. Two hands. +3 damage on weapon attacks, +1 Arms and +1 Survival.',
        kind: 'gear', slot: 'main', weaponDmg: 3, twoHanded: true, bow: true, skills: { arms: 1, survival: 1 } },
      sell: { value: 84 },
      learn: { how: 'Old Hakon in Hvitmark teaches it, for a favour. It may come to you as your craft grows.', hint: 'Two strings, fine wood, a gilded grip.' } },

    silent_boots: {
      level: 18,
      needs: { seal_hide: 1, wolf_pelt: 1, tallow: 1 },
      test: 7,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Silent Boots',
        text: 'Not a sound. +2 Stealth, and in a fight nobody finds you in the first round.',
        kind: 'gear', slot: 'feet', skills: { stealth: 2 }, passive: { snowGhost: true } },
      sell: { value: 60 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Seal hide, fur and fat.' } },

    waterproof_tarp: {
      level: 19,
      needs: { seal_hide: 2, waxed_cord: 1, tallow: 1 },
      test: 7,
      unlock: ['level'],
      makes: { cart: { name: 'Waterproof Tarp', text: 'Sealskin over everything you carry. Fewer road events.', passive: { roadSafe: 0.1 } } },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Seal hides, cord and fat.' } },

    hound_harness: {
      level: 19,
      needs: { hard_leather: 1, leather_straps: 1, bone: 1 },
      test: 7,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Hound Harness',
        text: 'A dog of the camp runs with you now. Whenever you hit, it bites for 1.',
        kind: 'gear', slot: 'trinket', passive: { companion: 1 } },
      sell: { value: 56, likes: ['camp'] },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Hard leather and straps, a bone for the dog.' } },

    frostworkers_gloves: {
      level: 20,
      needs: { seal_hide: 1, wolf_pelt: 1, cured_leather: 1 },
      test: 7,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Frostworker\'s Gloves',
        text: 'You can work in any cold. +1 Craft, and no Frostbitten.',
        kind: 'gear', slot: 'hands', skills: { craft: 1 }, immune: ['frostbitten'] },
      sell: { value: 48 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Seal hide, fur and leather.' } },

    nightstalker_armour: {
      level: 20,
      needs: { hard_leather: 3, seal_hide: 1, sinew: 1 },
      test: 7,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Nightstalker Armour',
        text: 'Black leather, silent at every joint. Armour 3 and +1 Stealth.',
        kind: 'gear', slot: 'body', armour: 3, skills: { stealth: 1 } },
      sell: { value: 88 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Much hard leather, seal hide and sinew.' } },

    endless_quiver: {
      level: 21,
      needs: { hard_leather: 1, feather: 1, gold_leaf: 1 },
      test: 8,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Endless Quiver',
        text: 'There always seems to be one more arrow. +1 Arms, and +1 damage on Arms attacks.',
        kind: 'gear', slot: 'trinket', skills: { arms: 1 }, skillDmg: { arms: 1 } },
      sell: { value: 70 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Hard leather, feathers, gold.' } },

    travellers_pack: {
      level: 22,
      needs: { hard_leather: 1, waxed_cord: 1, rivets: 1 },
      test: 8,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Traveller\'s Pack',
        text: 'A frame pack with room for everything. In your Pack: 4 more places in your Pack.',
        kind: 'tool', passive: { packRoom: 4 } },
      sell: { value: 60 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Hard leather on a frame, cord and rivets.' } },

    ice_bear_mantle: {
      level: 23,
      needs: { ice_bear_pelt: 1, hard_leather: 1 },
      test: 8,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Ice Bear Mantle',
        text: 'The white bear\'s pelt, on you. Armour 3, +1 Intimidation, and no Frostbitten.',
        kind: 'gear', slot: 'body', armour: 3, skills: { intimidation: 1 }, immune: ['frostbitten'] },
      sell: { value: 110 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A white bear\'s pelt.' } },

    ghost_walkers: {
      level: 23,
      needs: { seal_hide: 1, wolf_pelt: 1, gold_leaf: 1 },
      test: 8,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Ghost Walkers',
        text: 'Boots for the long night. +2 Stealth, the night is no worse than the day, and fewer road events.',
        kind: 'gear', slot: 'feet', skills: { stealth: 2 }, passive: { nightRoad: true, roadSafe: 0.1 } },
      sell: { value: 90 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Seal, wolf and gold.' } },

    master_awl: {
      level: 24,
      needs: { gold_leaf: 1, bone: 1, steel_bar: 1 },
      test: 8,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Master\'s Awl',
        text: 'Gold-bound bone and steel. +2 on Leatherwork tests, and your leatherwork can be epic without a rare material.',
        kind: 'tool', craft: { leatherwork: 2 }, epic: ['leatherwork'] },
      sell: { value: 110 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Steel, bone and gold.' } }
  }
});
