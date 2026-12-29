// THE SECOND SHADOW
// Oomba Reed, a Frogfolk actor whose company went broke, tours the inns as you. He does not look
// like you at all.

STORY({
  id: 'second-shadow',

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_double',
    title: 'The Second Shadow',
    type: 'Side quest',
    where: 'Saltmere · the Striped Sail, at night',
    glyph: 'O', colour: '#8C5A2E',
    text: {
      if: 'quest.q_double is done',
      text: { first: [
        { if: 'flag.double_end is share',
          text: 'Oomba Reed goes on being you, with dragons, and you get your share.' },
        { if: 'flag.double_end is truth',
          text: 'Oomba Reed plays you as you were: afraid, and going up the stairs anyway.' },
        { if: 'flag.double_end is stop',
          text: 'Oomba Reed gave you your name back. He guts herring now.' }
      ] },
      else: `Somebody in Saltmere is telling your story on a stage, as if he is you. He eats a lot
             of goose.`
    },
    steps: [
      { text: 'See the show at the Striped Sail, at night', done: 'quest.q_double is done' },
      { text: 'Decide who may be you', done: 'quest.q_double is done' }
    ],
    choices: [
      { if: 'flag.double_end is share', text: 'Let Oomba go on', note: 'You have slain a whale' },
      { if: 'flag.double_end is truth', text: 'Told him how it really was', note: 'A better play' },
      { if: 'flag.double_end is stop', text: 'Took your name back', note: 'One of you is enough' }
    ],
    reward: 'Crowns · what they tell about you in Saltmere'
  },

  // ---------- Where the story starts and comes back: extra choices in other scenes ----------
  addTo: {
    w_sm_tavern: {
      text: { first: [
        { if: 'flag.double_end is truth',
          text: `Oomba Reed raises his ladle to you from the corner stage. The landlady has stopped
                 charging for the window.` },
        { if: 'flag.double_end is share',
          text: 'A poster by the door shows you with a sword in each hand, on a whale.' }
      ] },
      choices: [
        { id: 'ask-about-bill',
          title: 'The landlady wants a word about your bill',
          show: 'journeys >= 2 and quest.q_double is not started',
          starts: 'q_double', badge: '@talk', repeat: true,
          go: 'st_bill' },

        { id: 'take-your-seat',
          title: 'Take your seat for the show',
          show: 'quest.q_double is active',
          need: 'night', needText: 'Only at night',
          repeat: true,
          go: 'st_show' }
      ]
    }
  },

  // ---------- The scenes ----------
  scenes: {

    st_bill: {
      title: 'The Second Shadow',
      art: 'scene_saltmere_tavern',
      text: [
        `The landlady of the Striped Sail puts a piece of slate in front of you. *Three nights. Two
         geese. One window.* "Eleven crowns," she says.`,
        `You have never eaten a goose here. "No, you have not," she agrees. "The *other* {name}
         did. The one who does the show." She looks you up and down. "He is better at it, if you do
         not mind me saying so."`
      ],
      choices: [
        { id: 'pay-bill',
          title: 'Pay the bill and ask about the show ({price} crowns)',
          starts: 'q_double',
          price: 11,
          text: `"Now *that* is what a hero would do," says the landlady, and gives you a seat at
                 the front. "He is on after dark. Bring a handkerchief." **New task. Come back at
                 night.**`,
          effect: { flag: 'double_paid', quest: { q_double: 'active' } },
          xp: 3,
          go: 'w_sm_tavern' },

        { id: 'explain-real-one',
          title: 'Explain that you are the real one',
          starts: 'q_double',
          check: { skill: 'persuasion', level: 3, bonus: { if: 'learned.old_blood', add: 1 } },
          success: {
            text: `"Prove it," she says. You show her the scars. She counts them. "He has more,"
                   she says, but she wipes the slate. "After dark. See for yourself." **New task.
                   Come back at night.**`,
            effect: { quest: { q_double: 'active' } },
            xp: 3,
            go: 'w_sm_tavern'
          },
          failure: {
            text: `"That is what he said you would say," says the landlady. She keeps the slate.
                   "After dark. You can take it up with yourself." **New task. Come back at
                   night.**`,
            effect: { quest: { q_double: 'active' } },
            go: 'w_sm_tavern'
          } },

        { id: 'not-now',
          title: 'Not now',
          repeat: true,
          go: 'w_sm_tavern' }
      ]
    },

    st_show: {
      title: 'The Hero of Ysmund',
      art: 'scene_oomba_stage',
      text: [
        `There is not a free seat. On two tables pushed together stands a very round Frogfolk in a
         cloak like yours, with a ladle for a sword. "And *I*," he croaks, "**{name}**, looked into
         the face of the Pale Silence. And do you know what I said?"`,
        '"WHAT?" roars the whole inn.',
        { if: 'flag.outcome is "A Bitter Flame"',
          text: `You notice that there is no burning camp in his story. He goes straight from the
                 wolves to the Beacon, a little too fast.`,
          else: 'You do not remember saying anything. You remember being cold.' }
      ],
      choices: [
        { id: 'watch-the-show',
          title: 'Stay in your seat and watch it to the end',
          text: `He is wrong about everything, and he is wonderful. When the Beacon lights up, it
                 is one candle behind a red cloth, and a sailor next to you is crying into his
                 beard. You find that you want to know how it ends.`,
          xp: 3,
          go: 'st_oomba' },

        { id: 'climb-on-table',
          title: 'Climb on the table: "I am the real one!"',
          check: { skill: 'persuasion', level: 4 },
          success: {
            text: `The inn goes quiet. The Frogfolk looks at you, and you see him understand. Then
                   he bows, very low, and hands you the ladle. You finish the story together. You
                   are not good. They love it anyway.`,
            xp: 4,
            go: 'st_oomba'
          },
          failure: {
            text: `"BOO!" roars the inn. Somebody throws an onion. "Another false hero!" cries the
                   Frogfolk, delighted. "They follow me everywhere!" It is the best night he has
                   had all winter. **−1 health.**`,
            effect: { health: -1 },
            xp: 2,
            go: 'st_oomba'
          } },

        { id: 'steal-script',
          title: 'Slip his script out of his bag',
          check: { skill: 'stealth', level: 3, bonus: { if: 'learned.light_fingers', add: 2 } },
          success: {
            text: `Forty pages, in a careful round hand. In the margin he has written: *Were they
                   afraid here? Ask somebody. ASK SOMEBODY.* It is underlined twice. You put it
                   back.`,
            effect: { flag: 'double_script' },
            xp: 3,
            go: 'st_oomba'
          },
          failure: {
            text: `The bag croaks. There is a small frog in it, a real one, and it has a lot to
                   say. Half the inn turns round. "Backstage is *after* the show," says the actor,
                   without missing a line.`,
            xp: 1,
            go: 'st_oomba'
          } }
      ]
    },

    st_oomba: {
      title: 'Behind the Curtain',
      art: 'scene_oomba_stage',
      text: [
        `Without the cloak he is small and tired, and there is paint in the folds of his neck.
         "**Oomba Reed**," he says. "Formerly of the Reed Company. Formerly eleven actors and a
         donkey." He does not run. "Nobody pays to hear Oomba. They pay to hear *you*."`,
        `He counts the evening's coins into two heaps, looks at you, and makes one of them bigger.`,
        { if: 'flag.double_script',
          text: '"May I ask you something?" he adds. "The last night. Were you afraid?"' }
      ],
      choices: [
        { id: 'take-bigger-share',
          title: 'Take the bigger heap, and let him go on',
          text: `"Partners!" says Oomba. By spring you have slain a whale, two dragons and the King
                 of the South. People buy you drinks for things you would have been too sensible to
                 do.`,
          effect: {
            flag: { double_end: 'share' },
            quest: { q_double: 'done' },
            xp: 7,
            gold: 30,
            rep: { merchants: 1 }
          },
          go: 'st_double_after' },

        { id: 'tell-how-it-was',
          title: 'Tell him how it really was',
          text: [
            'You tell him about the cold.',
            { if: 'flag.outcome is "A Bitter Flame"',
              text: 'You tell him about the camp, too. He stops writing for that part.',
              else: 'You tell him how long the stairs were, and how you nearly turned back.' },
            `It takes until the candles are gone. "But that is not a hero," Oomba says slowly.
             "That is only a person." And then: "Oh. *Oh.* That is much better."`
          ],
          effect: { flag: { double_end: 'truth' }, quest: { q_double: 'done' }, xp: 11 },
          go: 'st_double_after' },

        { id: 'take-name-back',
          title: 'Take your name back',
          text: `He folds the cloak, gives it to you, and puts the ladle on top. "It was a good
                 part," he says. He does not make a joke. The next week he is gutting herring on
                 the quay, and he does all the voices, but only for the gulls.`,
          effect: { flag: { double_end: 'stop' }, quest: { q_double: 'done' }, xp: 6, gold: 15 },
          go: 'st_double_after' }
      ]
    },

    st_double_after: {
      title: 'Applause',
      art: 'scene_saltmere_tavern',
      text: { first: [
        { if: 'flag.double_end is share',
          text: `A child stops you on the quay. "You are not him," she says, after a long look. "He
                 is much braver." You give her a coin. It seems only fair. **+30 crowns, +1
                 Saltmere Merchants.**` },
        { if: 'flag.double_end is truth',
          text: `The new play has no dragons. At the end, somebody stands alone at the foot of a
                 stair, and is afraid, and goes up. It is so quiet in the inn that you can hear the
                 candle. Nobody throws anything. Afterwards they stay in their seats for a while,
                 as if they are waiting to be told that they can go.` },
        { if: 'flag.double_end is stop',
          text: `There is only one of you again. The landlady charges you full price, and nobody
                 asks what you said to the Pale Silence. **+15 crowns.**` }
      ] },
      choices: [ { id: 'back-to-taproom', title: 'Back to the taproom', go: 'w_sm_tavern' } ]
    }
  }
});
