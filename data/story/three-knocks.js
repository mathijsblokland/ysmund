// THREE KNOCKS
// Something knocks in the old shaft under Greyhold, every night. It caved in forty years ago.

STORY({
  id: 'three-knocks',

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_mine',
    title: 'Three Knocks',
    type: 'Side quest',
    where: 'Greyhold mine',
    glyph: 'K', colour: '#B04A34',
    text: {
      if: 'quest.q_mine is done',
      text: 'The knocker was old Ottar, stubborn as stone.',
      else: 'Something knocks in the old shaft every night. Foreman Brann wants to know what.'
    },
    steps: [
      { text: 'Go down the old shaft at night', done: 'flag.mine_done' },
      { text: 'Tell Foreman Brann', done: 'quest.q_mine is done' }
    ],
    choices: [],
    reward: '25 crowns'
  },

  // ---------- Where the story starts and comes back: additions to other scenes ----------
  addTo: { w_gh_mine: [
    { before: 'ask-about-seam',
      choices: [
        { id: 'ask-knocking',
          title: 'Ask Brann about the knocking',
          show: 'quest.q_mine is not started',
          starts: 'q_mine',
          text: `"So you heard." He sighs. "Three knocks, every night, from a shaft that caved in
                 forty years ago. My men won't go down. Will you?" **New task.** "Only at night.
                 That's when it knocks."`,
          effect: { quest: { q_mine: 'active' } },
          xp: 1,
          go: 'w_gh_mine' },

        { id: 'down-the-old-shaft',
          title: 'Go down the old shaft',
          show: 'quest.q_mine is active and not flag.mine_done',
          need: 'night', needText: 'Only at night',
          go: 'w_gh_deep' },

        { id: 'wait-for-night',
          title: 'Wait at the mine until nightfall',
          show: 'quest.q_mine is active and not night',
          repeat: true,
          text: `You sit on an ore cart and watch the shifts change. When it is dark, Brann hands
                 you a lantern.`,
          effect: { time: 'night' },
          go: 'w_gh_mine' }
      ] },
    { choices: [
        { id: 'tell-what-you-found',
          title: 'Tell Brann what you found',
          show: 'quest.q_mine is active and flag.mine_done',
          text: `Brann listens, then laughs until he coughs. "Old Ottar! Forty years down there,
                 and still too stubborn to die." He pays you double. **+25 crowns.**`,
          effect: { quest: { q_mine: 'done' }, gold: 25 },
          xp: 5,
          go: 'w_gh_mine' }
      ] }
  ] },

  // ---------- Fights ----------
  fights: { crawlers: {
    enemies: ['deepcrawler', 'deepcrawler'],
    win: { go: 'w_gh_ottar' }
  } },

  // ---------- The scenes ----------
  scenes: {

    w_gh_deep: {
      title: 'The Old Shaft',
      art: 'scene_greyhold_mine',
      text: `Your lantern lights rotten beams and fallen rock. Then you hear it: three knocks. And
             beneath them, the scrabbling of many legs.`,
      choices: [
        { id: 'fight-your-way',
          title: 'Fight your way through',
          fight: 'crawlers' },

        { id: 'guard-holds-off',
          title: 'Let {crew.guard} hold them off',
          crew: 'guard',
          check: { skill: 'arms', level: 4 },
          success: {
            text: `{crew.guard} plants their feet in the tunnel and swings at anything with too
                   many legs. You slip through behind.`,
            go: 'w_gh_ottar'
          },
          failure: {
            text: 'There are too many of them. They come for you both.',
            fight: 'crawlers'
          } },

        { id: 'sneak-past',
          title: 'Shield your lantern and sneak past',
          check: { skill: 'stealth', level: 3 },
          success: {
            text: 'Pale, eyeless things crawl over the rocks around you. Not one of them notices.',
            go: 'w_gh_ottar'
          },
          failure: { text: 'A stone rolls under your boot. Every head turns.', fight: 'crawlers' } }
      ]
    },

    w_gh_ottar: {
      title: 'The Knocker',
      art: 'scene_greyhold_mine',
      enter: { flag: 'mine_done' },
      text: `Behind a wall of fallen stone sits an ancient Drakkin with a pickaxe and a long white
             beard. "Took you long enough," he says. "Forty years I've been knocking." He found a
             seam of blue crystal and refused to leave it. You help him out anyway.`,
      choices: [ { id: 'climb-up', title: 'Climb back up', go: 'w_gh_mine' } ]
    }
  }
});
