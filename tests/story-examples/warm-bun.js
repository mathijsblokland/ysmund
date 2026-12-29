// THE WARM BUN
// Not in the game: a small story in chapter 1 for the tests, with the words of a chapter (docs/story-language.md).

STORY({
  id: 'warm-bun',
  chapter: 1,

  quest: {
    id: 'q_bun',
    title: 'The Warm Bun',
    type: 'Side quest',
    later: 'item.firepot',
    text: 'Somebody wants a bun.',
    steps: [ { text: 'Bring it', done: 'quest.q_bun is done' } ],
    reward: 'Crumbs'
  },

  clues: ['bun_smell'],
  echoes: [ { if: 'flag.bun_smell', text: 'You smelled a bun.' } ],

  shared: { buns: [
    { id: 'smell-bun', title: 'Smell the bun', repeat: true, effect: { flag: 'bun_smell' }, go: '@here' },
    { id: 'finish-bun', title: 'Eat the bun', show: 'quest.q_bun is active', effect: { quest: { q_bun: 'done' } }, go: '@town' }
  ] },

  addTo: {
    kettle: [
      { at: 'first', text: 'It smells of buns.', enter: { flag: 'bun_seen' }, choices: [ { use: 'buns' } ] },
      { choices: [ { id: 'to-bakery', title: 'Go to the bakery', repeat: true, go: 'sb_bakery' } ] }
    ],
    harbour: { before: 'leave', choices: [ { use: 'buns' } ] }
  },

  fights: {
    sb_baker: { enemies: ['quay_thug'], boss: true, help: [ { if: 'flag.bun_smell', damage: 2, text: 'A bun hits him.' }, { if: 'flag.never_set', damage: 9, text: 'No.' } ], win: { go: '@town' } }
  },

  scenes: {
    sb_bakery: {
      title: 'The Bakery',
      art: 'scene_frozen_kettle',
      event: 'city',
      redirect: { if: 'flag.bakery_closed', go: 'sb_end' },
      text: ['{nights_left} nights, {gold} crowns. Open: {open_tasks}.', { if: 'open_tasks > 1', text: 'So many tasks.' }],
      choices: [
        { id: 'betbun',
          title: 'Bet {price} crowns on a bun',
          cooldown: 7, limit: 2,
          bet: { if: 'tries.betbun is 0', is: 3, else: 6 },
          check: { skill: 'lore', level: 2 },
          success: { text: 'You win {flag.stake}.', go: '@here' },
          failure: { text: 'You lose {flag.stake}.', effect: { flag: 'bakery_closed' }, go: '@here' } },

        { id: 'buy-bun', shop: 'greta1' },

        { id: 'sleep-in-flour', title: 'Sleep in the flour', effect: { act: 2, nights: 1, day: { add: 1 }, cityEvent: false }, go: '@town' },

        { id: 'fight-the-baker', title: 'Fight the baker', fight: 'sb_baker' }
      ]
    },

    sb_end: { title: 'Closed', art: 'scene_frozen_kettle', text: 'The end.', end: true, next: 'world' }
  }
});
