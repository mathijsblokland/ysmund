// Gathering, cooking and crafting (phase B3). See "Verzamelen, craften en koken" in the World Bible.
// Materials go in their own bag (not the Pack). Recipes are learned: bought, taught, tasted, taken apart,
// found or discovered by experimenting. What you make is an item in your Pack.
// Materials, with their names and where you find them, stand in data/crafts/materials.js; names of made things in the
// language file (items), until their craft has a file of its own (data/crafts/, docs/craft-plan.md).
(function () {
  window.CRAFT = {
    bag: { slots: 12, stack: 10 },

    // icon from js/icons.js until a picture (img, see artwork/) exists.

    // Gathering on purpose in a place: one choice per place (gather, in data/story/open-world/towns) uses these.
    // test: the skill; common: what you usually find; rare: what a fine result adds.
    // What you find there stands with each material (data/crafts/materials.js, gather).
    gather: {
      ysmund: { skill: 'survival', common: [], rare: [] },
      camp: { skill: 'survival', common: [], rare: [] },
      greyhold: { skill: 'arms', common: [], rare: [] },
      saltmere: { skill: 'survival', common: [], rare: [] }
    },
    // Found along the road while travelling (Survival decides how much), and sold loose at markets next to the
    // crates: both stand with each material (data/crafts/materials.js, road and market).
    roads: {},
    supplies: {},

    // Selling loose materials back at any market that sells supplies: half of what they are worth (`value`:
    // the highest supplies price on the coast, or `rare` for the rare ones, or `other` for the rest).
    matSale: { share: 0.5, other: 2, rare: {} },   // rare: each rare material's sellsFor (data/crafts/materials.js)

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
    home: { fighter: { craft: 'smithing', skill: 'arms' }, mage: { craft: 'runecraft', skill: 'arcana' }, rogue: { recipes: [], skill: 'stealth' },
      ranger: { craft: 'leatherwork', skill: 'survival' }, alchemist: { craft: 'alchemy', skill: 'craft' } },
    crafts: {
      cooking: { skill: 'survival' }, alchemy: { skill: 'craft' }, smithing: { skill: 'craft' },
      leatherwork: { skill: 'craft' }, runecraft: { skill: 'arcana' }
    },

    // makes: an item in data/rules.js (or a special effect, fx). dc: the test. n: how many you make.
    // how: how you can learn it, shown in the Recipe Book while you do not know it.
    recipes: {
      frostward_charm: { craft: 'runecraft', needs: { frost_crystal: 1, silver: 1 }, makes: 'frostward_charm', n: 1, dc: 4, how: 'The Vael carved it. Something in the Drowned Spire may still show how.' },
      rune_of_light: { craft: 'runecraft', needs: { frost_crystal: 1, pearl: 1 }, makes: 'rune_of_light', n: 1, dc: 4, how: 'Only by experimenting at a runestone. Light and the sea belong together.' },
      // Phase C: things worth making, and worth selling. crate: makes a crate of trade goods for your cart.
      // Two crates: one was worth less at the market than the fish that went in.
      tide_amulet: { craft: 'runecraft', level: 2, needs: { pearl: 1, silver: 1 }, makes: 'tide_amulet', n: 1, dc: 4, how: 'Sister Ada has seen one in the abbey\'s oldest book. Or try it at a runestone: the sea and a metal that holds a rune.' },
      // Chapter 3: the coast between Ysmund and Saltmere.
      clear_lens: { craft: 'runecraft', needs: { sea_glass: 2, silver: 1 }, makes: 'clear_lens', n: 1, dc: 4, how: 'Sister Ada at Saltmere Abbey polishes sea glass into lenses for the star-charts. Bring her sea glass.' },
      // Class work: only this class can make it, and knows how from the start. What you make, anyone can wear.
      ember_rune: { cls: 'mage', craft: 'runecraft', needs: { coal: 1, silver: 1 }, makes: 'ember_rune', n: 1, dc: 3 },
      frostglass_staff: { cls: 'mage', craft: 'runecraft', level: 3, needs: { frost_crystal: 2, sea_glass: 1 }, makes: 'frostglass_staff', n: 1, dc: 5 },
    },
    // Hints when an experiment comes close: the recipe shares an ingredient with what you tried.
    hints: {
      frostward_charm: 'The crystal wants a metal that holds a rune.',
      rune_of_light: 'The crystal wants something born in the sea.',
      tide_amulet: 'The sea\'s own gem, set in a metal that holds a rune.',
      clear_lens: 'Glass from the sea, more than one piece, and a metal that holds a rune.'
    },
    // What you know from the start, by class and background.
    start: {},
    // Items you can take apart to learn their recipe (Craft test; the item is lost either way).
    dismantle: {},
    harnessBonus: 2,

    // Craft levels: every thing you make well gives craft experience in that craft. Levels at these totals.
    // From level 3: +1 on the test (from 6: +2); from level 4: a chance of one extra piece;
    // some recipes need a level (recipes: level).
    levels: { at: [0, 3, 7, 12, 18, 25], bonusAt: [3, 6], extraFrom: 4, extraChance: 0.25, xpFirst: 2 },

    // Selling what you made, at the 'Sell what you made' stall in every town.
    // value: a fair price. Towns that like a thing pay more (likes). Every piece you sell in a town
    // lowers what it pays there by `drop`; it recovers by `recover` each day.
    sell: {
      value: { good_wine: 8, ship_ticket: 12, frostward_charm: 30, rune_of_light: 26, tide_amulet: 36,
        clear_lens: 32, ember_rune: 32, frostglass_staff: 60 },
      share: 0.6, liked: 1.5, drop: 0.12, recover: 0.04, floor: 0.4,
      likes: {
        ysmund: ['rune_of_light'],
        camp: [],
        greyhold: ['frostward_charm'],
        saltmere: ['tide_amulet', 'frostward_charm', 'clear_lens']
      }
    }
  };
  // The crafts and materials in files of their own (data/crafts/, js/crafts.js) join the lists above.
  window.CRAFT_FILES.build(window.CRAFT, window.RULES, window.LANG.en);
})();
