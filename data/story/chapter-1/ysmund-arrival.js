// ARRIVAL IN YSMUND
// Act 1. You come with the last ship before the ice. Nobody is counting the days yet, until the
// light goes out on Lantern Night.

STORY({
  id: 'ysmund-arrival',
  title: 'Arrival in Ysmund',
  chapter: 1,

  // ---------- The scenes ----------
  scenes: {

    intro: {
      title: 'The Late Gull',
      art: 'scene_arrival',
      text: [
        `The ship groans through the pack ice. Behind you lies the south, warm and far away. Ahead
         lies **Ysmund**, the last harbour on the Frostsea.`,
        `High on the cliff stands the **Beacon**, the light that keeps the *Pale Silence* at sea.
         Tonight it flickers, weak as a candle in a draught. Far out on the water, a white mist
         waits.`,
        `The bosun spits over the rail. "Lantern Night in a few days. They'll light every lamp in
         town for it." He squints at the cliff. "Hope that one holds till then."`
      ],
      choices: [
        { id: 'help-with-anchor',
          title: 'Help the crew break the frozen anchor free',
          check: { skill: 'arms', level: 2, bonus: { if: 'background is sailor', add: 1 } },
          success: {
            text: `Three hard blows and the ice cracks. The bosun claps your shoulder hard enough
                   to bruise. "Tell the Watch Rurik sent you!"`,
            effect: { rep: { watch: 1 }, flag: 'rurik' },
            xp: 2,
            go: 'town'
          },
          failure: {
            text: `Your boots slip and you crack your shoulder on the rail. The sailors are kind
                   enough to laugh only a little.`,
            effect: { damage: 2 },
            go: 'town'
          } },

        { id: 'chat-with-passenger',
          title: 'Chat with the hooded passenger',
          check: { skill: 'persuasion', level: 2 },
          success: {
            text: `Her name is Lies, and she laughs at your joke. As you dock, she presses a
                   **black shell** into your hand. "Show that at the door of the Sunken Quay."`,
            effect: { item: 'black_shell', rep: { quay: 1 } },
            xp: 2,
            go: 'town'
          },
          failure: { text: 'She pulls her hood lower and moves away.', go: 'town' } },

        { id: 'study-ice-patterns',
          title: 'Study the strange patterns in the ice',
          check: { skill: 'arcana', level: 2, bonus: { if: 'race is rimeborn', add: 1 } },
          success: {
            text: `The patterns are runes, shaped by a cold that thinks. The Silence is not
                   weather. **It is looking for something.**`,
            effect: { flag: 'stilte_kennis' },
            xp: 2,
            go: 'town'
          },
          failure: {
            text: 'You stare too long. A sharp headache settles behind your eyes.',
            effect: { damage: 1 },
            go: 'town'
          } }
      ]
    },

    town: {
      title: 'Ysmund',
      art: 'scene_ysmund_square',
      event: 'city',
      // Lantern Night waits for you from day 3, but not for ever: on day 15 it begins without asking (GAME-ISSUES BAL-02).
      redirect: { if: 'day >= 15', go: 'lantern_called' },
      text: [
        `Snow drifts between crooked houses. Children string paper lanterns across the street for
         **Lantern Night**. Up on the cliff, the Beacon flickers: bright, dim, bright again.`,
        { if: 'day < 3',
          text: `Lantern Night begins on day 3. Until then, explore, help people, and get ready.` },
        { if: 'day >= 3 and day < 10',
          text: `The lanterns are strung and the cliff path is swept. The town waits for a clear night,
                 and for you. Go up when you are ready, but do not keep them waiting too long.` },
        { if: 'day >= 10 and day < 14',
          text: `People are getting restless. The paper lanterns sag with old snow. "If our guest will
                 not come," Greta says to nobody in particular, "we light them without them."` },
        { if: 'day >= 14',
          text: `Children are carrying the lanterns up the cliff path already. **Tomorrow night Lantern
                 Night begins, with you or without you.**` }
      ],
      choices: [
        { id: 'to-watchtower',
          title: 'Go to the Watchtower',
          go: 'watch_a1' },

        { id: 'to-kettle',
          title: 'Go to the Frozen Kettle',
          go: 'kettle' },

        { id: 'to-harbour',
          title: 'Go to the harbour',
          go: 'harbour' },

        { id: 'to-store',
          title: `Visit the Quartermaster's Store`,
          go: 'store_a1' },

        { id: 'to-sunken-quay',
          title: 'Find the Sunken Quay',
          go: 'quay' },

        { id: 'to-shrine',
          title: 'Walk the Icewood road to the shrine',
          cost: 1, event: 'road',
          go: 'icewood' },

        { id: 'to-lantern-night',
          title: 'Go to Lantern Night on the cliff',
          need: 'day >= 3', needText: 'Lantern Night begins on day 3',
          main: true,
          go: 'lantern1' }
      ]
    },

    watch_a1: {
      title: 'The Watchtower',
      art: 'scene_watchtower',
      text: [
        [
          `**Commander Hedda Holm** is shouting at a clerk about lamp oil. She stops when she sees
           you.`,
          { if: 'flag.rurik',
            text: `"Rurik's friend. Good. I need hands."`,
            else: `"If you're lost, the inn is down the hill."` }
        ],
        `"The Beacon is failing and nobody can tell me why. Lantern Night is in days, and I have
         wolves on the Icewood road eating my supply sleds."`
      ],
      choices: [
        { id: 'ask-beacon-failing',
          title: 'Ask why the Beacon is failing',
          once: 'wa_beacon',
          check: { skill: 'lore', level: 3, bonus: { if: 'class is mage', add: 1 } },
          success: {
            text: `You climb with her to the lamp-room. The Sparkstone still glows, but faintly, as
                   if something were drinking its light from far away. "Forty years ago it did this
                   too," Hedda says quietly. "The Year of No Bells."`,
            effect: { flag: 'stilte_kennis' },
            xp: 2,
            go: 'watch_a1'
          },
          failure: { text: `"If I knew, I wouldn't be shouting about lamp oil."`, go: 'watch_a1' } },

        { id: 'back-to-town',
          title: 'Back into town',
          go: 'town' }
      ]
    },

    store_a1: {
      title: `The Quartermaster's Store`,
      art: 'scene_quartermaster',
      text: `Barrels, sacks and lamp oil, all in neat rows. Quartermaster **Jorik Flint** counts
             them twice and smiles too much. His nose is red, and not only from the cold.`,
      choices: [
        { id: 'buy', shop: 'jorik' },

        { id: 'chat-jorik',
          title: 'Chat with Jorik',
          once: 'sa_chat',
          check: { skill: 'persuasion', level: 2 },
          success: {
            text: `After his third "between you and me", he admits he dreams of the south.
                   "Saltmere. Sun on the water. A man could be someone there." He laughs nervously.
                   "Someday."`,
            effect: { flag: 'jorik_dream' },
            xp: 1,
            go: 'store_a1'
          },
          failure: { text: 'He talks a great deal and says absolutely nothing.', go: 'store_a1' } },

        { id: 'back-to-town',
          title: 'Back into town',
          go: 'town' }
      ]
    },

    mira_a1: {
      title: 'Mira Saltfinger',
      art: 'scene_sunken_quay',
      text: [
        [
          'Mira sits on a throne of barrels, smiling like a knife.',
          { if: 'flag.met_mira',
            text: `"Back again, love? Careful, people will think we're friends."`,
            else: '"A new face. Lovely. What are you after, love?"' }
        ],
        [
          'In the corner,',
          { if: 'flag.met_lies or item.black_shell',
            text: 'Lies, the woman from the ship,',
            else: 'a young hooded woman' },
          `is scrubbing tankards with the face of someone who very much does not want to be
           scrubbing tankards.`
        ]
      ],
      choices: [
        { id: 'leave',
          title: 'Leave the Quay',
          effect: { flag: 'met_mira' },
          go: 'town' }
      ]
    },

    shrine_a1: {
      title: 'The Ice Shrine',
      art: 'scene_ice_shrine',
      text: `In a cave of blue ice burns a single candle. **Seer Ottelien** does not look up. "You
             came early," she says. "Good. Most come late."`,
      choices: [
        { id: 'ask-beacon-failing',
          title: 'Ask her about the failing Beacon',
          once: 'sa_beacon',
          text: `"Something is pulling on its light. Something old." She closes her eyes. "When the
                 light fails, come back. Not before. I cannot teach a hand that has not yet been
                 burned."`,
          effect: { flag: 'stilte_kennis' },
          xp: 1,
          go: 'shrine_a1' },

        { id: 'back-to-ysmund',
          title: 'Return to Ysmund',
          go: 'town' }
      ]
    },

    // Day 15: the town would not wait any longer.
    lantern_called: {
      title: 'The Lanterns Are Lit',
      art: { if: 'picture.scene_lanterns_lit', art: 'scene_lanterns_lit', else: 'scene_ysmund_square' },
      text: [
        `At dusk the bells ring. The whole town is on the cliff path, lanterns swinging, and the
         crowd carries you with it.`,
        { if: 'flag.rurik',
          text: `Rurik finds you halfway up. "There you are. They started without asking anyone," he
                 says. "Come on. Nobody misses Lantern Night."`,
          else: `A Watchman holds his lantern up to your face and grins. "Thought you'd miss it? Nobody
                 misses Lantern Night."` }
      ],
      choices: [
        { id: 'go-up',
          title: 'Go up to the cliff',
          main: true,
          go: 'lantern1' }
      ]
    },

    lantern1: {
      title: 'Lantern Night',
      art: 'scene_lantern_night',
      text: [
        `The whole town climbs the cliff path with paper lanterns: red, gold, blue. Children run
         between the legs of the grown-ups. Greta sells mulled wine from a barrel. Hedda stands by
         the Beacon door, arms crossed, scanning the crowd.`,
        'Above it all, the Beacon flickers.'
      ],
      choices: [
        { id: 'watch-the-crowd',
          title: 'Watch the crowd',
          check: { skill: 'lore', level: 3, bonus: { if: 'flag.jorik_dream', add: 1 } },
          success: {
            text: `Everyone is looking up at the lanterns. Everyone except one man, slipping round
                   the back of the Beacon with a dark lantern and a sack. Red nose. Watch boots.
                   **Jorik Flint.**`,
            effect: { flag: ['saw_jorik', 'suspect_jorik'] },
            xp: 2,
            go: 'lantern2'
          },
          failure: {
            text: 'So many faces, so many lanterns. You lose yourself in the light.',
            go: 'lantern2'
          } },

        { id: 'join-the-dancing',
          title: 'Join the dancing',
          text: `For one hour, nobody thinks about the mist. You dance with a fisherman, a guard
                 and, briefly, a very determined goat. You feel **Inspired**.`,
          effect: { condition: 'inspired' },
          go: 'lantern2' },

        { id: 'drink-with-greta',
          title: 'Drink mulled wine with Greta',
          text: `"Don't get used to it," she says, and pours you a second cup.`,
          effect: { health: 'full' },
          go: 'lantern2' }
      ]
    },

    lantern2: {
      title: 'The Light Goes Out',
      art: 'scene_beacon_dark',
      enter: { act: 2, nights: 0, cityEvent: false },
      text: [
        `At midnight the bells ring and every lantern is raised at once. And at that very moment,
         the Beacon **goes dark**.`,
        `Silence. Then screaming. Far out on the Frostsea, a white wall of mist begins, slowly, to
         move towards the shore.`,
        [
          'Hedda bursts out of the Beacon door. "The Sparkstone is **gone**! Somebody took it!"',
          { if: 'flag.saw_jorik', text: 'You think of Jorik, and his sack.' }
        ],
        `From now on, the nights are counted. You have **6 nights** before the Pale Silence reaches
         the harbour.`
      ],
      choices: [ { id: 'continue', title: 'Continue', go: 'square' } ]
    }
  }
});
