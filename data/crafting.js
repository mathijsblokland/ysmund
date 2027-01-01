// Gathering, cooking and crafting (phase B3). See "Verzamelen, craften en koken" in the World Bible.
// Materials are the supplies on your cart (Hero → Caravan), not in the Pack. 'bag' below is the old name of that hold. Recipes are learned: bought, taught, tasted, taken apart,
// found or discovered by experimenting. What you make is an item in your Pack.
// The recipes stand in data/crafts/<craft>.js, the materials in data/crafts/materials.js (docs/crafting-plan.md).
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
    // Tasting (craften v3): the dishes of each place that somebody may share with you (js/story-code.js, taste-a-dish).
    // Only dishes you do not know yet and have not tasted; road: what pilgrims carry.
    taste: {
      ysmund: ['fish_stew', 'kelp_broth', 'smoked_eel', 'cloudberry_jam', 'pickled_herring', 'whalers_supper', 'honey_mead'],
      greyhold: ['miners_pie', 'smoked_whale', 'barley_ale', 'bear_steak', 'hearth_bread', 'honey_mead'],
      saltmere: ['honey_cakes', 'saltmere_pie', 'abbey_cheese', 'herb_tea', 'pickled_herring', 'festival_cake'],
      camp: ['venison_stew', 'reindeer_porridge', 'hunters_roast', 'snowberry_tart', 'mulled_wine', 'smoked_venison', 'spiced_chowder'],
      road: ['kelp_broth', 'fried_eggs', 'frostcap_soup', 'herb_tea', 'hearth_bread', 'smoked_eel']
    },

    // Taking things apart, version 2 (craften v3, step 5). Any weapon or armour comes apart into materials, and a thing
    // a recipe makes gives back about half of what went in. A good test gives it all (and the recipe, where one is
    // learned by taking it apart: takeApart); a bad one half. The thing is gone either way.
    scrap: {
      // Taking a thing apart is no test, and the game never shows the odds (31 December). Each point of Craft adds perCraft.
      //   works  the chance it comes apart well (at most worksMost); then each part is kept with the chance keep (at least one).
      //          If not, one part survives.
      //   learn  only when it comes apart well, and you do not know the recipe yet: the chance you see how it is made
      //          (at most learnMost). Else it stays a rumour.
      works: 0.65, worksMost: 0.9, keep: 0.7, learn: 0.35, learnMost: 0.6, perCraft: 0.05,
      gear: {
        sword: { iron_bar: 1, cured_leather: 1 }, axe: { iron_bar: 2 }, spear: { iron_bar: 1, pine_resin: 1 }, dagger: { iron_bar: 1 },
        steel_sword: { iron_bar: 2, cured_leather: 1 }, war_axe: { iron_bar: 3 }, stiletto: { iron_bar: 1 },
        bow: { pine_resin: 1, hide: 1 }, longbow: { pine_resin: 2, hide: 1 }, staff: { pine_resin: 1 }, runed_staff: { pine_resin: 1, rune_chalk: 1 }, ash_wand: { pine_resin: 1 },
        leather_armour: { cured_leather: 2 }, studded_leather: { cured_leather: 2, iron_bar: 1 }, chain_mail: { iron_bar: 2, cured_leather: 1 }, scale_mail: { iron_bar: 3, cured_leather: 1 },
        round_shield: { iron_bar: 1, pine_resin: 1 }, iron_helm: { iron_bar: 1 }, fur_hat: { hide: 1 }, dark_hood: { cured_leather: 1 },
        work_gloves: { cured_leather: 1 }, archers_bracer: { cured_leather: 1 }, sea_boots: { cured_leather: 1 }, soft_boots: { cured_leather: 1 },
        rune_band: { silver_blank: 1 }, brass_goggles: { glass_vial: 1 }
      }
    },
    // What beaten enemies leave behind (craften v3, step 7), only in the open world: stands with each enemy (data/enemies.js).
    // People sometimes carry a blueprint (blueprintChance).
    drops: window.ENEMY_DROPS,
    blueprintChance: 0.06,

    // Quality of the gear you make (craften v3, step 6): uncommon when the test beats the difficulty by `margin` or
    // more, or with a ×2; rare by 4, or a ×2 from craft level 8; epic as rare, from craft level 15, with a rare
    // material in it (silver, a frost crystal, a pearl, sea glass). Legendary comes only from a story.
    quality: {
      tiers: ['uncommon', 'rare', 'epic'],
      uncommon: { margin: 2 }, rare: { margin: 4, x2Level: 8 }, epic: { level: 15 },
      price: { uncommon: 1.5, rare: 2.5, epic: 4 },
      text: { uncommon: 'Uncommon: +1.', rare: 'Rare: +1, and a trait.', epic: 'Epic: +2, and a stronger trait.' },
      oldText: { rare: 'Rare: +1, and +1 on a skill.', epic: 'Epic: +2, and +1 on a skill.' },   // what rare and epic gave before traits
      colour: { uncommon: '#6FAF7A', rare: '#5B8FD6', epic: '#A070D0' },
      // Traits (1 January): rare and epic gear you make gets one, picked at random from what suits the slot. It stands
      // before the name (a Serrated Quick Knife). rare and epic say what it does; epic is stronger. The words are those of
      // gear: causes, passive, immune, skills. An item a player made before has "+1 on a skill" instead (name~rare).
      traits: {
        serrated: { name: 'Serrated', text: 'A good hit leaves them Wounded.', rare: { causes: { wounded: 'good' } }, epic: { causes: { wounded: 'hit' } } },
        rimed: { name: 'Rime-touched', text: 'A good hit leaves them Frostbitten.', rare: { causes: { frostbitten: 'good' } }, epic: { causes: { frostbitten: 'hit' } } },
        venomous: { name: 'Venomous', text: 'A good hit leaves them Poisoned.', rare: { causes: { poisoned: 'good' } }, epic: { causes: { poisoned: 'hit' } } },
        keen: { name: 'Keen', text: 'A ×2 cuts deeper still.', rare: { passive: { critDmg: 2 } }, epic: { passive: { critDmg: 4 } } },
        thirsting: { name: 'Thirsting', text: 'A hit gives you a little health back.', rare: { passive: { leech: 1 } }, epic: { passive: { leech: 2 } } },
        true: { name: 'True', text: 'Your blows find their way more often.', rare: { passive: { sureHit: 1 } }, epic: { passive: { sureHit: 2 } } },
        thorned: { name: 'Thorned', text: 'The first blow against you each fight is paid back.', rare: { passive: { riposte: 1 } }, epic: { passive: { riposte: 2 } } },
        tempered: { name: 'Tempered', text: 'Blows do a little less.', rare: { passive: { dmgReduce: 1 } }, epic: { passive: { dmgReduce: 2 } } },
        furlined: { name: 'Fur-lined', text: 'The cold cannot bite: no Frostbitten.', rare: { immune: ['frostbitten'] }, epic: { immune: ['frostbitten'], skills: { survival: 1 } } },
        watchful: { name: 'Watchful', text: 'You act sooner in a fight.', rare: { passive: { quick: 2 } }, epic: { passive: { quick: 3 } } },
        lucky: { name: 'Lucky', text: 'Once a fight you may draw your card again.', rare: { passive: { swapCard: true } }, epic: { passive: { swapCard: true }, skills: { persuasion: 1 } } },
        farsighted: { name: 'Far-sighted', text: 'On a check you may look at the next card first.', rare: { passive: { foresight: true } }, epic: { passive: { foresight: true }, skills: { lore: 1 } } },
        cleansing: { name: 'Cleansing', text: 'No poison takes hold: no Poisoned.', rare: { immune: ['poisoned'] }, epic: { immune: ['poisoned', 'blinded'] } },
        wayfarers: { name: 'Wayfarer\'s', text: 'Less finds you on the road.', rare: { passive: { roadSafe: 0.1 } }, epic: { passive: { roadSafe: 0.2 } } },
        nimble: { name: 'Nimble', text: 'Blows miss you more often.', rare: { passive: { evasion: 1 } }, epic: { passive: { evasion: 2 } } },
        deft: { name: 'Deft', text: 'Your hands know the work: crafting comes easier.', rare: { skills: { craft: 1 } }, epic: { skills: { craft: 2 } } }
      },
      // Which traits each slot can get.
      traitsFor: {
        main: ['serrated', 'rimed', 'venomous', 'keen', 'thirsting', 'true'],
        off: ['thorned', 'tempered', 'watchful', 'lucky'],
        body: ['thorned', 'tempered', 'furlined', 'watchful', 'cleansing'],
        head: ['tempered', 'furlined', 'farsighted', 'watchful'],
        neck: ['lucky', 'farsighted', 'cleansing', 'wayfarers'],
        trinket: ['lucky', 'farsighted', 'cleansing', 'keen', 'thirsting'],
        hands: ['true', 'deft', 'furlined', 'thorned'],
        feet: ['wayfarers', 'nimble', 'furlined', 'watchful']
      }
    },
    // Blueprints: a recipe with unlock 'blueprint' has a sheet of notes (item bp_<recipe>) you can find. Reading it is a
    // Lore test; the sheet stays until you understand it. Search parties find them on a great search.
    blueprint: { skill: 'lore', dc: 2 },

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
