// SALTMERE
// The southern harbour: the market, the salt flats, the abbey and the tavern.

STORY({
  id: 'town-saltmere',
  title: 'Saltmere',

  // ---------- The scenes ----------
  scenes: {

    w_saltmere: {
      title: 'Saltmere',
      art: 'scene_saltmere',
      town: 'saltmere',
      text: [
        `After the north, Saltmere feels almost warm. Merchant houses painted yellow and blue lean
         over the harbour, and somebody is always singing.`,
        { if: 'night',
          text: 'The market stalls are shuttered. Music drifts from the taverns along the quay.',
          else: 'The market is loud with spices, cloth and arguments.' }
      ],
      choices: [
        { id: 'pick-a-pocket',
          title: 'Pick a pocket in the market crowd',
          show: 'background is thief or learned.light_fingers',
          day: true, cooldown: 7, limit: 2, time: 1,
          check: { skill: 'stealth', level: 3, bonus: { if: 'learned.light_fingers', add: 1 } },
          success: {
            text: `A merchant haggling over saffron, his purse swinging from his belt. It stops swinging. **+6 crowns.**`,
            effect: { gold: 6 },
            go: 'w_saltmere'
          },
          failure: {
            text: `A merchant's guard grabs your collar. You talk your way out of a cell, not out of the gossip.`,
            effect: { crime: true },
            go: 'w_saltmere'
          } },

        { id: 'to-market-stalls',
          title: 'Walk through the market',
          day: true,
          go: 'w_sm_market' },

        { id: 'send-out-search', service: 'search' },

        { id: 'market',
          title: 'Trade at the Salt Exchange',
          need: 'market.saltmere', needText: 'The merchants no longer trust you',
          day: true,
          go: '@market' },

        { id: 'storehouse', service: 'store' },

        { id: 'to-salt-flats',
          title: 'Walk out to the salt flats',
          day: true,
          go: 'w_sm_flats' },

        { id: 'to-abbey',
          title: 'Visit Saltmere Abbey',
          day: true,
          go: 'w_sm_abbey' },

        { id: 'to-tavern',
          title: 'Go to the Striped Sail tavern',
          go: 'w_sm_tavern' },

        { id: 'take-the-road',
          title: 'Take the road',
          go: '@map' }
      ]
    },

    w_sm_market: {
      title: 'The Market',
      art: 'scene_saltmere',
      text: `Stalls of saffron, silk, oranges and dried fish. Trade will come later; for now you
             look, listen and try not to buy everything.`,
      choices: [
        { id: 'haggle-for-draught',
          title: 'Haggle for a healing draught ({price} crowns)',
          repeat: true,
          price: 6,
          text: 'The seller sighs as if you have broken her heart. **+1 Healing Draught.**',
          effect: { item: 'healing_draught' },
          go: 'w_sm_market' },

        { id: 'listen-merchants',
          title: 'Listen to the merchants',
          time: 1,
          text: `"Northern furs sell for double here," a cloth merchant tells you. "And whale oil.
                 If you ever have a cart, come and see me." *Trade arrives in a later update.*`,
          go: 'w_sm_market' },

        { id: 'help-pack-crates',
          title: 'Help the fur dealer pack crates for a ship',
          show: 'flag.craft_open and not recipe.fur_bundle',
          repeat: true, day: true, cooldown: 1, time: 1,
          text: `Three hides to a crate, folded fur-in. She unties half of yours and does them again. "Come back," she says. "You will get it." **+3 crowns.**`,
          effect: { gold: 3, flag: { shifts_furs: { add: 1 } } },
          xp: 1,
          go: 'w_sm_market' },

        { id: 'help-pack-crates-learn',
          title: 'Help the fur dealer pack crates for a ship',
          show: 'flag.craft_open and not recipe.fur_bundle and flag.shifts_furs >= 2',
          instead: 'help-pack-crates',
          day: true, time: 1,
          text: `Three hides to a crate, folded fur-in, tied tight, for the ships going south. She
                 pays you in coin and know-how. **+3 crowns. New recipe: a crate of furs.**`,
          effect: { gold: 3, recipe: 'fur_bundle' },
          xp: 1,
          go: 'w_sm_market' },

        { id: 'back-to-harbour',
          title: 'Back to the harbour',
          go: 'w_saltmere' }
      ]
    },

    w_sm_flats: {
      title: 'The Salt Flats',
      art: 'scene_salt_flats',
      text: `South of the town the land gives up and becomes mud, pools and white crusts of salt.
             Salt-rakers in wide hats walk out with the tide, and come back before it.`,
      choices: [
        { id: 'gather_saltmere',
          title: 'Comb the salt flats at low tide',
          gather: { place: 'saltmere', skill: 'survival' },
          found: 'Mud to your knees, salt in your hair, and something to show for it.',
          nothing: 'The tide comes in faster than you thought.',
          closed: 'The rakers have taken the best of it' },

        { id: 'back-to-harbour',
          title: 'Back to the harbour',
          go: 'w_saltmere' }
      ]
    },

    w_sm_abbey: {
      title: 'Saltmere Abbey',
      art: 'scene_saltmere_abbey',
      text: `Quiet halls of white stone. Felari sisters in grey robes walk between shelves of
             rolled star-charts.`,
      choices: [
        { id: 'ask-old-herbals',
          title: 'Ask Sister Ada about the old herbals',
          show: 'quest.q_letter is done and not recipe.antidote',
          text: `Ada brings a book older than the abbey. "Frostcap and bog herb," she reads.
                 "Against every poison of the deep places." **New recipe: Antidote.**`,
          effect: { recipe: 'antidote' },
          go: 'w_sm_abbey' },

        { id: 'study-the-charts',
          title: 'Study the star-charts',
          show: 'not flag.saw_charts',
          repeat: true, time: 1,
          check: { skill: 'lore', level: 3 },
          success: {
            text: `You find a chart of the northern coast centuries old. The beacon is on it, and
                   another flame, out at sea.`,
            effect: { flag: 'saw_charts' },
            xp: 2,
            go: 'w_sm_abbey'
          },
          failure: {
            text: `The stars swim together. A sister gently takes the chart away before you drool
                   on it.`,
            go: 'w_sm_abbey'
          } },

        { id: 'ask-pool-under', title: 'Ask about the pool under the abbey', show: 'pool.open', go: 'w_pool' },

        { id: 'ask-tide-amulet',
          title: 'Ask Sister Ada about the tide amulet in the old book',
          show: 'quest.q_letter is done and not recipe.tide_amulet',
          day: true,
          text: `Ada turns to a page with a drawing of a pearl set in silver. "The Vael wore these
                 at sea. It made the sailors listen, and remember." **New recipe: Tide Amulet.**
                 Carve it at a runestone.`,
          effect: { recipe: 'tide_amulet' },
          xp: 2,
          go: 'w_sm_abbey' },

        { id: 'visit-w-sm-infirmary',
          title: 'Visit Sister Maren in the infirmary',
          badge: '@learn',
          show: 'flag.craft_open',
          go: 'w_sm_infirmary' },

        { id: 'visit-w-sm-stones',
          title: 'Visit Brother Tomas at the rune stones',
          badge: '@learn',
          show: 'flag.craft_open',
          go: 'w_sm_stones' },

        { id: 'back-to-harbour',
          title: 'Back to the harbour',
          go: 'w_saltmere' }
      ]
    },

    // A master of runecraft (1 January): crowns for ordinary lessons, a favour for the finest.
    w_sm_stones: {
      title: `The Rune Stones`,
      art: { if: 'picture.scene_abbey_stones', art: 'scene_abbey_stones', else: 'scene_saltmere_abbey' },
      text: `In the abbey garden the old stones stand in a ring, older than the abbey. Brother Tomas
             keeps them clean of moss and snow. "They teach anyone who listens," he says. "I only
             translate. For a small gift to the abbey." `,
      choices: [
        { id: 'learn-glow-rune',
          title: 'Learn Glow Rune ({price} crowns)',
          show: 'not recipe.glow_rune',
          price: 35,
          need: 'craft.runecraft >= 2',
          needText: { if: 'craft.runecraft < 2', text: 'Come back when the stones know you better', else: `Needs {price} crowns` },
          text: `A rune that gives a soft, steady light. He makes you cut it three times before it glows. **New recipe: Glow Rune.**`,
          effect: { recipe: 'glow_rune' },
          xp: 1,
          go: 'w_sm_stones' },

        { id: 'learn-rune-inlay',
          title: 'Learn Rune Inlay ({price} crowns)',
          show: 'not recipe.rune_inlay',
          price: 45,
          need: 'craft.runecraft >= 3',
          needText: { if: 'craft.runecraft < 3', text: 'Come back when the stones know you better', else: `Needs {price} crowns` },
          text: `Silver laid into a carved rune, so it can be set into a thing. **New recipe: Rune Inlay.**`,
          effect: { recipe: 'rune_inlay' },
          xp: 1,
          go: 'w_sm_stones' },

        { id: 'learn-rune-paper',
          title: 'Learn Rune Paper ({price} crowns)',
          show: 'not recipe.rune_paper',
          price: 65,
          need: 'craft.runecraft >= 7',
          needText: { if: 'craft.runecraft < 7', text: 'Come back when the stones know you better', else: `Needs {price} crowns` },
          text: `Runes on parchment, folded small. "Paper forgets," he says. "These do not." **New recipe: Rune Paper.**`,
          effect: { recipe: 'rune_paper' },
          xp: 1,
          go: 'w_sm_stones' },

        { id: 'earn-seers-circlet',
          title: 'Bring him three sheets of parchment for the library',
          show: 'not recipe.seers_circlet',
          need: 'craft.runecraft >= 16 and material.parchment >= 3',
          needText: { if: 'craft.runecraft < 16', text: 'Come back when the stones know you better', else: `Bring him three sheets of parchment` },
          text: `He copies a page from the oldest book onto your parchment, and then reads it to you: how to make a circlet that sees what a choice will ask. **New recipe: Seer's Circlet.**`,
          effect: { material: { parchment: -3 }, recipe: 'seers_circlet' },
          xp: 3,
          go: 'w_sm_stones' },

        { id: 'ask-what-else',
          title: 'Ask what else Brother Tomas could teach you',
          once: 'w_sm_stones_asked',
          text: `"Some things cannot be bought," Brother Tomas says, and tells you about one of them. **A rumour in your Recipe Book.**`,
          effect: { rumour: 'seers_circlet' },
          go: 'w_sm_stones' },

        { id: 'back',
          title: 'Back',
          go: 'w_sm_abbey' }
      ]
    },

    // A master of alchemy (1 January): crowns for ordinary lessons, a favour for the finest.
    w_sm_infirmary: {
      title: `The Infirmary`,
      art: { if: 'picture.scene_abbey_infirmary', art: 'scene_abbey_infirmary', else: 'scene_saltmere_abbey' },
      text: `The infirmary smells of herbs and vinegar. Sister Maren moves between the beds with a
             tray of small bottles. "If you want to learn, you pay the abbey," she says. "If you want
             to learn everything, you help the sick." `,
      choices: [
        { id: 'learn-healing-draught',
          title: 'Learn Healing Draught ({price} crowns)',
          show: 'not recipe.healing_draught',
          price: 25,
          need: 'craft.alchemy >= 1',
          needText: { if: 'craft.alchemy < 1', text: 'Come back when you know your herbs', else: 'Needs {price} crowns' },
          text: `The draught every bed in the infirmary has seen. Sister Maren makes you brew it until you can do it with your eyes shut. **New recipe: Healing Draught.**`,
          effect: { recipe: 'healing_draught' },
          xp: 1,
          go: 'w_sm_infirmary' },

        { id: 'learn-strong-draught',
          title: 'Learn Strong Draught ({price} crowns)',
          show: 'not recipe.strong_draught',
          price: 35,
          need: 'craft.alchemy >= 2',
          needText: { if: 'craft.alchemy < 2', text: 'Come back when you know your herbs', else: `Needs {price} crowns` },
          text: `A healing draught with a kick. She makes you taste your first one, and then the second, which is better. **New recipe: Strong Draught.**`,
          effect: { recipe: 'strong_draught' },
          xp: 1,
          go: 'w_sm_infirmary' },

        { id: 'learn-panacea-drops',
          title: 'Learn Panacea Drops ({price} crowns)',
          show: 'not recipe.panacea_drops',
          price: 60,
          need: 'craft.alchemy >= 7',
          needText: { if: 'craft.alchemy < 7', text: 'Come back when you know your herbs', else: `Needs {price} crowns` },
          text: `Three herbs and honey, in the right order. "The order is the medicine," she says. **New recipe: Panacea Drops.**`,
          effect: { recipe: 'panacea_drops' },
          xp: 1,
          go: 'w_sm_infirmary' },

        { id: 'learn-antivenom',
          title: 'Learn Antivenom ({price} crowns)',
          show: 'not recipe.antivenom',
          price: 80,
          need: 'craft.alchemy >= 10',
          needText: { if: 'craft.alchemy < 10', text: 'Come back when you know your herbs', else: `Needs {price} crowns` },
          text: `Venom against venom. She makes you sit with a snake bite patient all night. **New recipe: Antivenom.**`,
          effect: { recipe: 'antivenom' },
          xp: 1,
          go: 'w_sm_infirmary' },

        { id: 'earn-masters-alembic',
          title: 'Bring her three healing draughts for the sick',
          show: 'not recipe.masters_alembic',
          need: 'craft.alchemy >= 16 and item.healing_draught >= 3',
          needText: { if: 'craft.alchemy < 16', text: 'Come back when you know your herbs', else: `Bring her three healing draughts` },
          text: `She puts them on the shelf with the others and writes your name in the book of gifts. Then she shows you the gilded glass the old masters worked with. **New recipe: Master's Alembic.**`,
          effect: { item: { healing_draught: -3 }, recipe: 'masters_alembic' },
          xp: 3,
          go: 'w_sm_infirmary' },

        { id: 'ask-what-else',
          title: 'Ask what else Sister Maren could teach you',
          once: 'w_sm_infirmary_asked',
          text: `"Some things cannot be bought," Sister Maren says, and tells you about one of them. **A rumour in your Recipe Book.**`,
          effect: { rumour: 'masters_alembic' },
          go: 'w_sm_infirmary' },

        { id: 'back',
          title: 'Back',
          go: 'w_sm_abbey' }
      ]
    },

    w_sm_tavern: {
      title: 'The Striped Sail',
      art: 'scene_saltmere_tavern',
      text: `Lanterns, music and the smell of grilled fish. Sailors from five countries argue in
             four languages.`,
      choices: [
        { id: 'sit-with-lies',
          title: 'Sit down with Lies',
          show: 'not lies in crew and lies can join',
          need: 'seat_free', needText: 'No seat left on your cart',
          text: `A familiar laugh: Lies, from the boat to Ysmund, with a pile of other people's
                 coins in front of her. "You again! Still dragging crates up and down the coast?
                 Take me along. I know every price on this sea." **Lies joins your crew (Trader).**`,
          effect: { join: 'lies' },
          go: 'w_sm_tavern' },

        { id: 'look-for-people', service: 'hire' },

        { id: 'sleep',
          title: 'Take a room {bed_time} ({price} crowns)',
          repeat: true,
          price: 8,
          text: 'Clean sheets. A window over the sea. You almost forget the north. {still_unwell}',
          effect: { time: 'sleep' },
          go: 'w_sm_tavern' },

        { id: 'work-for-a-bed',
          title: 'Gut fish in the kitchen for a bed {bed_time}',
          show: 'gold < 8',
          repeat: true,
          text: `A barrel of cod, a blunt knife, and a cook who sings. You sleep under the stairs
                 and smell of the sea. {still_unwell}`,
          effect: { time: 'sleep' },
          go: 'w_sm_tavern' },

        { id: 'back-to-harbour',
          title: 'Back to the harbour',
          go: 'w_saltmere' }
      ]
    }
  }
});
