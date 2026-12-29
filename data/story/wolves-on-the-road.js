// WOLVES ON THE ROAD
// Commander Hedda wants the frost wolves on the Icewood road gone. Slipping past them is not
// enough.

STORY({
  id: 'wolves-on-the-road',
  chapter: 1,

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_wolves',
    title: 'Wolves on the Road',
    type: 'Side quest',
    where: 'The Watchtower · Icewood road',
    glyph: 'W', colour: '#3F7778',
    text: { first: [
      { if: 'quest.q_wolves is done', text: 'You cleared the Icewood road. Hedda paid you.' },
      { if: 'flag.wolves_cleared', text: 'The wolves are gone. Tell Commander Hedda.' },
      'Hedda wants the frost wolves in the Icewood driven off before Lantern Night.'
    ] },
    steps: [
      { text: 'Drive off the frost wolves on the Icewood road. Slipping past them is not enough',
        done: 'flag.wolves_cleared' },
      { text: 'Report to Commander Hedda', done: 'quest.q_wolves is done' }
    ],
    choices: [
      { if: 'flag.fought_wolves', text: 'Fought the wolves yourself', note: 'Arms' },
      { if: 'flag.fake_claw', text: 'Found a claw that was never a wolf’s', note: 'New clue' }
    ],
    reward: '20 crowns · +2 Watch'
  },

  // ---------- Choices that stand in more than one scene ----------
  shared: {
    report: [
      { id: 'report-wolves',
        title: 'Report: the Icewood road is clear',
        show: 'quest.q_wolves is active and flag.wolves_cleared and not flag.watch_closed',
        text: `Hedda nods once, which from her is practically a hug. She counts out **20 crowns**.
               "The Watch remembers people who are useful."`,
        effect: { quest: { q_wolves: 'done' }, gold: 20, rep: { watch: 2 } },
        xp: 4,
        go: '@here' }
    ],
    hunt: [
      { id: 'go-after-wolves',
        title: 'Go after the wolves on the Icewood road',
        show: 'quest.q_wolves is active and not flag.wolves_cleared',
        cost: 1,
        go: 'wolf_hunt' }
    ]
  },

  // ---------- Where the story starts and comes back: additions to other scenes ----------
  addTo: {
    watch_a1: {
      at: 'first',
      choices: [
        { id: 'offer-wolves',
          title: 'Offer to deal with the wolves',
          show: 'quest.q_wolves is not started',
          starts: 'q_wolves',
          text: `"Drive them off or put them down, I don't care which. Come back when it's done."`,
          effect: { quest: { q_wolves: 'active' } },
          go: '@here' },

        { use: 'report' }
      ]
    },
    watch: [ { use: 'report' } ],
    watch_a3: { at: 'first', choices: [ { use: 'report' } ] },
    town: [ { use: 'hunt' } ],
    square: { at: 'last', choices: [ { use: 'hunt' } ] },
    aftermath: [ { use: 'hunt' } ]
  },

  // ---------- Fights ----------
  fights: { wolf_hunt: {
    enemies: ['frost_wolf', 'frost_wolf', 'frost_wolf'],
    win: {
      go: '@town',
      effect: { flag: ['fought_wolves', 'wolves_cleared'] }
    }
  } },

  // ---------- The scenes ----------
  scenes: {

    wolf_hunt: {
      title: 'The Wolves of the Icewood',
      art: 'scene_icewood',
      text: `You wait by the road, where the snow is trampled and the sled tracks swerve. You do
             not wait long. Three **frost wolves** come out between the pines, thin with hunger,
             and this time they have come for you.`,
      choices: [
        { id: 'draw-weapon',
          title: 'Draw your weapon',
          repeat: true,
          fight: 'wolf_hunt' },

        { id: 'drive-off-with-fire',
          title: 'Drive them off with a burning branch',
          repeat: true,
          check: { skill: 'intimidation', level: 3 },
          success: {
            text: `You walk at them, roaring, swinging fire. They break and run north, and they do
                   not stop. **The road is clear.**`,
            effect: { flag: 'wolves_cleared' },
            go: '@town'
          },
          failure: { text: 'They are too hungry to be afraid.', fight: 'wolf_hunt' } },

        { id: 'lead-away-with-fish',
          title: 'Lead them away with dried fish',
          repeat: true,
          check: { skill: 'survival', level: 3 },
          success: {
            text: `You lay a trail far up the valley, to where the reindeer winter. They follow it,
                   and they stay there. **The road is clear.**`,
            effect: { flag: 'wolves_cleared' },
            go: '@town'
          },
          failure: { text: 'They want more than fish.', fight: 'wolf_hunt' } },

        { id: 'back-to-town',
          title: 'Go back to town',
          go: '@town' }
      ]
    }
  }
});
