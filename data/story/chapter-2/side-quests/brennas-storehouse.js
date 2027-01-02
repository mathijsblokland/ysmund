// BRENNA'S STOREHOUSE
// Since the new seam, crates of blue go missing from Brenna's storehouse at night, and the door is never forced.
// An old drift of the mine comes out under her floor. The one who climbs up it is Tolle, a miner the Guild let go.
// Whatever you do with him, Brenna lets you a room afterwards: her storehouse opens to you (flag store_greyhold),
// and from then on the storehouses of Ysmund and Hvitmark too, once those towns like you (js/store-view.js).

STORY({
  id: 'brennas-storehouse',

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_cellar',
    title: `Brenna's Storehouse`,
    type: 'Side quest',
    where: 'Greyhold · the storehouse by the Guild Market',
    glyph: 'B', colour: '#2E6566',
    text: { first: [
      { if: 'flag.cellar_end is guild', text: 'Tolle is in the Guild lock-up, and Brenna has a room for you.' },
      { if: 'flag.cellar_end is watch', text: 'Tolle keeps watch over the crates he used to steal, and Brenna has a room for you.' },
      { if: 'flag.cellar_end is gone', text: 'The old drift is bricked up, Tolle is gone, and Brenna has a room for you.' },
      `Since the new seam, crates of blue crystal go missing from Brenna's storehouse at night. The door
       is never forced.`
    ] },
    steps: [
      { text: 'Keep watch in the storehouse, at night', done: 'flag.cellar_seen' },
      { text: 'Decide what happens to the thief', done: 'quest.q_cellar is done' }
    ],
    choices: [
      { if: 'flag.cellar_end is guild', text: 'Handed Tolle to the Guild', note: 'Brenna paid the bounty' },
      { if: 'flag.cellar_end is watch', text: 'Got Tolle a job', note: 'Set a thief to catch a thief' },
      { if: 'flag.cellar_end is gone', text: 'Let him go', note: 'And bricked up the drift' }
    ],
    reward: 'A room in her storehouse'
  },

  // ---------- Where the story starts and comes back: extra choices in other scenes ----------
  addTo: { w_greyhold: [
    { before: 'take-the-road', choices: [
      { id: 'brenna-has-a-problem',
        title: 'Brenna the storekeeper wants a word',
        show: '(quest.q_hollow is started or flag.ch2_done) and quest.q_cellar is not started',
        starts: 'q_cellar', badge: '@talk', repeat: true,
        go: 'bs_brenna' },

      { id: 'keep-watch-storehouse',
        title: `Keep watch in Brenna's storehouse`,
        show: 'quest.q_cellar is active and not flag.cellar_seen',
        need: 'night', needText: 'Only at night',
        repeat: true,
        go: 'bs_night' },

      { id: 'talk-to-tolle',
        title: 'Decide what happens to Tolle',
        show: 'quest.q_cellar is active and flag.cellar_seen',
        repeat: true,
        go: 'bs_tolle' },

      { id: 'wait-for-night-storehouse',
        title: 'Wait for nightfall',
        show: 'quest.q_cellar is active and not flag.cellar_seen and not night',
        badge: '@wait', repeat: true,
        text: 'You sit on an upturned crate by the storehouse door and let the day go past.',
        effect: { time: 'night' },
        go: 'w_greyhold' }
    ] }
  ] },

  // ---------- The scenes ----------
  scenes: {

    bs_brenna: {
      title: `Brenna's Storehouse`,
      art: 'scene_greyhold',
      text: [
        `**Brenna** keeps the storehouse by the Guild Market: a long stone shed, dry as a bone, with one
         door and one key, and the key is round her neck.`,
        `"Three crates of blue," she says, "in nine nights. The door locked, the key on me, and the dust on
         the floor not even stirred." She spits. "Since that new seam, everybody in Greyhold is a thief or
         thinks about it. Sit up one night for me. If you catch who it is, there is a room in here for you,
         at a fair price. I do not say that to many."`
      ],
      choices: [
        { id: 'promise-brenna',
          title: 'Promise to sit up one night in the storehouse',
          starts: 'q_cellar',
          text: `"Bring a lamp you can cover," Brenna says, "and do not snore." **New task. Come back at
                 night.**`,
          effect: { quest: { q_cellar: 'active' } },
          xp: 2,
          go: 'w_greyhold' },

        { id: 'not-now-brenna',
          title: 'Not now',
          go: 'w_greyhold' }
      ]
    },

    bs_night: {
      title: 'A Sound under the Floor',
      art: 'scene_greyhold_mine',
      text: [
        `Crates in the dark, and the smell of cold stone. A little after midnight you hear it: not at the
         door, but *under* you. Scraping. A flagstone in the back corner lifts, and a thin grey hand
         comes up and feels about for the nearest crate.`,
        `The floor of the storehouse is the roof of an old drift of the mine, one that nobody has walked
         in forty years. Nobody but this one.`
      ],
      choices: [
        { id: 'catch-unseen',
          title: 'Wait until he is all the way up, then catch him',
          check: { skill: 'stealth', level: 3 },
          success: {
            text: `You let him climb out, lift a crate, turn round. Then your hand is on his collar. He is
                   no boy: a grey, bony man in a miner's coat, who sits down on the crate and does not even
                   try to run. "Tolle," he says. "Twenty years in the fourth shaft. The Guild let me go
                   when the new seam came. They wanted younger backs."`,
            effect: { flag: 'cellar_seen' },
            xp: 3,
            go: 'bs_tolle'
          },
          failure: {
            text: `A crate creaks under your knee. The hand vanishes, the flagstone drops back, and you hear
                   running feet far below. **He will be back another night. Keep watch again.**`,
            go: 'w_greyhold'
          } },

        { id: 'grab-the-hand',
          title: 'Grab the hand, and hold on',
          check: { skill: 'arms', level: 4 },
          success: {
            text: `You get his wrist and pull, and a grey, bony man comes up out of the floor like a cork.
                   He does not fight. He sits down on the nearest crate, out of breath. "Tolle," he says.
                   "Twenty years in the fourth shaft. The Guild let me go when the new seam came."`,
            effect: { flag: 'cellar_seen' },
            xp: 3,
            go: 'bs_tolle'
          },
          failure: {
            text: `He is stronger than he looks, and slippery with mud. The hand twists free and is gone,
                   and the flagstone drops back with a bang. **He will be back another night. Keep watch
                   again.**`,
            go: 'w_greyhold'
          } }
      ]
    },

    bs_tolle: {
      title: 'Tolle',
      art: 'scene_greyhold',
      text: [
        `In the morning Brenna stands over Tolle with her arms folded. He has told you everything: the
         drift, the buyer in the Lamp and Pick, two daughters and a winter with no work.`,
        `"Well?" says Brenna, to you, not to him. "You caught him. You say."`
      ],
      choices: [
        { id: 'hand-to-guild',
          title: 'Hand him over to the Guild',
          text: `The Guild clerk writes his name down very neatly. Brenna pays you the bounty out of her
                 own purse and does not look at Tolle when they take him. "Fair is fair," she says.
                 **Brenna's storehouse is open to you.**`,
          effect: [
            { flag: { cellar_end: 'guild' } }, { flag: 'store_greyhold' },
            { quest: { q_cellar: 'done' }, gold: 15, rep: { guild: 1 }, xp: 8 }
          ],
          go: 'bs_after' },

        { id: 'give-him-work',
          title: 'Ask Brenna to give him the night watch',
          check: { skill: 'persuasion', level: 3 },
          success: {
            text: `"Who knows this floor better than him?" you say. Brenna looks at Tolle for a long time.
                   "Two crowns a week, and you brick that hole up yourself." Tolle nods so hard his teeth
                   click. **Brenna's storehouse is open to you.**`,
            effect: [
              { flag: { cellar_end: 'watch', clan: { add: 1 } } }, { flag: 'store_greyhold' },
              { quest: { q_cellar: 'done' }, xp: 10 }
            ],
            go: 'bs_after'
          },
          failure: {
            text: `"A thief to guard my crates?" Brenna laughs without any fun in it. "Choose again, and
                   choose something sensible."`,
            go: 'bs_tolle'
          } },

        { id: 'let-him-go',
          title: 'Let him go, and brick up the drift',
          text: `You give Tolle a day's start. Brenna grumbles, but she mixes the mortar herself, and by
                 evening the old drift is a wall. "I did not see him go," she says. "I did not see
                 anything." **Brenna's storehouse is open to you.**`,
          effect: [
            { flag: { cellar_end: 'gone' } }, { flag: 'store_greyhold' },
            { quest: { q_cellar: 'done' }, xp: 8 }
          ],
          go: 'bs_after' }
      ]
    },

    bs_after: {
      title: 'A Room of Your Own',
      art: 'scene_greyhold',
      text: [
        `Brenna shows you a dry corner at the back, behind a door of its own. "Fifty days at a time," she
         says. "You choose how much room. Nobody touches it but you."`,
        `She hesitates. "And tell the storekeepers in Ysmund and Hvitmark that Brenna sent you. They will
         listen, if the town likes you."`
      ],
      choices: [
        { id: 'to-the-storehouse',
          title: `Go into Brenna's storehouse`,
          go: '@store' },
        { id: 'back-to-square',
          title: 'Back to the square',
          go: 'w_greyhold' }
      ]
    }
  }
});
