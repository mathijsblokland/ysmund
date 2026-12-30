// GRETA'S LOST SLED
// The supply sled for the Frozen Kettle never came. Two reavers have it, and they like cloudberry
// wine.

STORY({
  id: 'gretas-lost-sled',
  chapter: 1,

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_cask',
    title: `Greta's Lost Sled`,
    type: 'Side quest',
    where: 'The Frozen Kettle · Icewood road',
    glyph: 'G', colour: '#3F7778',
    text: { first: [
      { if: 'quest.q_cask is done',
        text: 'You brought Greta her cloudberry wine. She almost smiled.' },
      { if: 'item.cloudberry_cask',
        text: 'You have the cask. Bring it back to Greta at the Frozen Kettle.' },
      `Greta's supply sled never arrived. Search the Icewood road.`
    ] },
    steps: [
      { text: `Find Greta's supply sled on the Icewood road`,
        done: 'item.cloudberry_cask or quest.q_cask is done' },
      { text: 'Bring the cloudberry cask to Greta', done: 'quest.q_cask is done' }
    ],
    choices: [
      { if: 'flag.free_rooms', text: 'Brought Greta her wine', note: 'Free rooms at the Kettle' }
    ],
    reward: '15 crowns · free rooms · a recipe'
  },

  // ---------- Choices that stand in more than one scene ----------
  shared: { search: [
    { id: 'search-for-sled',
      title: `Search the Icewood road for Greta's sled`,
      show: 'quest.q_cask is active and not item.cloudberry_cask',
      cost: 1, event: 'road',
      go: 'sled' }
  ] },

  // ---------- Where the story starts and comes back: additions to other scenes ----------
  addTo: {
    kettle: {
      at: 'first',
      choices: [
        { id: 'ask-why-cross',
          title: 'Ask Greta why she looks so cross',
          show: 'quest.q_cask is not started',
          starts: 'q_cask',
          text: `"Why? My supply sled from Hvitmark never came, that's why. Flour, salt, and my
                 cask of cloudberry wine. The good one." She slams down a mug. "Somebody find it
                 and I'll feed them for life." **New task.**`,
          effect: { quest: { q_cask: 'active' } },
          go: '@here' },

        { id: 'give-cask',
          title: 'Give Greta her cloudberry cask',
          show: 'quest.q_cask is active and item.cloudberry_cask',
          text: `Greta stares at the cask. Then at you. Then she does something nobody in Ysmund
                 has seen in years: she smiles. "Rooms are free for you. Forever. Don't tell
                 anyone." **+15 crowns**, and resting at the Kettle now costs nothing.`,
          effect: {
            item: { cloudberry_cask: -1 },
            quest: { q_cask: 'done' },
            gold: 15,
            flag: ['free_rooms', 'recipe_fish_stew']
          },
          xp: 5,
          go: '@here' }
      ]
    },
    town: [ { use: 'search' } ],
    square: { before: 'go-after-wolves', choices: [ { use: 'search' } ] },
    aftermath: [ { use: 'search' } ]
  },

  // ---------- Fights ----------
  fights: { reavers: {
    enemies: ['road_reaver', 'road_reaver'],
    win: {
      go: 'sled_camp_won',
      effect: { item: 'cloudberry_cask', gold: 12 }
    }
  } },

  // ---------- The scenes ----------
  scenes: {

    sled: {
      title: 'The Overturned Sled',
      art: 'scene_icewood',
      text: `Half a mile into the Icewood you find it: Greta's supply sled, tipped on its side.
             Sacks slashed open. No horse. Boot prints lead off between the pines, and they are not
             Rimeborn boots.`,
      choices: [
        { id: 'follow-quietly',
          title: 'Follow the tracks quietly',
          check: { skill: 'stealth', level: 3, bonus: { if: 'learned.tracker', add: 1 } },
          success: {
            text: `You find their camp at dusk: two road reavers arguing over a cask of cloudberry
                   wine. Neither sees you coming.`,
            go: 'sled_camp'
          },
          failure: {
            text: 'A crow shrieks. Two figures with axes come crashing through the trees.',
            fight: 'reavers'
          } },

        { id: 'follow-as-hunter',
          title: 'Follow the tracks like a hunter',
          need: 'skill.survival >= 2', needText: 'Needs Survival 2',
          check: { skill: 'survival', level: 3 },
          success: {
            text: `The tracks lead to a camp in a hollow. You circle round and wait for the right
                   moment.`,
            go: 'sled_camp'
          },
          failure: {
            text: `You lose the tracks, then find them again, right in front of two very surprised
                   reavers.`,
            fight: 'reavers'
          } },

        { id: 'follow-weapon-in-hand',
          title: 'Follow the boot prints, weapon in hand',
          repeat: true,
          fight: 'reavers' },

        { id: 'back-to-town',
          title: 'Go back to town',
          go: '@town' }
      ]
    },

    sled_camp: {
      title: `The Reavers' Camp`,
      art: 'scene_icewood',
      text: `Two road reavers sit by a smoky fire, the stolen cask between them. One of them is
             singing, badly.`,
      choices: [
        { id: 'snatch-cask',
          title: 'Snatch the cask while they argue',
          check: { skill: 'stealth', level: 3 },
          success: {
            text: `You roll the cask into the snow and away. The singing continues behind you,
                   unbothered. **You have the cloudberry cask.**`,
            effect: { item: 'cloudberry_cask' },
            xp: 3,
            go: '@town'
          },
          failure: {
            text: 'The cask is heavier than it looks. It clonks. The singing stops.',
            fight: 'reavers'
          } },

        { id: 'scare-off',
          title: 'Scare them off',
          check: { skill: 'intimidation', level: 3 },
          success: {
            text: 'They run, leaving the cask and their dinner. **You have the cloudberry cask.**',
            effect: { item: 'cloudberry_cask' },
            xp: 3,
            go: '@town'
          },
          failure: {
            text: '"Oh yeah?" says the larger one, standing up. And up. And up.',
            fight: 'reavers'
          } },

        { id: 'attack',
          title: 'Attack',
          fight: 'reavers' }
      ]
    },

    sled_camp_won: {
      title: 'The Cask',
      art: 'scene_icewood',
      text: `The reavers flee into the trees. You find the cask, a purse of stolen coins and a very
             bad song written on birch bark. **You have the cloudberry cask.**`,
      choices: [ { id: 'back-to-town', title: 'Back to town', go: '@town' } ]
    }
  }
});
