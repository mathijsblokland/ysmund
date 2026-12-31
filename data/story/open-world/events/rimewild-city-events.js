// EVENTS IN THE TOWNS
// While you go about a town, something can happen, now and then. Each town has a deck of its own.

STORY({
  id: 'rimewild-city-events',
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

    wv_ct_vialcart: {
      title: 'City Event: The Vial Cart',
      art: '@town',
      deck: ['city_ysmund', 'city_greyhold', 'city_saltmere'],
      text: `A handcart full of little bottles tinkles over the stones. The man who pushes it has no
             eyebrows. "Everything here works," he says. "I do not say what for."`,
      choices: [
        { id: 'smell-one',
          title: 'Pay to smell one of them (2 crowns)',
          need: 'gold >= 2', needText: 'Needs 2 crowns',
          text: '{found}',
          effect: { gold: -2, do: 'smell-a-vial' },
          go: '@after' },

        { id: 'ask-eyebrows',
          title: 'Ask what happened to his eyebrows',
          check: { skill: 'persuasion', level: 3 },
          success: {
            text: `"Lamp oil, yellow powder and pride," he says. "It was a very good fire." He
                   draws the pot in the dirt with his heel, and rubs it out again. **A rumour in
                   your Recipe Book.**`,
            effect: { rumour: 'greater_firepot' },
            xp: 1,
            go: '@after'
          },
          failure: {
            text: '"What eyebrows?" says the man, and pushes his cart on.',
            go: '@after'
          } },

        { id: 'let-it-pass',
          title: 'Let the cart go by',
          text: 'You hear it tinkle all the way to the corner. Then a small bang. Then it tinkles on.',
          go: '@after' }
      ]
    },

    wv_ct_cookstall: {
      title: 'City Event: The Cook\'s Stall',
      art: '@town',
      deck: ['city_ysmund', 'city_greyhold', 'city_saltmere'],
      text: `Steam rolls out of a stall at the edge of the market. The cook ladles something brown
             and fragrant into a wooden bowl and holds it up. "Two crowns. You will not find it
             anywhere else."`,
      choices: [
        { id: 'taste-it',
          title: 'Pay and taste it (2 crowns)',
          need: 'gold >= 2', needText: 'Needs 2 crowns',
          text: '{found}',
          effect: { gold: -2, do: 'taste-a-dish' },
          go: '@after' },

        { id: 'ask-the-cook',
          title: 'Ask the cook what is in it',
          check: { skill: 'persuasion', level: 3 },
          success: {
            text: `The cook laughs. "Not this one. But I will tell you of a pie they make in
                   Saltmere, with pork and fat in a pastry crust." **A rumour in your Recipe Book.**`,
            effect: { rumour: 'saltmere_pie' },
            xp: 1,
            go: '@after'
          },
          failure: {
            text: '"Ask my mother," says the cook. "She has been dead for nine years."',
            go: '@after'
          } },

        { id: 'walk-on',
          title: 'Walk on',
          text: 'The smell follows you for two streets.',
          go: '@after' }
      ]
    },

    wv_cp_supper: {
      title: 'City Event: Supper with the Herders',
      art: 'scene_hvitmark',
      deck: 'city_camp',
      text: `A herding family waves you over to their fire. A pot hangs over it, and the old woman
             has already filled a bowl for you.`,
      choices: [
        { id: 'eat-with-them',
          title: 'Sit down and eat',
          text: '{found}',
          effect: { do: 'taste-a-dish', rep: { rimeborn: 1 } },
          go: '@after' },

        { id: 'thank-them',
          title: 'Thank them and move on',
          text: 'The old woman shrugs and eats your bowl herself.',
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
      title: 'City Event: The Dog Knows',
      art: 'scene_harbour',
      deck: 'city_ysmund',
      text: [
        `A dog walks out over the harbour ice, this way and that way, as if it were drunk. An old
         ice fisher watches it. "That one knows where it holds," he says. "Never put a foot wrong
         in nine winters." Far out, where she is going, the corner of a crate sticks up out of the
         ice.`
      ],
      choices: [
        { id: 'follow-the-dog',
          title: 'Follow the dog, step for step',
          check: { skill: 'survival', level: 3 },
          success: {
            text: `Left where she goes left. A jump where she jumps. You feel like a fool, and the
                   ice sings under you, and it holds. It is a crate of lamp glass, not one pane
                   broken. The dog gets half your lunch. **+5 crowns.**`,
            effect: { gold: 5 },
            xp: 1,
            go: '@after'
          },
          failure: {
            text: `You take one step of your own, a very small one, to save time. The dog looks
                   back at the hole you have made, and at you in it. You are **Frostbitten**.`,
            effect: { condition: 'frostbitten' },
            go: '@after'
          } },

        { id: 'watch-the-dog',
          title: 'Watch her from the quay',
          text: `She sniffs at the crate, sits down on it, and looks out over the sea for a while.
                 "She does that every day," says the fisher. "I think it is hers."`,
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
      title: 'City Event: A Heavier Purse',
      art: 'scene_saltmere',
      deck: 'city_saltmere',
      text: [
        `In the crowd a hand slides into your coat, and out again. You clap your own hand to your
         purse. It is not lighter. It is *heavier*. Between your coins lies a gold ring with a
         merchant's seal. At the end of the quay two House guards are looking into people's bags,
         one by one. A grey hood is walking away, not too fast.`
      ],
      choices: [
        { id: 'slip-it-back',
          title: 'Catch up, and put it back where it came from',
          check: { skill: 'stealth', level: 3, bonus: { if: 'background is thief', add: 2 } },
          success: {
            text: `The grey hood does not notice. A little later there is a shout behind you, and
                   somebody turns out her pockets, and stares at what is in them. She looks round,
                   and finds you, and bows. That evening six crowns lie on your windowsill. **+6
                   crowns, +1 Sunken Quay.**`,
            effect: { gold: 6, rep: { quay: 1 } },
            xp: 1,
            go: '@after'
          },
          failure: {
            text: `"Is this yours?" says a guard, very politely, about your own hand. It takes six
                   crowns before he believes that you found it. **−6 crowns.**`,
            effect: { gold: -6 },
            go: '@after'
          } },

        { id: 'give-to-guards',
          title: 'Walk up to the guards and hand it over',
          text: `They look at the ring, and at you, and are almost sorry that it is so simple.
                 "Which way did they go?" You point. It is not quite the right way. **+1 Saltmere
                 Merchants.**`,
          effect: { rep: { merchants: 1 } },
          go: '@after' }
      ]
    }
  }
});
