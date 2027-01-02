// YSMUND
// The harbour town in the open world: the inn, the harbour, the beacon, the wainwright and the
// Watchtower.

STORY({
  id: 'town-ysmund',
  title: 'Ysmund',

  // ---------- The scenes ----------
  scenes: {

    w_ysmund: {
      title: 'Ysmund',
      art: 'scene_ysmund_square',
      town: 'ysmund',
      text: [
        { first: [
            { if: 'flag.outcome is "The True Light" or not flag.outcome',
              text: 'The beacon burns gold above the town, and Ysmund has started to laugh again.' },
            { if: 'flag.outcome is "Light Without Answers"',
              text: 'The beacon burns, but people still glance at the sea before they go to bed.' },
            { if: 'flag.outcome is "A Bitter Flame"',
              text: 'The beacon burns. Out on the plain, smoke still rises where a camp once stood.' },
            { if: 'flag.outcome is "The Frost Lord"',
              text: 'A cold blue light burns in the beacon now. Nobody talks about it.' },
            { if: 'flag.outcome is "The Pale Silence"',
              text: `It is very quiet in Ysmund. People move their lips, and you only hear them
                     when they stand close to you. It is as if you remember the town more than you
                     see it.` },
            'The beacon burns above the town.'
          ] },
        { if: 'night',
          text: 'Lanterns sway in the dark streets. Most doors are shut.',
          else: 'Fishermen chop at the harbour ice and children drag sleds through the snow.' }
      ],
      choices: [
        { id: 'pick-a-pocket',
          title: 'Pick a pocket in the square',
          show: 'background is thief or learned.light_fingers',
          day: true, cooldown: 7, limit: 2, time: 1,
          check: { skill: 'stealth', level: 3, bonus: { if: 'learned.light_fingers', add: 1 } },
          success: {
            text: `A sailor with a fat purse, drunk before noon. It comes away as if it wanted to. **+6 crowns.**`,
            effect: { gold: 6 },
            go: 'w_ysmund'
          },
          failure: {
            text: `A fishwife sees your hand go in and screams loud enough for the whole harbour. A Watch patrol takes your name, and the Quay hears of it by evening.`,
            effect: { crime: true },
            go: 'w_ysmund'
          } },

        { id: 'to-kettle',
          title: 'Go to the Frozen Kettle',
          go: 'w_ys_kettle' },

        { id: 'to-harbour',
          title: 'Go to the harbour',
          go: 'w_ys_harbour' },

        { id: 'climb-to-beacon',
          title: 'Climb to the beacon',
          go: 'w_ys_beacon' },

        { id: 'to-watchtower',
          title: 'Visit the Watchtower',
          day: true,
          go: 'w_ys_watch' },

        { id: 'send-out-search', service: 'search' },

        { id: 'market',
          title: 'Trade at the harbour market',
          need: 'market.ysmund', needText: 'They no longer trust you',
          day: true,
          go: '@market' },

        { id: 'storehouse', service: 'store' },

        { id: 'to-wainwright',
          title: 'Visit the wainwright',
          day: true,
          go: 'w_ys_wright' },

        { id: 'take-the-road',
          title: 'Take the road',
          go: '@map' }
      ]
    },

    w_ys_kettle: {
      title: 'The Frozen Kettle',
      art: 'scene_frozen_kettle',
      text: `Greta looks up from the bar. "Back again? Sit. Eat. You look like the road chewed on
             you."`,
      choices: [
        { id: 'look-for-people', service: 'hire' },

        { id: 'eat-fish-stew',
          title: `Eat a bowl of Greta's fish stew (3 crowns)`,
          show: 'not recipe.fish_stew',
          need: 'gold >= 3', needText: 'Needs 3 crowns',
          repeat: true,
          check: { skill: 'survival', level: 3 },
          success: {
            text: `You eat slowly and taste every spoonful: cod, salt, a breath of smoke. You could
                   make this. **+3 health. New recipe: Hearty Fish Stew.**`,
            effect: { gold: -3, health: 3, recipe: 'fish_stew' },
            go: 'w_ys_kettle'
          },
          failure: {
            text: 'Delicious. You have no idea what is in it. **+3 health.**',
            effect: { gold: -3, health: 3 },
            go: 'w_ys_kettle'
          } },

        { id: 'learn-stew',
          title: 'Ask Greta to teach you her stew',
          show: 'not recipe.fish_stew and quest.q_cask is done',
          text: `"For the one who brought my cloudberry wine home? Sit." She shows you, and tells
                 you twice not to forget the salt. **New recipe: Hearty Fish Stew.**`,
          effect: { recipe: 'fish_stew' },
          go: 'w_ys_kettle' },

        { id: 'sleep',
          title: {
            if: 'flag.free_rooms',
            text: 'Sleep in your free room {bed_time}',
            else: 'Take a room {bed_time} ({price} crowns)'
          },
          repeat: true,
          price: { if: 'flag.free_rooms', is: 0, else: 5 },
          text: `You sleep like the dead. In the morning Greta puts porridge in front of you
                 without asking. {still_unwell}`,
          effect: { time: 'sleep' },
          go: 'w_ys_kettle' },

        { id: 'work-for-a-bed',
          title: 'Scrub pots for a bed {bed_time}',
          show: 'gold < 5 and not flag.free_rooms',
          repeat: true,
          text: `Greta hands you a brush and a tower of pans. "Bed is upstairs when I can see my
                 face in them." You sleep like the dead. {still_unwell}`,
          effect: { time: 'sleep' },
          go: 'w_ys_kettle' },

        { id: 'ask-about-roads',
          title: 'Ask Greta what the roads are like',
          time: 1,
          text: `"The coast road to Saltmere is long but safe. Greyhold pass? Rovers, and worse
                 when it snows. And nobody with sense travels at night." She wipes a mug. "You
                 don't have sense. Be careful anyway."`,
          go: 'w_ys_kettle' },

        { id: 'visit-w-ys-greta-kitchen',
          title: 'Ask Greta to show you her kitchen',
          badge: '@learn',
          show: 'flag.craft_open',
          go: 'w_ys_greta_kitchen' },

        { id: 'back-to-square',
          title: 'Back to the square',
          go: 'w_ysmund' }
      ]
    },

    // A master of cooking (1 January): crowns for ordinary lessons, a favour for the finest.
    w_ys_greta_kitchen: {
      title: `Greta's Kitchen`,
      art: { if: 'picture.scene_greta_kitchen', art: 'scene_greta_kitchen', else: 'scene_frozen_kettle' },
      text: `Greta's kitchen is hotter than the bar and smaller than your cart. Pots hang from every
             beam. "I'll teach you," she says. "But not for nothing. The Kettle has to eat too."`,
      choices: [
        { id: 'learn-mulled-wine',
          title: 'Learn Mulled Spiced Wine ({price} crowns)',
          show: 'not recipe.mulled_wine',
          price: 20,
          need: 'craft.cooking >= 1',
          needText: { if: 'craft.cooking < 1', text: 'Come back when you can cook without burning it', else: 'Needs {price} crowns' },
          text: `Wine, spices and berries from the snow, warmed on the back of the stove. "Never let it boil," Greta says, and lets yours boil to show you why. **New recipe: Mulled Spiced Wine.**`,
          effect: { recipe: 'mulled_wine' },
          xp: 1,
          go: 'w_ys_greta_kitchen' },

        { id: 'learn-honey-cakes',
          title: 'Learn Honey Cakes ({price} crowns)',
          show: 'not recipe.honey_cakes',
          price: 25,
          need: 'craft.cooking >= 1',
          needText: { if: 'craft.cooking < 1', text: 'Come back when you can cook without burning it', else: `Needs {price} crowns` },
          text: `Barley flour, honey and a hot stone. She slaps your hand away from the first batch. **New recipe: Honey Cakes.**`,
          effect: { recipe: 'honey_cakes' },
          xp: 1,
          go: 'w_ys_greta_kitchen' },

        { id: 'learn-hunters-roast',
          title: `Learn Hunter's Roast ({price} crowns)`,
          show: 'not recipe.hunters_roast',
          price: 45,
          need: 'craft.cooking >= 4',
          needText: { if: 'craft.cooking < 4', text: 'Come back when you can cook without burning it', else: `Needs {price} crowns` },
          text: `Venison, fat and spice, turned slowly. "Slowly," she says again. **New recipe: Hunter's Roast.**`,
          effect: { recipe: 'hunters_roast' },
          xp: 1,
          go: 'w_ys_greta_kitchen' },

        { id: 'learn-crew-feast',
          title: 'Learn Feast for the Crew ({price} crowns)',
          show: 'not recipe.crew_feast',
          price: 65,
          need: 'craft.cooking >= 6',
          needText: { if: 'craft.cooking < 6', text: 'Come back when you can cook without burning it', else: `Needs {price} crowns` },
          text: `A feast for a whole crew from one pot. "The trick is to start early and lie about it." **New recipe: Feast for the Crew.**`,
          effect: { recipe: 'crew_feast' },
          xp: 1,
          go: 'w_ys_greta_kitchen' },

        { id: 'earn-captains-table',
          title: `Bring her two Hunter's Roasts you cooked`,
          show: 'not recipe.captains_table',
          need: 'craft.cooking >= 12 and item.hunters_roast >= 2',
          needText: { if: 'craft.cooking < 12', text: 'Come back when you can cook without burning it', else: `Bring her two Hunter's Roasts of your own` },
          text: `She tastes, chews, and says nothing for a long time. Then she tells you how the old captains ate, when there was still money in Ysmund. **New recipe: Captain's Table.**`,
          effect: { item: { hunters_roast: -2 }, recipe: 'captains_table' },
          xp: 3,
          go: 'w_ys_greta_kitchen' },

        { id: 'ask-what-else',
          title: 'Ask what else Greta could teach you',
          once: 'w_ys_greta_kitchen_asked',
          text: `"Some things cannot be bought," Greta says, and tells you about one of them. **A rumour in your Recipe Book.**`,
          effect: { rumour: 'captains_table' },
          go: 'w_ys_greta_kitchen' },

        { id: 'back',
          title: 'Back',
          go: 'w_ys_kettle' }
      ]
    },

    w_ys_harbour: {
      title: 'The Harbour',
      art: 'scene_harbour',
      text: {
        if: 'rurik fell',
        text: `Rurik's upturned barrel still stands at the end of the quay. Somebody has carved his
               name into it, and a small axe.`,
        else: [
          { if: 'flag.rurik_friend',
            text: 'Rurik waves a frozen net at you. "Look who it is! Come here!"',
            else: 'Rurik mends a net on an upturned barrel and nods at you.' }
        ]
      },
      choices: [
        { id: 'ask-rurik-along',
          title: 'Ask Rurik to come with you',
          show: `(quest.q_compass is done or flag.rurik_friend) and not rurik in crew and rurik can
                 join`,
          need: 'seat_free', needText: 'No seat left on your cart',
          text: `Rurik looks at the sea for a long time. "The harbour can freeze without me for a
                 while." He throws a bag on your cart. **Rurik joins your crew (Guard).**`,
          effect: { join: 'rurik' },
          go: 'w_ys_harbour' },

        { id: 'gather_ysmund',
          title: 'Fish off the harbour wall',
          gather: { place: 'ysmund', skill: 'survival' },
          found: 'You spend hours with a line and a basket. The gulls are jealous.',
          nothing: 'The fish are smarter than you today.',
          closed: 'The fish have moved on' },

        { id: 'haul-morning-catch',
          title: 'Help haul the morning catch',
          day: true, time: 1,
          check: { skill: 'arms', level: 2 },
          success: {
            text: `Your arms ache, your boots are full of seawater, and Rurik pays you in coins and
                   fish. **+6 crowns, +2 Cod.**`,
            effect: { gold: 6, material: { cod: 2 } },
            go: 'w_ys_harbour'
          },
          failure: {
            text: `You drop half a net of cod back into the sea. Rurik laughs so hard he has to sit
                   down.`,
            go: 'w_ys_harbour'
          } },

        { id: 'salt-the-catch',
          title: 'Help salt the catch on the quay',
          show: 'flag.craft_open and not recipe.salted_crate',
          repeat: true, day: true, cooldown: 1, time: 2,
          text: `Barrels, brine, and kelp, and the old woman at the next barrel slapping your hand when you pack it wrong. You are starting to see how it is done. **+4 crowns.**`,
          effect: { gold: 4, flag: { shifts_salting: { add: 1 } } },
          xp: 1,
          go: 'w_ys_harbour' },

        { id: 'salt-the-catch-learn',
          title: 'Help salt the catch on the quay',
          show: 'flag.craft_open and not recipe.salted_crate and flag.shifts_salting >= 2',
          instead: 'salt-the-catch',
          day: true, time: 2,
          text: `Barrels, brine, and kelp packed between the layers so the fish do not touch. By
                 evening you smell like the sea and know how it is done. **+4 crowns. New recipe: a
                 crate of salted fish.**`,
          effect: { gold: 4, recipe: 'salted_crate' },
          xp: 1,
          go: 'w_ys_harbour' },

        { id: 'learn-smoke-trick',
          title: 'Buy a smoke trick from a smuggler (10 crowns)',
          show: 'night and not recipe.smokebomb',
          need: 'gold >= 10 and rep.quay >= 0',
          needText: {
            if: 'rep.quay < 0',
            text: 'The Quay does not trust you',
            else: 'Needs 10 crowns'
          },
          text: `A hooded woman shows you behind a crate: coal dust, resin, a pinch of salt, and a
                 quick twist of cloth. "You did not learn this from me." **New recipe: Smokebomb.**`,
          effect: { gold: -10, recipe: 'smokebomb' },
          go: 'w_ys_harbour' },

        { id: 'back-to-square',
          title: 'Back to the square',
          go: 'w_ysmund' }
      ]
    },

    w_ys_beacon: {
      title: 'The Beacon',
      art: 'scene_beacon_keeper',
      text: {
        if: 'night',
        text: `The beacon roars above you. Old Edda, the keeper, feeds the fire with her sleeves
               rolled up and soot on her face. "Night is when I work," she says. "Day is when I
               sleep. Talk while I feed it."`,
        else: 'The beacon door is shut. A sign hangs on it: *Keeper asleep. Come back after dark.*'
      },
      choices: [
        { id: 'wait-for-night',
          title: 'Wait here until nightfall',
          show: 'not night',
          repeat: true,
          text: `You find a sheltered corner and watch the sun sink into the sea. When it is dark,
                 the beacon door opens.`,
          effect: { time: 'night' },
          go: 'w_ys_beacon' },

        { id: 'back-to-square',
          title: 'Back to the square',
          go: 'w_ysmund' }
      ]
    },

    w_ys_wright: {
      title: 'The Wainwright',
      art: 'scene_harbour',
      text: [
        [
          'Old Hallvard builds carts and sleds in a shed that smells of tar and pine shavings.',
          { first: [
              { if: 'cart_damaged',
                text: `He crouches by your cart and whistles. "Who did this to her? Give me an
                       hour."` },
              { if: 'cart_worn',
                text: `He pushes against a wheel and it wobbles. "You heard her creak, did you not?
                       Everybody hears it. Nobody comes in time."` },
              { if: 'cart is mule_cart or cart is covered_wagon',
                text: `He pats the side of your cart. "Still rolling? Good. Bring it back if it
                       squeaks."` },
              `He looks at your handcart and shakes his head. "Six crates and your back breaks. You
               want a mule cart. Or a covered wagon, if you are rich."`
            ] }
        ]
      ],
      choices: [
        { id: 'repair-cart',
          title: 'Have Hallvard repair your cart ({price} crowns)',
          show: 'cart_damaged',
          repeat: true, time: 1,
          price: 10,
          text: 'An hour of hammering and swearing later, your cart rolls like new. **Repaired.**',
          effect: { cart: 'repaired' },
          go: 'w_ys_wright' },

        { id: 'mend-worn-cart',
          title: 'Have Hallvard tighten your worn cart ({price} crowns)',
          show: 'cart_worn',
          repeat: true, time: 1,
          price: 4,
          text: 'New pegs, a straight axle, fat on the wheels. **Your cart is as good as new.**',
          effect: { cart: 'repaired' },
          go: 'w_ys_wright' },

        { id: 'look-at-carts',
          title: 'Look at his carts and workshops',
          go: '@wright' },

        { id: 'ask-how-trade-works',
          title: 'Ask him how trade works up here',
          time: 1,
          text: `"Buy where a thing is made, sell where it is missing. Furs go south, wine comes
                 north, fish goes up the mountain. And do not sell twenty crates in one town, lad,
                 or you will be paying them to take it."`,
          go: 'w_ys_wright' },

        { id: 'back-to-square',
          title: 'Back to the square',
          go: 'w_ysmund' }
      ]
    },

    w_ys_watch: {
      title: 'The Watchtower',
      art: 'scene_watchtower',
      text: `Commander Hedda Holm looks up from a map of the coast. "If you're travelling, keep
             your eyes open. Rovers on the pass, wolves on the plain. Report what you see."`,
      choices: [
        { id: 'ask-road-work',
          title: 'Ask for work on the roads',
          time: 1,
          text: `"Clear the rovers off the Greyhold pass and I'll pay. Bring proof." She does not
                 say what proof. You decide not to ask. "And the reavers who rob the ore carts: bring
                 me their red scarves, and the Watch pays for every one."`,
          effect: { flag: 'hedda_rovers' },
          go: 'w_ys_watch' },

        { id: 'report-pass-clear',
          title: 'Report: the pass is clear of rovers',
          show: 'flag.hedda_rovers and flag.rovers_beaten',
          once: 'hedda_paid',
          text: `Hedda counts the scarves you took from the rovers and pays without a word. Then,
                 almost, she smiles. **+15 crowns.**`,
          effect: { gold: 15, rep: { watch: 1 } },
          xp: 3,
          go: 'w_ys_watch' },

        { id: 'show-ledger',
          title: `Show Hedda the wreckers' ledger`,
          show: 'item.wreckers_ledger',
          once: 'hedda_ledger',
          text: `Hedda reads it standing up, then sits down. "Twelve ships in thirty years. And
                 every one of them steering for a light they thought was ours." She tears a page
                 from her own map and marks Skerry Point in red. "Whoever kept that lamp was paid.
                 I want to know by whom." **+15 crowns.**`,
          effect: { gold: 15, rep: { watch: 2 }, flag: 'false_light' },
          xp: 3,
          go: 'w_ys_watch' },

        { id: 'night-watch',
          title: 'Stand a night watch on the walls',
          cooldown: 3,
          check: { skill: 'survival', level: 2 },
          success: {
            text: `Wind off the ice, a brazier that will not stay lit, and a guard who tells the same
                   story three times. You stay awake until the bells of morning. When Hedda walks the
                   wall at dawn, she gives you a nod and a few coins. **+3 crowns.**`,
            effect: { gold: 3, rep: { watch: 1 }, time: 'next morning' },
            xp: 1,
            go: 'w_ys_watch'
          },
          failure: {
            text: `Somewhere after midnight the cold stops hurting, and then you are asleep against the
                   battlements. The guard who wakes you does not say anything. He does not need to.`,
            effect: { time: 'next morning' },
            go: 'w_ys_watch'
          } },

        { id: 'claim-reaver-bounty',
          title: 'Claim the bounty on road reavers',
          show: 'flag.reaver_bounty >= 1',
          text: `You lay the reavers' red scarves on Hedda's table. {found}`,
          effect: { do: 'claim-reaver-bounty' },
          xp: 1,
          go: 'w_ys_watch' },

        { id: 'ask-patrol-salve',
          title: 'Ask Hedda about the salve her patrols carry',
          show: 'not recipe.frost_salve and rep.watch >= 1',
          text: `"Whale fat and frostcap. Rub it in before the cold gets in, not after." She tosses
                 you a tin. "Keep it." **+1 Frostbite Salve. New recipe: Frostbite Salve.**`,
          effect: { item: 'frost_salve', recipe: 'frost_salve' },
          xp: 1,
          go: 'w_ys_watch' },

        { id: 'back-to-square',
          title: 'Back to the square',
          go: 'w_ysmund' }
      ]
    }
  }
});
