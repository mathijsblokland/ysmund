// A LETTER FOR THE KEEPER
// Sister Ada of Saltmere Abbey sends a sealed letter to the keeper of the beacon in Ysmund. It is
// about the first fire.

STORY({
  id: 'letter-for-the-keeper',

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_letter',
    title: 'A Letter for the Keeper',
    type: 'Side quest',
    where: 'Saltmere Abbey · Ysmund',
    glyph: 'L', colour: '#8C7BB8',
    text: {
      if: 'quest.q_letter is done',
      text: 'The sisters and the keeper know about the two fires now.',
      else: 'Sister Ada asked you to bring a sealed letter to the beacon keeper in Ysmund.'
    },
    steps: [
      { text: 'Bring the letter to the beacon keeper in Ysmund, at night',
        done: 'not item.sealed_letter' },
      { text: 'Bring the reply back to Sister Ada', done: 'quest.q_letter is done' }
    ],
    choices: [],
    reward: '15 crowns · the Sea Chart'
  },

  // ---------- What counts as a clue ----------
  clues: [
    'saw_charts'
  ],

  // ---------- Where the story starts and comes back: additions to other scenes ----------
  addTo: {
    w_sm_abbey: {
      before: 'study-the-charts',
      choices: [
        { id: 'speak-with-ada',
          title: 'Speak with Sister Ada',
          show: 'quest.q_letter is not started',
          starts: 'q_letter',
          text: `"You come from Ysmund?" Sister Ada's ears twitch. "Then carry this to the keeper
                 of the beacon. Only the keeper. It is about the first fire." She presses a sealed
                 letter into your hand. **New task.**`,
          effect: { quest: { q_letter: 'active' }, item: 'sealed_letter' },
          xp: 1,
          go: 'w_sm_abbey' },

        { id: 'give-keepers-reply',
          title: `Give Sister Ada the keeper's reply`,
          show: 'quest.q_letter is active and item.keeper_reply',
          text: `Ada reads the reply and her tail goes very still. "Two fires," she says. "Then the
                 old charts are right." She gives you the chart: a sea stack north of Ysmund,
                 marked with a small flame. **+15 crowns, +1 Sea Chart.**`,
          effect: {
            item: { keeper_reply: -1, sea_chart: 1 },
            quest: { q_letter: 'done' },
            gold: 15,
            flag: 'ruin_known',
            known: 'ruin'
          },
          xp: 4,
          go: 'w_sm_abbey' }
      ]
    },
    w_ys_beacon: {
      before: 'tell-about-spire',
      choices: [
        { id: 'give-abbey-letter',
          title: 'Give Edda the letter from Saltmere Abbey',
          show: 'night and item.sealed_letter',
          text: `Edda breaks the seal and reads by the firelight. Twice. "The sisters kept the
                 star-charts of the first settlers," she says slowly. "They say our beacon was
                 never meant to burn alone." She writes a reply and seals it. "Take this back to
                 them." **You get the keeper's reply.**`,
          effect: [
            { item: { sealed_letter: -1, keeper_reply: 1 } },
            { if: 'quest.q_ruin is not started', quest: { q_ruin: 'active' } }
          ],
          xp: 2,
          go: 'w_ys_beacon' }
      ]
    }
  }
});
