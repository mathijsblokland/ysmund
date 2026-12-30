// THE WARM COAT
// Not in the game: a small story for the tests, with the words of a chapter in the open world (docs/story-language.md).

STORY({
  id: 'warm-coat',
  part: 9,
  late: true,

  names: { cheer: [ { if: 'rurik is here', text: 'Rurik cheers.' }, { if: 'lies is here', text: 'Lies laughs.' } ] },
  facts: { coat_fits: 'flag.coat >= 2 or learned.velvet_purse', coat_ok: 'flag.coat >= 1' },

  quest: { id: 'q_coat', title: 'The Warm Coat', type: 'Main quest', text: 'A coat: {flag.coat_end}', steps: [ { text: 'Wear it', done: 'coat_fits' } ] },

  stages: [
    { when: 'quest.q_coat is not started and flag.coat', card: { title: 'Find a coat', type: 'Main quest', text: 'Brr.', steps: [ { text: 'Look', done: 'flag.cold' } ] } },
    { when: 'quest.q_coat is active', card: false }
  ],

  clues: ['coat_smell', { main: 'coat_label' }],

  fights: { sk_moths: { title: 'The Moths', enemies: ['frost_wolf'], win: { go: 'sk_coat' } } },

  scenes: {
    wv_sk_wind: {
      title: 'Road Event: Wind',
      art: 'scene_road_coast',
      deck: 'coast',
      text: 'A cold wind.',
      choices: [ { id: 'go-on', title: 'Go on', text: '{patched_by} would know.', go: '@after' } ]
    },
    sk_coat: {
      title: 'A Coat',
      art: 'scene_greyhold',
      text: ['It is warm. {cheer}', { if: 'coat_fits', text: 'It fits.' }],
      choices: [
        { id: 'try-it', title: 'Try it', show: 'coat_ok', effect: { flag: { old_coat: { sameAs: 'coat' }, coat_smell: true, coat_label: true }, quest: { q_coat: 'done' } }, go: '@here' },
        { id: 'try-it', title: 'Try it', show: 'not coat_ok', effect: { flag: { coat: 2, cold: true } }, go: '@here' },
        { id: 'let-them-hold', title: 'Let {holder} hold it, not {companion}', repeat: true, text: '{fallen} is gone.', effect: { falls: { who: 'holder', flag: 'coat_lost' } }, go: '@here' },
        { id: 'finish', title: 'Finish', repeat: true, effect: { chapterDone: { number: 2, title: 'The Coat', ending: 'coat_end', stars: { Warm: 4 } } }, go: '@town' }
      ]
    }
  }
});
