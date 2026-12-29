// EVENTS AROUND YSMUND
// Chapter 1. City events are drawn when a new day begins in town, road events when you travel. Each
// one comes once. '@after' is the place where you were going.

STORY({
  id: 'ysmund-events',
  title: 'Events around Ysmund',
  chapter: 1,

  // ---------- Fights ----------
  fights: {
    hollowed_one: { enemies: ['hollowed'], win: { go: '@after' } },
    road_wolves: { enemies: ['frost_wolf', 'frost_wolf'], win: { go: '@after' } }
  },

  scenes: {

    // ---------- In the city ----------

    ev_drunk_guard: {
      title: 'City Event: A Loose Tongue',
      art: 'scene_ysmund_square',
      deck: 'city',
      text: [
        `A young Watch guard is propped against a wall, singing to a lamppost. He waves at you.
         "Friend! Have a drink! Everyone's rich tonight!"`
      ],
      choices: [
        { id: 'buy-a-drink',
          title: 'Buy him another and listen ({price} crowns)',
          price: 3,
          text: {
            if: 'act is 1',
            text: `"The quartermaster, see, he says soon he'll never see snow again. Ha! Never see
                   snow! In Ysmund!" He laughs until he falls over.`,
            else: `"Old Flint's been buying rounds all week. Paid in good southern silver. Where's
                   a quartermaster get southern silver, eh?"`
          },
          effect: { if: 'act is 1', flag: 'jorik_dream', else: { flag: 'suspect_jorik' } },
          xp: 1,
          go: '@after' },

        { id: 'help-home',
          title: 'Help him home before Hedda sees him',
          text: `You haul him to the barracks and tuck him into a bunk. Tomorrow he will be very
                 grateful, and very quiet about it.`,
          effect: { rep: { watch: 1 } },
          xp: 1,
          go: '@after' }
      ]
    },

    ev_snowball: {
      title: 'City Event: Ambush',
      art: 'scene_ysmund_square',
      deck: 'city',
      text: [
        `A snowball hits the back of your head. Then another. A gang of children shrieks with
         delight behind a sled.`
      ],
      choices: [
        { id: 'declare-war',
          title: 'Declare war',
          check: { skill: 'arms', level: 2 },
          success: {
            text: `You fight valiantly, lose gloriously, and walk away soaked and grinning. You
                   feel **Inspired**.`,
            effect: { condition: 'inspired' },
            go: '@after'
          },
          failure: {
            text: `You are utterly defeated by a girl of six with a terrifying arm. Still, it was
                   fun.`,
            go: '@after'
          } },

        { id: 'ignore-them',
          title: 'Ignore them with great dignity',
          text: `You walk on with great dignity. A third snowball hits you with even greater
                 accuracy.`,
          go: '@after' }
      ]
    },

    ev_pickpocket: {
      title: 'City Event: A Light Touch',
      art: 'scene_ysmund_square',
      deck: 'city',
      text: [
        `Someone bumps into you in the crowd. "Sorry, sorry!" A small figure hurries away. Your
         purse feels lighter.`
      ],
      choices: [
        { id: 'grab-thief',
          title: 'Grab them',
          check: { skill: 'stealth', level: 3, bonus: { if: 'background is thief', add: 2 } },
          success: {
            text: `You catch a skinny boy by the collar. He hands back your coins, and a bit extra
                   by mistake. You let him go. **+3 crowns.**`,
            effect: { gold: 3 },
            go: '@after'
          },
          failure: {
            text: 'Gone, like smoke. **−6 crowns.**',
            effect: { gold: -6 },
            go: '@after'
          } },

        { id: 'shout-for-watch',
          title: 'Shout for the Watch',
          text: `A guard catches the boy at the corner. Your coins come back, minus a "finder's
                 fee".`,
          effect: { gold: -2, rep: { watch: 1 } },
          go: '@after' }
      ]
    },

    ev_peddler: {
      title: 'City Event: The Felari Peddler',
      art: 'scene_ysmund_square',
      deck: 'city',
      text: [
        `A Felari peddler with a tray of curiosities purrs at you. "Charms, cures, and a cure for
         charms. All honest. Mostly."`
      ],
      choices: [
        { id: 'buy-healing-draught',
          title: 'Buy a healing draught ({price} crowns)',
          price: 6,
          text: '"Cheaper than the quartermaster, and twice as red." **+1 Healing Draught.**',
          effect: { item: 'healing_draught' },
          go: '@after' },

        { id: 'buy-lucky-charm',
          title: 'Buy a lucky charm ({price} crowns)',
          price: 10,
          need: 'blessings < 3',
          needText: {
            if: 'gold < 10',
            text: 'Needs 10 crowns',
            else: 'Your deck holds no more Blessings'
          },
          text: `A tiny copper cat on a string. Silly. But when you hold it, you feel lucky. A
                 **Blessing** card joins your deck.`,
          effect: { card: 'blessing' },
          go: '@after' },

        { id: 'haggle-for-fun',
          title: 'Haggle just for fun',
          check: { skill: 'persuasion', level: 3 },
          success: {
            text: `After a delightful battle of wits, she gives you a draught for nothing, "for the
                   entertainment".`,
            effect: { item: 'healing_draught' },
            go: '@after'
          },
          failure: {
            text: 'She out-haggles you so thoroughly you end up buying a spoon. **−2 crowns.**',
            effect: { gold: -2 },
            go: '@after'
          } }
      ]
    },

    ev_bell: {
      title: 'City Event: The Bell',
      art: 'scene_ysmund_square',
      deck: 'city',
      text: [
        `In the middle of the night, the old harbour bell rings. Once. Twice. There is nobody in
         the bell tower.`
      ],
      choices: [
        { id: 'investigate-tower',
          title: 'Investigate the tower',
          check: { skill: 'arcana', level: 3, bonus: { if: 'race is rimeborn', add: 1 } },
          success: {
            text: `Frost on the bell rope, in a spiral. A rune. The same shapes you saw in the ice.
                   Something out on the water rang it, from very far away. **The Silence is
                   reaching.**`,
            effect: { flag: 'stilte_kennis' },
            xp: 2,
            go: '@after'
          },
          failure: {
            text: 'Just a bell and a draught, you tell yourself. You do not sleep well.',
            effect: { condition: 'exhausted' },
            go: '@after'
          } },

        { id: 'back-to-sleep',
          title: 'Pull the blanket over your head',
          text: `The bell stops after the ninth ring. In the morning, nobody wants to talk about
                 it.`,
          go: '@after' }
      ]
    },

    ev_frozen_well: {
      title: 'City Event: The Frozen Well',
      art: 'scene_ysmund_square',
      deck: 'city',
      text: [
        `A queue of grumbling townsfolk with buckets stands at the well. It has frozen solid
         overnight.`
      ],
      choices: [
        { id: 'break-the-ice',
          title: 'Break the ice',
          check: { skill: 'arms', level: 3 },
          success: {
            text: 'Four blows with a borrowed pick. A cheer goes up. Someone gives you a hot bun.',
            effect: { rep: { watch: 1 } },
            xp: 1,
            go: '@after'
          },
          failure: {
            text: 'The pick bounces back and nearly takes your eye out. The queue groans.',
            go: '@after'
          } },

        { id: 'melt-the-ice',
          title: 'Melt it with fire or a rune',
          need: 'skill.arcana >= 1 or item.firepot', needText: 'Needs Arcana or a firepot',
          text: `Steam hisses up. The well gurgles back to life. The baker's wife kisses you on
                 both cheeks.`,
          effect: [ { rep: { watch: 1 } }, { if: 'skill.arcana < 1', item: { firepot: -1 } } ],
          xp: 2,
          go: '@after' },

        { id: 'walk-on',
          title: 'Not your problem',
          go: '@after' }
      ]
    },

    ev_hearth_priest: {
      title: 'City Event: The Hearth Priest',
      art: 'scene_frozen_kettle',
      deck: 'city',
      text: [
        `A priest of the Hearthmother rattles a tin cup. "For the eternal flame, friend. Even a
         copper keeps it burning."`
      ],
      choices: [
        { id: 'give-crowns',
          title: 'Give {price} crowns',
          price: 5,
          text: `He blesses you with a warm thumb on the forehead. It smells of soot and honey. A
                 **Blessing** card joins your deck.`,
          effect: { card: 'blessing' },
          go: '@after' },

        { id: 'ask-hearthmother',
          title: 'Ask about the Hearthmother',
          check: { skill: 'lore', level: 2 },
          success: {
            text: `"She keeps the fire in every home. And the Beacon? That fire is older than her,
                   they say. Older than us."`,
            effect: { flag: 'stilte_kennis' },
            xp: 1,
            go: '@after'
          },
          failure: { text: 'He talks about the Hearthmother for a very long time.', go: '@after' } },

        { id: 'walk-on',
          title: 'Walk on',
          go: '@after' }
      ]
    },

    ev_brawl: {
      title: 'City Event: Fists Outside the Kettle',
      art: 'scene_frozen_kettle',
      deck: 'city',
      text: [
        `Two sailors are trying to knock each other's teeth out in the snow. A crowd is already
         taking bets.`
      ],
      choices: [
        { id: 'break-it-up',
          title: 'Break it up',
          check: { skill: 'intimidation', level: 3, bonus: { if: 'race is drakkin', add: 1 } },
          success: {
            text: 'One bellow and they freeze. Both of them apologise. To you, oddly.',
            effect: { rep: { watch: 1 } },
            xp: 1,
            go: '@after'
          },
          failure: {
            text: `Somebody's elbow finds your nose. **−2 health.**`,
            effect: { damage: 2 },
            go: '@after'
          } },

        { id: 'bet-on-smaller',
          title: 'Bet on the smaller one (5 crowns)',
          need: 'gold >= 5', needText: 'Needs 5 crowns',
          check: { skill: 'lore', level: 3 },
          success: {
            text: `You noticed the big one favours his left leg. The small one wins. **+10
                   crowns.**`,
            effect: { gold: 5 },
            go: '@after'
          },
          failure: {
            text: 'The big one sits on the small one. Match over. **−5 crowns.**',
            effect: { gold: -5 },
            go: '@after'
          } }
      ]
    },

    ev_oskar: {
      title: 'City Event: A Father Asks',
      art: 'scene_harbour',
      deck: 'city', starts: true,
      when: 'quest.q_ilvi is not started',
      text: [
        `A fisherman grabs your sleeve, eyes red. "Please. My girl, Ilvi. Ten years old. She walked
         off towards the Icewood two days ago, talking about candles in the ice. The Watch says
         she'll turn up. She hasn't."`
      ],
      choices: [
        { id: 'promise-to-look',
          title: 'Promise to look for her',
          text: `Oskar grips your hand with both of his. **New task.** Candles in the ice... the
                 Seer's shrine, perhaps?`,
          effect: { quest: { q_ilvi: 'active' } },
          go: '@after' },

        { id: 'cannot-help',
          title: 'Tell him you cannot help right now',
          text: 'He nods, and lets go. You feel his eyes on your back all the way down the street.',
          effect: { deck: { city: 'ev_oskar' } },
          go: '@after' }
      ]
    },

    ev_fishwife: {
      title: 'City Event: "Thief!"',
      art: 'scene_harbour',
      deck: 'city',
      text: [
        `A fishwife has a Rimeborn boy by the ear. "Stole a herring! I saw him!" It is a long ear,
         and a good handle. The boy says nothing. The frost on his cheeks has gone dull with
         fright, and his hands are empty.`
      ],
      choices: [
        { id: 'speak-up-for-boy',
          title: 'Speak up for the boy',
          check: { skill: 'persuasion', level: 3, bonus: { if: 'race is rimeborn', add: 2 } },
          success: {
            text: `You point out the herring is still in her own basket, under the others. She lets
                   go, red-faced. The boy vanishes, but you saw him nod.`,
            effect: { rep: { rimeborn: 1 } },
            xp: 1,
            go: '@after'
          },
          failure: {
            text: '"Mind your own business!" A guard drags the boy off. Nobody looks happy.',
            go: '@after'
          } },

        { id: 'pay-for-herring',
          title: 'Pay for the herring ({price} crown)',
          needText: 'Needs 1 crown',
          price: 1,
          text: `She takes the coin and lets go. The boy stares at you, then runs. Later, a carved
                 bone seal is left on your windowsill.`,
          effect: { rep: { rimeborn: 1 } },
          go: '@after' },

        { id: 'stay-out',
          title: 'Stay out of it',
          go: '@after' }
      ]
    },

    ev_lantern_maker: {
      title: 'City Event: The Lantern Maker',
      art: 'scene_ysmund_square',
      deck: 'city',
      text: {
        if: 'act is 1',
        text: `An old man is folding paper lanterns for Lantern Night, hundreds of them, with hands
               that shake. "Help an old fool? My eyes aren't what they were."`,
        else: `The old lantern maker sits among unlit paper lanterns. "Nobody wants them now. Not
               with the mist coming." He holds one up to you. "Take one. For luck."`
      },
      choices: [
        { id: 'fold-lanterns',
          title: { if: 'act is 1', text: 'Help him fold lanterns', else: 'Take the lantern' },
          text: {
            if: 'act is 1',
            text: `You fold until your fingers ache. He gives you the last one, painted with a
                   little gull. You feel **Inspired**.`,
            else: `You carry the paper lantern through the grey streets. People look up when they
                   see it. You feel **Inspired**.`
          },
          effect: { condition: 'inspired' },
          xp: 1,
          go: '@after' },

        { id: 'walk-on',
          title: 'Walk on',
          go: '@after' }
      ]
    },

    ev_storm: {
      title: 'City Event: Blizzard',
      art: 'scene_pale_silence',
      deck: 'city',
      text: [
        `A blizzard roars in off the sea. Shutters bang. Someone's roof is coming loose with a
         horrible groan.`
      ],
      choices: [
        { id: 'nail-roofs',
          title: 'Help nail the roofs down',
          check: { skill: 'survival', level: 3 },
          success: {
            text: `You work all night beside the townsfolk. By dawn, every roof still stands.
                   People remember that.`,
            effect: { rep: { watch: 2 } },
            xp: 2,
            go: '@after'
          },
          failure: {
            text: 'A slate cracks against your shoulder. **Wounded.**',
            effect: { condition: 'wounded' },
            go: '@after'
          } },

        { id: 'stay-inside',
          title: 'Stay inside by the fire',
          text: 'You sit it out with a mug of something hot. Not every night needs a hero.',
          effect: { health: 3 },
          go: '@after' }
      ]
    },

    ev_hollowed_edge: {
      title: 'City Event: A Pale Figure',
      art: 'scene_pale_silence',
      deck: 'city',
      when: 'act is 2',
      text: [
        `At the edge of town, where the mist has crept up the road, a figure stands very still. A
         man, once. Frost on his eyelashes. He is humming, without breath.`
      ],
      choices: [
        { id: 'face-him',
          title: 'Face him',
          fight: 'hollowed_one' },

        { id: 'warn-watch',
          title: 'Warn the Watch',
          text: `Hedda sends three guards with torches. The figure is gone when they arrive.
                 "Good," she says. "Good that you came to me."`,
          effect: { rep: { watch: 1 } },
          go: '@after' }
      ]
    },

    ev_whispers: {
      title: 'City Event: Whispers at the Kettle',
      art: 'scene_frozen_kettle',
      deck: 'city',
      text: [
        `Two old fishermen at the next table are arguing in low voices. "My grandmother said the
         Beacons were built to keep something *in*, not out."`
      ],
      choices: [
        { id: 'join-in',
          title: 'Join the conversation',
          check: { skill: 'persuasion', level: 2 },
          success: {
            text: `"Aye. Something under the sea. Something that sleeps." The other one snorts.
                   "Your grandmother also said fish could sing." But nobody laughs.`,
            effect: { flag: 'ysa_hint' },
            xp: 1,
            go: '@after'
          },
          failure: { text: 'They clam up the moment you sit down.', go: '@after' } },

        { id: 'mind-your-business',
          title: 'Mind your own business',
          go: '@after' }
      ]
    },

    // ---------- On the road ----------

    ev_tracks: {
      title: 'Road Event: Strange Tracks',
      art: 'scene_icewood',
      deck: 'road',
      text: [
        `Tracks cross your path: three-toed, as big as a dinner plate, leading off towards a frozen
         stream.`
      ],
      choices: [
        { id: 'follow-tracks',
          title: 'Follow them',
          check: { skill: 'survival', level: 3, bonus: { if: 'learned.tracker', add: 1 } },
          success: {
            text: `They lead to an old den, long empty. Among the bones lie pale crystals that
                   glitter like frost. A trader would pay for these. **+12 crowns** worth.`,
            effect: { gold: 12 },
            xp: 2,
            go: '@after'
          },
          failure: {
            text: 'The tracks vanish under fresh snow, and so does your afternoon.',
            go: '@after'
          } },

        { id: 'keep-to-road',
          title: 'Keep to the road',
          go: '@after' }
      ]
    },

    ev_snared_hunter: {
      title: 'Road Event: The Snare',
      art: 'scene_icewood',
      deck: 'road',
      text: [
        `A Rimeborn hunter hangs upside down from a tree, one ankle caught in a poacher's snare. A
         sack of fresh catch lies in the snow below him.`
      ],
      choices: [
        { id: 'cut-him-down',
          title: 'Cut him down',
          text: `He lands in the snow, dusts himself off, and bows formally. "Hvitmark will hear of
                 this." He leaves you a hare.`,
          effect: { rep: { rimeborn: 2 }, health: 2 },
          xp: 2,
          go: '@after' },

        { id: 'take-the-sack',
          title: 'Take the sack and walk on',
          text: `He shouts after you in a language that sounds like breaking ice. **+8 crowns** of
                 catch. A **Curse** card joins your deck.`,
          effect: { gold: 8, rep: { rimeborn: -2 }, card: 'curse' },
          go: '@after' }
      ]
    },

    ev_cold_snap: {
      title: 'Road Event: Cold Snap',
      art: 'scene_icewood',
      deck: 'road',
      text: [
        `The wind turns. Within minutes the cold is so sharp it hurts to breathe. Your fingers stop
         listening.`
      ],
      choices: [
        { id: 'build-shelter',
          title: 'Build a shelter and wait it out',
          check: { skill: 'survival', level: 3 },
          success: {
            text: 'A snow wall, a small fire, a long wait. You come out stiff, but whole.',
            xp: 1,
            go: '@after'
          },
          failure: {
            text: 'Your shelter collapses. **Frostbitten.**',
            effect: { condition: 'frostbitten' },
            go: '@after'
          } },

        { id: 'push-on',
          title: 'Push on through',
          text: `You grit your teeth and walk. You arrive, but your hands are white.
                 **Frostbitten.**`,
          effect: { condition: 'frostbitten' },
          go: '@after' }
      ]
    },

    ev_shadowing_wolves: {
      title: 'Road Event: Followed',
      art: 'scene_icewood',
      deck: 'road',
      text: [
        'Grey shapes keep pace with you between the trees. Two frost wolves, patient as death.'
      ],
      choices: [
        { id: 'throw-food',
          title: 'Throw them food from your pack',
          needText: 'Needs 3 crowns of food',
          price: 3,
          text: 'You toss dried fish into the snow. They take it and fall back. Cheap at the price.',
          go: '@after' },

        { id: 'calm-wolves',
          title: 'Calm them',
          need: 'learned.calm_the_wild or class is ranger', needText: 'Rangers only',
          text: `You crouch, slow your breath, and look away. They sniff the air, then trot off
                 into the forest.`,
          xp: 2,
          go: '@after' },

        { id: 'turn-and-fight',
          title: 'Turn and fight',
          fight: 'road_wolves' }
      ]
    },

    ev_roadside_shrine: {
      title: 'Road Event: A Roadside Shrine',
      art: 'scene_icewood',
      deck: 'road',
      text: [
        `A little Hearth shrine stands by the road: a stone niche, a candle stub, a bowl of offered
         coins frozen to the bottom.`
      ],
      choices: [
        { id: 'light-candle',
          title: 'Light the candle and pray',
          text: `The flame takes on the first try, which feels like an answer. A **Blessing** card
                 joins your deck.`,
          effect: { card: 'blessing' },
          go: '@after' },

        { id: 'pry-coins',
          title: 'Pry the coins loose',
          check: { skill: 'craft', level: 2 },
          success: {
            text: `**+6 crowns.** It feels like someone is watching. A **Curse** card joins your
                   deck.`,
            effect: { gold: 6, card: 'curse' },
            go: '@after'
          },
          failure: {
            text: 'The coins will not budge. Perhaps that is for the best.',
            go: '@after'
          } },

        { id: 'walk-on',
          title: 'Walk on',
          go: '@after' }
      ]
    },

    ev_lost_merchant: {
      title: 'Road Event: The Lost Merchant',
      art: 'scene_icewood',
      deck: 'road',
      text: [
        `A Felari merchant sits on her trunk in the snow, tail wrapped round her feet. "I have
         walked in a circle three times. Please tell me you know the way."`
      ],
      choices: [
        { id: 'guide-to-road',
          title: 'Guide her to the road',
          check: { skill: 'lore', level: 2 },
          success: {
            text: `You get her back on the road. She presses a coin purse into your hand. "From one
                   wanderer to another." **+10 crowns.**`,
            effect: { gold: 10 },
            xp: 2,
            go: '@after'
          },
          failure: {
            text: `You get you both lost, then found again. She thanks you anyway, a little
                   stiffly.`,
            go: '@after'
          } },

        { id: 'demand-payment',
          title: 'Demand payment first',
          check: { skill: 'intimidation', level: 3 },
          success: {
            text: 'She pays, ears flat. **+15 crowns.** Merchants talk. Word will spread.',
            effect: { gold: 15, rep: { quay: 1, watch: -1 } },
            go: '@after'
          },
          failure: {
            text: 'She hisses and walks off. In the right direction, annoyingly.',
            go: '@after'
          } }
      ]
    },

    ev_cracking_ice: {
      title: 'Road Event: Thin Ice',
      art: 'scene_pale_silence',
      deck: 'road',
      text: [
        `The path crosses a frozen stream. Halfway over, the ice begins to sing: a high, thin
         crackle spreading out from your feet.`
      ],
      choices: [
        { id: 'run-for-it',
          title: 'Run for it',
          check: { skill: 'arms', level: 3 },
          success: { text: 'You make the far bank as the ice gives way behind you.', go: '@after' },
          failure: {
            text: 'One leg goes through. Freezing water to the thigh. **Frostbitten.**',
            effect: { condition: 'frostbitten' },
            go: '@after'
          } },

        { id: 'lie-flat',
          title: 'Lie flat and crawl',
          check: { skill: 'survival', level: 2 },
          success: { text: 'Slow, wet, undignified, safe.', go: '@after' },
          failure: {
            text: 'Slow, wet, undignified, and you still go through. **−2 health.**',
            effect: { damage: 2 },
            go: '@after'
          } }
      ]
    },

    ev_aurora: {
      title: 'Road Event: Northern Lights',
      art: 'scene_hvitmark',
      deck: 'road',
      text: [
        `Night falls early, and the sky begins to burn green and violet. The whole world goes quiet
         to watch.`
      ],
      choices: [
        { id: 'read-the-lights',
          title: 'Read the lights like the Rimeborn do',
          check: { skill: 'lore', level: 3, bonus: { if: 'race is rimeborn', add: 2 } },
          success: {
            text: `The lights move like breath. Like something asleep, far below the sea, dreaming
                   of warmth. You feel **Inspired**, and uneasy.`,
            effect: { condition: 'inspired', flag: 'ysa_hint' },
            xp: 2,
            go: '@after'
          },
          failure: { text: 'Pretty. Very pretty. That is all.', go: '@after' } },

        { id: 'just-watch',
          title: 'Just watch',
          text: 'For a while, nothing else matters. You walk on lighter. **+3 health.**',
          effect: { health: 3 },
          go: '@after' }
      ]
    },

    ev_hollowed_road: {
      title: 'Road Event: In the Mist',
      art: 'scene_pale_silence',
      deck: 'road',
      when: 'act is 2',
      text: [
        `Mist rolls across the road. Out of it walks a woman in a fisherman's coat, frost on her
         face, eyes like milk. She does not see you yet.`
      ],
      choices: [
        { id: 'let-her-pass',
          title: 'Let her pass',
          check: { skill: 'stealth', level: 3 },
          success: {
            text: 'She walks by, humming, close enough to touch. Then she is gone into the white.',
            xp: 1,
            go: '@after'
          },
          failure: { text: 'She stops humming. Her head turns.', fight: 'hollowed_one' } },

        { id: 'attack-first',
          title: 'Attack first',
          fight: 'hollowed_one' }
      ]
    },

    ev_raven: {
      title: 'Road Event: The Raven',
      art: 'scene_icewood',
      deck: 'road',
      text: [
        `A raven lands on a branch beside you and says, quite clearly, "Shiny." It is staring at
         your coin purse.`
      ],
      choices: [
        { id: 'give-coin',
          title: 'Give it a coin',
          needText: 'Needs 1 crown',
          price: 1,
          text: `It takes the coin, considers you, and drops something in return: a smooth black
                 stone with a hole through it. Lucky, surely. A **Blessing** card joins your deck.`,
          effect: { card: 'blessing' },
          go: '@after' },

        { id: 'shoo-away',
          title: 'Shoo it away',
          text: '"Rude," says the raven, and leaves.',
          go: '@after' }
      ]
    }
  }
});
