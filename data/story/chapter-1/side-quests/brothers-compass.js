// A BROTHER'S COMPASS
// Rurik's brother went down with the Grey Tern, three winters ago. His compass is still in the
// captain's cabin, and something is humming in the hold.

STORY({
  id: 'brothers-compass',
  chapter: 1,

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_compass',
    title: `A Brother's Compass`,
    type: 'Personal',
    where: 'The harbour · the Grey Tern',
    glyph: 'R', colour: '#8E3524',
    later: 'item.brass_compass',
    text: { first: [
      { if: 'quest.q_compass is done',
        text: `You gave Rurik his brother's compass. He will not forget it.` },
      { if: 'item.brass_compass', text: 'You have the compass. Bring it to Rurik at the harbour.' },
      `Rurik's brother died on the Grey Tern, wrecked on the ice. His compass is still in the
       captain's cabin.`
    ] },
    steps: [
      { text: `Search the wreck of the Grey Tern for the captain's compass`,
        done: 'item.brass_compass or quest.q_compass is done' },
      { text: 'Give Rurik his brother’s compass', done: 'quest.q_compass is done' }
    ],
    choices: [
      { if: 'flag.rurik_friend',
        text: 'Gave Rurik the compass',
        note: 'Rurik is your friend · + Watch' }
    ],
    reward: 'A friend at the harbour · +1 Watch'
  },

  // ---------- Choices that stand in more than one scene ----------
  shared: { walk: [
    { id: 'walk-to-wreck',
      title: 'Walk out to the Grey Tern on the ice',
      show: 'quest.q_compass is active and not item.brass_compass',
      cost: 1, event: 'road',
      go: 'wreck1' }
  ] },

  // ---------- Where the story starts and comes back: additions to other scenes ----------
  addTo: {
    harbour: [
      { text: {
          if: 'quest.q_compass is done',
          text: 'He raises a hand when he sees you, and taps the brass compass on his belt.'
        },
        at: 'first',
        choices: [
          { id: 'ask-rurik-trouble',
            title: 'Ask Rurik what troubles him',
            show: 'quest.q_compass is not started',
            starts: 'q_compass',
            text: `"See that dark shape out on the ice? The Grey Tern. My brother's ship. Went down
                   three winters past." He stares at it. "His compass is still in the cabin. I
                   can't go. Not out there. Not with the mist." **New task.**`,
            effect: { quest: { q_compass: 'active' } },
            go: '@here' },

          { id: 'give-compass',
            title: `Give Rurik his brother's compass`,
            show: 'quest.q_compass is active and item.brass_compass',
            text: `Rurik turns the compass over and over. The needle still points north. He doesn't
                   speak for a long time. Then: "If you ever need a harpoon at your back, you shout
                   for Rurik. You hear me? **You shout.**"`,
            effect: {
              item: { brass_compass: -1 },
              quest: { q_compass: 'done' },
              flag: 'rurik_friend',
              rep: { watch: 1 }
            },
            xp: 5,
            go: '@here' }
        ] },
      { choices: [ { use: 'walk' } ] }
    ],
    town: [ { use: 'walk' } ],
    square: { before: 'go-after-wolves', choices: [ { use: 'walk' } ] },
    aftermath: [ { use: 'walk' } ]
  },

  // ---------- Fights ----------
  fights: { wreck_hold: {
    enemies: ['hollowed'],
    win: { go: 'wreck_cabin' }
  } },

  // ---------- The scenes ----------
  scenes: {

    wreck1: {
      title: 'The Grey Tern',
      art: 'scene_wreck',
      text: `The wreck lies tilted in the ice a mile from shore, masts snapped, hull black with
             frost. The ice around it groans. Between you and the ship, a long crack runs, thin and
             dark.`,
      choices: [
        { id: 'test-ice',
          title: 'Test the ice and find a safe way',
          check: { skill: 'survival', level: 3 },
          success: {
            text: `You read the colour of the ice, the sound of it. White is strong, grey is weak.
                   You cross without a single crack.`,
            xp: 1,
            go: 'wreck2'
          },
          failure: {
            text: `The ice gives way under one boot. You haul yourself out, soaked and shaking.
                   **Frostbitten.**`,
            effect: { condition: 'frostbitten' },
            go: 'wreck2'
          } },

        { id: 'leap-the-crack',
          title: 'Leap the crack',
          check: { skill: 'arms', level: 3 },
          success: {
            text: 'A run, a jump, a landing that nearly takes out your knees. You are across.',
            go: 'wreck2'
          },
          failure: {
            text: 'You land short and slam into the ice. **−3 health.**',
            effect: { damage: 3 },
            go: 'wreck2'
          } },

        { id: 'turn-back',
          title: 'Turn back',
          go: '@town' }
      ]
    },

    wreck2: {
      title: 'The Frozen Deck',
      art: 'scene_wreck',
      text: `The deck is a slope of ice and rope. A hatch leads down into the hold. Another door,
             swollen shut, leads to the captain's cabin at the back of the ship. From the hold comes a sound, very
             faint, like someone humming without breath.`,
      choices: [
        { id: 'search-deck',
          title: 'Search the deck for anything useful',
          once: 'wr_deck',
          check: { skill: 'lore', level: 3 },
          success: {
            text: `In a frozen chest: a ship's log. The last entry: *"Mist at dusk. The bosun says
                   it is singing. Men are walking into it."* And a small bag of coins. **+8
                   crowns.**`,
            effect: { gold: 8, flag: 'stilte_kennis' },
            xp: 2,
            go: 'wreck2'
          },
          failure: { text: 'Rope, ice and more ice.', go: 'wreck2' } },

        { id: 'force-door',
          title: 'Force the cabin door',
          check: { skill: 'arms', level: 4 },
          success: { text: 'The door gives with a crack like a gunshot.', go: 'wreck_cabin' },
          failure: {
            text: 'The door will not move. The only way to the cabin is through the hold.',
            go: 'wreck2'
          } },

        { id: 'climb-into-hold',
          title: 'Climb down into the hold',
          go: 'wreck_hold' }
      ]
    },

    wreck_hold: {
      title: 'The Hold',
      art: 'scene_wreck',
      text: `It is dark and very cold. In the middle of the hold stands a sailor, frost on his
             eyelashes, eyes pale and empty. He turns towards you, slowly. **Hollowed.** Something
             the mist took, and kept.`,
      choices: [
        { id: 'slip-to-cabin',
          title: 'Slip past him to the cabin',
          check: { skill: 'stealth', level: 4 },
          success: {
            text: 'You move when he hums and freeze when he stops. Then you are past.',
            xp: 2,
            go: 'wreck_cabin'
          },
          failure: { text: 'A board creaks. His empty eyes find you.', fight: 'wreck_hold' } },

        { id: 'fight',
          title: 'Fight',
          fight: 'wreck_hold' },

        { id: 'climb-out',
          title: 'Climb back out and leave',
          go: '@town' }
      ]
    },

    wreck_cabin: {
      title: `The Captain's Cabin`,
      art: 'scene_wreck',
      enter: { if: 'not item.brass_compass', item: 'brass_compass' },
      text: `A small room glazed with ice. On the desk, under a frozen hand you try not to look at,
             lies a **brass compass**. Next to it, a shard of blue crystal that is still,
             impossibly, warm.`,
      choices: [
        { id: 'take-shard',
          title: 'Take the warm shard as well',
          once: 'wr_shard',
          text: `It glows faintly in your palm. A splinter of Sparkstone, out here? **You have a
                 Sparkstone shard.** It might make magic stronger, one day.`,
          effect: { item: 'spark_shard', flag: 'stilte_kennis' },
          xp: 2,
          go: 'wreck_cabin' },

        { id: 'back-to-ysmund',
          title: 'Head back to Ysmund',
          text: `You walk back across the ice with the compass in your pocket. The wreck hums
                 behind you, very softly.`,
          xp: 3,
          go: '@town' }
      ]
    }
  }
});
