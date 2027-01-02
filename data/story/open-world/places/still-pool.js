// Choosing your skills again: one place on the coast, the Still Pool under Saltmere Abbey. First the story, then a page
// that names every skill you would lose, and only then does it happen. The rules: js/world-rules.js (pool.) and js/engine.js.
STORY({
  id: 'still-pool',
  title: 'The Still Pool',

  scenes: {
    w_pool: {
      title: 'The Still Pool',
      art: 'scene_saltmere_abbey',
      text: [
        `Sister Ada takes a lamp and leads you down, further than you thought the abbey went. At the bottom of the stairs lies a
         round pool, so still that the lamp seems to burn twice.`,
        `"Sailors come here," she says. "Widows. Once, a king. The water shows you the road you did not take. Step in, and you
         may take it after all. But it keeps the one you walked." She holds up the lamp and looks at you. "Most people look, and
         go home. That is allowed."`,
        '*The pool gives back the points of all your class skills, to choose again. The abbey asks {pool.price} crowns for the lamp oil.*'
      ],
      choices: [
        { id: 'look-into-water', title: 'Look into the water', show: 'pool.open', go: 'w_pool_sure' },
        { id: 'climb-back-up', title: 'Climb back up', go: 'w_sm_abbey' }
      ]
    },

    w_pool_sure: {
      title: 'The Road You Did Not Take',
      art: 'scene_saltmere_abbey',
      text: [
        'Your own face looks up at you, and behind it somebody who chose differently at every turn. One step, and it is done.',
        { if: 'pool.count is 1',
          text: `**You will forget this skill: {pool.skills}.** You get the points back to spend again. The skills of your folk and
                 your origin stay.`,
          else: `**You will forget these {pool.count} skills: {pool.skills}.** You get the points back to spend again. The skills of
                 your folk and your origin stay.` }
      ],
      choices: [
        { id: 'step-in',
          title: 'Yes, step in and forget them all ({price} crowns)',
          show: 'pool.open', repeat: true,
          price: 'pool.price',
          text: `The water is not cold. It is not anything. When you climb out, your hands feel new, as if they are waiting to
                 hear what they are good at. **Your skill points are back. Spend them under Hero → Skills.**`,
          effect: { do: 'choose-skills-again' },
          go: 'w_sm_abbey' },

        { id: 'step-back', title: 'No, step back from the edge', go: 'w_sm_abbey' }
      ]
    }
  }
});
