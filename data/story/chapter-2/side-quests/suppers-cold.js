// SUPPER'S COLD
// If Pell came home, something under the mountain still talks through him in his sleep. If he did
// not, somebody goes down every night with a pot of supper to call him: Doran, or Pell's mother
// Runa if Doran is gone too.

STORY({
  id: 'suppers-cold',

  // ---------- Pieces of text that come back often ----------
  names: {
    // Who brings Pell his supper.
    seeker: { if: 'flag.doran_left and not flag.doran_up', text: 'Runa', else: 'Doran' },
    // The first hot meal in the Pack.
    meal: { first: [
      { if: 'item.fish_stew', text: 'Hearty Fish Stew' },
      { if: 'item.miners_pie', text: `Miner's Pie` },
      { if: 'item.spiced_chowder', text: 'Spiced Chowder' },
      { if: 'item.smoked_whale', text: 'Smoked Whale' }
    ] }
  },

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_supper',
    title: `Supper's Cold`,
    type: 'Side quest',
    where: 'Greyhold · the Lamp and Pick',
    glyph: 'P', colour: '#3F6E8C',
    text: { first: [
      { if: 'quest.q_supper is done',
        text: { first: [
          { if: 'flag.supper_end is sung',
            text: 'The clan sang the voice out of Pell. He does not remember you, and he sleeps.' },
          { if: 'flag.supper_end is kept',
            text: 'Pell kept the voice. The morning shift listens to him now.' },
          { if: 'flag.supper_end is guild',
            text: 'Pell hears the rock for the Guild, behind a window of real glass.' },
          { if: 'flag.supper_end is all',
            text: 'You brought Pell and six others up out of the dark.' },
          { if: 'flag.supper_end is four',
            text: 'You brought Pell and four others up. Two stayed behind.' },
          { if: 'flag.supper_end is one',
            text: 'You brought Pell home. The others are still down there.' }
        ] } },
      { if: 'flag.pell_saved',
        text: 'Pell came home from the Hollow, but every night something talks with his voice.' },
      `Pell never came up from the Hollow. But every night somebody takes him his supper, and the
       bowl comes back empty.`
    ] },
    steps: [
      { text: {
          if: 'flag.pell_saved',
          text: 'Sit with Pell at night',
          else: 'Go down with the supper, at night'
        },
        done: 'flag.supper_heard or flag.pell_home or flag.pell_asleep' },
      { text: 'Decide', done: 'quest.q_supper is done' }
    ],
    choices: [
      { if: 'flag.supper_end is kept',
        text: 'Let Pell keep the voice',
        note: 'He tells you where to dig' },
      { if: 'flag.supper_end is sung', text: 'Let the clan sing it out', note: 'He forgot you' },
      { if: 'flag.supper_end is guild', text: 'Told the Guild', note: 'Real glass in the windows' },
      { if: 'flag.supper_end is all', text: 'Went in for the others', note: 'Seven came home' },
      { if: 'flag.supper_word',
        text: 'Taught the Silence to say thank you',
        note: 'Nobody believes you' }
    ],
    reward: 'Crowns · what Greyhold tells its children about you'
  },

  // ---------- Where the story starts and comes back: extra choices in other scenes ----------
  addTo: { w_gh_inn: [
    { id: 'talk-to-seeker',
      title: {
        if: 'flag.pell_saved or (flag.doran_left and not flag.doran_up)',
        text: `Pell's mother wants to talk to you`,
        else: 'Sit down with Doran'
      },
      show: 'flag.ch2_done and quest.q_supper is not started',
      starts: 'q_supper', badge: '@talk', repeat: true,
      go: 'st_runa' },

    { id: 'sit-with-pell',
      title: 'Sit with Pell through the night',
      show: 'quest.q_supper is active and flag.pell_saved',
      need: 'night', needText: 'Only at night',
      repeat: true,
      go: 'st_pell_night' },

    { id: 'down-the-mine',
      title: 'Go down into the mine with {seeker}',
      show: 'quest.q_supper is active and not flag.pell_saved',
      need: 'night', needText: 'Only at night',
      repeat: true,
      go: 'st_pell_down' },

    { id: 'wait-for-night',
      title: 'Wait for nightfall',
      show: 'quest.q_supper is active and not night',
      badge: '@wait', repeat: true,
      text: 'You find a corner by the stove and let the afternoon go past.',
      effect: { time: 'night' },
      go: 'w_gh_inn' }
  ] },

  // ---------- The scenes ----------
  scenes: {

    st_runa: {
      title: `Supper's Cold`,
      art: 'scene_greyhold_inn',
      text: {
        if: 'flag.pell_saved',
        text: [
          `**Runa**, Pell's mother, has a miner's hands and the eyes of somebody who does not
           sleep. She sits down opposite you without asking.`,
          `"You brought my boy up," she says. "So I am asking you. He eats. He laughs. And every
           night he sits up in bed and talks, and it is not him." She pushes her mug round in a
           circle. "It uses my words. It says *supper's cold*."`
        ],
        else: {
          if: 'not flag.doran_left or flag.doran_up',
          text: [
            `**Doran** is sitting alone, with frost still in his scales that no fire seems to
             melt. There is a pot on the table with a cloth tied over it.`,
            `"Pell's supper," he says. "His mum cooks it, and I take it down. Every night. I call
             him, the way she does." He looks at you. "Twice now, something put the empty bowl
             back."`
          ],
          else: [
            `**Runa**, Pell's mother, is tying a cloth over a pot of stew. Nobody at the bar
             looks at her.`,
            `"I take it to the mine," she says. "Every night. I call him in, the way I always
             did. They think I am mad." She pulls the knot tight. "Doran's father thought so too.
             Then I showed him the bowl. It comes back *empty*."`
          ]
        }
      },
      choices: [
        { id: 'promise-runa',
          title: {
            if: 'flag.pell_saved',
            text: 'Promise to sit with Pell tonight',
            else: 'Promise to go down with {seeker} tonight'
          },
          starts: 'q_supper',
          text: {
            if: 'flag.pell_saved',
            text: `"He does not remember it in the morning," Runa says. "I do." **New task. Come
                   back at night.**`,
            else: `"Bring something warm," is all you hear. "It is cold where he is." **New task.
                   Come back at night. A hot meal in your Pack may help.**`
          },
          effect: { quest: { q_supper: 'active' } },
          xp: 2,
          go: 'w_gh_inn' },

        { id: 'not-now',
          title: 'Not now',
          go: 'w_gh_inn' }
      ]
    },

    st_pell_night: {
      title: 'The Voice in the Attic',
      art: 'scene_pell_attic',
      text: [
        `A small room under the roof. Pell is asleep with his mouth open, like any boy. Then, a
         little after midnight, he sits up. His eyes are open. There is frost on the inside of the
         window that was not there before.`,
        [
          `"Supper's cold," says something with Pell's mouth.`,
          { first: [
              { if: 'flag.outcome2 is "The Light Returned"',
                text: `"It came home. All of it came home. I wanted to say... what do you say? What
                       is the word?"` },
              { if: 'flag.outcome2 is "The Sealed Deep"',
                text: '"It is dark. Who shut the door? I was only asking."' },
              '"You are digging. It hurts. Put it back, put it back."'
            ] }
        ],
        { if: 'flag.supper_heard',
          text: `It is not angry. You are sure of that now. It is lonely, and Pell is the only one
                 who ever answered.` }
      ],
      choices: [
        { id: 'listen-to-meaning',
          title: 'Listen to what it means, not to what it says',
          show: 'not flag.supper_heard',
          check: {
            skill: 'lore',
            level: 3,
            bonus: { if: 'flag.c2_lore or flag.two_fires', add: 1 }
          },
          success: {
            text: `It has no words of its own. It has borrowed a boy's, and the first ones it found
                   were the ones his mother calls up the stairs. It is not hunting him. It is
                   *visiting*.`,
            effect: { flag: 'supper_heard' },
            xp: 3,
            go: 'st_pell_night'
          },
          failure: {
            text: `You ask it what it wants. It looks at you with great interest. "What do *you*
                   want?" it asks, and you find that hard to answer. You sit together until
                   morning. It does not hurt him. That is something.`,
            effect: { flag: 'supper_heard' },
            go: 'st_pell_night'
          } },

        { id: 'say-thank-you',
          title: 'Give it the word: "Thank you"',
          show: `flag.outcome2 is "The Light Returned" and flag.supper_heard and not
                 flag.supper_word`,
          text: `"Thank you," it repeats. It tries the word three or four times, like a child with
                 a new coat. The frost on the window grows into flowers. "*Thank you*," says the
                 Silence, with Pell's mouth, to you. And nobody in Greyhold will ever believe you.`,
          effect: { flag: 'supper_word' },
          xp: 3,
          go: 'st_pell_night' },

        { id: 'wake-pell',
          title: 'Wake Pell, and ask him what he wants',
          show: 'flag.supper_heard',
          repeat: true,
          go: 'st_pell_choice' },

        { id: 'back-downstairs',
          title: 'Go back downstairs',
          show: 'not flag.supper_heard',
          repeat: true,
          go: 'w_gh_inn' }
      ]
    },

    st_pell_choice: {
      title: 'What Pell Wants',
      art: 'scene_pell_attic',
      text: [
        `Pell listens to all of it with his knees pulled up under his chin. He is not even very
         surprised.`,
        `"It is not bad," he says. "It knows when the rock is going to move. It told me about the
         fourth shaft, before." He picks at his blanket. "Mum wants it gone. Hesk says the clan can
         sing it out. But then I will not remember any of it, she says. Not the singing. Not you,
         coming down." He looks at you. "What do you think?"`
      ],
      choices: [
        { id: 'let-hesk-sing',
          title: 'Let Hesk sing it out of him',
          text: `It takes one night and nine old voices. In the morning Pell comes down the stairs
                 and asks his mother who you are. Runa holds on to your sleeve for a moment, where
                 he cannot see it. That night, for the first time since the Hollow, she sleeps.`,
          effect: [
            { flag: { supper_end: 'sung', clan: { add: 2 } },
              quest: { q_supper: 'done' },
              gold: 20,
              xp: 10 },
            { if: 'night', time: 'next morning' }
          ],
          go: 'st_supper_after' },

        { id: 'let-him-keep-it',
          title: 'Let him keep it',
          text: `"Then it stays," says Pell, very seriously, as if you have both signed something.
                 Runa is quiet for a long time. Then she puts an extra bowl on the table. "If it is
                 going to use my words," she says, "it can come when I call."`,
          effect: [
            { flag: { supper_end: 'kept', clan: { add: 1 } },
              quest: { q_supper: 'done' },
              rep: { guild: 1 },
              xp: 10 },
            { if: 'night', time: 'next morning' }
          ],
          go: 'st_supper_after' },

        { id: 'tell-orsa',
          title: 'Tell Orsa Vane what the boy can do',
          text: `"He can *hear the rock*?" says Orsa. She has already picked up her pen. It is a
                 good contract. A house with real glass, meat every day, and a guard on the door.
                 For his safety, she says. Runa reads it twice and signs it, because what else can
                 she do. She does not say goodbye to you.`,
          effect: [
            { flag: { supper_end: 'guild', clan: { add: -2 } },
              quest: { q_supper: 'done' },
              gold: 60,
              rep: { guild: 2 },
              xp: 6 },
            { if: 'night', time: 'next morning' }
          ],
          go: 'st_supper_after' }
      ]
    },

    st_pell_down: {
      title: 'The Bowl Comes Back Empty',
      art: 'scene_crystal_gallery',
      text: [
        [
          { first: [
              { if: 'flag.outcome2 is "The Sealed Deep"',
                text: `The clan closed the gallery, but above it runs an old air shaft, just wide
                       enough for a thin miner and a pot of stew.` },
              { if: 'flag.outcome2 is "The Light Returned"',
                text: `The gallery is dark now. The crystal is only glass, and it rings softly when
                       you touch it.` },
              `You go down past the picks and the carts, to a side gallery where the diggers do not
               like to work.`
            ] },
          `{seeker} puts the bowl down on a flat stone and calls. "Pelle. Pelle, supper's cold."`
        ],
        `Nothing. Then, at the edge of your lantern, bare feet. **Pell.** White as salt, frost on
         his eyelashes, a spoon in his hand. He eats without tasting. He does not see you.`
      ],
      choices: [
        { id: 'give-something-hot',
          title: 'Give him something hot from your own Pack ({meal})',
          show: 'item.fish_stew or item.miners_pie or item.spiced_chowder or item.smoked_whale',
          text: `You hold the bowl so that the steam goes into his face. He stops. He *smells* it.
                 "That's not hers," Pell says, in a voice like a rusty hinge. "Hers has turnip."
                 And then he starts to shake, which is the best thing you have seen all week.`,
          effect: [
            { first: [
              { if: 'item.fish_stew', item: { fish_stew: -1 } },
              { if: 'item.miners_pie', item: { miners_pie: -1 } },
              { if: 'item.spiced_chowder', item: { spiced_chowder: -1 } },
              { if: 'item.smoked_whale', item: { smoked_whale: -1 } }
            ] },
            { flag: 'pell_home' }
          ],
          xp: 4,
          go: 'st_pell_others' },

        { id: 'hold-up-rune-light',
          title: 'Hold up a rune of light',
          show: 'item.rune_of_light',
          text: `The rune burns white and is gone. When you can see again, a boy is standing there
                 with a spoon, blinking. "Why is it so *cold*?" says Pell.`,
          effect: { item: { rune_of_light: -1 }, flag: 'pell_home' },
          xp: 4,
          go: 'st_pell_others' },

        { id: 'call-together',
          title: 'Call him together with {seeker}',
          check: {
            skill: 'persuasion',
            level: 4,
            bonus: { if: 'flag.doran_told or (flag.doran_left and not flag.doran_up)', add: 1 }
          },
          success: {
            text: `"Pelle!" You sound ridiculous. You sound like a whole street calling a child in
                   from the snow. The spoon stops halfway. "All *right*," says Pell crossly. "I'm
                   coming." And then he looks round, and sees where he is.`,
            effect: { flag: 'pell_home' },
            xp: 4,
            go: 'st_pell_others'
          },
          failure: {
            text: `He finishes the bowl, puts it down carefully where it stood, and turns to go
                   back into the dark. {seeker} catches his hand and will not let go. So that is
                   how you bring him up: asleep on his feet, cold as a stone, holding a spoon.`,
            effect: { flag: 'pell_asleep' },
            xp: 2,
            go: 'st_pell_others'
          } }
      ]
    },

    st_pell_others: {
      title: 'Six More',
      art: 'scene_crystal_gallery',
      text: [
        { if: 'flag.pell_home',
          text: `"There are others," Pell says, with his teeth chattering. "Six. They stand further
                 in. They do not come when you call, because nobody calls them."`,
          else: `Behind him in the dark, further in, you see them: six more, pale and still,
                 standing with their faces to the wall. Nobody has brought them any supper.` },
        'The way out is behind you. The lantern has perhaps an hour left.'
      ],
      choices: [
        { id: 'bring-them-out',
          title: 'Go in and bring them out, one by one',
          check: { skill: 'survival', level: 4, bonus: { if: 'item.keepers_lantern', add: 1 } },
          success: {
            text: `You tie them together with a rope, like children on a walk. It takes the whole
                   hour and a little more. At the top, Foreman Brann counts them, and counts them
                   again, and then he has to go and stand behind the shed for a while.`,
            effect: [
              { flag: { supper_end: 'all', clan: { add: 1 } },
                quest: { q_supper: 'done' },
                gold: 30,
                rep: { guild: 2 },
                xp: 12 },
              { if: 'night', time: 'next morning' }
            ],
            go: 'st_supper_after'
          },
          failure: {
            text: `You get four of them onto the rope before the lantern dies. You walk the last
                   stretch blind, with one hand on the wall, counting. Four. Four. When Brann goes
                   back with twenty lamps, the other two are gone. **−3 health.**`,
            effect: [
              { health: -3,
                flag: { supper_end: 'four' },
                quest: { q_supper: 'done' },
                gold: 20,
                rep: { guild: 1 },
                xp: 9 },
              { if: 'night', time: 'next morning' }
            ],
            go: 'st_supper_after'
          } },

        { id: 'take-pell-up',
          title: 'Take Pell up now, while you still have light',
          text: `{seeker} looks back once. You do not. In the morning you tell Brann where the
                 others are. He writes down six names. By then the gallery is empty, and there are
                 six bowls standing on the flat stone, all of them clean.`,
          effect: [
            { flag: { supper_end: 'one' }, quest: { q_supper: 'done' }, gold: 15, xp: 7 },
            { if: 'night', time: 'next morning' }
          ],
          go: 'st_supper_after' }
      ]
    },

    st_supper_after: {
      title: 'Supper',
      art: 'scene_greyhold_inn',
      text: { first: [
        { if: 'flag.supper_end is sung',
          text: `You pass the house a week later. A boy is throwing snowballs at a wall. He is a
                 bad shot. From the window somebody calls: "Pelle! Supper's cold!" and he runs.
                 **+20 crowns. The old clan trusts you more.**` },
        { if: 'flag.supper_end is kept',
          text: `"Do not dig on the left today," Pell tells the morning shift, with his mouth full.
                 They laugh at him. They do not dig on the left. Nobody laughs the next day. **+1
                 Greyhold Guild. The clan trusts you more. Pell will tell you where to dig: +1 at
                 the spoil heaps.**` },
        { if: 'flag.supper_end is guild',
          text: `The Guild's new house has real glass in the windows. At night there is a light on
                 behind it, and a boy sitting very straight, listening, while a man with a ledger
                 writes down what he says. **+60 crowns, +2 Greyhold Guild. The clan trusts you
                 less.**` },
        { if: 'flag.supper_end is all',
          text: [
            [
              `There is not a free chair in the Lamp and Pick. Seven miners eat as if they are paid
               for it.`,
              { if: 'flag.pell_home',
                text: 'Pell talks the whole time.',
                else: `Pell wakes up on the third day, in the middle of the soup, and asks why
                       everybody is staring.` },
              'Runa has put your bowl next to hers. **+30 crowns, +2 Greyhold Guild.**'
            ]
          ] },
        { if: 'flag.supper_end is four',
          text: [
            [
              `Five came home. In the Lamp and Pick they drink to the five, and then, more quietly,
               to the two.`,
              { if: 'flag.pell_home',
                text: 'Pell sits between Runa and the fire and holds on to both.',
                else: 'Pell wakes up on the third day, and asks for turnip.' },
              '**+20 crowns, +1 Greyhold Guild.**'
            ]
          ] },
        { if: 'flag.supper_end is one',
          text: [
            [
              { if: 'flag.pell_home',
                text: 'Pell is home.',
                else: 'Pell wakes up on the third day, and asks for turnip.' },
              `Runa thanks you, and means it. But every night, six women from the lower street now
               tie a cloth over a pot and walk to the mine. **+15 crowns.**`
            ]
          ] }
      ] },
      choices: [ { id: 'back-to-inn', title: 'Back to the inn', go: 'w_gh_inn' } ]
    }
  }
});
