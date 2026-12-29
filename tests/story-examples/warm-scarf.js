// THE WARM SCARF
// Not in the game: a small story for the tests, with the words that The Lost Glove does not use (docs/story-language.md).

STORY({
  id: 'warm-scarf',

  names: {
    owner: { if: 'flag.scarf_red', text: 'Old Berit', else: 'a stranger' },
    dish: { first: [ { if: 'item.fish_stew', text: 'stew' }, { if: 'item.miners_pie', text: 'pie' } ] }
  },

  addTo: {
    w_ysmund: {
      text: { if: 'flag.scarf_day', text: 'A **scarf** hangs over the well.' },
      choices: [ { id: 'look-at-scarf', title: 'Give {owner} a scarf', repeat: true, go: 'sx_scarf' } ]
    }
  },

  fights: {
    sx_moths: { enemies: ['frost_wolf'], win: { go: 'w_ysmund', effect: { flag: 'scarf_safe' } }, lose: { go: 'w_ysmund' } },
    sx_road_moths: { enemies: ['frost_wolf'], win: { go: '@after' } }
  },

  scenes: {
    ev_moths: {
      title: 'Road Event: Moths',
      art: 'scene_icewood',
      deck: 'road', starts: true,
      when: 'flag.scarf_red',
      text: 'Moths, in the snow.',
      choices: [
        { id: 'wave-them-off', title: 'Wave them off', effect: { damage: 2, deck: { road: 'ev_moths' } }, go: '@after' },
        { id: 'fight-moths', title: 'Fight them', fight: 'sx_road_moths' }
      ]
    },

    sx_scarf: {
      title: 'A Warm Scarf',
      art: { if: 'flag.scarf_red', art: 'scene_ysmund_square', else: 'scene_harbour' },
      text: 'The scarf belongs to {owner}.',
      choices: [
        { id: 'share-a-meal',
          title: 'Share your {dish}',
          show: 'item.fish_stew or item.miners_pie',
          text: 'You eat together until it is dark.',
          effect: [
            { first: [ { if: 'item.fish_stew', item: { fish_stew: -1 } }, { if: 'item.miners_pie', item: { miners_pie: -1 } } ] },
            { flag: { scarf_day: { inDays: 2 }, scarf_red: true }, condition: { well_fed: 3 }, health: 'full', time: 'night' }
          ],
          go: 'sx_scarf' },

        { id: 'come-back-later',
          title: 'Come back later',
          show: 'flag.scarf_day',
          need: 'day >= flag.scarf_day', needText: 'On day {flag.scarf_day}',
          go: 'w_ysmund' },

        { id: 'fight-the-moths', title: 'Fight for it', show: 'not flag.scarf_safe', fight: 'sx_moths' },

        { id: 'walk-away', title: 'Walk away', go: 'w_ysmund' }
      ]
    }
  }
});
