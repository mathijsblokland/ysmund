// THE WARM HAT
// Not in the game: a small story for the tests, with the words of the open world (docs/story-language.md).

STORY({
  id: 'warm-hat',

  quest: {
    id: 'q_hat',
    title: 'The Warm Hat',
    type: 'Side quest',
    text: 'A hat.',
    steps: [ { text: 'Find it', done: 'flag.hat_found' } ],
    finish: { effect: { gold: 4 }, text: 'You have a hat.' }
  },

  clues: ['hat_smell'],

  addTo: { w_ys_watch: { enter: { flag: 'hat_seen' } } },

  scenes: {
    sh_square: {
      title: 'Hat Square',
      art: '@town',
      town: 'camp',
      text: [
        'Hats. {still_unwell}',
        { list: ['A **red** one', 'A blue one'] },
        { if: 'rurik fell', text: 'His hat hangs here.' },
        { if: 'visited.camp', text: 'You know this place.' }
      ],
      choices: [
        { id: 'look-for-people', service: 'hire' },

        { id: 'gather_camp', title: 'Pick hats', gather: { place: 'camp', skill: 'survival' }, found: 'A hat tree!', nothing: 'No hats.', closed: 'The hats are gone', bonus: { if: 'flag.hat_seen', add: 2 } },

        { id: 'sleep', title: 'Sleep {bed_time}', repeat: true, effect: { time: 'sleep' }, go: '@here' },

        { id: 'buy-mule', title: 'Buy a mule', show: 'cart is handcart', need: 'market.camp', needText: 'No', effect: { cart: 'mule_cart', flag: ['hat_smell', 'hat_found'] }, go: '@here' },

        { id: 'break-cart', title: 'Break it', show: 'not cart_damaged and seat_free', effect: { loseCargo: 1, cart: 'damaged', strain: 'hats' }, go: '@here' },

        { id: 'repair-it', title: 'Repair it', show: 'cart_damaged', need: 'strain.hats >= 1', needText: 'Not sore', effect: { cart: 'repaired' }, go: '@here' },

        { id: 'ask-rurik', title: 'Ask Rurik', show: 'rurik can join and not rurik in crew', effect: { join: 'rurik' }, go: '@here' },

        { id: 'leave', title: 'Leave', go: '@map' }
      ]
    }
  }
});
