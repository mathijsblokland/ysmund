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
        { id: 'buy-wine-recipe',
          title: 'Buy the recipe for mulled wine ({price} crowns)',
          show: 'not recipe.mulled_wine',
          price: 6,
          text: `"Wine, spices, and berries from the snow," the stallholder says. "Never let it
                 boil." **New recipe: Mulled Spiced Wine.**`,
          effect: { recipe: 'mulled_wine' },
          go: 'w_sm_market' },

        { id: 'buy-draught-recipe',
          title: 'Buy the recipe for healing draughts ({price} crowns)',
          show: 'not recipe.healing_draught',
          price: 10,
          text: `A herb-seller writes it down for you, slowly, with her tongue between her teeth.
                 **New recipe: Healing Draught.** Brew it at an alchemy table.`,
          effect: { recipe: 'healing_draught' },
          go: 'w_sm_market' },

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

        { id: 'to-still-room',
          title: 'Follow the smell of spirit down to the still-room',
          show: 'flag.craft_open',
          day: true,
          go: 'w_sm_stillroom' },

        { id: 'ask-pool-under', service: 'pool' },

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

        { id: 'back-to-harbour',
          title: 'Back to the harbour',
          go: 'w_saltmere' }
      ]
    },

    // Craften v3: the master of alchemy. She teaches for crowns, to someone who is good enough.
    w_sm_stillroom: {
      title: 'The Still-Room',
      art: 'scene_saltmere_abbey',
      text: `Copper pipes run along the ceiling, and something drips into a jar, very slowly.
             Sister Runa does not look up. "Do not touch, do not sneeze," she says. "And if you
             want to learn, show me your hands." She looks at the burns on them for a long time.`,
      choices: [
        { id: 'learn-strong-draught',
          title: 'Learn to make a strong draught ({price} crowns)',
          show: 'not recipe.strong_draught',
          need: 'craft.alchemy >= 4', needText: 'Needs Alchemy level 4',
          price: 16, time: 1,
          text: `"Anyone can boil a herb," says Runa. "You must ask it twice, and the second time
                 with spirit." **New recipe: Strong Draught.**`,
          effect: { recipe: 'strong_draught' },
          go: 'w_sm_stillroom' },

        { id: 'learn-panacea',
          title: 'Learn to make panacea drops ({price} crowns)',
          show: 'not recipe.panacea_drops',
          need: 'craft.alchemy >= 9', needText: 'Needs Alchemy level 9',
          price: 30, time: 1,
          text: `"Three cures that hate each other," says Runa, "and honey, because honey hates
                 nobody." **New recipe: Panacea Drops.**`,
          effect: { recipe: 'panacea_drops' },
          go: 'w_sm_stillroom' },

        { id: 'learn-transmutation',
          title: 'Ask about the locked cupboard ({price} crowns)',
          show: 'not recipe.transmuted_silver',
          need: 'craft.alchemy >= 15', needText: 'Needs Alchemy level 15',
          price: 60, time: 1,
          text: `Runa takes the key from her sleeve. In the cupboard lies a lump of lead, and one
                 corner of it shines. "The abbess thinks we live from salt," she says. **New
                 recipe: Transmuted Silver.** Lead and quicksilver become silver blanks.`,
          effect: { recipe: 'transmuted_silver' },
          xp: 3,
          go: 'w_sm_stillroom' },

        { id: 'ask-the-glow',
          title: 'Ask about the vial that glows on the top shelf',
          show: 'not flag.saw_ghostlight',
          text: `"From the sea, from the old stones, and from a sister who is no longer here," says
                 Runa. You look at the shelf again, and it takes you a moment to find the vial.
                 **A rumour in your Recipe Book.**`,
          effect: { flag: 'saw_ghostlight', rumour: 'ghostlight_vial' },
          go: 'w_sm_stillroom' },

        { id: 'back-upstairs',
          title: 'Go back upstairs',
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
