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

  rune_chalk: {
    name: 'Rune chalk',
    text: 'Salt and kelp ash pressed into a white stick. Every rune starts with a line of it.',
    icon: 'star', made: true }
});
