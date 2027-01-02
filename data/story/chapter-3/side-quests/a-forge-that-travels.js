// A FORGE THAT TRAVELS
// Once the chapter in Greyhold is over and the Crown's Bargain has begun, Hallvard tells you about the old caravans of
// House Corvane: wagons with a forge, a still or a workbench on the back. Old Maren in Saltmere built them, and she
// still has the drawings. Bring them to Hallvard, and he sells workshops for your cart (flag workshops_ok).

STORY({
  id: 'a-forge-that-travels',

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_workshop',
    title: 'A Forge That Travels',
    type: 'Side quest',
    where: 'Ysmund · the wainwright, and Saltmere',
    glyph: 'F', colour: '#8C4A2E',
    text: { first: [
      { if: 'quest.q_workshop is done', text: `Hallvard has Maren's drawings, and he builds workshops for carts now.` },
      { if: 'flag.forge_plans', text: `You have Maren's drawings. Hallvard is waiting for them.` },
      `The old caravans of House Corvane carried a forge on the back of a wagon. Old Maren in Saltmere built
       them, and Hallvard wants her drawings.`
    ] },
    steps: [
      { text: 'Find old Maren in Saltmere and get her drawings', done: 'flag.forge_plans' },
      { text: 'Bring them to Hallvard in Ysmund', done: 'quest.q_workshop is done' }
    ],
    choices: [
      { if: 'flag.forge_end is talked', text: 'Talked wagons with Maren', note: 'She gave them gladly' },
      { if: 'flag.forge_end is paid', text: 'Bought the drawings', note: 'Maren drove a hard bargain' }
    ],
    reward: 'Workshops for your cart'
  },

  // ---------- Where the story starts and comes back: extra choices in other scenes ----------
  addTo: {
    w_ys_wright: [
      { before: 'look-at-carts', choices: [
        { id: 'ask-about-workshops',
          title: 'Ask Hallvard whether a cart can carry a workshop',
          show: 'flag.ch2_done and quest.q_crown is started and quest.q_workshop is not started',
          starts: 'q_workshop', badge: '@talk', repeat: true,
          go: 'ft_hallvard' },

        { id: 'bring-forge-plans',
          title: `Give Hallvard Maren's drawings`,
          show: 'quest.q_workshop is active and flag.forge_plans',
          text: `Hallvard spreads the drawings over his bench and forgets you are there. When he looks up,
                 it is dark. "A forge, a still and a workbench," he says. "Give me a mule cart or better,
                 and I will put one on the back." **You can buy workshops for your cart from Hallvard
                 now.**`,
          effect: { quest: { q_workshop: 'done' }, flag: 'workshops_ok', xp: 8 },
          go: 'w_ys_wright' }
      ] }
    ],
    w_saltmere: [
      { before: 'take-the-road', choices: [
        { id: 'find-maren',
          title: 'Look for old Maren, who built wagons for House Corvane',
          show: 'quest.q_workshop is active and not flag.forge_plans',
          repeat: true, day: true,
          go: 'ft_maren' }
      ] }
    ]
  },

  // ---------- The scenes ----------
  scenes: {

    ft_hallvard: {
      title: 'A Forge That Travels',
      art: 'scene_harbour',
      text: [
        `"A workshop on a cart?" Hallvard scratches his beard. "House Corvane had them, when I was an
         apprentice. Wagons with a forge on the back, smoke and all, rolling down to the south."`,
        `"Old Maren built them, in Saltmere. If she is still alive, she still has the drawings. She never
         threw anything away in her life." He looks at his empty bench. "Bring me those, and I will build
         you one."`
      ],
      choices: [
        { id: 'promise-drawings',
          title: `Promise to bring him Maren's drawings`,
          starts: 'q_workshop',
          text: `"She lives above a rope shop near the Exchange," Hallvard says. "Take her something sweet.
                 She used to like that." **New task.**`,
          effect: { quest: { q_workshop: 'active' } },
          xp: 2,
          go: 'w_ys_wright' },

        { id: 'not-now-workshops',
          title: 'Not now',
          go: 'w_ys_wright' }
      ]
    },

    ft_maren: {
      title: 'Old Maren',
      art: 'scene_saltmere',
      text: [
        `Above a rope shop, in a room full of rolled-up paper, **Maren** sits by the window with a blanket
         over her knees. Her hands are all knuckles, and they still move as if they are holding a plane.`,
        `"Corvane wagons," she says. "Forty years ago. Nobody has asked about them since." Her eyes narrow.
         "Why should I give my life's work to a Ysmund wainwright?"`
      ],
      choices: [
        { id: 'talk-wagons',
          title: 'Ask her how she kept a forge from setting a wagon alight',
          show: 'not flag.maren_tried',
          check: { skill: 'lore', level: 3 },
          success: {
            text: `"Iron floor, a water barrel, and a boy who did nothing but watch the sparks," she says, and
                   suddenly she is talking and drawing in the air, and the afternoon is gone. At the end she
                   pulls a roll from the shelf. "Tell Hallvard the axle in drawing six is too thin. It always
                   was." **You have Maren's drawings.**`,
            effect: [{ flag: { forge_end: 'talked' } }, { flag: 'forge_plans' }],
            xp: 4,
            go: 'w_saltmere'
          },
          failure: {
            text: `She answers in three words and looks out of the window. "Forty crowns," she says at last.
                   "A lifetime's work is worth at least that."`,
            effect: { flag: 'maren_tried' },
            go: 'ft_maren'
          } },

        { id: 'buy-drawings',
          title: 'Buy the drawings ({price} crowns)',
          price: 40,
          text: `Maren counts the coins and hands you a roll tied with faded red cord. "Do not let him change
                 the axle," she says. **You have Maren's drawings.**`,
          effect: [{ flag: { forge_end: 'paid' } }, { flag: 'forge_plans' }],
          go: 'w_saltmere' },

        { id: 'leave-maren',
          title: 'Leave her be, for now',
          go: 'w_saltmere' }
      ]
    }
  }
});
