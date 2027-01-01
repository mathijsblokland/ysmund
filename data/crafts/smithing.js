// Smithing: at a forge (Ysmund, Greyhold). The test is Craft; a Fighter may use Arms.
// One recipe is one block: what it needs, what it makes, what that does, what it is worth and how you learn it.
// The words are explained in js/crafts.js. Where a story teaches a recipe, it says so itself (recipe: 'fish_stew').
// The order counts: an experiment that comes close gets the hint of the first recipe here that shares a material.

RECIPES({
  craft: 'smithing',
  recipes: {
    lockpicks: {
      needs: { iron_bar: 1 },
      test: 3,
      unlock: ['start', 'rogue', 'apart', 'blueprint', 'experiment'],
      makes: 1,
      item: {
        name: 'Iron Lockpicks',
        text: 'Opens simple locks without a test. On a hard lock it is a test, and they break if you fail.',
        kind: 'key' },
      sell: { value: 9, likes: ['saltmere'] },
      known: ['thief'],
      takeApart: 'lockpicks',
      rogue: true,
      learn: {
        where: 'greyhold',
        how: 'A blueprint for it is sold at the bar of the Lamp and Pick. The Greyhold Guild sells the blueprint. Thieves are born knowing it.',
        hint: 'The iron needs a fire hot enough to shape it.' } },

    iron_spikes: {
      needs: { iron_bar: 1, hide: 1 },
      test: 3,
      unlock: ['story', 'apart', 'experiment'],
      makes: 1,
      item: {
        name: 'Iron Spikes',
        text: 'Strapped to your boots, they bite into ice and wet rock. You cross the Spire causeway safely.',
        kind: 'key' },
      sell: { value: 14, likes: ['ysmund', 'camp'] },
      takeApart: 'iron_spikes',
      learn: {
        where: 'greyhold',
        how: 'The smith in Greyhold might show you, if you work her bellows.',
        hint: 'Iron, yes, but something to strap it to your boots.' } },

    silver_blade: {
      level: 3,
      needs: { iron_bar: 2, silver_blank: 1 },
      test: 4,
      unlock: ['story', 'experiment', 'level', 'blueprint'],
      makes: 1,
      item: {
        name: 'Silver Blade',
        text: 'A Greyhold blade with a silver edge. +2 damage, and +2 more against the Silence and the hollowed.',
        kind: 'gear', slot: 'main', weaponDmg: 2, silenceDmg: 2 },
      sell: { value: 42, likes: ['ysmund'] },
      learn: {
        where: 'greyhold',
        how: 'The smith in Greyhold forges them for those the Guild trusts. Silver bites the hollowed.',
        hint: 'Good iron and a good fire, and a metal the dark does not like.' } },

    tools_crate: {
      needs: { iron_ore: 2, coal: 1, pine_resin: 1 },
      test: 3,
      unlock: ['story', 'experiment'],
      makes: { crate: 'tools' },
      learn: {
        where: 'greyhold',
        how: 'The Guild forge in Greyhold turns out tools by the crate. Work a shift at the anvil.',
        hint: 'Ore from the mountain, something black to heat it with, and something sticky for the handles.' } },

    // Class work: only this class can make it, and knows how from the start. What you make, anyone can wear.
    spiked_shield: {
      class: 'fighter',
      needs: { iron_bar: 2, cured_leather: 1 },
      test: 3,
      unlock: ['class'],
      makes: 1,
      item: {
        name: 'Spiked Shield',
        text: 'Armour 1, and +1 damage on Arms attacks. Not with a weapon that needs both hands.',
        kind: 'gear', slot: 'off', armour: 1, skillDmg: { arms: 1 } },
      sell: { value: 32 } },

    oathblade: {
      class: 'fighter',
      level: 3,
      needs: { iron_bar: 3, silver_blank: 1, frost_crystal: 1 },
      test: 5,
      unlock: ['class'],
      makes: 1,
      item: {
        name: 'Oathblade',
        text: 'You forged it, and it knows. +3 damage on weapon attacks and +1 Intimidation.',
        kind: 'gear', slot: 'main', weaponDmg: 3, skills: { intimidation: 1 } },
      sell: { value: 60 } },
    // Made materials (craften v3): every crafter knows these, and the work above needs them.
    iron_bar: {
      needs: { iron_ore: 2, coal: 1 },
      test: 1,
      unlock: ['start'],
      known: ['all'],
      makes: { mat: 'iron_bar', count: 1 },
      learn: { how: 'Every smith starts here.', hint: 'Ore and coal, in a fire hot enough.' } },

    silver_blank: {
      needs: { silver: 1, coal: 1 },
      test: 2,
      unlock: ['start'],
      known: ['all'],
      makes: { mat: 'silver_blank', count: 1 },
      learn: { how: 'Every smith starts here.', hint: 'Silver, melted clean.' } },

    // Craften v3, step 8: the rest of Smithing (docs/recepten/smithing.md). Most come as a choice at a craft level up.
    rivets: {
      needs: { copper_ore: 1, coal: 1 },
      test: 1,
      unlock: ['start'],
      known: ['all'],
      makes: { mat: 'rivets', count: 1 },
      learn: { how: 'Every smith starts with rivets.', hint: 'Copper, and a hot fire.' } },

    blade_blank: {
      level: 2,
      needs: { iron_bar: 1, stone: 1 },
      test: 1,
      unlock: ['level'],
      makes: { mat: 'blade_blank', count: 1 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'An iron bar, ground on a stone.' } },

    quick_knife: {
      level: 3,
      needs: { blade_blank: 1, bone: 1 },
      test: 2,
      unlock: ['level', 'story', 'apart'],
      takeApart: 'quick_knife',
      makes: 1,
      item: {
        name: 'Quick Knife',
        text: 'Short, light and always first. +1 damage on weapon attacks, +1 Stealth, and you act sooner in a fight. A good cut leaves them Wounded.',
        kind: 'gear', slot: 'main', weaponDmg: 1, skills: { stealth: 1 }, passive: { quick: 1 }, causes: { wounded: 'good' } },
      sell: { value: 22 },
      learn: { how: 'It may come to you as your craft grows, or somebody on the road may show you or you may see it when you take one apart.', hint: 'A blade with a bone grip.' } },

    woodsmans_axe: {
      level: 4,
      needs: { iron_bar: 1, wood: 1 },
      test: 2,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Woodsman\'s Axe',
        text: 'A good axe for a cold forest. In your Pack: one more find when you gather at the Hvitmark camp.',
        kind: 'tool', gather: { camp: 1 } },
      sell: { value: 20 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Iron on a wooden haft.' } },

    crampons: {
      level: 5,
      needs: { iron_bar: 1, rivets: 1, sinew: 1 },
      test: 2,
      unlock: ['level', 'apart'],
      takeApart: 'crampons',
      makes: 1,
      item: {
        name: 'Crampons',
        text: 'Iron teeth for your boots. +1 Survival, and a coast road takes a day less.',
        kind: 'gear', slot: 'feet', skills: { survival: 1 }, passive: { coastRoad: 1 } },
      sell: { value: 28 },
      learn: { how: 'It may come to you as your craft grows, or you may see it when you take one apart.', hint: 'Iron spikes, riveted and tied on.' } },

    balanced_sword: {
      level: 5,
      needs: { blade_blank: 1, cured_leather: 1, rivets: 1 },
      test: 2,
      unlock: ['level', 'master'],
      makes: 1,
      item: {
        name: 'Balanced Sword',
        text: 'It sits in the hand as if it grew there. +2 damage on weapon attacks.',
        kind: 'gear', slot: 'main', weaponDmg: 2 },
      sell: { value: 34 },
      learn: { how: 'The smith in Greyhold teaches it, for crowns. It may come to you as your craft grows.', hint: 'A blade, a leather grip, rivets.' } },

    hunting_spear: {
      level: 5,
      needs: { blade_blank: 1, wood: 1 },
      test: 2,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Hunting Spear',
        text: 'Long enough to strike before they reach you. +1 damage on weapon attacks, more in the first round. A good thrust leaves them Wounded.',
        kind: 'gear', slot: 'main', weaponDmg: 1, passive: { firstRoundDmg: 2 }, causes: { wounded: 'good' } },
      sell: { value: 24 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A blade on a long haft.' } },

    shield_boss: {
      level: 6,
      needs: { iron_bar: 1, rivets: 2 },
      test: 3,
      unlock: ['level'],
      makes: { mat: 'shield_boss', count: 1 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A round of iron, riveted.' } },

    ironware_crate: {
      level: 6,
      needs: { iron_bar: 2, rivets: 2, wood: 1 },
      test: 3,
      unlock: ['level'],
      makes: { crate: 'tools', count: 2 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Hinges, nails and hooks for the market.' } },

    spiked_mail: {
      level: 6,
      needs: { iron_bar: 2, rivets: 2, cured_leather: 1 },
      test: 3,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Spiked Jerkin',
        text: 'Leather with iron studs that bite back. Armour 1; the first blow against you each fight earns 1 back.',
        kind: 'gear', slot: 'body', armour: 1, passive: { riposte: 1 } },
      sell: { value: 36 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Leather, iron and many rivets.' } },

    miners_pick: {
      level: 7,
      needs: { iron_bar: 1, wood: 1, copper_ore: 1 },
      test: 3,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Miner\'s Pick',
        text: 'It finds the seam. In your Pack: one more find when you gather in Greyhold.',
        kind: 'tool', gather: { greyhold: 1 } },
      sell: { value: 24 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Iron, a haft, and copper for the bands.' } },

    steel_bar: {
      level: 7,
      needs: { iron_bar: 2, coal: 2 },
      test: 3,
      unlock: ['level', 'master'],
      makes: { mat: 'steel_bar', count: 1 },
      learn: { how: 'The smith in Greyhold teaches it, for crowns. It may come to you as your craft grows.', hint: 'Iron, folded in a lot of coal.' } },

    steel_sabre: {
      level: 8,
      needs: { steel_bar: 1, cured_leather: 1 },
      test: 3,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Steel Sabre',
        text: 'A curved blade of good steel. +2 damage on weapon attacks and +1 Arms.',
        kind: 'gear', slot: 'main', weaponDmg: 2, skills: { arms: 1 } },
      sell: { value: 46 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Steel and a leather grip.' } },

    mule_shoes: {
      level: 8,
      needs: { iron_bar: 1, rivets: 2, tallow: 1 },
      test: 3,
      unlock: ['level'],
      makes: { cart: { name: 'Ice Shoes for the Mule', text: 'Studded shoes for whatever pulls your cart. A coast road takes a day less.', passive: { coastRoad: 1 } } },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Iron, rivets, and fat for the hooves.' } },

    tower_shield: {
      level: 9,
      needs: { shield_boss: 1, wood: 2 },
      test: 4,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Tower Shield',
        text: 'Tall enough to hide behind. Armour 1, and every blow does 1 less.',
        kind: 'gear', slot: 'off', armour: 1, passive: { dmgReduce: 1 } },
      sell: { value: 38 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A boss on a wall of planks.' } },

    mail_rings: {
      level: 9,
      needs: { steel_bar: 1, rivets: 1 },
      test: 4,
      unlock: ['level'],
      makes: { mat: 'mail_rings', count: 1 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Steel drawn into rings and riveted shut.' } },

    hauberk: {
      level: 10,
      needs: { mail_rings: 2, cured_leather: 1 },
      test: 4,
      unlock: ['level', 'master'],
      makes: 1,
      item: {
        name: 'Hauberk',
        text: 'A long coat of steel rings. Armour 2.',
        kind: 'gear', slot: 'body', armour: 2 },
      sell: { value: 50 },
      learn: { how: 'The smith in Greyhold teaches it, for crowns. It may come to you as your craft grows.', hint: 'Rings on a leather coat.' } },

    silver_mace: {
      level: 10,
      needs: { steel_bar: 1, silver_blank: 1, wood: 1 },
      test: 4,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Silver Mace',
        text: 'The dead do not like its ring. +2 damage on weapon attacks, +2 more against the Silence.',
        kind: 'gear', slot: 'main', weaponDmg: 2, vs: { silence: 2 } },
      sell: { value: 56 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Steel and silver on a haft.' } },

    copper_wire: {
      level: 11,
      needs: { copper_ore: 2, tallow: 1 },
      test: 4,
      unlock: ['level'],
      makes: { mat: 'copper_wire', count: 1 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Copper, drawn thin through grease.' } },

    fishhook_set: {
      level: 11,
      needs: { copper_wire: 1, feather: 1 },
      test: 4,
      unlock: ['level', 'apart'],
      takeApart: 'fishhook_set',
      makes: 1,
      item: {
        name: 'Fishhook Set',
        text: 'A roll of hooks and flies. In your Pack: one more find when you gather in Ysmund or Saltmere.',
        kind: 'tool', gather: { ysmund: 1, saltmere: 1 } },
      sell: { value: 26 },
      learn: { how: 'It may come to you as your craft grows, or you may see it when you take one apart.', hint: 'Wire and feathers.' } },

    throwing_axes: {
      level: 12,
      needs: { steel_bar: 1, wood: 1 },
      test: 5,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Throwing Axes',
        text: 'Three small axes on a belt. In the first round your attack does 1 more.',
        kind: 'gear', slot: 'trinket', passive: { twinBlades: 1 } },
      sell: { value: 34 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Steel heads on short hafts.' } },

    shieldbreaker: {
      level: 12,
      needs: { steel_bar: 1, stone: 1, cured_leather: 1 },
      test: 5,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Shieldbreaker',
        text: 'A hammer for men in armour. +2 damage on weapon attacks, more against people. A good blow can leave them Disarmed.',
        kind: 'gear', slot: 'main', weaponDmg: 2, vs: { human: 1 }, causes: { disarmed: 'good' } },
      sell: { value: 48 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Steel, a stone head, a leather grip.' } },

    steel_helm: {
      level: 13,
      needs: { steel_bar: 1, rivets: 2, tallow: 1 },
      test: 5,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Steel Helm',
        text: 'Your head stays your own. Armour 1, and below half your health every blow does 1 less.',
        kind: 'gear', slot: 'head', armour: 1, passive: { stubborn: true } },
      sell: { value: 44 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Steel, rivets, and fat against rust.' } },

    iron_bound_wheels: {
      level: 13,
      needs: { iron_bar: 2, wood: 2, pine_resin: 1 },
      test: 5,
      unlock: ['level'],
      makes: { cart: { name: 'Iron-bound Wheels', text: 'Iron on every rim and spoke. They still wear, but slowly: your cart wears half as fast on the road.', sturdy: 0.5 } },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Iron bands, wood, and resin for the joints.' } },

    silver_ring: {
      level: 14,
      needs: { silver_blank: 1, copper_wire: 1 },
      test: 5,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Silver Ring',
        text: 'A plain band with a copper thread through it. +1 Arcana.',
        kind: 'gear', slot: 'neck', skills: { arcana: 1 } },
      sell: { value: 40, likes: ['saltmere'] },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Silver, with a copper thread.' } },

    war_hammer: {
      level: 15,
      needs: { steel_bar: 2, stone: 1, wood: 1 },
      test: 6,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'War Hammer',
        text: 'Slow to swing and impossible to stop. Two hands. +3 damage on weapon attacks, but you act later. A good blow leaves them Sundered.',
        kind: 'gear', slot: 'main', weaponDmg: 3, twoHanded: true, passive: { quick: -1 }, causes: { sundered: 'good' } },
      sell: { value: 56 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A lot of steel on a long haft.' } },

    climbing_spikes: {
      level: 15,
      needs: { steel_bar: 1, rivets: 1, sinew: 1 },
      test: 6,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Climbing Spikes',
        text: 'For cliffs and frozen falls. +2 Survival.',
        kind: 'gear', slot: 'feet', skills: { survival: 2 } },
      sell: { value: 42 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Steel teeth, tied on with sinew.' } },

    plate_cuirass: {
      level: 16,
      needs: { steel_bar: 3, rivets: 2, cured_leather: 1 },
      test: 6,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Plate Cuirass',
        text: 'Steel front and back. Armour 3, but you act later.',
        kind: 'gear', slot: 'body', armour: 3, passive: { quick: -1 } },
      sell: { value: 70 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Steel plates on leather straps.' } },

    travelling_anvil: {
      level: 16,
      needs: { iron_bar: 2, stone: 1, coal: 1 },
      test: 6,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Travelling Anvil',
        text: 'Small, heavy and always there. +1 on Smithing tests while it is in your Pack.',
        kind: 'tool', craft: { smithing: 1 } },
      sell: { value: 40 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Iron, a stone base and a fire.' } },

    greatsword: {
      level: 17,
      needs: { steel_bar: 3, cured_leather: 1, silver_blank: 1 },
      test: 6,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Greatsword',
        text: 'Taller than some of your crew. Two hands. +3 damage on weapon attacks and +1 Intimidation.',
        kind: 'gear', slot: 'main', weaponDmg: 3, twoHanded: true, skills: { intimidation: 1 } },
      sell: { value: 72 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A lot of steel, a silver guard.' } },

    gold_brooch: {
      level: 17,
      needs: { gold_leaf: 1, copper_wire: 1 },
      test: 6,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Gold Brooch',
        text: 'People listen to the one who wears it. +1 Persuasion.',
        kind: 'gear', slot: 'trinket', skills: { persuasion: 1 } },
      sell: { value: 50, likes: ['saltmere'] },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Gold leaf over copper.' } },

    runed_blade: {
      level: 18,
      needs: { steel_bar: 1, rune_chalk: 1, silver_blank: 1 },
      test: 7,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Runed Blade',
        text: 'A rune cut along the fuller. +3 damage on weapon attacks and +1 Arcana.',
        kind: 'gear', slot: 'main', weaponDmg: 3, skills: { arcana: 1 } },
      sell: { value: 76 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Steel, silver and a rune.' } },

    bulwark_shield: {
      level: 18,
      needs: { shield_boss: 1, steel_bar: 1 },
      test: 7,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Bulwark Shield',
        text: 'Steel your crew can stand behind. Armour 2, and in the first round of a fight every blow does half.',
        kind: 'gear', slot: 'off', armour: 2, passive: { shieldWall: true } },
      sell: { value: 64 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'A boss on a steel face.' } },

    masters_toolkit: {
      level: 19,
      needs: { steel_bar: 1, copper_wire: 1, cured_leather: 1 },
      test: 7,
      unlock: ['level', 'master'],
      makes: 1,
      item: {
        name: 'Master\'s Toolkit',
        text: 'A roll of tools for every trade. +1 on the tests of every craft while it is in your Pack.',
        kind: 'tool', craft: { all: 1 } },
      sell: { value: 60 },
      learn: { how: 'The smith in Greyhold teaches it, for a favour. It may come to you as your craft grows.', hint: 'Steel tools, wire and a leather roll.' } },

    full_plate: {
      level: 20,
      needs: { steel_bar: 3, mail_rings: 2, rivets: 2 },
      test: 7,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Full Plate',
        text: 'Steel from head to heel. Armour 3, every blow does 1 less, but you act later.',
        kind: 'gear', slot: 'body', armour: 3, passive: { dmgReduce: 1, quick: -1 } },
      sell: { value: 90 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Steel plates over rings.' } },

    frost_steel: {
      level: 21,
      needs: { steel_bar: 1, frost_crystal: 1 },
      test: 8,
      unlock: ['level'],
      makes: { mat: 'frost_steel', count: 1 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Steel quenched with a frost crystal.' } },

    diplomats_chain: {
      level: 21,
      needs: { gold_leaf: 1, silver_blank: 1, copper_wire: 1 },
      test: 8,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Diplomat\'s Chain',
        text: 'A chain of office from no office at all. +1 Persuasion, Deceit and Intimidation.',
        kind: 'gear', slot: 'neck', skills: { persuasion: 1, deceit: 1, intimidation: 1 } },
      sell: { value: 80, likes: ['ysmund'] },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Gold, silver and copper links.' } },

    sweeping_glaive: {
      level: 22,
      needs: { steel_bar: 2, wood: 2, iron_bar: 1 },
      test: 8,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Sweeping Glaive',
        text: 'A blade on a pole, for crowds. Two hands. +3 damage on weapon attacks, and each swing also hits the next enemy. A good cut leaves them Wounded.',
        kind: 'gear', slot: 'main', weaponDmg: 3, twoHanded: true, passive: { cleave: 2 }, causes: { wounded: 'good' } },
      sell: { value: 84 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Steel on a long pole.' } },

    frostbane: {
      level: 23,
      needs: { frost_steel: 2, silver_blank: 1 },
      test: 8,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Frostbane',
        text: 'Cold steel that remembers the Beacon. +3 damage on weapon attacks, +2 more against the Silence, more against beasts, and every hit leaves them Frostbitten.',
        kind: 'gear', slot: 'main', weaponDmg: 3, vs: { silence: 2, beast: 1 }, causes: { frostbitten: 'hit' } },
      sell: { value: 100 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Frost steel and silver.' } },

    storm_ironwork: {
      level: 23,
      needs: { frost_steel: 1, iron_bar: 2, rivets: 2 },
      test: 8,
      unlock: ['level'],
      makes: { cart: { name: 'Storm Ironwork', text: 'Frost steel on every joint of your cart. Fewer road events.', passive: { roadSafe: 0.2 } } },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Frost steel and iron for the frame.' } },

    grandmasters_hammer: {
      level: 24,
      needs: { frost_steel: 1, gold_leaf: 1, wood: 1 },
      test: 8,
      unlock: ['level'],
      makes: 1,
      item: {
        name: 'Grandmaster\'s Hammer',
        text: 'The hammer of a master smith. +2 on Smithing tests, and your smithing can be epic without a rare material.',
        kind: 'tool', craft: { smithing: 2 }, epic: ['smithing'] },
      sell: { value: 120 },
      learn: { how: 'It may come to you as your craft grows.', hint: 'Frost steel, gold, and a good haft.' } }
  }
});
