// ROAD EVENTS AROUND YSMUND
// Chapter 1. Drawn when you travel. Each one comes once. '@after' is the place where you were
// going. openWorld: the decks of the open world where it comes too, after chapter 1.

STORY({
  id: 'ysmund-road-events',
  title: 'Road events around Ysmund',
  chapter: 1,

  // ---------- Fights ----------
  fights: {
    hollowed_one: { enemies: ['hollowed'], win: { go: '@after' } },
    road_wolves: { enemies: ['frost_wolf', 'frost_wolf'], win: { go: '@after' } }
  },

  // ---------- The scenes ----------
  scenes: {

    // ---------- On the road ----------

    ev_tracks: {
      title: 'Road Event: Strange Tracks',
      art: 'scene_icewood',
      deck: 'road',
      openWorld: 'snow',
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
      openWorld: 'snow',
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
      openWorld: ['snow', 'pass'],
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
      openWorld: 'snow',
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

        { id: 'throw-your-meat',
          title: 'Throw them meat or fish from your supplies',
          uses: ['venison', 'bear_meat', 'smoked_cod', 'cod', 'pemmican'], spend: true, instead: 'throw-food',
          text: 'You toss it into the snow. They take it and fall back.',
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
      openWorld: 'road',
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
      openWorld: 'road',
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
      openWorld: 'snow',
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
      openWorld: ['snow', 'pass'],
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
      openWorld: 'road',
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
