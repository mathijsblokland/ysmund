// A COMPASS FOR RURIK
// You left chapter 1 with the compass of the Grey Tern still in your pack (brothers-compass.js).
// Rurik is in the harbour of Ysmund.

STORY({
  id: 'compass-for-rurik',
  title: 'A Compass for Rurik',

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_compass',
    title: `A Brother's Compass`,
    type: 'Side quest',
    where: 'Ysmund harbour',
    glyph: 'C', colour: '#7D8C97',
    text: {
      if: 'quest.q_compass is done',
      text: `You gave Rurik his brother's compass. He has a boat for you, any time.`,
      else: `You still carry the brass compass from the wreck of the Grey Tern. It belonged to
             Rurik's brother.`
    },
    steps: [
      { text: 'Give the compass to Rurik in Ysmund harbour', done: 'quest.q_compass is done' }
    ],
    choices: [],
    reward: '+1 Sunken Quay · a friend with a boat'
  },

  // ---------- Where the story starts and comes back: additions to other scenes ----------
  addTo: {
    w_ysmund: { enter: {
      if: 'item.brass_compass and not quest.q_compass is done',
      quest: { q_compass: 'active' }
    } },
    w_camp: { enter: {
      if: 'item.brass_compass and not quest.q_compass is done',
      quest: { q_compass: 'active' }
    } },
    w_greyhold: { enter: {
      if: 'item.brass_compass and not quest.q_compass is done',
      quest: { q_compass: 'active' }
    } },
    w_saltmere: { enter: {
      if: 'item.brass_compass and not quest.q_compass is done',
      quest: { q_compass: 'active' }
    } },
    w_ruin: { enter: {
      if: 'item.brass_compass and not quest.q_compass is done',
      quest: { q_compass: 'active' }
    } },
    w_ys_harbour: {
      before: 'gather_ysmund',
      choices: [
        { id: 'give-compass',
          title: `Give Rurik his brother's compass`,
          show: 'item.brass_compass',
          repeat: true,
          text: `Rurik turns the compass over in his big hands and does not say anything for a
                 while. "He would have liked you," he says at last. "Keep your crowns. Next time
                 you need a boat, you have one." **+1 Sunken Quay.**`,
          effect: {
            item: { brass_compass: -1 },
            quest: { q_compass: 'done' },
            flag: 'rurik_friend',
            rep: { quay: 1 }
          },
          xp: 2,
          go: 'w_ys_harbour' }
      ]
    }
  }
});
