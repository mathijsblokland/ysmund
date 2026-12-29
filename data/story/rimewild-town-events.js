// EVENTS IN THE TOWNS
// While you go about a town, something can happen, now and then. Each town has a deck of its own.

STORY({
  id: 'rimewild-town-events',
  title: 'Events in the towns',

  // ---------- The scenes ----------
  scenes: {

    wv_ct_strongbox: {
      title: 'City Event: The Lost Key',
      art: '@town',
      deck: ['city_ysmund', 'city_greyhold', 'city_saltmere'],
      text: `A cloth merchant sits on an iron strongbox in the middle of the street, close to
             tears. "The key is at the bottom of the harbour, my husband says. My whole season is
             in here. The smith wants a day and ten crowns to cut it open."`,
      choices: [
        { id: 'pick-lock',
          title: 'Pick the lock (Iron Lockpicks)',
          need: 'item.lockpicks', needText: 'Needs Iron Lockpicks',
          check: { skill: 'stealth', level: 4, bonus: { if: 'background is thief', add: 1 } },
          success: {
            text: `You kneel, listen, and turn. Click. She throws her arms round your neck, and
                   then counts out a fair share. **+16 crowns.**`,
            effect: { gold: 16 },
            xp: 2,
            go: '@after'
          },
          failure: {
            text: `Something snaps, and it is not the lock. She pats your shoulder and sends for
                   the smith. **−1 Iron Lockpicks.**`,
            effect: { item: { lockpicks: -1 } },
            go: '@after'
          } },

        { id: 'hit-it',
          title: 'Hit it with something heavy',
          check: { skill: 'arms', level: 4 },
          success: {
            text: 'The hinges give before you do. Half the bottles inside gave too. **+6 crowns.**',
            effect: { gold: 6 },
            xp: 1,
            go: '@after'
          },
          failure: {
            text: 'The box has a dent. So has your pride. **−1 health.**',
            effect: { damage: 1 },
            go: '@after'
          } },

        { id: 'wish-her-luck',
          title: 'Wish her luck',
          text: 'Behind you, somebody starts to look for a very long hook.',
          go: '@after' }
      ]
    },

    wv_ys_song: {
      title: 'City Event: A New Song',
      art: 'scene_ysmund_square',
      deck: 'city_ysmund',
      text: `Children in the square are singing a song about the night the beacon nearly went out.
             One verse is about you. It is not accurate.`,
      choices: [
        { id: 'correct-them',
          title: 'Correct them',
          text: 'They listen carefully, then sing the old verse louder. You give up.',
          go: '@after' },

        { id: 'teach-a-verse',
          title: 'Teach them a better verse',
          check: { skill: 'persuasion', level: 2 },
          success: {
            text: 'By evening the whole square is singing your version. You feel **Inspired**.',
            effect: { condition: 'inspired' },
            go: '@after'
          },
          failure: { text: 'They tell you your verse does not rhyme. It does not.', go: '@after' } }
      ]
    },

    wv_ys_ice: {
      title: 'City Event: Thin Ice',
      art: 'scene_harbour',
      deck: 'city_ysmund',
      text: 'A dog has wandered out onto the harbour ice. The ice is groaning.',
      choices: [
        { id: 'go-after-it',
          title: 'Go out after it',
          check: { skill: 'survival', level: 3 },
          success: {
            text: `You crawl out flat on your belly and drag the dog back. Its owner, a fisherman,
                   presses coins into your hand. **+4 crowns.**`,
            effect: { gold: 4 },
            go: '@after'
          },
          failure: {
            text: `The ice cracks under you. You get the dog, and a soaking. You are
                   **Frostbitten**.`,
            effect: { condition: 'frostbitten' },
            go: '@after'
          } },

        { id: 'call-it-back',
          title: 'Call it back',
          text: 'It ignores you, then trots back on its own when it gets bored. Dogs.',
          go: '@after' }
      ]
    },

    wv_ys_debt: {
      title: 'City Event: An Old Friend',
      art: 'scene_sunken_quay',
      deck: 'city_ysmund',
      text: `A smuggler from the Sunken Quay falls into step beside you. "Mira says hello. Mira
             also says the roads are dangerous for people without friends."`,
      choices: [
        { id: 'buy-her-a-drink',
          title: 'Buy her a drink ({price} crowns)',
          price: 3,
          text: '"Smart," she says, and tells you which inns on the pass are safe. **+1 Quay.**',
          effect: { rep: { quay: 1 } },
          go: '@after' },

        { id: 'you-have-friends',
          title: 'Tell her you have friends',
          text: 'She looks you up and down, laughs and disappears into the crowd.',
          go: '@after' }
      ]
    },

    wv_cp_race: {
      title: 'City Event: The Sled Race',
      art: 'scene_hvitmark',
      deck: 'city_camp',
      text: `The young hunters are racing dog sleds across the plain. One of them offers you a sled
             and a grin.`,
      choices: [
        { id: 'race-them',
          title: 'Race them',
          check: { skill: 'survival', level: 3 },
          success: {
            text: 'You win by a nose and fall off at the finish. The camp roars. **+1 Rimeborn.**',
            effect: { rep: { rimeborn: 1 } },
            xp: 2,
            go: '@after'
          },
          failure: {
            text: 'The dogs take you in a large circle and bring you back to where you started.',
            go: '@after'
          } },

        { id: 'watch-and-cheer',
          title: 'Watch and cheer',
          text: 'You cheer for the smallest sled. It wins. Everyone looks at you like you knew.',
          go: '@after' }
      ]
    },

    wv_cp_aurora: {
      title: 'City Event: Lights in the Sky',
      art: 'scene_hvitmark',
      deck: 'city_camp',
      text: `An old woman points at the northern lights. "They are dancing for the dead tonight.
             Will you dance with them?"`,
      choices: [
        { id: 'dance',
          title: 'Dance',
          text: `You dance badly and happily. The old woman says your dead are proud of you. You
                 feel **Inspired**.`,
          effect: { condition: 'inspired' },
          go: '@after' },

        { id: 'decline',
          title: 'Politely decline',
          text: 'She shrugs. "Your loss. They dance better than you."',
          go: '@after' }
      ]
    },

    wv_cp_spear: {
      title: 'City Event: A Challenge',
      art: 'scene_hvitmark',
      deck: 'city_camp',
      text: `A young Rimeborn warrior plants his spear in the snow in front of you. "Outsider.
             Wrestle me."`,
      choices: [
        { id: 'wrestle-him',
          title: 'Wrestle him',
          check: { skill: 'arms', level: 3 },
          success: {
            text: `You throw him into a snowdrift. He climbs out laughing and offers you his hand.
                   **+1 Rimeborn.**`,
            effect: { rep: { rimeborn: 1 } },
            xp: 2,
            go: '@after'
          },
          failure: {
            text: 'You end up face down in the snow. He helps you up, very pleased with himself.',
            go: '@after'
          } },

        { id: 'stare-down',
          title: 'Stare him down',
          check: { skill: 'intimidation', level: 3 },
          success: { text: 'He blinks first. His friends never let him forget it.', go: '@after' },
          failure: { text: 'He keeps staring. You leave. He keeps staring.', go: '@after' } }
      ]
    },

    wv_gh_cart: {
      title: 'City Event: Runaway Cart',
      art: 'scene_greyhold',
      deck: 'city_greyhold',
      text: `A loaded ore cart breaks loose at the top of the street and comes rattling down,
             straight at a group of children.`,
      choices: [
        { id: 'stop-the-cart',
          title: 'Throw your weight against it',
          check: { skill: 'arms', level: 3 },
          success: {
            text: `The cart slams into you and stops. You will feel that tomorrow. The parents will
                   not forget it. **+5 crowns.**`,
            effect: { gold: 5, damage: 1 },
            xp: 2,
            go: '@after'
          },
          failure: {
            text: `You knock it off course, and yourself into a wall. **−3 health.** The children
                   are safe.`,
            effect: { damage: 3 },
            go: '@after'
          } },

        { id: 'shout-warning',
          title: 'Shout a warning',
          text: 'The children scatter. The cart crashes into a fence, which nobody liked anyway.',
          go: '@after' }
      ]
    },

    wv_gh_toll: {
      title: 'City Event: The Toll Keeper',
      art: 'scene_road_pass',
      deck: 'city_greyhold',
      text: `A Drakkin toll keeper holds out a scaly hand. "Road tax. Two crowns. Or a good
             reason."`,
      choices: [
        { id: 'pay-toll',
          title: 'Pay ({price} crowns)',
          price: 2,
          text: 'He bites the coins, nods and waves you on.',
          go: '@after' },

        { id: 'show-badge',
          title: 'Show him your Watch badge',
          show: 'item.watch_badge',
          text: `He reads the iron crest with one finger. "Holm," he says. "She once made me pay my
                 own toll." He steps aside, and he almost salutes.`,
          go: '@after' },

        { id: 'give-a-reason',
          title: 'Give him a good reason',
          check: { skill: 'persuasion', level: 3 },
          success: { text: 'He laughs so hard he forgets the tax.', go: '@after' },
          failure: {
            text: '"Not good enough." **−4 crowns.**',
            effect: { gold: -4 },
            go: '@after'
          } }
      ]
    },

    wv_gh_crystal: {
      title: 'City Event: Blue Light',
      art: 'scene_greyhold_mine',
      deck: 'city_greyhold',
      text: `A miner shows you a sliver of blue crystal, glowing softly in her palm. "Found it
             deep. Want it? Five crowns."`,
      choices: [
        { id: 'buy-crystal',
          title: 'Buy it ({price} crowns)',
          price: 5,
          text: 'It is warm, which crystal should not be. **+1 Spark Shard.**',
          effect: { item: 'spark_shard' },
          go: '@after' },

        { id: 'ask-where-found',
          title: 'Ask where she found it',
          check: { skill: 'lore', level: 3 },
          success: {
            text: '"In the old shaft," she whispers. "Where the knocking is."',
            effect: { flag: 'heard_knocking' },
            go: '@after'
          },
          failure: { text: '"Deep," she says, and nothing else.', go: '@after' } }
      ]
    },

    wv_sm_cat: {
      title: 'City Event: A Lost Kitten',
      art: 'scene_saltmere',
      deck: 'city_saltmere',
      text: `A Felari boy is crying on the quay. His kitten has climbed the mast of a moored ship
             and will not come down.`,
      choices: [
        { id: 'climb-after-cat',
          title: 'Climb up after it',
          check: { skill: 'stealth', level: 2 },
          success: {
            text: `You bring it down in your hood. The boy's mother gives you a bag of oranges and
                   three coins. **+3 crowns.**`,
            effect: { gold: 3 },
            go: '@after'
          },
          failure: {
            text: 'The kitten comes down by itself, using your face as a ladder.',
            effect: { damage: 1 },
            go: '@after'
          } },

        { id: 'hold-out-fish',
          title: 'Hold out a piece of fish',
          text: 'The kitten is down in three seconds. The boy looks at you as if you are a wizard.',
          go: '@after' }
      ]
    },

    wv_sm_preacher: {
      title: 'City Event: The Preacher',
      art: 'scene_saltmere',
      deck: 'city_saltmere',
      text: `A preacher on a barrel shouts that the Pale Silence is coming south. "Ysmund's beacon
             failed once! It will fail again!" People are listening.`,
      choices: [
        { id: 'tell-what-happened',
          title: 'Tell them what really happened',
          check: { skill: 'persuasion', level: 3 },
          success: {
            text: `You tell them about the night the beacon was lit again. The crowd drifts away
                   from the barrel. The preacher glares at you.`,
            xp: 2,
            go: '@after'
          },
          failure: { text: 'Nobody believes a stranger from the north.', go: '@after' } },

        { id: 'walk-on',
          title: 'Walk on',
          text: 'His voice follows you down the street.',
          go: '@after' }
      ]
    },

    wv_sm_cutpurse: {
      title: 'City Event: Quick Fingers',
      art: 'scene_saltmere',
      deck: 'city_saltmere',
      text: 'In the crowd you feel a hand slide into your coat.',
      choices: [
        { id: 'grab-wrist',
          title: 'Grab the wrist',
          check: { skill: 'stealth', level: 3, bonus: { if: 'background is thief', add: 2 } },
          success: {
            text: `A Felari girl yelps and drops your purse. You let her go with a warning and two
                   crowns. She stares at you, then grins.`,
            effect: { gold: -2 },
            go: '@after'
          },
          failure: {
            text: 'Gone. **−6 crowns.**',
            effect: { gold: -6 },
            go: '@after'
          } }
      ]
    }
  }
});
