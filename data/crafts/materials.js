// MATERIALS: what you gather, find on the road and buy at markets, and what recipes need (data/crafts/).
// Each material says where you find it. The words are explained in js/crafts.js.
//   gather   { ysmund: 2 }: how often it turns up when you gather there; 'rare': only on a fine find
//   road     the kinds of road you find it on        market   sold loose there, at that price
//   follows  the trade good whose news moves its loose price and stock (harbour iced up: no cod)
//   sellsFor what a rare material fetches when you sell it (the others: the best market price, data/crafting.js matSale)

MATERIALS({
  cod: {
    name: 'Cod',
    text: 'Fresh from the harbour. It will not stay fresh long.',
    icon: 'fish', picture: 'mat_cod',
    gather: { ysmund: 2 },
    road: ['coast'],
    market: { ysmund: 3 }, follows: 'salted_fish' },

  kelp: {
    name: 'Kelp',
    text: 'Dark, salty seaweed. Good for ash, broth and not much else.',
    icon: 'leaf', picture: 'mat_kelp',
    gather: { ysmund: 1, saltmere: 1 },
    road: ['coast', 'ruin'] },

  salt: {
    name: 'Salt',
    text: 'A pouch of grey sea salt.',
    icon: 'drop', picture: 'mat_salt',
    gather: { ysmund: 1, saltmere: 2 },
    road: ['coast', 'ruin'],
    market: { ysmund: 3, saltmere: 2 }, follows: 'salt' },

  pearl: {
    name: 'Pearl',
    text: 'A pale pearl from a northern oyster. Rare.',
    icon: 'gem', picture: 'mat_pearl', rare: true,
    gather: { ysmund: 'rare', saltmere: 'rare' },
    sellsFor: 12 },

  hide: {
    name: 'Hide',
    text: 'A cured seal or reindeer hide.',
    icon: 'hood', picture: 'mat_hide',
    gather: { camp: 1 },
    road: ['snow'],
    market: { camp: 5 }, follows: 'furs' },

  whale_fat: {
    name: 'Whale fat',
    text: 'White blubber, wrapped in a hide. Burns and feeds.',
    icon: 'lantern', picture: 'mat_whale_fat',
    gather: { camp: 1 },
    market: { camp: 4 }, follows: 'furs' },

  snowberries: {
    name: 'Snowberries',
    text: 'Tart little berries that grow under the snow.',
    icon: 'heart', picture: 'mat_snowberries',
    gather: { camp: 2 },
    road: ['snow'] },

  frost_crystal: {
    name: 'Frost crystal',
    text: 'A shard of blue ice that never melts. Rare.',
    icon: 'diamondgem', picture: 'mat_frost_crystal', rare: true,
    gather: { camp: 'rare' },
    sellsFor: 14 },

  pine_resin: {
    name: 'Pine resin',
    text: 'Sticky, golden and smells of the forest.',
    icon: 'drop', picture: 'mat_pine_resin',
    road: ['snow', 'pass'] },

  frostcap: {
    name: 'Frostcap',
    text: 'A pale blue mushroom from the icewood.',
    icon: 'leaf', picture: 'mat_frostcap',
    road: ['snow', 'pass'] },

  iron_ore: {
    name: 'Iron ore',
    text: 'A heavy lump of Greyhold ore.',
    icon: 'gem', picture: 'mat_iron_ore',
    gather: { greyhold: 2 },
    road: ['pass'],
    market: { greyhold: 4 }, follows: 'iron_ore' },

  coal: {
    name: 'Coal',
    text: 'Black and dusty. It burns hot.',
    icon: 'diamondgem', picture: 'mat_coal',
    gather: { greyhold: 2 },
    road: ['pass'],
    market: { greyhold: 3 }, follows: 'iron_ore' },

  silver: {
    name: 'Silver',
    text: 'A small nugget of silver from deep in the mountain. Rare.',
    icon: 'amulet', picture: 'mat_silver', rare: true,
    gather: { greyhold: 'rare' },
    sellsFor: 12 },

  bog_herb: {
    name: 'Bog herb',
    text: 'Bitter green leaves from the salt marsh.',
    icon: 'leaf', picture: 'mat_bog_herb',
    gather: { saltmere: 1 },
    road: ['coast'],
    market: { saltmere: 4 } },

  whale_oil: {
    name: 'Whale oil',
    text: 'A small jar of lamp oil.',
    icon: 'lantern', picture: 'mat_whale_oil',
    market: { ysmund: 4 }, follows: 'whale_oil' },

  wine: {
    name: 'Wine',
    text: 'A flask of southern red.',
    icon: 'flask', picture: 'mat_wine',
    market: { saltmere: 5 }, follows: 'wine' },

  spices: {
    name: 'Spices',
    text: 'A twist of pepper and clove.',
    icon: 'leaf', picture: 'mat_spices',
    market: { saltmere: 6 }, follows: 'spices' },

  sea_glass: {
    name: 'Sea glass',
    text: 'Green and blue glass worn smooth by the sea. Old wrecks give it up. Rare.',
    icon: 'gem', picture: 'mat_sea_glass', rare: true,
    gather: { saltmere: 'rare' },
    road: ['coast'],
    sellsFor: 10 },

  // New materials (craften v3, step 7): found in new places, on new roads, and on the enemies you beat (data/crafting.js,
  // drops). Most are for the recipes still to come (docs/recepten).
  wood: {
    name: 'Wood',
    text: 'Seasoned pine, split and dry enough to work.',
    icon: 'leaf',
    gather: { camp: 1 },
    road: ['snow', 'pass'],
    market: { camp: 2 } },

  stone: {
    name: 'Stone',
    text: 'A flat grey stone that takes a mark. Good for runes and whetstones.',
    icon: 'diamondgem',
    road: ['pass', 'ruin'],
    market: { greyhold: 2 } },

  barley: {
    name: 'Barley',
    text: 'A sack of northern barley, hard and small.',
    icon: 'leaf',
    market: { saltmere: 2 } },

  honey: {
    name: 'Honey',
    text: 'Dark heather honey in a clay pot.',
    icon: 'drop',
    market: { saltmere: 4 } },

  reindeer_milk: {
    name: 'Reindeer milk',
    text: 'Thick and sweet, from the herders around Hvitmark.',
    icon: 'mug',
    market: { camp: 3 } },

  venison: {
    name: 'Venison',
    text: 'A haunch of deer, cold from the snow.',
    icon: 'heart',
    gather: { camp: 1 },
    road: ['snow'] },

  bone: {
    name: 'Bone',
    text: 'Clean, dry bone. Carvers and rune-readers want it.',
    icon: 'pin',
    road: ['ruin'] },

  sinew: {
    name: 'Sinew',
    text: 'Dried sinew from the back of a deer or a wolf. It makes the best bowstrings.',
    icon: 'belt',
    road: ['snow'] },

  feather: {
    name: 'Feather',
    text: 'Grey goose feathers, straight enough for arrows.',
    icon: 'arrow',
    road: ['snow', 'coast'] },

  seabird_eggs: {
    name: 'Seabird eggs',
    text: 'Speckled eggs from the cliffs. Taking them is a climb.',
    icon: 'moon',
    road: ['coast'] },

  eel: {
    name: 'Eel',
    text: 'A long black eel from the cold shallows. It keeps for days once smoked.',
    icon: 'fish',
    road: ['coast'] },

  seal_hide: {
    name: 'Seal hide',
    text: 'Oily grey hide that sheds water.',
    icon: 'hood',
    road: ['coast'] },

  seal_oil: {
    name: 'Seal oil',
    text: 'Clear oil rendered from seal fat. It burns clean and keeps leather supple.',
    icon: 'drop',
    market: { ysmund: 3 } },

  bear_meat: {
    name: 'Bear meat',
    text: 'Dark, heavy meat. Strength for whoever eats it.',
    icon: 'heart' },

  bear_hide: {
    name: 'Bear hide',
    text: 'A thick hide, heavy as a blanket.',
    icon: 'hood' },

  bear_heart: {
    name: 'Bear heart',
    text: 'The heart of a great bear. Some say its courage goes into you. Rare.',
    icon: 'heart',
    rare: true,
    sellsFor: 14 },

  wolf_pelt: {
    name: 'Wolf pelt',
    text: 'A grey pelt with frost still in it.',
    icon: 'hood' },

  ice_bear_pelt: {
    name: 'White bear pelt',
    text: 'The pelt of a great white bear. Cold cannot get through it. Rare.',
    icon: 'frost',
    rare: true,
    sellsFor: 20 },

  copper_ore: {
    name: 'Copper ore',
    text: 'Green-streaked rock from the deeper seams of Greyhold.',
    icon: 'gem',
    gather: { greyhold: 1 },
    market: { greyhold: 5 } },

  lead: {
    name: 'Lead',
    text: 'A dull, heavy lump. Alchemists say it is silver that has not woken up.',
    icon: 'diamondgem',
    gather: { greyhold: 1 } },

  sulphur: {
    name: 'Sulphur',
    text: 'Yellow crystals that stink of rotten eggs. They burn.',
    icon: 'flame',
    gather: { greyhold: 'rare' },
    market: { greyhold: 4 } },

  nightshade: {
    name: 'Nightshade',
    text: 'Purple berries that put you to sleep, or worse.',
    icon: 'leaf',
    road: ['ruin'] },

  snake_venom: {
    name: 'Snake venom',
    text: 'A sealed vial of venom from a deepcrawler. Rare.',
    icon: 'drop',
    rare: true,
    sellsFor: 12 },

  quicksilver: {
    name: 'Quicksilver',
    text: 'Liquid silver that runs away from your fingers. Rare.',
    icon: 'drop',
    rare: true,
    sellsFor: 18 },

  gold_leaf: {
    name: 'Gold leaf',
    text: 'Gold beaten so thin you can see light through it. Rare.',
    icon: 'coin',
    rare: true,
    sellsFor: 22 },

  // Made at a workplace (made: true, craften v3): every crafter knows how, and other recipes need them.
  iron_bar: {
    name: 'Iron bar',
    text: 'Ore and coal, hammered into a bar you can work.',
    icon: 'hammer', made: true },

  silver_blank: {
    name: 'Silver blank',
    text: 'A clean disc of silver, ready for a rune or a blade.',
    icon: 'coin', made: true },

  cured_leather: {
    name: 'Cured leather',
    text: 'Hide rubbed with salt until it stops stinking and starts lasting.',
    icon: 'hood', made: true },

  tallow: {
    name: 'Tallow',
    text: 'Whale fat boiled down and set. It keeps leather supple and salves smooth.',
    icon: 'drop', made: true },

  glass_vial: {
    name: 'Glass vial',
    text: 'Green glass from kelp ash. Anything you brew to keep goes in one.',
    icon: 'flask', made: true },

  flour: {
    name: 'Flour',
    text: 'Barley ground fine. Bread, cakes and pies start here.',
    icon: 'leaf', made: true },

  trail_bread: {
    name: 'Trail bread',
    text: 'Flat salted bread that keeps for a week. Your crew can eat it on the road.',
    icon: 'pack', made: true },

  smoked_cod: {
    name: 'Smoked cod',
    text: 'Cod smoked dry over pine. It keeps, and your crew can eat it on the road.',
    icon: 'fish', made: true },

  pemmican: {
    name: 'Pemmican',
    text: 'Meat, fat and berries pounded into a cake. Your crew can eat it on the road.',
    icon: 'pack', made: true },

  ship_biscuit: {
    name: 'Ship biscuit',
    text: 'Hard enough to break a tooth, and it never spoils. Your crew can eat it on the road.',
    icon: 'pack', made: true },

  spiced_sausage: {
    name: 'Spiced sausage',
    text: 'Dry sausage with southern spice. Your crew can eat it on the road.',
    icon: 'pack', made: true },

  ice_cellar_fish: {
    name: 'Ice-packed fish',
    text: 'Fish packed around a frost crystal. It stays fresh for weeks. Your crew can eat it on the road.',
    icon: 'frost', made: true },

  wayfarer_ration: {
    name: 'Wayfarer ration',
    text: 'A bundle of road food for one day. Your crew can eat it on the road.',
    icon: 'pack', made: true },

  distilled_spirit: {
    name: 'Distilled spirit',
    text: 'Wine boiled down to its fire. Most strong draughts start here.',
    icon: 'flask', made: true },

  lamp_oil: {
    name: 'Lamp oil',
    text: 'Clear oil that burns long and clean. For lanterns, firepots and oil.',
    icon: 'flame', made: true },

  sulphur_powder: {
    name: 'Sulphur powder',
    text: 'Yellow powder that wants to burn. For bombs and acids.',
    icon: 'flame', made: true },

  rivets: {
    name: 'Rivets',
    text: 'Small copper rivets. Smiths use them for everything.',
    icon: 'hammer', made: true },

  blade_blank: {
    name: 'Blade blank',
    text: 'A rough blade, still without an edge or a grip.',
    icon: 'sword', made: true },

  shield_boss: {
    name: 'Shield boss',
    text: 'A round of iron for the middle of a shield.',
    icon: 'shield', made: true },

  steel_bar: {
    name: 'Steel bar',
    text: 'Iron folded with coal until it rings. Stronger than iron.',
    icon: 'hammer', made: true },

  mail_rings: {
    name: 'Mail rings',
    text: 'Steel rings, riveted shut, for mail.',
    icon: 'armour', made: true },

  copper_wire: {
    name: 'Copper wire',
    text: 'Copper drawn thin, for rings, hooks and runes.',
    icon: 'gem', made: true },

  frost_steel: {
    name: 'Frost steel',
    text: 'Steel quenched with a frost crystal. It loves the cold.',
    icon: 'frost', made: true },

  leather_straps: {
    name: 'Leather straps',
    text: 'Straps for belts, grips and harness.',
    icon: 'belt', made: true },

  bowstring: {
    name: 'Bowstring',
    text: 'Twisted sinew, greased. For bows.',
    icon: 'target', made: true },

  waxed_cord: {
    name: 'Waxed cord',
    text: 'Strong cord that does not rot. For nets, traps and climbing.',
    icon: 'pack', made: true },

  parchment: {
    name: 'Parchment',
    text: 'Thin hide, scraped and salted. For scrolls and maps.',
    icon: 'scroll', made: true },

  hard_leather: {
    name: 'Hard leather',
    text: 'Leather boiled in fat until it is nearly wood. Stronger than cured leather.',
    icon: 'armour', made: true },

  rune_stone: {
    name: 'Rune stone',
    text: 'A flat stone with a rune cut into it. Most runes start here.',
    icon: 'star', made: true },

  rune_inlay: {
    name: 'Rune inlay',
    text: 'A rune laid in silver, ready to set into a thing.',
    icon: 'gem', made: true },

  rune_paper: {
    name: 'Rune paper',
    text: 'Runes written on parchment, folded small.',
    icon: 'scroll', made: true },

  spell_glass: {
    name: 'Spell glass',
    text: 'Sea glass with running silver inside. It holds a spell.',
    icon: 'diamondgem', made: true },

  rune_chalk: {
    name: 'Rune chalk',
    text: 'Salt and kelp ash pressed into a white stick. Every rune starts with a line of it.',
    icon: 'star', made: true }
});
