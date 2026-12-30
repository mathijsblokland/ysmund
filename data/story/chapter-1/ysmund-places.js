// PLACES IN YSMUND
// The places that stay the same in the whole of chapter 1: the inn, the harbour, the way into the
// Sunken Quay and the Icewood road.

STORY({
  id: 'ysmund-places',
  title: 'Places in Ysmund',
  chapter: 1,

  // ---------- Fights ----------
  fights: {
    doorman: {
      enemies: ['quay_thug'],
      win: {
        go: { if: 'act is 1', go: 'mira_a1', else: 'mira' },
        effect: { rep: { quay: -1 }, flag: { quay_entry: 'fight' } }
      }
    },
    wolves: {
      enemies: ['frost_wolf', 'frost_wolf', 'frost_wolf'],
      win: {
        go: { if: 'act is 1', go: 'shrine_a1', else: 'shrine' },
        effect: { flag: ['fought_wolves', 'wolves_cleared'] }
      }
    }
  },

  // ---------- The scenes ----------
  scenes: {

    kettle: {
      title: 'The Frozen Kettle',
      art: 'scene_frozen_kettle',
      text: `It smells of wet wool and spiced ale. **Greta**, the innkeeper, polishes a mug that
             has been clean for an hour. "Mud on my floor, snow in my soup, and now you. Sit."`,
      choices: [
        { id: 'listen-to-gossip',
          title: 'Listen to the gossip',
          once: 'k_gossip',
          text: `An old fisherman leans close. "Jorik Flint, the quartermaster, is suddenly buying
                 rounds. And nobody's seen a Rimeborn in the harbour for weeks."`,
          effect: { flag: 'suspect_jorik' },
          xp: 1,
          go: 'kettle' },

        { id: 'bless-hearth',
          title: `Bless Greta's hearth flame`,
          show: 'background is acolyte',
          once: 'k_bless',
          text: `You speak the old Hearth words over the fire. Greta pretends not to care, then
                 gives you soup for free. A **Blessing** card joins your deck.`,
          effect: { card: 'blessing' },
          xp: 1,
          go: 'kettle' },

        { id: 'brew-draught',
          title: `Brew a draught on Greta's stove`,
          show: 'class is alchemist or skill.craft >= 2',
          once: 'k_brew',
          check: { skill: 'craft', level: 3 },
          success: {
            text: `Bog herbs, snowberries and a splash of Greta's worst ale. It works. **+1 Healing
                   Draught.**`,
            effect: { item: 'healing_draught' },
            go: 'kettle'
          },
          failure: {
            text: 'The pot boils over. Greta has opinions about this, loudly.',
            go: 'kettle'
          } },

        { id: 'armwrestle',
          title: 'Arm-wrestle the smith ({price} crowns)',
          cooldown: 7, limit: 3,
          bet: { first: [
            { if: 'tries.armwrestle is 1', is: 20 },
            { if: 'tries.armwrestle is 2', is: 40 },
            10
          ] },
          check: { skill: 'arms', level: 3, bonus: { if: 'race is drakkin', add: 1 } },
          success: {
            text: [
              'His arm slams onto the table. The inn roars. **+{flag.stake} crowns.**',
              { if: 'tries.armwrestle < 3',
                text: '"Again," he growls. "Double."',
                else: 'He rubs his arm. "Next week."' }
            ],
            go: 'kettle'
          },
          failure: {
            text: [
              'The smith grins and sweeps up your coins. **−{flag.stake} crowns.**',
              { if: 'tries.armwrestle < 3',
                text: '"Double or nothing?"',
                else: '"Come back next week, if your arm still works."' }
            ],
            go: 'kettle'
          } },

        { id: 'play-knucklebones',
          title: 'Play knucklebones with a smuggler and bluff',
          once: 'k_bones',
          check: { skill: 'deceit', level: 3 },
          success: {
            text: {
              if: 'item.black_shell',
              text: 'You bluff him bare. **+15 crowns.**',
              else: `He cannot pay, so he gives you a **black shell**. "That gets you into the
                     Quay."`
            },
            effect: { if: 'item.black_shell', gold: 15, else: { item: 'black_shell' } },
            go: 'kettle'
          },
          failure: {
            text: 'He sees straight through you. **−5 crowns.**',
            effect: { gold: -5 },
            go: 'kettle'
          } },

        { id: 'rest',
          title: {
            if: 'flag.free_rooms',
            text: 'Rest in your free room',
            else: 'Rent a bed and rest ({price} crowns)'
          },
          repeat: true, cost: 1,
          price: { if: 'flag.free_rooms', is: 0, else: 5 },
          text: [
            'You sleep deeply and dream of warm light. You are fully',
            { if: 'flag.slept_blessed',
              text: 'rested, and a **Blessing** card joins your deck.',
              else: 'rested.' }
          ],
          effect: [
            { flag: { slept_blessed: { if: 'blessings is 0', is: true, else: false } },
              rest: true },
            { if: 'flag.slept_blessed', card: 'blessing' }
          ],
          go: 'kettle' },

        { id: 'scrub-pots',
          title: 'Scrub pots for a bed',
          show: 'gold < 5 and not flag.free_rooms',
          repeat: true, cost: 1,
          text: `Greta hands you a brush and a tower of pans. "Bed is upstairs when I can see my
                 face in them." You sleep like the dead, and wake up fully rested.`,
          effect: { rest: true },
          go: 'kettle' },

        { id: 'buy-and-sell', shop: 'greta1' },

        { id: 'leave',
          title: 'Leave the inn',
          go: '@town' }
      ]
    },

    harbour: {
      title: 'The Harbour',
      art: 'scene_harbour',
      text: `Fishing boats lie frozen into the harbour like flies in amber. Nets hang stiff with
             ice. **Rurik** sits on an upturned barrel, mending a net with fingers the size of
             sausages.`,
      choices: [
        { id: 'unload-catch',
          title: 'Help unload a frozen catch',
          once: 'h_unload_x',
          check: { skill: 'arms', level: 2 },
          success: {
            text: 'Hard work, cold hands, and a few coins for it. **+6 crowns.**',
            effect: { gold: 6 },
            go: 'harbour'
          },
          failure: {
            text: `A frozen cod slips and hits you squarely in the face. The fishermen will be
                   telling this story for years.`,
            go: 'harbour'
          } },

        { id: 'leave',
          title: 'Leave the harbour',
          go: '@town' }
      ]
    },

    quay: {
      title: 'The Sunken Quay',
      art: 'scene_sunken_quay',
      text: {
        if: 'not flag.quay_entry',
        text: `Beneath the old pier, half swallowed by ice, lies the **Sunken Quay**: the
               smugglers' den. Green lanterns sway. A doorman the size of a wardrobe blocks the
               way.`,
        else: [
          [
            `Beneath the old pier, half swallowed by ice, lies the **Sunken Quay**: the smugglers'
             den. Green lanterns sway.`,
            { first: [
                { if: 'flag.quay_entry is shell',
                  text: `The doorman sees you coming, glances at your pocket where the black shell
                         sits, and steps aside.` },
                { if: 'flag.quay_entry is talk',
                  text: `The doorman grins and hums the first line of your rude song. "In you go,
                         shipmate."` },
                { if: 'flag.quay_entry is charm',
                  text: 'The doorman pretends not to smile when he sees you, and opens the door.' },
                { if: 'flag.quay_entry is fear',
                  text: `The doorman spots you, goes a shade paler and suddenly has somewhere else
                         to look.` },
                { if: 'flag.quay_entry is fight',
                  text: 'The doorman, still nursing his bruises, gives you a wide and sullen berth.' },
                { if: 'flag.quay_entry is sneak',
                  text: `The doorman has never seen you. The melt-hole round the back is still
                         there.` },
                'The doorman lets you pass.'
              ] }
          ]
        ]
      },
      choices: [
        { id: 'go-inside',
          title: 'Go inside',
          show: 'flag.quay_entry and not flag.quay_entry is sneak',
          go: { if: 'act is 1', go: 'mira_a1', else: 'mira' } },

        { id: 'through-the-ice',
          title: 'Slip in through the melt-hole again',
          show: 'flag.quay_entry is sneak',
          go: { if: 'act is 1', go: 'mira_a1', else: 'mira' } },

        { id: 'show-shell',
          title: 'Show the black shell', again: 'Go inside',
          show: 'not flag.quay_entry',
          need: 'item.black_shell', needText: 'Needs a black shell',
          text: 'The doorman grunts and steps aside.',
          effect: { flag: { quay_entry: 'shell' } },
          go: { if: 'act is 1', go: 'mira_a1', else: 'mira' } },

        { id: 'swap-stories',
          title: 'Swap sea stories with the doorman',
          show: 'not flag.quay_entry and not item.black_shell and background is sailor',
          text: `Turns out he sailed the Late Gull too, years ago. After two stories and a rude
                 song, he waves you in.`,
          effect: { flag: { quay_entry: 'talk' } },
          go: { if: 'act is 1', go: 'mira_a1', else: 'mira' } },

        { id: 'charm-doorman',
          title: 'Charm the doorman',
          show: 'not flag.quay_entry and not item.black_shell',
          check: { skill: 'persuasion', level: 3 },
          success: {
            text: 'He laughs despite himself and lets you through.',
            effect: { flag: { quay_entry: 'charm' } },
            go: { if: 'act is 1', go: 'mira_a1', else: 'mira' }
          },
          failure: { text: '"Nice try." He cracks his knuckles.', fight: 'doorman' } },

        { id: 'intimidate-doorman',
          title: 'Intimidate the doorman',
          show: 'not flag.quay_entry and not item.black_shell',
          check: { skill: 'intimidation', level: 3, bonus: { if: 'race is drakkin', add: 1 } },
          success: {
            text: 'He swallows and suddenly finds his boots very interesting.',
            effect: { flag: { quay_entry: 'fear' } },
            go: { if: 'act is 1', go: 'mira_a1', else: 'mira' }
          },
          failure: { text: 'He does not care for that at all.', fight: 'doorman' } },

        { id: 'sneak-in',
          title: 'Sneak in round the back',
          show: 'not flag.quay_entry and not item.black_shell',
          check: { skill: 'stealth', level: 3 },
          success: {
            text: `You slip in through a melt-hole. Inside, you hear Mira say she wears "the blue
                   stone" at her throat.`,
            effect: { flag: { mira_overheard: true, quay_entry: 'sneak' } },
            go: { if: 'act is 1', go: 'mira_a1', else: 'mira' }
          },
          failure: {
            text: 'You knock over an empty barrel. It booms through the whole quay.',
            fight: 'doorman'
          } },

        { id: 'fight-your-way-in',
          title: 'Fight your way in',
          show: 'not flag.quay_entry and not item.black_shell',
          fight: 'doorman' },

        { id: 'leave',
          title: 'Leave',
          go: '@town' }
      ]
    },

    icewood: {
      title: 'The Icewood',
      art: 'scene_icewood',
      redirect: {
        if: 'flag.wolves_cleared',
        go: { if: 'act is 1', go: 'shrine_a1', else: 'shrine' }
      },
      text: `Between frozen pines hangs a silence that is too silent. Eyes gleam between the
             trunks: **frost wolves**, three of them, thin with hunger.`,
      choices: [
        { id: 'circle-round',
          title: 'Circle round them, downwind',
          check: { skill: 'stealth', level: 3, bonus: { if: 'learned.tracker', add: 1 } },
          success: {
            text: `You keep the wind in your face. They never catch your scent. *The wolves are
                   still out there.*`,
            go: { if: 'act is 1', go: 'shrine_a1', else: 'shrine' }
          },
          failure: { text: 'A branch snaps. They charge!', fight: 'wolves' } },

        { id: 'calm-with-rune',
          title: 'Calm them with a warming rune',
          need: 'skill.arcana >= 1', needText: 'Needs Arcana 1',
          stay: true,
          check: { skill: 'arcana', level: 3 },
          success: {
            text: 'A glow of warmth. The wolves lie down and let you pass.',
            effect: { flag: 'wolves_cleared' },
            xp: 1,
            go: { if: 'act is 1', go: 'shrine_a1', else: 'shrine' }
          },
          failure: { text: 'The rune sputters. That only makes them angrier.', fight: 'wolves' } },

        { id: 'soothe-wolves',
          title: 'Soothe them like a hunter would',
          need: 'skill.survival >= 2', needText: 'Needs Survival 2',
          stay: true,
          check: { skill: 'survival', level: 3 },
          success: {
            text: `You toss them dried fish and keep your eyes low. They take the gift and melt
                   into the trees.`,
            effect: { flag: 'wolves_cleared' },
            xp: 1,
            go: { if: 'act is 1', go: 'shrine_a1', else: 'shrine' }
          },
          failure: { text: 'They want more than fish.', fight: 'wolves' } },

        { id: 'drive-off-with-fire',
          title: 'Drive them off with a burning branch',
          stay: true,
          check: { skill: 'intimidation', level: 3 },
          success: {
            text: 'They flinch back and vanish among the trees.',
            effect: { flag: 'wolves_cleared' },
            go: { if: 'act is 1', go: 'shrine_a1', else: 'shrine' }
          },
          failure: { text: 'They are too hungry to be afraid.', fight: 'wolves' } },

        { id: 'swim-under-ice',
          title: 'Slip into the stream and swim beneath the ice',
          show: 'race is frogfolk',
          text: `The water is cold enough to stop a heart. Not yours. You surface beyond the
                 wolves, grinning.`,
          xp: 1,
          go: { if: 'act is 1', go: 'shrine_a1', else: 'shrine' } },

        { id: 'draw-weapon',
          title: 'Draw your weapon',
          stay: true,
          fight: 'wolves' }
      ]
    },

    ko: {
      title: 'Awake in the Kettle',
      art: 'scene_frozen_kettle',
      enter: [
        { if: 'act is 2', nights: { add: 1 } },
        { day: { add: 1 }, do: 'knocked-out', card: 'curse' }
      ],
      text: `You wake by the hearth of the Frozen Kettle. Greta found you face-down in the snow,
             and half the Watch helped carry you in. By morning your wounds are bound. You have
             lost a night. **Full health, and what the fight did to you is gone, but the Watch
             thinks less of you (−2 Watch).** A **Brush with Death** stays with you for 3 days (−4
             maximum health, −1 on every check; nothing cures it), and a **Curse** card joins your
             deck.`,
      choices: [ { id: 'continue', title: 'Continue', go: '@town' } ]
    }
  }
});
