// Gathering, cooking and crafting (phase B3). See "Verzamelen, craften en koken" in the World Bible.
// Materials go in their own bag (not the Pack). Recipes are learned: bought, taught, tasted, taken apart,
// found or discovered by experimenting. What you make is an item in your Pack.
// The recipes stand in data/crafts/<craft>.js, the materials in data/crafts/materials.js (docs/craft-plan.md).
// This file keeps the rules of the workshop. npm run receptenkaart shows all of it on one page.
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
    follows: {},   // material -> trade good: news about the good moves the loose price (data/crafts/materials.js, follows)

    // How much of each loose material a market has (Karavaan v2, craften v3). It refills every day. When the news
    // drives the good it follows up by `scarce` or more (the harbour iced up), there is none; when the news makes the
    // good cheap, there is twice as much and it costs less.
    loose: { start: 20, refill: 5, scarce: 1.4 },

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
    home: { fighter: { craft: 'smithing', skill: 'arms' }, mage: { craft: 'runecraft', skill: 'arcana' }, rogue: { recipes: [], skill: 'stealth' }   /* recipes: every recipe with rogue: true */,
      ranger: { craft: 'leatherwork', skill: 'survival' }, alchemist: { craft: 'alchemy', skill: 'craft' } },
    crafts: {
      cooking: { skill: 'survival' }, alchemy: { skill: 'craft' }, smithing: { skill: 'craft' },
      leatherwork: { skill: 'craft' }, runecraft: { skill: 'arcana' }
    },

    // The recipes, their hints, prices, starting knowledge and Rogue tricks are in data/crafts/<craft>.js, one file per
    // craft. js/crafts.js puts them in here when the game loads, so the engine still finds them in these places.
    recipes: {},
    hints: {},
    // What you know from the start (known), and what you learn by taking an item apart (takeApart: a Craft test,
    // the item is lost either way). Both are filled from the recipes.
    start: {},
    dismantle: {},
    harnessBonus: 2,

    // Craft levels 1 to 25 (craften v3): every thing you make well gives craft experience in that craft, 2 the first
    // time, 1 after that. Level n+1 comes n+2 experience after level n. +1 on the test from level 3, +2 from 6, +3 from
    // 12, +4 from 20; from level 4 a chance of one extra piece. Recipes need a level (recipes: level), and at a new
    // level you may choose one of two recipes that a level can teach (unlock: 'level').
    levels: { at: [0, 3, 7, 12, 18, 25, 33, 42, 52, 63, 75, 88, 102, 117, 133, 150, 168, 187, 207, 228, 250, 273, 297, 322, 348], bonusAt: [3, 6, 12, 20], extraFrom: 4, extraChance: 0.25, xpFirst: 2 },

    // Selling what you made, at the 'Sell what you made' stall in every town.
    // value: a fair price. Towns that like a thing pay more (likes). Both stand with each recipe (sell), and here only
    // for things that no recipe makes. Every piece you sell in a town
    // lowers what it pays there by `drop`; it recovers by `recover` each day.
    sell: {
      value: { good_wine: 8, ship_ticket: 12 },
      share: 0.6, liked: 1.5, drop: 0.12, recover: 0.04, floor: 0.4,
      likes: {}
    }
  };
  // The crafts and materials in files of their own (data/crafts/, js/crafts.js) join the lists above.
  window.CRAFT_FILES.build(window.CRAFT, window.RULES, window.LANG.en);
})();
