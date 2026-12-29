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
          failure: { text: 'They do not believe a word.', fight: 'rovers' } }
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
          } }
      ]
    },

    wv_rd_shrine: {
      title: 'Road Event: A Wayside Shrine',
      art: 'scene_ice_shrine',
      deck: 'road',
      text: 'A small shrine to the Hearth stands by the road, its candle long gone out.',
      choices: [
        { id: 'light-candle',
          title: 'Light the candle',
          text: `The flame catches at once, though the wind is strong. You feel watched over. **+1
                 Blessing card.**`,
          effect: { card: 'blessing' },
          go: '@after' },

        { id: 'walk-on',
          title: 'Walk on',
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

        { id: 'lighten-load',
          title: 'Lighten the load and push on',
          text: 'You leave a crate by the road for whoever finds it. **Lost: {flag.lost_cargo}.**',
          effect: { loseCargo: 1 },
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

        { id: 'shelter-under-trees',
          title: 'Shelter under the trees for a day',
          text: 'You lose a day, but not a crate.',
          effect: { time: 4 },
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

        { id: 'wish-him-luck',
          title: 'Wish him luck',
          go: '@after' }
      ]
    },

    wv_rd_wolves: {
      title: 'Road Event: Hungry Wolves',
      art: 'scene_icewood',
      deck: 'road',
      text: 'Grey shapes trot along beside the road, keeping pace. Waiting for you to slip.',
      choices: [
        { id: 'fight',
          title: 'Fight',
          fight: 'road_wolves_w' },

        { id: 'keep-fire-burning',
          title: 'Keep a fire burning and walk on',
          check: { skill: 'survival', level: 3 },
          success: {
            text: 'The wolves follow you to the edge of their land, then let you go.',
            go: '@after'
          },
          failure: { text: 'They do not care about your fire.', fight: 'road_wolves_w' } }
      ]
    },

    // ---------- In the snow ----------

    wv_sn_tracks: {
      title: 'Road Event: Strange Tracks',
      art: 'scene_icewood',
      deck: 'snow',
      text: 'Huge paw prints cross the road, each one as wide as a shield.',
      choices: [
        { id: 'follow-tracks',
          title: 'Follow them',
          check: { skill: 'survival', level: 3 },
          success: {
            text: `They lead to a cave, and a sleeping white bear. You back away very, very
                   quietly. At least now you know where it lives.`,
            xp: 2,
            go: '@after'
          },
          failure: { text: 'You lose them in fresh snow.', go: '@after' } },

        { id: 'take-the-long-way',
          title: 'Take the long way round',
          text: 'You lose a few hours, and keep all your limbs.',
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
          need: 'item.keepers_lantern or learned.firebolt or race is drakkin',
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
          failure: { text: 'It turns as you pass.', fight: 'night_hollow' } }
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
