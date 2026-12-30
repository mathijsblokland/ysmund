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
      spices: { icon: 'leaf', img: 'mat_spices' },
      sea_glass: { icon: 'gem', img: 'mat_sea_glass', rare: true }
    },

    // Gathering on purpose in a place: one choice per place (gather, in data/story/open-world/towns) uses these.
    // test: the skill; common: what you usually find; rare: what a fine result adds.
    gather: {
      ysmund: { skill: 'survival', common: ['cod', 'cod', 'kelp', 'salt'], rare: ['pearl'] },
      camp: { skill: 'survival', common: ['hide', 'whale_fat', 'snowberries', 'snowberries'], rare: ['frost_crystal'] },
      greyhold: { skill: 'arms', common: ['iron_ore', 'iron_ore', 'coal', 'coal'], rare: ['silver'] },
      saltmere: { skill: 'survival', common: ['salt', 'salt', 'bog_herb', 'kelp'], rare: ['pearl', 'sea_glass'] }
    },
    // Found along the road while travelling. Survival decides how much.
    roads: {
      snow: ['snowberries', 'hide', 'frostcap', 'pine_resin'],
      pass: ['coal', 'pine_resin', 'frostcap', 'iron_ore'],
      coast: ['kelp', 'salt', 'cod', 'bog_herb', 'sea_glass'],
      ruin: ['kelp', 'salt']
    },
    // Loose supplies sold at markets (per piece), next to the crates.
    supplies: {
      ysmund: { salt: 2, whale_oil: 3, cod: 2 },
      camp: { hide: 4, whale_fat: 3 },
      greyhold: { iron_ore: 3, coal: 2 },
      saltmere: { wine: 4, spices: 5, bog_herb: 3, salt: 1 }
    },

    // Selling loose materials back at any market that sells supplies: half of what they are worth (`value`:
    // the highest supplies price on the coast, or `rare` for the rare ones, or `other` for the rest).
    matSale: { share: 0.5, other: 2, rare: { pearl: 12, silver: 12, frost_crystal: 14, sea_glass: 10 } },

    // Where you can work. campfire: everywhere. Alchemists carry their tools: alchemy everywhere.
    stations: {
      campfire: { icon: 'flame', craft: 'cooking' },
      alchemy: { icon: 'flask', craft: 'alchemy' },
      forge: { icon: 'hammer', craft: 'smithing' },
      workbench: { icon: 'hood', craft: 'leatherwork' },
      runestone: { icon: 'star', craft: 'runecraft' }
    },
    placeStations: {
      ysmund: ['campfire', 'forge', 'workbench', 'alchemy'],    // alchemy: the Watch's infirmary
      camp: ['campfire', 'workbench'],
      greyhold: ['campfire', 'forge'],
      saltmere: ['campfire', 'alchemy', 'runestone'],          // runestone: the old stones in Saltmere Abbey
      ruin: ['campfire', 'runestone']
    },
    // Cooking tests Survival, the other crafts test Craft; runes test Arcana.
    // home: the craft that belongs to your class. You test it with your class's own ability when that is better.
    // The Rogue has no craft but a trade: a few recipes from anywhere, done with quick fingers.
    home: { fighter: { craft: 'smithing', skill: 'arms' }, mage: { craft: 'runecraft', skill: 'arcana' }, rogue: { recipes: ['lockpicks', 'smokebomb', 'knife_harness', 'night_cloak'], skill: 'stealth' },
      ranger: { craft: 'leatherwork', skill: 'survival' }, alchemist: { craft: 'alchemy', skill: 'craft' } },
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
      cart_harness: { craft: 'leatherwork', needs: { hide: 3, whale_fat: 1 }, fx: 'harness', n: 1, dc: 3, how: 'Hallvard the wainwright in Ysmund teaches it, for a price.' },
      hunters_snare: { craft: 'leatherwork', needs: { hide: 1, pine_resin: 1 }, makes: 'hunters_snare', n: 1, dc: 2, how: 'Hunters know it. So do the hunters at Hvitmark, if you sit at their fire.' },
      frostward_charm: { craft: 'runecraft', needs: { frost_crystal: 1, silver: 1 }, makes: 'frostward_charm', n: 1, dc: 4, how: 'The Vael carved it. Something in the Drowned Spire may still show how.' },
      rune_of_light: { craft: 'runecraft', needs: { frost_crystal: 1, pearl: 1 }, makes: 'rune_of_light', n: 1, dc: 4, how: 'Only by experimenting at a runestone. Light and the sea belong together.' },
      // Phase C: things worth making, and worth selling. crate: makes a crate of trade goods for your cart.
      miners_pie: { craft: 'cooking', level: 2, needs: { cod: 1, whale_fat: 1, frostcap: 1 }, makes: 'miners_pie', n: 2, dc: 3, how: 'The cook at the Lamp and Pick in Greyhold bakes them for the night shift. Taste one.' },
      // Two crates: one was worth less at the market than the fish that went in.
      salted_crate: { craft: 'cooking', needs: { cod: 3, salt: 2, kelp: 1 }, crate: 'salted_fish', n: 2, dc: 2, how: 'Ysmund harbour salts its catch by the barrel. Help out on the quay and watch.' },
      frost_salve: { craft: 'alchemy', needs: { whale_fat: 1, frostcap: 1 }, makes: 'frost_salve', n: 2, dc: 3, how: 'Commander Hedda\'s patrols carry it in tins. Earn the Watch\'s trust and ask at the Watchtower.' },
      smokebomb: { craft: 'alchemy', needs: { coal: 1, pine_resin: 1, salt: 1 }, makes: 'smokebomb', n: 1, dc: 3, how: 'Smugglers on Ysmund harbour sell the trick at night. Or take a smokebomb apart.' },
      silver_blade: { craft: 'smithing', level: 3, needs: { iron_ore: 2, coal: 1, silver: 1 }, makes: 'silver_blade', n: 1, dc: 4, how: 'The smith in Greyhold forges them for those the Guild trusts. Silver bites the hollowed.' },
      tools_crate: { craft: 'smithing', needs: { iron_ore: 2, coal: 1, pine_resin: 1 }, crate: 'tools', n: 1, dc: 3, how: 'The Guild forge in Greyhold turns out tools by the crate. Work a shift at the anvil.' },
      resin_bandage: { craft: 'leatherwork', needs: { hide: 1, pine_resin: 1, frostcap: 1 }, makes: 'resin_bandage', n: 2, dc: 2, how: 'The hunters at Hvitmark bind their wounds with strips of hide and pine resin. Ask them.' },
      fur_bundle: { craft: 'leatherwork', needs: { hide: 3 }, crate: 'furs', n: 1, dc: 2, how: 'The fur dealer on Saltmere market packs crates for the ships going south. Lend a hand.' },
      fur_cloak: { craft: 'leatherwork', level: 3, needs: { hide: 2, pine_resin: 1, whale_fat: 1 }, makes: 'fur_cloak', n: 1, dc: 4, how: 'Elder Siv\'s people wear them on the long hunts. Become a true friend of the clans and ask her.' },
      tide_amulet: { craft: 'runecraft', level: 2, needs: { pearl: 1, silver: 1 }, makes: 'tide_amulet', n: 1, dc: 4, how: 'Sister Ada has seen one in the abbey\'s oldest book. Or try it at a runestone: the sea and a metal that holds a rune.' },
      // Chapter 3: the coast between Ysmund and Saltmere.
      spiced_chowder: { craft: 'cooking', needs: { cod: 1, kelp: 1, spices: 1 }, makes: 'spiced_chowder', n: 2, dc: 3, how: 'The cook of the Striped Sail in Saltmere makes it for sailors who come in half-dead. Ask her.' },
      signal_flare: { craft: 'alchemy', needs: { whale_oil: 1, spices: 1 }, makes: 'signal_flare', n: 2, dc: 3, how: 'The Watch makes them. Commander Hedda shows you, if you are working for her.' },
      oilskin_coat: { craft: 'leatherwork', level: 2, needs: { hide: 2, whale_oil: 1 }, makes: 'oilskin_coat', n: 1, dc: 3, how: 'The old wreckers of Skerry Point wore them on the flats. Someone in Saltmere still remembers.' },
      clear_lens: { craft: 'runecraft', needs: { sea_glass: 2, silver: 1 }, makes: 'clear_lens', n: 1, dc: 4, how: 'Sister Ada at Saltmere Abbey polishes sea glass into lenses for the star-charts. Bring her sea glass.' },
      // Class work: only this class can make it, and knows how from the start. What you make, anyone can wear.
      spiked_shield: { cls: 'fighter', craft: 'smithing', needs: { iron_ore: 2, hide: 1, coal: 1 }, makes: 'spiked_shield', n: 1, dc: 3 },
      oathblade: { cls: 'fighter', craft: 'smithing', level: 3, needs: { iron_ore: 3, silver: 1, frost_crystal: 1 }, makes: 'oathblade', n: 1, dc: 5 },
      ember_rune: { cls: 'mage', craft: 'runecraft', needs: { coal: 1, silver: 1 }, makes: 'ember_rune', n: 1, dc: 3 },
      frostglass_staff: { cls: 'mage', craft: 'runecraft', level: 3, needs: { frost_crystal: 2, sea_glass: 1 }, makes: 'frostglass_staff', n: 1, dc: 5 },
      knife_harness: { cls: 'rogue', craft: 'leatherwork', needs: { hide: 1, iron_ore: 1 }, makes: 'knife_harness', n: 1, dc: 3 },
      night_cloak: { cls: 'rogue', craft: 'leatherwork', level: 3, needs: { hide: 2, coal: 1, pearl: 1 }, makes: 'night_cloak', n: 1, dc: 5 },
      fletched_quiver: { cls: 'ranger', craft: 'leatherwork', needs: { hide: 2, pine_resin: 1, iron_ore: 1 }, makes: 'fletched_quiver', n: 1, dc: 3 },
      storm_bow: { cls: 'ranger', craft: 'leatherwork', level: 3, needs: { hide: 1, pine_resin: 2, frost_crystal: 1 }, makes: 'storm_bow', n: 1, dc: 5 },
      vial_launcher: { cls: 'alchemist', craft: 'alchemy', needs: { iron_ore: 1, coal: 1, pine_resin: 1 }, makes: 'vial_launcher', n: 1, dc: 3 },
      quicksilver_coat: { cls: 'alchemist', craft: 'alchemy', level: 3, needs: { silver: 1, hide: 2, frostcap: 1 }, makes: 'quicksilver_coat', n: 1, dc: 5 }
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
      rune_of_light: 'The crystal wants something born in the sea.',
      miners_pie: 'Fish and fat, and something from under the snow to make it last a shift.',
      salted_crate: 'A lot of fish, a lot of salt, and something from the sea to pack it in.',
      frost_salve: 'Fat that keeps the cold out, and something from under the snow that heals.',
      smokebomb: 'Fuel, something sticky that smokes, and a pinch of something white.',
      silver_blade: 'Good iron and a good fire, and a metal the dark does not like.',
      fur_bundle: 'Only hides. More of them.',
      tools_crate: 'Ore from the mountain, something black to heat it with, and something sticky for the handles.',
      resin_bandage: 'A strip of something tough, something sticky from a tree, and a herb that soothes.',
      fur_cloak: 'Hide, made supple, and sealed against the wet.',
      tide_amulet: 'The sea\'s own gem, set in a metal that holds a rune.',
      spiced_chowder: 'Fish and something green from the sea, and a warmth from the south.',
      signal_flare: 'Oil that burns, and a powder that burns red.',
      oilskin_coat: 'Two hides, made to shine with something from a lamp.',
      clear_lens: 'Glass from the sea, more than one piece, and a metal that holds a rune.'
    },
    // What you know from the start, by class and background.
    start: { alchemist: ['healing_draught', 'firepot'], thief: ['lockpicks'], hunter: ['hunters_snare'], ranger: ['hunters_snare'] },
    // Items you can take apart to learn their recipe (Craft test; the item is lost either way).
    dismantle: { firepot: 'firepot', lockpicks: 'lockpicks', smokebomb: 'smokebomb', hunters_snare: 'hunters_snare', iron_spikes: 'iron_spikes' },
    harnessBonus: 2,

    // Craft levels: every thing you make well gives craft experience in that craft. Levels at these totals.
    // From level 3: +1 on the test (from 6: +2); from level 4: a chance of one extra piece;
    // some recipes need a level (recipes: level).
    levels: { at: [0, 3, 7, 12, 18, 25], bonusAt: [3, 6], extraFrom: 4, extraChance: 0.25, xpFirst: 2 },

    // Selling what you made, at the 'Sell what you made' stall in every town.
    // value: a fair price. Towns that like a thing pay more (likes). Every piece you sell in a town
    // lowers what it pays there by `drop`; it recovers by `recover` each day.
    sell: {
      value: { fish_stew: 5, smoked_whale: 7, mulled_wine: 7, good_wine: 8, ship_ticket: 12, miners_pie: 8, healing_draught: 9, antidote: 9, firepot: 11, smokebomb: 9,
        frost_salve: 9, lockpicks: 9, iron_spikes: 11, hunters_snare: 7, frostward_charm: 30, rune_of_light: 26, fur_cloak: 30, silver_blade: 42, tide_amulet: 36,
        spiced_chowder: 6, signal_flare: 8, oilskin_coat: 24, clear_lens: 32, resin_bandage: 5,
        spiked_shield: 32, oathblade: 60, ember_rune: 32, frostglass_staff: 60, knife_harness: 30, night_cloak: 55, fletched_quiver: 28, storm_bow: 58, vial_launcher: 34, quicksilver_coat: 55 },
      share: 0.6, liked: 1.5, drop: 0.12, recover: 0.04, floor: 0.4,
      likes: {
        ysmund: ['fish_stew', 'iron_spikes', 'rune_of_light', 'silver_blade', 'oilskin_coat'],
        camp: ['mulled_wine', 'healing_draught', 'frost_salve', 'iron_spikes', 'spiced_chowder', 'resin_bandage'],
        greyhold: ['miners_pie', 'smoked_whale', 'firepot', 'fur_cloak', 'frostward_charm'],
        saltmere: ['smoked_whale', 'fur_cloak', 'tide_amulet', 'lockpicks', 'frostward_charm', 'clear_lens']
      }
    }
  };
  // The crafts and materials in files of their own (data/crafts/, js/crafts.js) join the lists above.
  window.CRAFT_FILES.build(window.CRAFT, window.RULES, window.LANG.en);
})();
