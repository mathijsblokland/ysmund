// LIES'S DEBT
// The woman from the ship owes Mira Saltfinger thirty crowns, and scrubs tankards until she does
// not.

STORY({
  id: 'lies-debt',
  chapter: 1,

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_lies',
    title: `Lies's Debt`,
    type: 'Side quest',
    where: 'The Sunken Quay',
    glyph: 'L', colour: '#5E4C8E',
    text: {
      if: 'quest.q_lies is done',
      text: 'Lies is free of her debt, thanks to you.',
      else: 'Lies owes Mira Saltfinger 30 crowns. Help her get free of it.'
    },
    steps: [ { text: 'Free Lies from her debt to Mira', done: 'quest.q_lies is done' } ],
    choices: [
      { if: 'flag.lies_friend', text: 'Got Lies free of Mira', note: 'Lies owes you · + Quay' }
    ],
    reward: 'A friend in the Quay'
  },

  // ---------- Choices that stand in more than one scene ----------
  shared: { 'free-lies': [
    { id: 'pay-lies-debt',
      title: `Pay Lies's debt ({price} crowns)`,
      show: 'quest.q_lies is active',
      price: 30,
      text: `Mira counts the coins. "Generous. Suspicious, but generous." Lies hugs you so hard
             your ribs creak.`,
      effect: { quest: { q_lies: 'done' }, flag: 'lies_friend', rep: { quay: 1 } },
      xp: 4,
      go: 'lies_free' },

    { id: 'win-lies-freedom',
      title: 'Win her freedom at knucklebones',
      show: 'quest.q_lies is active',
      once: 'ma_bones',
      check: { skill: 'deceit', level: 4 },
      success: {
        text: `Mira loses three times in a row and laughs like a gull. "Fine! Take her. You cheat
               beautifully, love."`,
        effect: { quest: { q_lies: 'done' }, flag: 'lies_friend', rep: { quay: 2 } },
        xp: 4,
        go: 'lies_free'
      },
      failure: {
        text: `Mira wins, and adds your stake to Lies's debt "for the trouble". **−5 crowns.**`,
        effect: { gold: -5 },
        go: '@here'
      } },

    { id: 'steal-iou',
      title: 'Steal the IOU from her ledger',
      show: 'quest.q_lies is active',
      once: 'ma_iou',
      check: { skill: 'stealth', level: 4, bonus: { if: 'learned.light_fingers', add: 1 } },
      success: {
        text: `One page torn out, folded, gone. Lies burns it in a lantern with shaking hands. Mira
               will notice eventually. Eventually is later.`,
        effect: { quest: { q_lies: 'done' }, flag: 'lies_friend', rep: { quay: -1 } },
        xp: 4,
        go: 'lies_free'
      },
      failure: {
        text: `"Looking for something, love?" Mira's smile does not reach her eyes.`,
        effect: { rep: { quay: -1 } },
        go: '@here'
      } }
  ] },

  // ---------- Where the story starts and comes back: additions to other scenes ----------
  addTo: {
    mira_a1: [
      { id: 'ask-about-lies',
        title: 'Ask about the woman in the corner',
        show: 'quest.q_lies is not started',
        starts: 'q_lies',
        text: `"Lies? She owes me thirty crowns, love. She works until she doesn't." Later, Lies
               whispers to you: "If you could get me out of this, I'd owe you. Properly." **New
               task.**`,
        effect: { quest: { q_lies: 'active' }, flag: 'met_lies' },
        go: '@here' },

      { use: 'free-lies' }
    ],
    mira: [ { use: 'free-lies' } ],
    mira_a3: { at: 'first', choices: [ { use: 'free-lies' } ] }
  },

  // ---------- The scenes ----------
  scenes: {

    lies_free: {
      title: 'Lies',
      art: 'scene_sunken_quay',
      enter: [ { flag: 'met_mira' }, { if: 'not item.black_shell', item: 'black_shell' } ],
      text: [
        `Outside, Lies breathes the cold air like it's wine. "I owe you. I know things in this
         town, and I know people. Whatever you need, ask."`,
        { if: 'not item.black_shell',
          text: `She presses a **black shell** into your palm. "So the doorman lets you in.
                 Always."` }
      ],
      choices: [ { id: 'continue', title: 'Continue', go: '@town' } ]
    }
  }
});
