// A NAME IN THE LEDGER
// Under the Salt Exchange lie the Salt Vaults, let out by the brokers to names in the great ledger only. In chapter 3
// you can get your name in: pay a deposit, talk your way in, or show the broker the wreckers' ledger from Skerry Point.
// Then the storehouse of Saltmere opens to you (flag store_saltmere, js/store-view.js).

STORY({
  id: 'salt-vaults',

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_vaults',
    title: 'A Name in the Ledger',
    type: 'Side quest',
    where: 'Saltmere · the Salt Exchange',
    glyph: 'V', colour: '#7A6A3A',
    text: { first: [
      { if: 'quest.q_vaults is done', text: 'Your name is in the great ledger, and a vault under the Exchange is yours to rent.' },
      `The Salt Vaults under the Exchange are let out to names in the great ledger only. Broker Idris Mott
       decides whose name goes in.`
    ] },
    steps: [
      { text: 'Get your name into the great ledger', done: 'quest.q_vaults is done' }
    ],
    choices: [
      { if: 'flag.vaults_end is paid', text: 'Paid the deposit', note: 'Money talks, in Saltmere' },
      { if: 'flag.vaults_end is talked', text: 'Talked your way in', note: 'Mott likes a good story' },
      { if: 'flag.vaults_end is ledger', text: `Showed Mott the wreckers' ledger`, note: 'He went very pale' }
    ],
    reward: 'A vault under the Salt Exchange'
  },

  // ---------- Where the story starts: an extra choice on the square ----------
  addTo: { w_saltmere: [
    { before: 'take-the-road', choices: [
      { id: 'ask-about-vaults',
        title: 'Ask the brokers about a vault under the Exchange',
        show: 'quest.q_crown is started and not quest.q_vaults is done',
        starts: 'q_vaults', badge: '@talk', repeat: true, day: true,
        go: 'sv_mott' }
    ] }
  ] },

  // ---------- The scenes ----------
  scenes: {

    sv_mott: {
      title: 'The Great Ledger',
      art: 'scene_saltmere',
      text: [
        `Under the Salt Exchange the air is dry and smells of brine and ink. **Idris Mott**, a broker
         with silver rings on every finger, sits behind a book as big as a door.`,
        `"The vaults," he says, "are for names. Names in here." He lays a hand on the ledger. "A name
         needs somebody to stand for it, or a deposit of thirty crowns, which stands for it just as
         well. Which are you?"`
      ],
      choices: [
        { id: 'pay-deposit',
          title: 'Pay the deposit ({price} crowns)',
          price: 30,
          text: `Mott counts the coins twice and writes your name in a beautiful hand. "Welcome to
                 Saltmere," he says, "properly." **The Salt Vaults are open to you.**`,
          effect: [
            { flag: { vaults_end: 'paid' } }, { flag: 'store_saltmere' },
            { quest: { q_vaults: 'done' }, rep: { merchants: 1 }, xp: 4 }
          ],
          go: 'sv_after' },

        { id: 'talk-your-way-in',
          title: 'Tell him who you are, and what you have done',
          show: 'not flag.vaults_tried',
          check: { skill: 'persuasion', level: 4 },
          success: {
            text: `You tell him about the Beacon, and Greyhold, and the road. Mott listens with his chin on
                   his rings. At the end he dips his pen. "A name like that," he says, "is better than a
                   deposit." **The Salt Vaults are open to you.**`,
            effect: [
              { flag: { vaults_end: 'talked' } }, { flag: 'store_saltmere' },
              { quest: { q_vaults: 'done' }, rep: { merchants: 1 }, xp: 6 }
            ],
            go: 'sv_after'
          },
          failure: {
            text: `Mott smiles politely all the way through. "A fine story," he says. "Thirty crowns."`,
            effect: { flag: 'vaults_tried' },
            go: 'sv_mott'
          } },

        { id: 'show-wreckers-ledger',
          title: `Lay the wreckers' ledger on top of his`,
          show: 'item.wreckers_ledger',
          text: `Mott opens it, reads one page, and closes it again very quietly. Some of the names in it
                 are in his book as well. "Whoever carries this," he says, "is a name I want in here, and
                 not out there." He writes, and he does not ask for a deposit. **The Salt Vaults are open
                 to you.**`,
          effect: [
            { flag: { vaults_end: 'ledger' } }, { flag: 'store_saltmere' },
            { quest: { q_vaults: 'done' }, xp: 6 }
          ],
          go: 'sv_after' },

        { id: 'not-now-mott',
          title: 'Not now',
          go: 'w_saltmere' }
      ]
    },

    sv_after: {
      title: 'The Salt Vaults',
      art: 'scene_saltmere',
      text: [
        `A clerk walks you down a stair and along a row of iron doors, each with a number and a ledger page
         of its own. "Fifty days at a time," he says. "The salt keeps the damp out. Nothing rots down here."`
      ],
      choices: [
        { id: 'to-the-vaults',
          title: 'Go into the Salt Vaults',
          go: '@store' },
        { id: 'back-to-saltmere',
          title: 'Back to the square',
          go: 'w_saltmere' }
      ]
    }
  }
});
