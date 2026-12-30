// THE QUIETEST NIGHT
// The wind has built a lip of snow above Greyhold. Until the frost sets it at dawn, one loud noise
// can bring it down. You have time for three of four noises. Then: bring it down yourself on the
// empty Upper Street, or wait.

STORY({
  id: 'quietest-night',

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_quiet',
    title: 'The Quietest Night',
    type: 'Side quest',
    where: 'Greyhold, one night',
    glyph: 'Q', colour: '#B04A34',
    text: {
      if: 'quest.q_quiet is done',
      text: { first: [
        { if: 'flag.quiet_end is held', text: 'Greyhold kept quiet until dawn, and lost nothing.' },
        { if: 'flag.quiet_end is powder',
          text: `Dagna brought the snow down on the Upper Street. Eleven houses, and nobody in
                 them.` },
        { if: 'flag.quiet_end is fell',
          text: 'The snow came down. Everybody was in the cellar, except you.' }
      ] },
      else: 'A wave of snow hangs over Greyhold. Until dawn, one loud noise can bring it down.'
    },
    steps: [
      { text: 'Silence three of the four noises', done: 'flag.quiet_n >= 3' },
      { text: 'Bring it down, or wait', done: 'quest.q_quiet is done' }
    ],
    choices: [
      { if: 'flag.quiet_end is held', text: 'Waited for the frost', note: 'Nothing was lost' },
      { if: 'flag.quiet_end is powder',
        text: 'Brought the snow down',
        note: 'Eleven empty houses' },
      { if: 'flag.quiet_end is fell', text: 'Waited too long', note: 'Dug out by your boots' }
    ],
    reward: 'Crowns · a town that sleeps'
  },

  // ---------- Where the story starts and comes back: extra choices in other scenes ----------
  addTo: {
    w_greyhold: {
      text: { first: [
        { if: 'flag.quiet_end is held and flag.quiet_sock',
          text: `Your sock hangs from the shift bell. Nobody wants to be the one who takes it
                 down.` },
        { if: 'flag.quiet_end is held',
          text: `When a door slams, half the street still looks up. Then they grin at each other.` },
        { if: 'flag.quiet_end',
          text: 'On the Upper Street, new beams stand yellow against the snow.' }
      ] },
      choices: [
        { id: 'ask-why-whispering',
          title: 'Everybody is whispering. Ask why',
          show: `quest.q_quiet is not started and not quest.q_hollow is active and (quest.q_mine is
                 done or flag.ch2_done)`,
          starts: 'q_quiet', badge: '@talk', repeat: true,
          go: 'st_snow' },

        { id: 'keep-greyhold-quiet',
          title: 'Go on keeping Greyhold quiet',
          show: 'quest.q_quiet is active',
          repeat: true,
          go: 'st_hush' }
      ]
    }
  },

  // ---------- The scenes ----------
  scenes: {

    st_snow: {
      title: 'The Quietest Night',
      art: 'scene_greyhold',
      text: [
        `A Drakkin with a rope round her waist puts her hand over your mouth. She points up. Above
         the roofs of Greyhold hangs a wave of snow as big as the town itself, curled over like a
         finger.`,
        `"**Dagna**," she whispers. "Roofs and chimneys. At dawn the frost sets it hard, and then
         we can cut it down in pieces. Until dawn, one loud noise..." She lets her hand fall, flat,
         on her other hand. You look round at Greyhold: at the forges, the bells and the miners.
         The loudest town on the coast.`
      ],
      choices: [
        { id: 'whisper-what-you-need',
          title: 'Whisper: "What do you need?"',
          starts: 'q_quiet',
          text: `"Somebody who can be in three places," Dagna whispers. She has already cleared the
                 Upper Street, right under the snow. Everybody from there is in the cellar of the
                 Lamp and Pick, on straw. **New task. There are four noises in this town tonight,
                 and you have time for three.**`,
          effect: { time: 'night', quest: { q_quiet: 'active' } },
          xp: 2,
          go: 'st_hush' },

        { id: 'tiptoe-away',
          title: 'Nod, and tiptoe away',
          repeat: true,
          go: 'w_greyhold' }
      ]
    },

    st_hush: {
      title: 'Sssh',
      art: 'scene_greyhold_snow',
      text: {
        if: 'flag.quiet_n < 3',
        text: [
          { first: [
              { if: 'flag.quiet_n is 0',
                text: `Greyhold on tiptoe. Miners carry their boots in their hands. A cart goes by
                       on wheels wrapped in blankets.` },
              { if: 'flag.quiet_n is 1',
                text: `Somewhere a door creaks, and a whole street holds its breath. Nothing. A
                       little snow comes down, as fine as flour.` },
              { if: 'flag.quiet_n is 2',
                text: `Four o'clock. You can hear your own heart, and you wish that it would keep
                       it down.` }
            ] }
        ],
        else: [
          `The darkest hour. You stand with Dagna on the roof of the mine office. Over your heads
           the snow makes a sound like a very old bed.`,
          { first: [
              { if: 'flag.quiet_ok >= 3',
                text: 'The town below is so quiet that you could be the last two people alive.' },
              { if: 'flag.quiet_ok is 2', text: 'The town is almost quiet. Almost.' },
              'The town is trying. You can hear it trying from here.'
            ] },
          `"I have powder on the ridge," Dagna whispers. "I can bring it down now, on the Upper
           Street. Eleven houses, all empty. Or we wait for the frost, and lose nothing. Or
           *everything*."`
        ]
      },
      choices: [
        { id: 'quiet-forge',
          title: 'The forge: get the smith to stop',
          show: 'flag.quiet_n < 3',
          once: 'quiet_forge',
          check: { skill: 'persuasion', level: 3 },
          success: {
            text: `The smith has not let her fire go out in nineteen years. You do not talk about
                   the fire. You ask if she has ever seen her own hands clean. She looks at them.
                   She puts down the hammer on a folded apron, as if it is a child.`,
            effect: { flag: { quiet_n: { add: 1 }, quiet_ok: { add: 1 } } },
            xp: 3,
            go: 'st_hush'
          },
          failure: {
            text: `"In a minute," says the smith, and hits it twice more. You both look up. It
                   holds. She turns as grey as ash and puts the hammer down. But everybody heard
                   it, and so did the snow.`,
            effect: { flag: { quiet_n: { add: 1 } } },
            xp: 1,
            go: 'st_hush'
          } },

        { id: 'quiet-mine',
          title: 'The mine: tie up the shift bell',
          show: 'flag.quiet_n < 3',
          once: 'quiet_bell',
          check: { skill: 'stealth', level: 3 },
          success: {
            text: `It rings by itself, with a water wheel, at midnight. You climb the frame in the
                   dark and pull your own sock over the clapper. At midnight the bell of Greyhold
                   says *fup*. Twelve times.`,
            effect: { flag: { quiet_n: { add: 1 }, quiet_ok: { add: 1 }, quiet_sock: true } },
            xp: 3,
            go: 'st_hush'
          },
          failure: {
            text: `You get there at one second to twelve and stop the clapper with your hand. All
                   twelve times. You do not make a sound. You think of several. **−2 health.**`,
            effect: { flag: { quiet_n: { add: 1 } }, health: -2 },
            xp: 1,
            go: 'st_hush'
          } },

        { id: 'quiet-cellar',
          title: 'The cellar: a baby is about to cry',
          show: 'flag.quiet_n < 3',
          once: 'quiet_baby',
          check: { skill: 'craft', level: 2, bonus: { if: 'learned.minor_mending', add: 1 } },
          success: {
            text: `Forty people on straw are watching one very small, very red face. You twist a
                   bit of clean cloth, dip it in honey, and offer it. The face thinks about this.
                   It closes its mouth on the cloth. Forty people breathe out through their noses.`,
            effect: { flag: { quiet_n: { add: 1 }, quiet_ok: { add: 1 } } },
            xp: 3,
            go: 'st_hush'
          },
          failure: {
            text: `It looks at you, and its lip begins to shake. A huge miner with a broken nose
                   takes it out of your arms, puts it inside his shirt, and hums so low that you
                   feel it in the floor. It works, mostly.`,
            effect: { flag: { quiet_n: { add: 1 } } },
            xp: 1,
            go: 'st_hush'
          } },

        { id: 'quiet-inn',
          title: 'The inn: the night shift is going to sing',
          show: 'flag.quiet_n < 3',
          once: 'quiet_choir',
          check: { skill: 'deceit', level: 3 },
          success: {
            text: `They always sing when the shift ends. You tell them there is a new game from the
                   south: the first man to make a sound pays for the whole table. They sit there
                   until dawn with their arms crossed, purple in the face, hating you. Not one of
                   them pays.`,
            effect: { flag: { quiet_n: { add: 1 }, quiet_ok: { add: 1 } } },
            xp: 3,
            go: 'st_hush'
          },
          failure: {
            text: `"Sssh!" you say. "SSSH!" thirty miners tell each other, all at once. It is the
                   loudest whisper you have ever heard. Something shifts, high up in the dark.`,
            effect: { flag: { quiet_n: { add: 1 } } },
            xp: 1,
            go: 'st_hush'
          } },

        { id: 'bring-it-down',
          title: 'Bring it down now, on the empty street',
          show: 'not flag.quiet_n < 3',
          text: `Dagna lights the fuse and takes your hand. She has a grip like a vice. The ridge
                 coughs once, and then the whole winter comes down past you, slowly, like a
                 curtain. When it is over, there is no Upper Street. In the cellar, forty people
                 have not made a sound.`,
          effect: {
            flag: { quiet_end: 'powder' },
            quest: { q_quiet: 'done' },
            xp: 8,
            gold: 20,
            rep: { guild: 1 },
            time: 'next morning'
          },
          go: 'st_quiet_after' },

        { id: 'wait-for-frost',
          title: 'Wait for the frost',
          show: 'not flag.quiet_n < 3 and flag.quiet_ok >= 2',
          text: `You wait. You do not talk. Once, a cat jumps off a wall, and you both nearly die.
                 And then the edge of the snow turns pink, and gold, and something goes *tick* all
                 along the ridge, like a key in a lock. "Frost," says Dagna out loud. It is the
                 first word you have heard all night, and it sounds enormous.`,
          effect: {
            flag: { quiet_end: 'held' },
            quest: { q_quiet: 'done' },
            xp: 11,
            gold: 30,
            rep: { guild: 2 },
            time: 'next morning'
          },
          go: 'st_quiet_after' },

        { id: 'wait-too-loud',
          title: 'Wait for the frost. It has not been quiet enough',
          show: 'not flag.quiet_n < 3 and flag.quiet_ok < 2',
          text: `You wait. An hour before dawn a dropped spoon rings on a stone floor somewhere
                 below. It is a very small sound. Dagna looks at you, and there is time for her to
                 look sorry. Then the whole winter comes down: the Upper Street, and the forge
                 roof, and you. They dig you out by your boots. **−4 health. Everybody else was in
                 the cellar.**`,
          effect: {
            flag: { quiet_end: 'fell' },
            quest: { q_quiet: 'done' },
            xp: 7,
            health: -4,
            time: 'next morning'
          },
          go: 'st_quiet_after' }
      ]
    },

    st_quiet_after: {
      title: 'The Loudest Morning',
      art: 'scene_greyhold',
      text: { first: [
        { if: 'flag.quiet_end is held',
          text: [
            `At noon they cut the snow down in blocks, and Greyhold makes up for lost time. Every
             hammer, every bell, every miner. Somebody is beating a pan with a spoon only because
             it is allowed.`,
            `Dagna shouts something in your ear. You think it is *thank you*. **+30 crowns, +2
             Greyhold Guild.**`
          ] },
        { if: 'flag.quiet_end is powder',
          text: `Eleven families stand in front of a white field. An old man points out where his
                 door was. Then they get shovels. "Nobody is under it," says Dagna. "I have done
                 this for thirty years, and I have never before been able to say that." **+20
                 crowns, +1 Greyhold Guild.**` },
        { if: 'flag.quiet_end is fell',
          text: `You drink something hot that tastes of soot. Round you, people are counting. They
                 count twice. Everybody is there. "Then it is only roofs," says Dagna. "I *like*
                 roofs." She has lost her voice completely, and she says it anyway.` }
      ] },
      choices: [ { id: 'back-to-street', title: 'Back to the street', go: 'w_greyhold' } ]
    }
  }
});
