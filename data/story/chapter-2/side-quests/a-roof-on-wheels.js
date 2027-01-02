// A ROOF ON WHEELS
// Hallvard the wainwright in Ysmund can build a covered wagon, but only with Guild iron from Greyhold: tyres and an
// axle the Greyhold smith will not sell to a Ysmund man. Once the chapter in Greyhold has begun, you can fetch them.
// Then the covered wagon is for sale in his shed (flag wagon_ok, data/caravan.js: needs).

STORY({
  id: 'a-roof-on-wheels',

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_wagon',
    title: 'A Roof on Wheels',
    type: 'Side quest',
    where: 'Ysmund · the wainwright, and the forge in Greyhold',
    glyph: 'W', colour: '#6E5A3A',
    text: { first: [
      { if: 'quest.q_wagon is done', text: 'Hallvard has the Guild iron, and he builds covered wagons now.' },
      { if: 'flag.wagon_iron', text: 'You have the tyres and the axle from Greyhold. Hallvard is waiting for them.' },
      `Hallvard can build a covered wagon, but only with Guild iron from Greyhold, and the smith there will
       not sell it to a Ysmund man.`
    ] },
    steps: [
      { text: 'Get wagon iron from the forge in Greyhold', done: 'flag.wagon_iron' },
      { text: 'Bring it to Hallvard in Ysmund', done: 'quest.q_wagon is done' }
    ],
    choices: [
      { if: 'flag.wagon_end is worked', text: 'Worked for the iron', note: 'The smith liked your hammering' },
      { if: 'flag.wagon_end is paid', text: 'Paid for the iron', note: 'And more than a Greyhold man would' }
    ],
    reward: 'A covered wagon to buy'
  },

  // ---------- Where the story starts and comes back: extra choices in other scenes ----------
  addTo: {
    w_ys_wright: [
      { before: 'look-at-carts', choices: [
        { id: 'ask-about-covered-wagon',
          title: 'Ask Hallvard about a covered wagon',
          show: '(quest.q_hollow is started or flag.ch2_done) and quest.q_wagon is not started',
          starts: 'q_wagon', badge: '@talk', repeat: true,
          go: 'rw_hallvard' },

        { id: 'bring-wagon-iron',
          title: 'Give Hallvard the tyres and the axle from Greyhold',
          show: 'quest.q_wagon is active and flag.wagon_iron',
          text: `Hallvard runs his thumb along the axle and grins for the first time since you met him.
                 "Guild iron. Now that is a wagon." **You can buy a covered wagon from Hallvard now.**`,
          effect: { quest: { q_wagon: 'done' }, flag: 'wagon_ok', xp: 6 },
          go: 'w_ys_wright' }
      ] }
    ],
    w_gh_forge: [
      { before: 'work-bellows', choices: [
        { id: 'earn-wagon-iron',
          title: 'Work a day at the anvil for the wagon iron',
          show: 'quest.q_wagon is active and not flag.wagon_iron',
          time: 2,
          check: { skill: 'craft', level: 3 },
          success: {
            text: `You beat out tyres until your arms shake. By evening the smith looks at the rims, then at
                   you. "For Hallvard, is it? He never could forge." She throws in the axle. **You have
                   the wagon iron.**`,
            effect: [{ flag: { wagon_end: 'worked' } }, { flag: 'wagon_iron' }],
            xp: 4,
            go: 'w_gh_forge'
          },
          failure: {
            text: `The first rim cracks, and the second. "Come back when you can hold a hammer," says the
                   smith, not unkindly.`,
            go: 'w_gh_forge'
          } },

        { id: 'buy-wagon-iron',
          title: 'Buy the wagon iron ({price} crowns)',
          show: 'quest.q_wagon is active and not flag.wagon_iron',
          price: 25,
          text: `"Ysmund money spends like any other," says the smith, and charges you the Ysmund price.
                 **You have the wagon iron.**`,
          effect: [{ flag: { wagon_end: 'paid' } }, { flag: 'wagon_iron' }],
          go: 'w_gh_forge' }
      ] }
    ]
  },

  // ---------- The scenes ----------
  scenes: {

    rw_hallvard: {
      title: 'A Roof on Wheels',
      art: 'scene_harbour',
      text: [
        `Hallvard pulls a dusty sheet off a wagon bed as long as two handcarts. Ribs for a canvas roof lie
         stacked beside it.`,
        `"Half built for three winters," he says. "I can do the wood. But she needs iron tyres and an axle
         that will not snap on the Rimewild roads, and that means Guild iron from Greyhold. The smith there
         will not sell a nail to a Ysmund man." He looks at you. "You, she might."`
      ],
      choices: [
        { id: 'promise-iron',
          title: 'Promise to bring him Guild iron from Greyhold',
          starts: 'q_wagon',
          text: `"Tyres and an axle," Hallvard says. "Tell her they are for me. Or better, do not."
                 **New task.**`,
          effect: { quest: { q_wagon: 'active' } },
          xp: 2,
          go: 'w_ys_wright' },

        { id: 'not-now-hallvard',
          title: 'Not now',
          go: 'w_ys_wright' }
      ]
    }
  }
});
