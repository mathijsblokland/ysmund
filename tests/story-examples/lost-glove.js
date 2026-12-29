// THE LOST GLOVE
// Not in the game: a small story for the tests, that uses the words of the language (docs/story-language.md); warm-scarf.js has the rest.

STORY({
  id: 'lost-glove',

  quest: {
    id: 'q_glove',
    title: 'The Lost Glove',
    type: 'Side quest',
    where: 'Ysmund',
    glyph: 'G',
    colour: '#7D8C97',
    text: { first: [
      { if: 'quest.q_glove is done', text: 'The glove is back on its hand.' },
      { if: 'flag.glove_found', text: 'You have the glove. Somebody must be cold.' },
      'Somebody lost a glove in the snow.'
    ] },
    steps: [
      { text: 'Find the glove', done: 'flag.glove_found' },
      { text: 'Bring it back', done: 'quest.q_glove is done' }
    ],
    choices: [ { if: 'flag.glove_end is sold', text: 'Sold the glove', note: 'Cold hands' } ],
    reward: 'A warm hand'
  },

  addTo: {
    w_ysmund: [
      { id: 'look-at-glove',
        title: { if: 'flag.glove_found', text: 'Look for a cold hand', else: 'Something red lies in the snow' },
        show: 'quest.q_glove is not started or quest.q_glove is active',
        starts: 'q_glove', badge: '@talk', repeat: true,
        go: 'sx_glove' }
    ]
  },

  scenes: {
    sx_glove: {
      title: 'One Red Glove',
      art: 'scene_ysmund_square',
      enter: { if: 'quest.q_glove is not started', quest: { q_glove: 'active' } },
      text: [
        `It is a **small** glove. It is *very*
         red.`,
        [ { if: 'flag.glove_found', text: 'It is dry now.' }, { if: 'not flag.glove_found', text: 'It is frozen stiff.' }, 'You look round.' ],
        { if: 'night', text: ['It is dark.', 'Nobody is out, {name}.'] }
      ],
      choices: [
        { id: 'dig-it-out',
          title: 'Dig it out',
          show: 'not flag.glove_found',
          check: {
            skill: 'survival',
            level: 2,
            bonus: [ { if: 'background is hunter', add: 1 }, { if: 'learned.velvet_purse', add: 2 } ] },
          success: { text: 'It comes loose.', effect: { flag: 'glove_found' }, xp: 2, go: 'sx_glove' },
          failure: { text: 'You tear a finger.', effect: { flag: ['glove_found', 'glove_torn'], health: -3 }, xp: 1, go: 'sx_glove' } },

        { id: 'buy-thread',
          title: 'Mend it ({price} crowns)',
          show: 'flag.glove_torn',
          price: { if: 'learned.velvet_purse', is: 6, else: 10 },
          text: 'You sew for an hour.',
          effect: [
            { flag: { glove_torn: false, glove_care: { add: 1 } }, time: 1 },
            { if: 'rep.watch >= 1', rep: { watch: 1 }, else: { gold: 1 } }
          ],
          go: 'sx_glove' },

        { id: 'give-it-back',
          title: 'Give it back',
          need: 'flag.glove_found', needText: 'You need the glove',
          text: 'A child holds out one blue hand.',
          effect: { flag: { glove_end: 'home' }, quest: { q_glove: 'done' }, item: 'fish_stew', gold: { if: 'flag.glove_torn', is: 1, else: 5 } },
          xp: 5,
          go: { if: 'flag.glove_care >= 1', go: 'w_ys_kettle', else: 'w_ysmund' } },

        { id: 'sell-it',
          title: 'Sell it',
          show: 'flag.glove_found',
          text: 'Two crowns for one glove.',
          effect: { gold: 2, flag: { glove_end: 'sold' }, quest: { q_glove: 'done' } },
          go: 'w_ysmund' },

        { id: 'leave',
          title: 'Leave it',
          repeat: true,
          go: 'w_ysmund' }
      ]
    }
  }
});
