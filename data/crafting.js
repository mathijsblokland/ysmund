// Gathering, cooking and crafting (phase B3). See "Verzamelen, craften en koken" in the World Bible.
// Materials go in their own bag (not the Pack). Recipes are learned: bought, taught, tasted, taken apart,
// found or discovered by experimenting. What you make is an item in your Pack.
// Names and descriptions of materials are in the language file (mats); of made things in items.
(function () {
  window.CRAFT = {
    bag: { slots: 12, stack: 10 },

    // icon from js/icons.js until a picture (img, see artwork/) exists.
    mats: {
      cod: { icon: 'fish', img: 'mat_cod' },
      kelp: { icon: 'leaf', img: 'mat_kelp' },
      salt: { icon: 'drop', img: 'mat_salt' },
      pearl: { icon: 'gem', img: 'mat_pearl', rare: true },
      hide: { icon: 'hood', img: 'mat_hide' },
      whale_fat: { icon: 'lantern', img: 'mat_whale_fat' },
      snowberries: { icon: 'heart', img: 'mat_snowberries' },
      frost_crystal: { icon: 'diamondgem', img: 'mat_frost_crystal', rare: true },
      pine_resin: { icon: 'drop', img: 'mat_pine_resin' },
      frostcap: { icon: 'leaf', img: 'mat_frostcap' },
      iron_ore: { icon: 'gem', img: 'mat_iron_ore' },
      coal: { icon: 'diamondgem', img: 'mat_coal' },
      silver: { icon: 'amulet', img: 'mat_silver', rare: true },
      bog_herb: { icon: 'leaf', img: 'mat_bog_herb' },
      whale_oil: { icon: 'lantern', img: 'mat_whale_oil' },
      wine: { icon: 'flask', img: 'mat_wine' },
      spices: { icon: 'leaf', img: 'mat_spices' }
    },

    // Gathering on purpose in a place: one choice per place in data/world.js uses these.
    // test: the skill; common: what you usually find; rare: what a fine result adds.
    gather: {
      ysmund: { skill: 'survival', common: ['cod', 'cod', 'kelp', 'salt'], rare: ['pearl'] },
      camp: { skill: 'survival', common: ['hide', 'whale_fat', 'snowberries', 'snowberries'], rare: ['frost_crystal'] },
      greyhold: { skill: 'arms', common: ['iron_ore', 'iron_ore', 'coal', 'coal'], rare: ['silver'] },
      saltmere: { skill: 'survival', common: ['salt', 'salt', 'bog_herb', 'kelp'], rare: ['pearl'] }
    },
    // Found along the road while travelling. Survival decides how much.
    roads: {
      snow: ['snowberries', 'hide', 'frostcap', 'pine_resin'],
      pass: ['coal', 'pine_resin', 'frostcap', 'iron_ore'],
      coast: ['kelp', 'salt', 'cod', 'bog_herb'],
      ruin: ['kelp', 'salt']
    },
    // Loose supplies sold at markets (per piece), next to the crates.
    supplies: {
      ysmund: { salt: 2, whale_oil: 3, cod: 2 },
      camp: { hide: 4, whale_fat: 3 },
      greyhold: { iron_ore: 3, coal: 2 },
      saltmere: { wine: 4, spices: 5, bog_herb: 3, salt: 1 }
    },

    // Where you can work. campfire: everywhere. Alchemists carry their tools: alchemy everywhere.
    stations: {
      campfire: { icon: 'flame', craft: 'cooking' },
      alchemy: { icon: 'flask', craft: 'alchemy' },
      forge: { icon: 'hammer', craft: 'smithing' },
      workbench: { icon: 'hood', craft: 'leatherwork' },
      runestone: { icon: 'star', craft: 'runecraft' }
    },
    placeStations: {
      ysmund: ['campfire', 'forge', 'workbench'],
      camp: ['campfire', 'workbench'],
      greyhold: ['campfire', 'forge'],
      saltmere: ['campfire', 'alchemy'],
      ruin: ['campfire', 'runestone']
    },
    // Cooking tests Survival, the other crafts test Craft; runes test Arcana.
    crafts: {
      cooking: { skill: 'survival' }, alchemy: { skill: 'craft' }, smithing: { skill: 'craft' },
      leatherwork: { skill: 'craft' }, runecraft: { skill: 'arcana' }
    },

    // makes: an item in data/rules.js (or a special effect, fx). dc: the test. n: how many you make.
    // how: how you can learn it, shown in the Recipe Book while you do not know it.
    recipes: {
      fish_stew: { craft: 'cooking', needs: { cod: 2, salt: 1 }, makes: 'fish_stew', n: 2, dc: 2, how: 'Greta at the Frozen Kettle knows the best fish stew in the north.' },
      smoked_whale: { craft: 'cooking', needs: { whale_fat: 1, pine_resin: 1 }, makes: 'smoked_whale', n: 2, dc: 3, how: 'A Rimeborn recipe. Eat with the hunters at Hvitmark, or earn Elder Siv\'s trust.' },
      mulled_wine: { craft: 'cooking', needs: { wine: 1, spices: 1, snowberries: 1 }, makes: 'mulled_wine', n: 2, dc: 2, how: 'Sold in Saltmere, where they drink it every winter.' },
      healing_draught: { craft: 'alchemy', needs: { bog_herb: 1, snowberries: 1 }, makes: 'healing_draught', n: 1, dc: 2, how: 'Alchemists know it. The Salt Exchange sells the recipe.' },
      antidote: { craft: 'alchemy', needs: { frostcap: 1, bog_herb: 1 }, makes: 'antidote', n: 1, dc: 3, how: 'The sisters of Saltmere Abbey keep the old herbals.' },
      firepot: { craft: 'alchemy', needs: { whale_oil: 1, coal: 1 }, makes: 'firepot', n: 1, dc: 3, how: 'Alchemists know it. Or take a firepot apart to see how it works.' },
      lockpicks: { craft: 'smithing', needs: { iron_ore: 1, coal: 1 }, makes: 'lockpicks', n: 1, dc: 3, how: 'The Greyhold Guild sells the blueprint. Thieves are born knowing it.' },
      iron_spikes: { craft: 'smithing', needs: { iron_ore: 2, hide: 1 }, makes: 'iron_spikes', n: 1, dc: 3, how: 'The smith in Greyhold might show you, if you work her bellows.' },
      cart_harness: { craft: 'leatherwork', needs: { hide: 3, pine_resin: 1 }, fx: 'harness', n: 1, dc: 3, how: 'Hallvard the wainwright in Ysmund teaches it, for a price.' },
      hunters_snare: { craft: 'leatherwork', needs: { hide: 1, pine_resin: 1 }, makes: 'hunters_snare', n: 1, dc: 2, how: 'Hunters know it. So do the hunters at Hvitmark, if you sit at their fire.' },
      frostward_charm: { craft: 'runecraft', needs: { frost_crystal: 1, silver: 1 }, makes: 'frostward_charm', n: 1, dc: 4, how: 'The Vael carved it. Something in the Drowned Spire may still show how.' },
      rune_of_light: { craft: 'runecraft', needs: { frost_crystal: 1, pearl: 1 }, makes: 'rune_of_light', n: 1, dc: 4, how: 'Only by experimenting at a runestone. Light and the sea belong together.' }
    },
    // Hints when an experiment comes close: the recipe shares an ingredient with what you tried.
    hints: {
      fish_stew: 'It smells like the harbour. Something to keep it needs to go in.',
      smoked_whale: 'Fat alone is not enough. Smoke needs something that burns slowly.',
      mulled_wine: 'Something warm and sweet is still missing.',
      healing_draught: 'The herb wants something sweet from the snow.',
      antidote: 'A cold mushroom would bind it.',
      firepot: 'It needs fuel and something that burns hot.',
      lockpicks: 'The iron needs a fire hot enough to shape it.',
      iron_spikes: 'Iron, yes, but something to strap it to your boots.',
      cart_harness: 'More leather, and something to make it supple.',
      hunters_snare: 'One hide, and something sticky.',
      frostward_charm: 'The crystal wants a metal that holds a rune.',
      rune_of_light: 'The crystal wants something born in the sea.'
    },
    // What you know from the start, by class and background.
    start: { alchemist: ['healing_draught', 'firepot'], thief: ['lockpicks'], hunter: ['hunters_snare'], ranger: ['hunters_snare'] },
    // Items you can take apart to learn their recipe (Craft test; the item is lost either way).
    dismantle: { firepot: 'firepot', lockpicks: 'lockpicks', smokebomb: null, hunters_snare: 'hunters_snare', iron_spikes: 'iron_spikes' },
    harnessBonus: 2
  };
})();
