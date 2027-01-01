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

    // Craften v3, stories that teach a recipe or tell you of one (31 December). Some only bring a thing to take apart.
    wv_ct_spilled: {
      title: 'City Event: The Spilled Sack',
      art: 'scene_ysmund_square',
      deck: 'city_ysmund',
      text: `A boy in a leather apron trips on the ice and a sack of copper rivets bursts across the
             street. They roll everywhere: under carts, into the gutter, between your boots.`,
      choices: [
        { id: 'help-him',
          title: 'Help him pick them up',
          text: `It takes a while. The smith comes out to see where his boy has gone, counts the rivets
                 and grunts. "Not one missing. Come in." He shows you how he makes his short knives,
                 bone grip and all, and talks about the iron he puts on cart wheels.
                 **You learn the Quick Knife, and hear of Iron-bound Wheels.**`,
          effect: { recipe: 'quick_knife', rumour: 'iron_bound_wheels' },
          xp: 1,
          go: '@after' },

        { id: 'walk-on',
          title: 'Step over them and walk on',
          text: 'Behind you, the boy is still on his knees in the snow.',
          go: '@after' }
      ]
    },

    wv_ct_widow: {
      title: 'City Event: The Whaler\'s Widow',
      art: 'scene_harbour',
      deck: 'city_ysmund',
      text: `An old woman sits on a crate by the harbour with a book on her knees. "My husband\'s,"
             she says. "Forty years of whaling, and every supper he ever liked is in here. I need
             coal more than I need a book."`,
      choices: [
        { id: 'buy-a-page',
          title: 'Buy the page with his supper on it (5 crowns)',
          need: 'gold >= 5', needText: 'Needs 5 crowns',
          text: `She tears it out carefully and smooths it flat. Fat, barley and cod, and a note in
                 the margin: *more pepper than you think*. **You learn Whaler\'s Supper.**`,
          effect: { gold: -5, recipe: 'whalers_supper' },
          go: '@after' },

        { id: 'listen',
          title: 'Sit with her a while and listen',
          text: 'She tells you about the whales, and the cold, and him. When you leave, she is smiling.',
          effect: { condition: 'inspired' },
          go: '@after' }
      ]
    },

    wv_gh_assayer: {
      title: 'City Event: The Assayer\'s Scales',
      art: 'scene_greyhold_mine',
      deck: 'city_greyhold',
      text: `The assayer of Greyhold has ore on his scales and a queue of angry miners at his door.
             "Lead," he says to each of them. "Lead, lead, lead." He looks up at you. "Can you read
             a number? Then help me, for once."`,
      choices: [
        { id: 'help-weigh',
          title: 'Help him weigh and write',
          check: { skill: 'lore', level: 3 },
          success: {
            text: `By noon the queue is gone. The assayer pours two cups and tells you, quietly,
                   about the old alchemists who said they could turn lead into silver.
                   "Nonsense, of course. Mostly." **You hear of Transmuted Silver.**`,
            effect: { rumour: 'transmuted_silver', gold: 3 },
            xp: 1,
            go: '@after'
          },
          failure: {
            text: 'You add up a column wrong, and a miner nearly hits you for it. The assayer sighs.',
            go: '@after'
          } },

        { id: 'show-the-chain',
          title: 'Show him your chain of office',
          uses: 'diplomats_chain',
          text: `He takes you for someone from the Guild, and becomes very polite. You weigh nothing at
                 all: you sign the book, take the fee for it, and he tells you, quietly, about the
                 alchemists who turned lead into silver. **You hear of Transmuted Silver.**`,
          effect: { gold: 6, rumour: 'transmuted_silver' },
          go: '@after' },

        { id: 'leave',
          title: 'Leave him to it',
          go: '@after' }
      ]
    },

    wv_gh_belt: {
      title: 'City Event: A Miner\'s Debt',
      art: 'scene_greyhold_mine',
      deck: 'city_greyhold',
      text: `A miner with a bandaged hand holds out a leather belt with loops for vials.
             "My brother made it. I owe the company store. Four crowns and it is yours."`,
      choices: [
        { id: 'buy-the-belt',
          title: 'Buy the belt (4 crowns)',
          need: 'gold >= 4', needText: 'Needs 4 crowns',
          text: `He counts the coins twice. The belt is good work: you could take it apart and see how
                 it was done. **A Potion Belt is in your Pack.**`,
          effect: { gold: -4, item: 'potion_belt' },
          go: '@after' },

        { id: 'no',
          title: 'Shake your head',
          text: 'He tries the next stranger.',
          go: '@after' }
      ]
    },

    wv_sm_kitchen: {
      title: 'City Event: The Abbey Kitchen',
      art: 'scene_saltmere',
      deck: 'city_saltmere',
      text: `Brother Anselm runs the abbey kitchen, and today half his novices have a fever.
             "You have hands," he says. "Wash them."`,
      choices: [
        { id: 'work-a-day',
          title: 'Work a day in the kitchen',
          text: `You stir, cut, carry and salt until your back aches. At the end of the day he shows you
                 how the abbey makes its pale, sharp cheese. **You learn Abbey Cheese.**`,
          effect: { recipe: 'abbey_cheese', time: 2 },
          xp: 1,
          go: '@after' },

        { id: 'ask-about-the-cellar',
          title: 'Ask what the monks keep in the locked cellar',
          check: { skill: 'persuasion', level: 4 },
          success: {
            text: `He hesitates, then laughs. "Wine, and one bottle that is not wine. A philter.
                   They say you understand every tongue for a day." **You hear of the Philter of Tongues.**`,
            effect: { rumour: 'philter_of_tongues' },
            xp: 1,
            go: '@after'
          },
          failure: {
            text: '"Potatoes," he says, and hands you a knife.',
            go: '@after'
          } }
      ]
    },

    wv_sm_vellum: {
      title: 'City Event: Ink and Vellum',
      art: 'scene_saltmere',
      deck: 'city_saltmere',
      text: `A scribe in the abbey cloister is copying a page so faded that you cannot see any
             writing on it at all. He can. He holds a flat stone over it, with a rune cut in.`,
      choices: [
        { id: 'ask-about-the-stone',
          title: 'Ask about the stone',
          check: { skill: 'lore', level: 3 },
          success: {
            text: `"A reading rune," he says. "Any fool can cut one. Most fools cut it wrong." You ask
                   the right questions, and he shows you the right way. **You learn the Reading Rune.**`,
            effect: { recipe: 'reading_rune' },
            xp: 1,
            go: '@after'
          },
          failure: {
            text: `"A reading rune," he says, and waits. You do not know what to ask, and he goes back
                   to his work. **A rumour in your Recipe Book.**`,
            effect: { rumour: 'reading_rune' },
            go: '@after'
          } },

        { id: 'let-him-work',
          title: 'Let him work',
          go: '@after' }
      ]
    },

    wv_sm_pawn: {
      title: 'City Event: The Pawnbroker',
      art: 'scene_saltmere',
      deck: 'city_saltmere',
      text: `The pawnbroker\'s window is full of things that people did not come back for. Among the
             rings and the knives lies a disc of sea glass set in silver.`,
      choices: [
        { id: 'buy-the-stone',
          title: 'Buy the glass disc (8 crowns)',
          need: 'gold >= 8', needText: 'Needs 8 crowns',
          text: `"A seeing stone," he says. "Or so the sailor said." It is cold in your hand.
                 **A Seeing Stone is in your Pack.**`,
          effect: { gold: -8, item: 'seeing_stone' },
          go: '@after' },

        { id: 'haggle',
          title: 'Haggle',
          check: { skill: 'persuasion', level: 4 },
          success: {
            text: 'He gives in at four crowns, and looks as if he has lost a tooth. **A Seeing Stone is in your Pack.**',
            effect: { gold: -4, item: 'seeing_stone' },
            go: '@after'
          },
          failure: {
            text: 'He puts the disc back in the window, further from the glass.',
            go: '@after'
          } },

        { id: 'look-and-leave',
          title: 'Only look',
          go: '@after' }
      ]
    },

    wv_cp_bowyer: {
      title: 'City Event: The Bowyer\'s Fire',
      art: 'scene_hvitmark',
      deck: 'city_camp',
      text: `An old herder sits by the fire bending a short bow of wood and bone, testing it, bending
             it again. His grandchildren are asleep against his back.`,
      choices: [
        { id: 'sit-and-watch',
          title: 'Sit down and watch him work',
          check: { skill: 'survival', level: 3 },
          success: {
            text: `He does not talk much. He twists sinew between his palms, greases it and strings the
                   bow, then hands you the rest of the sinew. "Again," he says, until you get it right.
                   Later he tells you of the short, fierce bows of his youth.
                   **You learn Bowstring, and hear of the Recurve Bow.**`,
            effect: { recipe: 'bowstring', rumour: 'recurve_bow' },
            xp: 1,
            go: '@after'
          },
          failure: {
            text: `He twists sinew between his palms and hands you some. Yours snaps, twice. He shrugs and
                   strings his bow alone. **Two rumours in your Recipe Book.**`,
            effect: { rumour: ['bowstring', 'recurve_bow'] },
            go: '@after'
          } },

        { id: 'leave-them',
          title: 'Leave them in peace',
          go: '@after' }
      ]
    },

    wv_cp_tales: {
      title: 'City Event: The Tale-Teller',
      art: 'scene_hvitmark',
      deck: 'city_camp',
      text: `In the big tent, an old woman is telling the story of the first winter, when the sun did
             not come back. The children know it by heart and say the best lines with her.`,
      choices: [
        { id: 'listen',
          title: 'Listen to the end',
          text: `When the sun comes back in the story, everyone cheers, and so do you.
                 You walk out feeling lighter. **You are Inspired.**`,
          effect: { condition: 'inspired' },
          go: '@after' },

        { id: 'tell-one',
          title: 'Tell a story of your own',
          check: { skill: 'persuasion', level: 3 },
          success: {
            text: 'They laugh in the right places. A herder fills your cup and will not take a coin.',
            effect: { rep: { rimeborn: 1 }, condition: { well_fed: 1 } },
            xp: 1,
            go: '@after'
          },
          failure: {
            text: 'A child explains politely where your story went wrong.',
            go: '@after'
          } }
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
