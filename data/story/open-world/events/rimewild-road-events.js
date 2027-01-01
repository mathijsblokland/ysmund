// EVENTS ON THE ROAD
// What you meet between two towns: on every road, in the snow, on the pass, and at night.

STORY({
  id: 'rimewild-road-events',
  title: 'Events on the road',

  // ---------- Fights ----------
  fights: {
    rovers: {
      enemies: ['road_reaver', 'road_reaver', 'road_reaver'],
      win: {
        go: '@after',
        effect: { flag: 'rovers_beaten', gold: 6 }
      }
    },
    road_wolves_w: { enemies: ['frost_wolf', 'frost_wolf'], win: { go: '@after' } },
    night_hollow: { enemies: ['hollowed'], win: { go: '@after' } }
  },

  // ---------- The scenes ----------
  scenes: {

    // ---------- On every road ----------

    wv_rd_sledge: {
      title: 'Road Event: The Sledge in the Ditch',
      art: 'scene_road_pass',
      deck: 'road',
      text: `A freight sledge lies on its side below the road, half under the snow. No tracks lead
             away from it. Chained to the frame is a chest with a Guild lock.`,
      choices: [
        { id: 'pick-lock',
          title: 'Pick the lock (Iron Lockpicks)',
          need: 'item.lockpicks', needText: 'Needs Iron Lockpicks',
          check: { skill: 'stealth', level: 4, bonus: { if: 'background is thief', add: 1 } },
          success: {
            text: `It takes a while with cold fingers, but the lock opens. Whoever packed this knew
                   what winter is. **+8 crowns, +1 Silver, +1 Healing Draught.**`,
            effect: { gold: 8, material: 'silver', item: 'healing_draught' },
            xp: 2,
            go: '@after'
          },
          failure: {
            text: `The pick bends, then breaks off in the lock. The chest is staying where it is.
                   **−1 Iron Lockpicks.**`,
            effect: { item: { lockpicks: -1 } },
            go: '@after'
          } },

        { id: 'search-the-snow',
          title: 'Search the snow around it',
          check: { skill: 'survival', level: 3 },
          success: {
            text: `A crate has burst open further down. Most of it is spoiled, not all. **+2 Iron
                   ore.**`,
            effect: { material: { iron_ore: 2 } },
            go: '@after'
          },
          failure: { text: 'Snow, splinters, and one very cold boot.', go: '@after' } },

        { id: 'leave-it',
          title: 'Leave it to the snow',
          go: '@after' }
      ]
    },

    wv_rd_rovers: {
      title: 'Road Event: Rovers',
      art: 'scene_road_pass',
      deck: 'road',
      text: `Three figures with scarves over their faces step out from behind the rocks. "Your
             purse, or your teeth."`,
      choices: [
        { id: 'fight',
          title: 'Fight',
          fight: 'rovers' },

        { id: 'pay-rovers',
          title: 'Hand over 8 crowns',
          price: 8,
          text: 'They count it twice and let you pass, laughing.',
          go: '@after' },

        { id: 'talk-your-way-out',
          title: 'Talk your way out',
          check: { skill: 'deceit', level: 3 },
          success: {
            text: 'You tell them the Watch is right behind you. Somehow, they believe it.',
            go: '@after'
          },
          failure: { text: 'They do not believe a word.', fight: 'rovers' } },

        { id: 'show-the-seal',
          title: 'Show them the Watch Seal',
          uses: 'watch_seal',
          text: `One of them sees the lead and gold of the Watch and swears. They are behind their rocks
                 again before you can put it away.`,
          effect: { rep: { watch: 1 } },
          xp: 1,
          go: '@after' }
      ]
    },

    wv_rd_traveller: {
      title: 'Road Event: A Fellow Traveller',
      art: 'scene_road_coast',
      deck: 'road',
      text: 'An old peddler with a mule asks if he can walk with you for a while. "Safer in twos."',
      choices: [
        { id: 'walk-together',
          title: 'Walk together',
          text: `He talks the whole way, mostly about his knees. At the crossroads he gives you a
                 draught "for luck". **+1 Healing Draught.**`,
          effect: { item: 'healing_draught' },
          go: '@after' },

        { id: 'travel-alone',
          title: 'Travel alone',
          text: 'He waves you off without hard feelings.',
          go: '@after' }
      ]
    },

    wv_rd_storm: {
      title: 'Road Event: Whiteout',
      art: 'scene_road_pass',
      deck: 'road',
      text: 'The wind rises and the world turns white. You cannot see your own hands.',
      choices: [
        { id: 'dig-in',
          title: 'Dig in and wait',
          text: 'You wait it out in a snow hollow. It costs you half a day.',
          effect: { time: 2 },
          go: '@after' },

        { id: 'push-on',
          title: 'Push on',
          check: { skill: 'survival', level: 3 },
          success: { text: 'You keep the road by feel and come out the other side.', go: '@after' },
          failure: {
            text: 'You wander for hours and arrive **Exhausted**.',
            effect: { condition: 'exhausted' },
            go: '@after'
          } },

        { id: 'walk-on-the-snow',
          title: 'Strap on your snowshoes and walk on the snow',
          uses: ['snowshoes', 'climbing_spikes', 'crampons'],
          text: 'Where the road is gone, the snow carries you. You come out the other side tired, but on time.',
          go: '@after' }
      ]
    },

    wv_rd_shrine: {
      title: 'Road Event: For Whoever Is Cold',
      art: 'scene_ice_shrine',
      deck: 'road',
      text: [
        `Somebody has hung a scarf over the stone of a wayside shrine. A note is pinned to it: *For
         whoever is cold.* Under the scarf lie a mitten, half a candle and a very old bun. Each of
         them has a note.`
      ],
      choices: [
        { id: 'take-scarf',
          title: 'Take the scarf',
          need: 'condition.frostbitten', needText: 'You are not that cold',
          text: `It is much too long, and it smells of somebody else's kitchen. By the second bend
                 you can feel your ears again. **You are no longer Frostbitten.**`,
          effect: { cure: 'frostbitten' },
          go: '@after' },

        { id: 'leave-something',
          title: 'Leave something warm yourself ({price} crowns)',
          price: 3,
          need: 'blessings < 3',
          needText: {
            if: 'gold < 3',
            text: 'Needs 3 crowns',
            else: 'Your deck holds no more Blessings'
          },
          text: `You leave your spare socks. It takes you longer to write the note than to take off
                 the pack. **+1 Blessing card.**`,
          effect: { card: 'blessing' },
          go: '@after' },

        { id: 'leave-a-pelt',
          title: 'Leave something warm from your pack',
          uses: ['wolf_pelt', 'fur_mittens', 'seal_hide'], spend: true, instead: 'leave-something',
          need: 'blessings < 3', needText: 'Your deck holds no more Blessings',
          text: `You fold it neatly under the stone, where the snow cannot reach it. It takes you
                 longer to write the note than to leave it. **+1 Blessing card.**`,
          effect: { card: 'blessing' },
          go: '@after' },

        { id: 'read-the-notes',
          title: 'Read all the notes',
          text: `The mitten: *I lost the other one, sorry.* The candle: *It is only half, but it is
                 the good half.* The bun: *Do not eat this. I only wanted to join in.*`,
          xp: 1,
          go: '@after' }
      ]
    },

    wv_rd_axle: {
      title: 'Road Event: A Cracked Axle',
      art: 'scene_road_coast',
      deck: 'road',
      when: 'cart_loaded',
      text: `Halfway up a hill your cart lurches, and something cracks underneath. The crates
             shift.`,
      choices: [
        { id: 'splint-axle',
          title: 'Splint the axle',
          check: { skill: 'craft', level: 2 },
          success: { text: 'A branch, some rope and a lot of patience. It holds.', go: '@after' },
          failure: {
            text: [
              `It holds, just. But one crate tumbles into the ditch and splits open, and the axle
               is not what it was.`,
              { if: 'flag.lost_more',
                text: `**Lost: {flag.lost_cargo}. Your cart is damaged and carries only half: you
                       have to leave {flag.lost_more} by the road.**`,
                else: `**Lost: {flag.lost_cargo}. Your cart is damaged and carries only half.**` }
            ],
            effect: { loseCargo: 1, cart: 'damaged' },
            go: '@after'
          } },

        { id: 'bind-with-iron',
          title: 'Bind the axle with an iron bar from your supplies',
          uses: ['iron_bar', 'steel_bar'], spend: true,
          text: 'An iron bar, two straps and some hammering. It will hold until the next smith, and further.',
          go: '@after' },

        { id: 'lighten-load',
          title: 'Lighten the load and push on',
          text: 'You leave a crate by the road for whoever finds it. **Lost: {flag.lost_cargo}.**',
          effect: { loseCargo: 1 },
          go: '@after' }
      ]
    },

    // Your cart breaks down because you let it wear out (data/caravan.js: wear). Not in a deck: the road brings it.
    wv_rd_breakdown: {
      title: 'Road Event: The Wheel Gives Way',
      art: 'scene_road_coast',
      text: `It has creaked for miles. Now a wheel folds under your cart, slowly, like a tired man
             sitting down. The load begins to slide.`,
      choices: [
        { id: 'mend-with-materials',
          title: 'Mend it with what you brought (1 Iron Ore, 1 Pine Resin)',
          need: 'material.iron_ore and material.pine_resin',
          needText: 'Needs 1 Iron Ore and 1 Pine Resin',
          time: 1,
          text: `You came prepared. An iron band, hot resin, a few hard words. Nothing is lost.
                 **Your cart rolls again, but have it repaired soon.**`,
          effect: { material: { iron_ore: -1, pine_resin: -1 }, cart: 'patched' },
          go: '@after' },

        { id: 'prop-it-up',
          title: 'Jump in and prop it up',
          check: { skill: 'craft', level: 3 },
          success: {
            text: `Your shoulder goes under the load, then a branch, then a lot of rope. Nothing is
                   lost. **Your cart rolls again, but have it repaired soon.**`,
            effect: { cart: 'patched', time: 1 },
            go: '@after'
          },
          failure: {
            text: `The branch snaps and the load goes down the slope. **Lost: {flag.lost_all}. Your
                   cart is damaged and carries only half.**`,
            effect: { cart: 'crashed' },
            go: '@after'
          } },

        { id: 'let-it-fall',
          title: 'Stand clear and pick up what is left',
          text: `You wait until everything lies still. Then you load what is not broken. **Lost:
                 {flag.lost_all}. Your cart is damaged and carries only half.**`,
          effect: { cart: 'crashed' },
          go: '@after' }
      ]
    },

    wv_rd_rain: {
      title: 'Road Event: Freezing Rain',
      art: 'scene_road_coast',
      deck: 'road',
      when: 'cart_loaded',
      text: 'Rain turns to ice as it falls. It drips through every gap in your load.',
      choices: [
        { id: 'push-on',
          title: 'Push on and hope',
          text: {
            if: 'cart_covered',
            text: `Your wagon's canvas holds. Underneath, everything stays dry.`,
            else: 'Water gets into one crate and ruins it. **Lost: {flag.lost_cargo}.**'
          },
          effect: { if: 'not cart_covered', loseCargo: 1 },
          go: '@after' },

        { id: 'cover-the-load',
          title: 'Throw your oilskin over the crates',
          uses: ['oilskin_coat', 'sealskin_cloak'],
          text: 'You are soaked to the bone, but the crates stay dry.',
          effect: { condition: 'exhausted' },
          go: '@after' },

        { id: 'shelter-under-trees',
          title: 'Shelter under the trees for a day',
          text: 'You lose a day, but not a crate.',
          effect: { time: 4 },
          go: '@after' }
      ]
    },

    wv_rd_shared: {
      title: 'Road Event: Bread by the Road',
      art: 'scene_road_coast',
      deck: 'road',
      text: `Two pilgrims sit on a stone by the road, sharing a meal from a cloth. They make room
             for you without a word.`,
      choices: [
        { id: 'share-the-meal',
          title: 'Share their meal',
          text: '{found}',
          effect: { do: 'taste-a-dish' },
          go: '@after' },

        { id: 'keep-walking',
          title: 'Nod and keep walking',
          go: '@after' }
      ]
    },

    // Craften v3, stories that teach a recipe or tell you of one (31 December). Some only bring a thing to take apart.
    wv_rd_peddler: {
      title: 'Road Event: The Stuck Peddler',
      art: 'scene_road_coast',
      deck: 'road',
      text: `A peddler\'s cart sits up to its axles in half-frozen mud. The peddler pushes, the mule
             watches, and nothing moves.`,
      choices: [
        { id: 'push',
          title: 'Put your shoulder to it',
          check: { skill: 'arms', level: 3 },
          success: {
            text: `The cart comes free with a sound like a cork. The peddler shows you the nets he ties
                   to the sides of his cart, "for everything that will not fit".
                   **You learn Cargo Netting.**`,
            effect: { recipe: 'cargo_netting' },
            xp: 1,
            go: '@after'
          },
          failure: {
            text: `You slip, and now you are in the mud as well. The peddler laughs so hard that he
                   gives you a battered old knife for your trouble. **A Quick Knife is in your Pack.**`,
            effect: { item: 'quick_knife' },
            go: '@after'
          } },

        { id: 'pass-by',
          title: 'Wish him luck and go on',
          go: '@after' }
      ]
    },

    wv_rd_milestone: {
      title: 'Road Event: The Marked Milestone',
      art: 'scene_road_pass',
      deck: 'road',
      text: `An old milestone stands by the road, older than the road. Under the moss, a rune is cut
             into it, and the rune seems to point.`,
      choices: [
        { id: 'read-it',
          title: 'Study the rune',
          check: { skill: 'arcana', level: 3 },
          success: {
            text: `It is a way-rune: carved by someone who wanted travellers to find the short road.
                   You trace it with your finger until you know its shape. **You hear of the Wayfinder Rune.**`,
            effect: { rumour: 'wayfinder_rune' },
            xp: 1,
            go: '@after'
          },
          failure: {
            text: 'It is a very old stone with a scratch on it.',
            go: '@after'
          } },

        { id: 'set-the-key',
          title: 'Set the Gate Key against the stone',
          uses: 'gate_key',
          text: `The rune drinks the cold out of the key and burns blue. For a moment the road ahead is
                 very short, and very quiet. **Quiet road for two days.**`,
          effect: { condition: { quiet_road: 2 } },
          xp: 1,
          go: '@after' },

        { id: 'go-on',
          title: 'Go on',
          go: '@after' }
      ]
    },

    wv_sn_trapper: {
      title: 'Road Event: The Trapper\'s Camp',
      art: 'scene_icewood',
      deck: 'snow',
      text: `A lean-to in the snow, and under it a trapper\'s gear, neatly packed, as if he meant to
             come back. He did not. On top lies a notebook, and a pair of fur mittens.`,
      choices: [
        { id: 'read-the-notebook',
          title: 'Read his notebook',
          check: { skill: 'lore', level: 2 },
          success: {
            text: `Snares, weights, the trails of foxes. And on the last pages, how he made his mittens,
                   and the thin gloves he wore under them for setting traps.
                   **You learn Fur Mittens, and hear of Trapper\'s Gloves.**`,
            effect: { recipe: 'fur_mittens', rumour: 'trappers_gloves' },
            xp: 1,
            go: '@after'
          },
          failure: {
            text: `The ink has run and his hand is small. You make out mittens and gloves, and not much
                   more. **Two rumours in your Recipe Book.**`,
            effect: { rumour: ['fur_mittens', 'trappers_gloves'] },
            go: '@after'
          } },

        { id: 'take-the-pelts',
          title: 'Take his pelts and leave the rest',
          text: 'The pelts are good. You do not look at the notebook.',
          effect: { material: { wolf_pelt: 2 } },
          go: '@after' }
      ]
    },

    wv_sn_crampons: {
      title: 'Road Event: Under the Snow',
      art: 'scene_icewood',
      deck: 'snow',
      text: 'Your boot hits something hard under the snow: a pack, frozen stiff, with iron teeth sticking out of it.',
      choices: [
        { id: 'dig-it-out',
          title: 'Dig it out',
          text: `A pair of crampons, rusted but whole. Whoever lost them was in a hurry.
                 **Crampons are in your Pack.**`,
          effect: { item: 'crampons' },
          go: '@after' },

        { id: 'leave-it',
          title: 'Leave it',
          go: '@after' }
      ]
    },

    wv_ps_forge: {
      title: 'Road Event: The Cold Forge',
      art: 'scene_road_pass',
      deck: 'pass',
      text: `In a fold of the pass stands an abandoned forge, its roof half gone. The anvil is still
             there. So is the slag, in heaps, and a smith\'s tally cut into the door post.`,
      choices: [
        { id: 'search',
          title: 'Search the forge',
          check: { skill: 'survival', level: 3 },
          success: {
            text: `Under the slag you find a good bar of folded steel, and on the door post, cut deep,
                   the smith\'s notes: how much coal for steel, and how he shod his mules for the ice.
                   **You hear of Steel Bar and the Ice Shoes for the Mule.**`,
            effect: { rumour: ['steel_bar', 'mule_shoes'], material: { iron_bar: 1 } },
            xp: 1,
            go: '@after'
          },
          failure: {
            text: 'Slag, ash and a dead crow. You leave with black hands.',
            go: '@after'
          } },

        { id: 'read-the-tally',
          title: 'Read the door post with your reading rune',
          uses: ['reading_rune', 'elder_script'],
          text: `Under the rune the smith's scratches turn into words: how much coal for a bar of steel,
                 how long to fold it. You have it by heart before the light goes.
                 **You learn Steel Bar.**`,
          effect: { recipe: 'steel_bar', material: { iron_bar: 1 } },
          xp: 1,
          go: '@after' },

        { id: 'rest',
          title: 'Rest out of the wind for an hour',
          text: 'The walls still hold a little warmth. **You are Warm inside.**',
          effect: { condition: { warm: 1 } },
          go: '@after' }
      ]
    },

    wv_cs_saltpans: {
      title: 'Road Event: The Salt Pans',
      art: 'scene_road_coast',
      deck: 'coast',
      text: `Along the shore, people rake salt out of shallow pans. Behind them, cod hang on racks
             over smoking fires.`,
      choices: [
        { id: 'lend-a-hand',
          title: 'Lend a hand for an afternoon',
          text: `They show you how they smoke the cod dry over pine, so it keeps for weeks, and tell you
                 of a man in Ysmund who packs fish around frost crystals.
                 **You learn Smoked Cod, and hear of Ice-packed Fish.**`,
          effect: { recipe: 'smoked_cod', rumour: 'ice_cellar_fish', material: { salt: 2 }, time: 1 },
          xp: 1,
          go: '@after' },

        { id: 'buy-salt',
          title: 'Buy a sack of salt (2 crowns)',
          need: 'gold >= 2', needText: 'Needs 2 crowns',
          effect: { gold: -2, material: { salt: 4 } },
          text: 'Heavy, white and cheap.',
          go: '@after' }
      ]
    },

    wv_cs_driftwood: {
      title: 'Road Event: Driftwood and Hooks',
      art: 'scene_road_coast',
      deck: 'coast',
      text: 'The tide has left a line of driftwood, rope and broken crates along the beach.',
      choices: [
        { id: 'comb-the-beach',
          title: 'Comb the beach',
          check: { skill: 'survival', level: 2 },
          success: {
            text: `Among the wrack you find a roll of fishhooks in oiled leather, hardly rusted.
                   **A Fishhook Set is in your Pack.**`,
            effect: { item: 'fishhook_set', material: { wood: 2 } },
            go: '@after'
          },
          failure: {
            text: 'Wet wood and a crab that does not want to be found.',
            effect: { material: { wood: 1 } },
            go: '@after'
          } },

        { id: 'ask-the-charm',
          title: 'Let the tide charm lead you',
          uses: 'tide_charm',
          text: 'The charm pulls at your neck towards a rock pool. In it, an oyster the tide forgot, and in the oyster a pearl.',
          effect: { material: { pearl: 1 } },
          go: '@after' },

        { id: 'walk-on',
          title: 'Walk on',
          go: '@after' }
      ]
    },

    wv_nt_boglights: {
      title: 'Road Event: Lights in the Bog',
      art: 'scene_road_coast',
      deck: 'night',
      text: `Small green lights move over the bog beside the road, slowly, as if someone were
             carrying them.`,
      choices: [
        { id: 'follow',
          title: 'Follow the lights',
          check: { skill: 'survival', level: 3 },
          success: {
            text: `They are lanterns, and the woman carrying them is gathering frostcap by night.
                   "Easier to see when it glows," she says, and shows you the draught she drinks so
                   she can see it at all. **You learn Night Eyes.**`,
            effect: { recipe: 'night_eyes_draught' },
            xp: 1,
            go: '@after'
          },
          failure: {
            text: 'The bog takes one of your boots up to the knee. The lights go out.',
            effect: { condition: 'exhausted' },
            go: '@after'
          } },

        { id: 'look-through-the-stone',
          title: 'Look through the seeing stone first',
          uses: ['seeing_stone', 'seers_circlet'],
          text: `Through the glass the bog is plain: the firm tufts, the black water, and a woman with a
                 lantern gathering frostcap. You walk straight to her. She is so surprised that she shows
                 you what she drinks to see in the dark. **You learn Night Eyes.**`,
          effect: { recipe: 'night_eyes_draught' },
          xp: 1,
          go: '@after' },

        { id: 'stay-on-the-road',
          title: 'Stay on the road',
          go: '@after' }
      ]
    },

    wv_rd_scrap: {
      title: 'Road Event: A Burnt-out Camp',
      art: 'scene_road_coast',
      deck: 'road',
      text: `The remains of a camp by the road: a cold fire, a torn pack, and a tin box half buried
             in the ash.`,
      choices: [
        { id: 'open-tin',
          title: 'Open the tin box',
          text: '{found}',
          effect: { do: 'find-a-recipe' },
          go: '@after' },

        { id: 'search-the-pack',
          title: 'Pick the lock of the torn pack as well',
          uses: 'lockpicks',
          text: 'A false bottom, and in it a few coins somebody never came back for. **+5 crowns.**',
          effect: { gold: 5, do: 'find-a-recipe' },
          go: '@after' },

        { id: 'leave-it',
          title: 'Leave it alone',
          go: '@after' }
      ]
    },

    wv_rd_cart: {
      title: 'Road Event: A Broken Wheel',
      art: 'scene_road_coast',
      deck: 'road',
      text: `A merchant's cart lies tilted in the ditch. The merchant is sitting on it, looking at
             the sky.`,
      choices: [
        { id: 'fix-wheel',
          title: 'Help fix the wheel',
          check: { skill: 'craft', level: 2 },
          success: {
            text: 'With a rope and some swearing, the cart rolls again. **+6 crowns.**',
            effect: { gold: 6 },
            xp: 2,
            go: '@after'
          },
          failure: {
            text: 'The wheel falls off again. You both laugh about it, eventually.',
            go: '@after'
          } },

        { id: 'give-rivets',
          title: 'Give him rivets from your supplies',
          uses: ['rivets', 'iron_bar'], spend: true,
          text: 'With proper rivets the wheel is fixed in no time. He pays you more than they are worth. **+8 crowns.**',
          effect: { gold: 8 },
          xp: 1,
          go: '@after' },

        { id: 'wish-him-luck',
          title: 'Wish him luck',
          go: '@after' }
      ]
    },

    wv_rd_wolves: {
      title: 'Road Event: Small Footprints',
      art: 'scene_icewood',
      deck: 'road',
      text: [
        `There are fresh footprints in front of you, going your way. Small ones, with a hole in the
         left boot. On both sides of them runs a second kind of print, and a third. Wolves. They
         are not following you. They are following whoever is up ahead.`
      ],
      choices: [
        { id: 'run-and-shout',
          title: 'Run, swing your lantern and shout',
          check: { skill: 'intimidation', level: 3 },
          success: {
            text: `You come round the bend like the end of the world. The wolves look at you, and
                   at each other, and remember something they had to do. A salt girl of fourteen
                   stands in the road with a stick. "I had it in hand," she says. She walks very
                   close to you all the way to the next milestone.`,
            xp: 2,
            go: '@after'
          },
          failure: {
            text: `Your voice breaks in the middle of the shout. The wolves turn round. At least
                   they have forgotten about the footprints.`,
            fight: 'road_wolves_w'
          } },

        { id: 'fight',
          title: 'Go straight at the wolves',
          fight: 'road_wolves_w' },

        { id: 'throw-meat',
          title: 'Run ahead and throw the wolves meat from your supplies',
          uses: ['venison', 'bear_meat', 'smoked_cod', 'cod', 'pemmican'], spend: true,
          text: `The wolves take the meat and argue about it among themselves. A salt girl of fourteen
                 stands in the road with a stick. "That was my supper too," she says, but she walks
                 with you to the next milestone.`,
          xp: 2,
          go: '@after' },

        { id: 'walk-slower',
          title: 'Walk a little slower',
          text: `After a mile the small prints and the large ones leave the road. You do not. In the
                 next town nobody asks you anything. **+1 Curse card.**`,
          effect: { card: 'curse' },
          go: '@after' }
      ]
    },

    // ---------- In the snow ----------

    wv_sn_tracks: {
      title: 'Road Event: Round the Fir',
      art: 'scene_icewood',
      deck: 'snow',
      text: [
        `Paw prints as wide as a shield go round the big fir tree. They go round once, and twice,
         and three times. The edges of the last round are still crumbling. You work it out slowly.
         You are standing next to the fir. You are in the middle.`
      ],
      choices: [
        { id: 'stand-still',
          title: 'Stand very still',
          check: { skill: 'stealth', level: 3 },
          success: {
            text: `Something white, as high as a door, comes past close enough to touch. You feel
                   its breath on your neck. It smells of fish. Then there is only snow, and you
                   are more alive than you were this morning. You feel **Inspired**.`,
            effect: { condition: 'inspired' },
            xp: 2,
            go: '@after'
          },
          failure: {
            text: `You sneeze. A paw puts you on your back, without any anger, the way you would
                   move a chair. A nose goes over all of you. Then the bear sighs and leaves. **−2
                   health.**`,
            effect: { damage: 2 },
            go: '@after'
          } },

        { id: 'put-down-food',
          title: 'Put down some fish and look the other way ({price} crowns of food)',
          price: 3,
          text: `You look at a very interesting tree. Behind you something eats with surprisingly
                 good manners. When you turn round, the snow has been licked clean.`,
          go: '@after' },

        { id: 'put-down-your-fish',
          title: 'Put down some meat or fish from your supplies and look the other way',
          uses: ['venison', 'bear_meat', 'smoked_cod', 'cod', 'pemmican'], spend: true, instead: 'put-down-food',
          text: `You look at a very interesting tree. Behind you something eats with surprisingly
                 good manners. When you turn round, the snow has been licked clean.`,
          go: '@after' },

        { id: 'climb-the-fir',
          title: 'Climb the fir and wait',
          text: `You sit on a branch for some hours. So does an owl. Neither of you says anything
                 about it.`,
          effect: { time: 1 },
          go: '@after' }
      ]
    },

    // ---------- On the pass ----------

    wv_ps_rockfall: {
      title: 'Road Event: Rockfall',
      art: 'scene_road_pass',
      deck: 'pass',
      text: 'With a crack like thunder, rocks come tumbling down the slope above you.',
      choices: [
        { id: 'run',
          title: 'Run',
          check: { skill: 'stealth', level: 2 },
          success: { text: 'You dive behind a boulder as the rocks thunder past.', go: '@after' },
          failure: {
            text: 'A stone clips your shoulder. **−3 health.**',
            effect: { damage: 3 },
            go: '@after'
          } },

        { id: 'shelter-at-cliff',
          title: 'Shelter against the cliff',
          check: { skill: 'survival', level: 2 },
          success: { text: 'The rocks bounce right over you.', go: '@after' },
          failure: {
            text: 'A small rock finds you anyway. **−2 health.**',
            effect: { damage: 2 },
            go: '@after'
          } }
      ]
    },

    // ---------- At night ----------

    wv_nt_lights: {
      title: 'Road Event: Lights in the Dark',
      art: 'scene_pale_silence',
      deck: 'night',
      text: 'Pale lights drift across the snow towards you. No lanterns. No people holding them.',
      choices: [
        { id: 'run-for-it',
          title: 'Run for it',
          check: { skill: 'survival', level: 3 },
          success: {
            text: 'You run until the lights fall behind. You do not look back.',
            go: '@after'
          },
          failure: {
            text: 'They catch up. Cold touches your skin, and is gone. You are **Frostbitten**.',
            effect: { condition: 'frostbitten' },
            go: '@after'
          } },

        { id: 'stand-still-with-light',
          title: 'Stand still and hold up a light',
          need: 'item.keepers_lantern or item.seal_oil_lantern or item.glow_rune or item.sun_in_a_bottle or learned.firebolt or race is drakkin',
          needText: 'Needs a light of your own',
          text: 'The lights stop, flicker, and drift away from your flame.',
          xp: 2,
          go: '@after' }
      ]
    },

    wv_nt_hollowed: {
      title: 'Road Event: A Figure on the Road',
      art: 'scene_pale_silence',
      deck: 'night',
      text: `Someone stands in the middle of the road. Frost covers their clothes. They turn their
             head towards you very slowly.`,
      choices: [
        { id: 'fight',
          title: 'Fight',
          fight: 'night_hollow' },

        { id: 'creep-past',
          title: 'Leave the road and creep past',
          check: { skill: 'stealth', level: 3 },
          success: {
            text: 'You make a wide circle through the snow. It never moves.',
            go: '@after'
          },
          failure: { text: 'It turns as you pass.', fight: 'night_hollow' } },

        { id: 'hold-up-the-rune',
          title: 'Hold up your spirit rune and speak to it',
          uses: ['spirit_rune', 'spirit_bell'],
          text: `The frost on its face cracks. It says a name, a woman's name from Ysmund, and then the
                 name of a lamp that the dead cannot see past. It steps off the road and is gone.
                 **You hear of the Ghostlight Vial.**`,
          effect: { rumour: 'ghostlight_vial' },
          xp: 2,
          go: '@after' }
      ]
    },

    wv_nt_inn: {
      title: 'Road Event: A Light in a Window',
      art: 'scene_frozen_kettle',
      deck: 'night',
      text: `A farmhouse with one lit window. A woman opens the door before you knock. "Nobody
             should be on the road at night. Come in."`,
      choices: [
        { id: 'accept-bed',
          title: 'Accept',
          text: 'She gives you soup and a place by the fire, and will not take money.',
          effect: { rest: true },
          go: '@after' },

        { id: 'walk-on',
          title: 'Thank her and walk on',
          go: '@after' }
      ]
    }
  }
});
