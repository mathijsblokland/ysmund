// THE FIRST FIRE
// Edda, the keeper of the beacon, sees a light on the old sea stack some nights. The Vael built a
// second tower there: the Drowned Spire.

STORY({
  id: 'first-fire',

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_ruin',
    title: 'The First Fire',
    type: 'Side quest',
    where: 'Ysmund · the Drowned Spire',
    glyph: 'F', colour: '#B8752A',
    text: { first: [
      { if: 'quest.q_ruin is done',
        text: 'Two fires kept the Silence away: one on the land and one on the sea. Edda knows now.' },
      { if: 'flag.spire_done',
        text: 'You found the first fire. Tell Edda, the beacon keeper. She works at night.' },
      `Edda, the beacon keeper, sees a light on the old sea stack some nights, where the Vael built
       a second tower.`
    ] },
    steps: [
      { text: 'Find out where the light on the sea is', done: 'known.ruin' },
      { text: 'Search the Drowned Spire at low tide', done: 'flag.spire_done' },
      { text: 'Tell Edda what you found, at night', done: 'quest.q_ruin is done' }
    ],
    choices: [
      { if: 'flag.spire_runes', text: 'Read the runes in the Spire', note: 'Two fires' },
      { if: 'item.keepers_lantern', text: 'Took the brass lantern', note: 'It glows gold' }
    ],
    reward: `20 crowns · the Keeper's Lantern`
  },

  // ---------- What counts as a clue ----------
  clues: [
    'spire_runes',
    'two_fires'
  ],

  // ---------- Where the story starts and comes back: additions to other scenes ----------
  addTo: {
    w_ys_beacon: {
      before: 'wait-for-night',
      choices: [
        { id: 'ask-old-logbook',
          title: 'Ask Edda about the old logbook',
          show: 'night and quest.q_ruin is not started',
          text: `"The first logbook?" She taps a cracked leather book. "When the first settlers
                 came, they found two old towers. This one, and one on a sea stack north of here:
                 the Drowned Spire. They got this one to burn. The other never would. Nobody's been
                 out there in a hundred years." She looks at you. "Something's still out there. I
                 see a light on the stack some nights. Go and look, would you?" **New task.**`,
          effect: { quest: { q_ruin: 'active' } },
          xp: 1,
          go: 'w_ys_beacon' },

        { id: 'tell-about-spire',
          title: 'Tell Edda what you found at the Drowned Spire',
          show: 'night and quest.q_ruin is active and flag.spire_done',
          text: [
            'You tell her about the runes,',
            { if: 'item.keepers_lantern',
              text: `and show her the old lantern. She holds it to the fire, and for a moment the
                     flame turns gold all the way through. "Keep it," she says. "It chose you."`,
              else: 'and the thing that guarded them.' },
            `"Two fires," she whispers. "One on the land and one on the sea. That is how they kept
             the Silence away." **+20 crowns.**`
          ],
          effect: { quest: { q_ruin: 'done' }, gold: 20, flag: 'two_fires' },
          xp: 5,
          go: 'w_ys_beacon' }
      ]
    },
    w_ys_kettle: [
      { id: 'ask-about-ruin',
        title: 'Ask about the old ruin on the sea stack',
        show: 'quest.q_ruin is active and not known.ruin',
        repeat: true, time: 1,
        check: { skill: 'lore', level: 3 },
        success: {
          text: `An old fisherman at the next table snorts. "The Drowned Spire? North along the
                 cliffs, a day's walk. You can only cross at low tide, by day." **The Drowned Spire
                 is on your map.**`,
          effect: { flag: 'ruin_known', known: 'ruin' },
          xp: 2,
          go: 'w_ys_kettle'
        },
        failure: {
          text: `Nobody here wants to talk about that place. Maybe someone who knows the water
                 would.`,
          go: 'w_ys_kettle'
        } }
    ],
    w_ys_harbour: {
      before: 'gather_ysmund',
      choices: [
        { id: 'ask-rurik-sea-light',
          title: 'Ask Rurik about the light on the sea stack',
          show: 'quest.q_ruin is active and not known.ruin',
          text: `"The Drowned Spire," he says at once. "North, a day along the cliffs. My
                 grandfather said the Vael built it, same as our beacon. And that there was a fire
                 on top once. Only go at low tide, in daylight. The sea takes the causeway at
                 night." **The Drowned Spire is on your map.**`,
          effect: { flag: 'ruin_known', known: 'ruin' },
          xp: 2,
          go: 'w_ys_harbour' }
      ]
    }
  },

  // ---------- Fights ----------
  fights: { spire_hollow: {
    enemies: ['hollowed'],
    win: { go: 'w_spire_won' }
  } },

  // ---------- The scenes ----------
  scenes: {

    w_ruin: {
      title: 'The Drowned Spire',
      art: 'scene_drowned_spire',
      town: 'ruin',
      text: [
        [
          'The stone tower rises out of the grey sea on its stack of black rock.',
          { if: 'night',
            text: 'At night the tide is high and the causeway is gone under the waves.',
            else: 'At low tide a causeway of slick stones leads out to it.' }
        ]
      ],
      choices: [
        { id: 'scout-finds-a-way',
          title: 'Let {crew.scout} find a safe way across',
          show: 'not flag.spire_done',
          need: 'not night', needText: 'Only at low tide, by day',
          crew: 'scout', repeat: true,
          check: { skill: 'survival', level: 3 },
          success: {
            text: '{crew.scout} reads the stones like a book. You cross with dry boots.',
            go: 'w_spire_in'
          },
          failure: {
            text: 'A wave catches you both. You reach the rock soaked. **−1 health.**',
            effect: { damage: 1 },
            go: 'w_spire_in'
          } },

        { id: 'cross-causeway',
          title: 'Cross the causeway',
          show: 'not flag.spire_done',
          need: 'not night', needText: 'Only at low tide, by day',
          repeat: true,
          check: { skill: 'survival', level: 3 },
          success: {
            text: 'You pick your way across the slick stones and reach the rock dry.',
            go: 'w_spire_in'
          },
          failure: {
            text: `A wave knocks you flat. You crawl the last stretch soaked and shaking. **−2
                   health**, and you are **Frostbitten**.`,
            effect: { damage: 2, condition: 'frostbitten' },
            go: 'w_spire_in'
          } },

        { id: 'cross-with-spikes',
          title: 'Cross with iron spikes on your boots',
          show: 'not flag.spire_done and item.iron_spikes',
          need: 'not night', needText: 'Only at low tide, by day',
          repeat: true,
          text: 'The spikes bite into the slick stones. You walk across as if it were a dry road.',
          go: 'w_spire_in' },

        { id: 'cook',
          title: 'Cook and craft',
          show: 'flag.spire_done',
          go: '@craft' },

        { id: 'make-camp',
          title: 'Make camp on the cliff and wait for low tide',
          show: 'night and not flag.spire_done',
          repeat: true,
          text: `You wait out the night in a hollow of the cliff, watching a faint light flicker on
                 top of the tower.`,
          effect: { time: 'next morning' },
          go: 'w_ruin' },

        { id: 'take-the-road',
          title: 'Take the road',
          go: '@map' }
      ]
    },

    w_spire_in: {
      title: 'Inside the Spire',
      art: 'scene_spire_stairs',
      text: `Stairs spiral up through the inside of the tower. The walls are carved with runes, and
             some of them still glow faintly.`,
      choices: [
        { id: 'pick-the-lock',
          title: 'Pick the lock of the rusted chest',
          show: 'not flag.spire_chest',
          need: 'item.lockpicks', needText: 'Needs Iron Lockpicks',
          repeat: true,
          check: { skill: 'stealth', level: 3, bonus: { if: 'background is thief', add: 1 } },
          success: {
            text: `The lock is old and full of salt, but it remembers how to open. Click. Inside,
                   wrapped in oilcloth, lies a small stone tablet: a rune carved into silver and
                   frost crystal, step by step. Beside it, a nugget of silver and a blue shard.
                   **New recipe: Frostward Charm. +1 Silver, +1 Frost crystal, +5 crowns.**`,
            effect: {
              flag: 'spire_chest',
              recipe: 'frostward_charm',
              material: ['silver', 'frost_crystal'],
              gold: 5
            },
            go: 'w_spire_in'
          },
          failure: {
            text: `Salt and rust. Something snaps inside the lock, and it is your pick. **−1 Iron
                   Lockpicks.**`,
            effect: { item: { lockpicks: -1 } },
            go: 'w_spire_in'
          } },

        { id: 'guardchest',
          title: 'Let {crew.guard} force the chest',
          show: 'not flag.spire_chest',
          need: 'strain.spire < 3', needText: 'Your hands and shoulders need a rest first',
          crew: 'guard', repeat: true,
          check: { skill: 'arms', level: 4 },
          success: {
            text: `{crew.guard} grunts once and the lid gives. Inside, wrapped in oilcloth, lies a
                   small stone tablet: a rune carved into silver and frost crystal, step by step.
                   Beside it, a nugget of silver and a blue shard. **New recipe: Frostward Charm.
                   +1 Silver, +1 Frost crystal, +5 crowns.**`,
            effect: {
              flag: 'spire_chest',
              recipe: 'frostward_charm',
              material: ['silver', 'frost_crystal'],
              gold: 5
            },
            go: 'w_spire_in'
          },
          failure: {
            text: `Not even a creak. You both lean on it, and something in your shoulder says no.
                   **−2 health.**`,
            effect: { damage: 2, strain: 'spire' },
            go: 'w_spire_in'
          } },

        { id: 'force-the-chest',
          title: 'Force open the rusted chest under the stairs',
          show: 'not flag.spire_chest',
          need: 'strain.spire < 3', needText: 'Your hands and shoulders need a rest first',
          repeat: true,
          check: { skill: 'arms', level: 4 },
          success: {
            text: `Inside, wrapped in oilcloth, lies a small stone tablet: a rune carved into
                   silver and frost crystal, step by step. Beside it, a nugget of silver and a blue
                   shard. **New recipe: Frostward Charm. +1 Silver, +1 Frost crystal, +5 crowns.**`,
            effect: {
              flag: 'spire_chest',
              recipe: 'frostward_charm',
              material: ['silver', 'frost_crystal'],
              gold: 5
            },
            go: 'w_spire_in'
          },
          failure: {
            text: [
              'The lid will not move, and your fingers will not forget it. **−2 health.**',
              { if: 'strain.spire >= 2',
                text: 'Your hands are shaking. You need to rest before you try again.' }
            ],
            effect: { damage: 2, strain: 'spire' },
            go: 'w_spire_in'
          } },

        { id: 'read-the-runes',
          title: 'Read the runes',
          check: {
            skill: 'lore',
            level: 3,
            bonus: { if: 'flag.saw_charts or item.sea_chart', add: 1 }
          },
          success: {
            text: `*Two fires keep the dark: one on the land, one on the sea.* The words are old,
                   but you are sure of them.`,
            effect: { flag: 'spire_runes' },
            xp: 2,
            go: 'w_spire_top'
          },
          failure: { text: 'The runes make no sense to you. You climb on.', go: 'w_spire_top' } },

        { id: 'climb-to-top',
          title: 'Climb straight to the top',
          go: 'w_spire_top' }
      ]
    },

    w_spire_top: {
      title: 'The First Fire',
      art: 'scene_spire_top',
      text: `At the top stands a cold stone bowl. Beside it, a pale figure turns towards you: one
             of the Hollowed, frost on its clothes, guarding a small brass lantern.`,
      choices: [
        { id: 'fight-the-hollowed',
          title: 'Fight the Hollowed',
          fight: 'spire_hollow' },

        { id: 'slip-past-to-lantern',
          title: 'Slip past and take the lantern',
          check: { skill: 'stealth', level: 4 },
          success: {
            text: `You lift the lantern from under its nose. For a moment it flares gold in your
                   hand, and the Hollowed crumbles into mist.`,
            effect: { item: 'keepers_lantern', flag: 'spire_done' },
            xp: 4,
            go: 'w_spire_end'
          },
          failure: {
            text: 'Its head snaps round. Cold fingers reach for you.',
            fight: 'spire_hollow'
          } }
      ]
    },

    w_spire_won: {
      title: 'The First Fire',
      art: 'scene_spire_top',
      enter: { flag: 'spire_done', item: 'keepers_lantern' },
      text: `The Hollowed falls apart into mist. The brass lantern lies in the stone bowl. When you
             pick it up, it glows gold all the way through.`,
      choices: [ { id: 'climb-down', title: 'Climb down', go: 'w_spire_end' } ]
    },

    w_spire_end: {
      title: 'Back to Shore',
      art: 'scene_drowned_spire',
      text: [
        [
          'You cross back before the tide turns.',
          { if: 'quest.q_ruin is active',
            text: 'Edda, the beacon keeper, will want to hear about this. She works at night.' }
        ]
      ],
      choices: [ { id: 'back-to-cliff', title: 'Back to the cliff', go: 'w_ruin' } ]
    }
  }
});
