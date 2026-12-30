// A MATTER OF BUSINESS
// The abbey keeps a letter by Ismay's grandmother Ysolde, who kept the false light. Ismay believes
// it proves her guilt and wants it gone. It says the opposite: Ysolde put the lamp out once, for a
// ship with children on board, and the House locked her in the tower for it. If you accused Ismay
// in chapter 3, the errand is a trap.

STORY({
  id: 'matter-of-business',

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_business',
    title: 'A Matter of Business',
    type: 'Side quest',
    where: 'Saltmere · House Corvane and the abbey',
    glyph: 'C', colour: '#8C5A2E',
    text: {
      if: 'quest.q_business is done',
      text: { first: [
        { if: 'flag.biz_end is burned',
          text: 'The letter is ash, and Lady Ismay believes that her grandmother was a murderer.' },
        { if: 'flag.biz_end is read',
          text: `You read Ysolde's letter to her granddaughter. Twelve families got a purse and a
                 letter.` },
        { if: 'flag.biz_end is refused',
          text: 'Lady Ismay burned the letter. But she had heard enough of it.' },
        { if: 'flag.biz_end is shelf',
          text: 'The letter lies on an open shelf in the abbey. Somebody comes to read it.' },
        { if: 'flag.biz_end is hedda',
          text: 'Hedda read the letter on the quay. Everybody knows whose hand it was.' }
      ] },
      else: `Lady Ismay Corvane pays sixty crowns for a letter in the abbey, written by the
             grandmother who kept the false light. She wants nobody to read it.`
    },
    steps: [
      { text: `Get the letter from the abbey's reading room`, done: 'flag.biz_letter' },
      { text: 'Decide who it belongs to', done: 'quest.q_business is done' }
    ],
    choices: [
      { if: 'flag.biz_read', text: 'Broke the seal', note: 'It was not a confession' },
      { if: 'flag.biz_ada',
        text: 'Told Sister Ada the truth',
        note: 'She had waited for somebody to ask' },
      { if: 'flag.biz_end is read', text: 'Read it to Ismay', note: 'A debt, not a kindness' }
    ],
    reward: '60 crowns · or something better'
  },

  // ---------- Where the story starts and comes back: extra choices in other scenes ----------
  addTo: {
    w_ys_watch: [
      { id: 'give-ysolde-letter',
        title: `Give Hedda Ysolde Corvane's letter`,
        show: 'quest.q_business is active and not flag.biz_end and flag.biz_read',
        text: `Hedda reads it, and then she takes off her helmet, which she never does indoors. "My
               uncle was on the ninth ship," she says. "I have hated the wrong Corvane for twenty
               years." She folds the letter along the old folds. "People should hear this."`,
        effect: {
          flag: { biz_end: 'hedda' },
          quest: { q_business: 'done' },
          gold: 30,
          rep: { watch: 2, merchants: -2 },
          xp: 10
        },
        go: 'st_ismay_after' }
    ],
    w_saltmere: [
      { id: 'to-house-corvane',
        title: {
          if: 'quest.q_business is active',
          text: 'Go up to House Corvane',
          else: 'A clerk in Corvane grey is waiting for you'
        },
        show: `flag.ch3_done and (quest.q_business is not started or quest.q_business is active and
               not flag.biz_end)`,
        starts: 'q_business', badge: '@talk', day: true, repeat: true,
        go: 'st_ismay' },

      { id: 'climb-in-window',
        title: 'Climb in through the abbey window',
        show: 'quest.q_business is active and not flag.biz_end and not flag.biz_letter and night',
        repeat: true,
        go: 'st_reading' }
    ],
    w_sm_abbey: [
      { id: 'to-reading-room',
        title: 'Go to the reading room',
        show: 'quest.q_business is active and not flag.biz_end and not flag.biz_letter',
        repeat: true,
        go: 'st_reading' },

      { id: 'take-out-letter',
        title: `Take out Ysolde's letter`,
        show: 'quest.q_business is active and not flag.biz_end and flag.biz_letter',
        repeat: true,
        go: 'st_letter' }
    ],
    w_sm_tavern: [
      { id: 'jorik-warns-you',
        title: 'Jorik Flint nods at you from the back room',
        show: `quest.q_business is active and not flag.biz_end and not flag.biz_letter and
               flag.c3_accused and flag.c3_jorik_ally`,
        once: 'biz_jorik', badge: '@talk',
        text: `"I do not work for her any more," he says to his cup. "So this is free. Two men,
               behind the third shelf. They are paid to shout *thief*." He finishes the cup. "Now
               we are even. I hate being even." **You will be expected.**`,
        effect: { flag: 'biz_warned' },
        xp: 1,
        go: 'w_sm_tavern' }
    ]
  },

  // ---------- Fights ----------
  fights: {
    st_porters: {
      enemies: ['lampwarden', 'lampwarden'],
      win: { go: 'st_letter', effect: { flag: 'biz_letter' } }
    }
  },

  // ---------- The scenes ----------
  scenes: {

    st_ismay: {
      title: 'A Matter of Business',
      art: 'scene_corvane_house',
      text: {
        if: 'flag.biz_letter',
        text: `Lady Ismay Corvane holds out her hand for the letter. The ring on her finger is
               turned inwards. "Did you read it?" she asks, as if it is not important.`,
        else: [
          { first: [
              { if: `flag.outcome3 is "The Crown's Bargain"`,
                text: 'Lady Ismay Corvane pours the wine herself. Partners get the good glasses.' },
              { if: `flag.outcome3 is "The Watch's Light"`,
                text: `There are two Watchmen at the bottom of the marble stair. Hedda has let Lady
                       Ismay Corvane go home to wait for her trial, and not one step further. She
                       pours the wine as if they are her own servants.` },
              `The maps are gone from the walls, and half the furniture. Lady Ismay Corvane pours
               the wine herself. There is nobody left to do it for her.`
            ] },
          `"I will not pretend that we are friends," she says. "This is business. My grandmother,
           Ysolde, kept the lamp on Skerry Point. She wrote a letter before she died, and the
           sisters at the abbey have it. A confession, I am told. Twelve ships." She turns her
           ring. "My family has lost enough. Sixty crowns, and nobody reads it."`,
          { if: 'flag.c3_accused',
            text: `She smiles. You have seen that smile slip once. It does not slip now, and that
                   is what is wrong with it.` }
        ]
      },
      choices: [
        { id: 'take-job',
          title: 'Take the job',
          show: 'quest.q_business is not started',
          starts: 'q_business',
          text: `"The sisters lock the reading room at night," Ismay says. "I mention it only
                 because you strike me as somebody who likes to know such things." **New task.**`,
          effect: { quest: { q_business: 'active' } },
          xp: 2,
          go: 'w_saltmere' },

        { id: 'watch-her-face',
          title: 'Watch her face while she talks',
          show: 'flag.c3_accused and quest.q_business is not started and not flag.biz_warned',
          check: { skill: 'deceit', level: 3 },
          success: {
            text: `She has told you when the room is empty, which window is bad, and what you will
                   be paid. She has not asked you to be careful. People who want a thing stolen
                   always ask you to be careful. **You will be expected.**`,
            effect: { flag: 'biz_warned' },
            xp: 2,
            go: 'st_ismay'
          },
          failure: {
            text: `She has closed a hundred deals with that face. You learn that the wine is
                   excellent.`,
            go: 'st_ismay'
          } },

        { id: 'give-sealed-letter',
          title: 'Give her the letter, sealed. "Sixty crowns"',
          show: `quest.q_business is active and not flag.biz_end and flag.biz_letter and not
                 flag.biz_read`,
          text: `She pays in old Vael silver, holds the letter over the candle and watches it burn
                 to the very end. "There," she says. "Now she can rest." She does not look like
                 somebody who is going to rest. You will never know what it said. Perhaps that is
                 what the sixty crowns are for.`,
          effect: {
            flag: { biz_end: 'burned' },
            quest: { q_business: 'done' },
            gold: 60,
            rep: { merchants: 2 },
            xp: 6
          },
          go: 'st_ismay_after' },

        { id: 'read-it-to-her',
          title: 'Read it to her, all of it',
          show: 'quest.q_business is active and not flag.biz_end and flag.biz_read',
          check: {
            skill: 'persuasion',
            level: 4,
            bonus: [
              { if: `flag.outcome3 is "The Crown's Bargain"`, add: 1 },
              { if: 'flag.biz_ada', add: 1 },
              { if: 'flag.c3_wenna', add: 1 }
            ]
          },
          success: {
            text: `You read. Halfway through she tells you to stop. You do not stop. When you get
                   to the name at the bottom of the order, the one that locked the tower door,
                   Ismay Corvane makes a very small sound. "That is my father's hand," she says. It
                   is dark before she speaks again. "Twelve ships. There will be widows. Find out
                   their names." She takes off the ring. "This is not kindness. This is a *debt*."`,
            effect: {
              flag: { biz_end: 'read' },
              quest: { q_business: 'done' },
              gold: 60,
              rep: { merchants: 2, quay: 1 },
              xp: 14
            },
            go: 'st_ismay_after'
          },
          failure: {
            text: `You get as far as the children. "Enough," says Ismay. She takes the letter out
                   of your hand, not roughly, and holds it over the candle. Her hand is shaking so
                   much that it takes three tries. "You read very badly," she says. She pays you
                   every crown.`,
            effect: {
              flag: { biz_end: 'refused' },
              quest: { q_business: 'done' },
              gold: 60,
              xp: 8
            },
            go: 'st_ismay_after'
          } },

        { id: 'back-to-harbour',
          title: 'Back to the harbour',
          go: 'w_saltmere' }
      ]
    },

    st_reading: {
      title: 'The Reading Room',
      art: 'scene_reading_room',
      text: {
        if: 'flag.biz_letter',
        text: 'The box is empty now. A star-chart rolls itself up on the table, very slowly.',
        else: [
          [
            `Long tables, star-charts, dust in the light. In a box with the Corvane seal lies one
             letter, folded small.`,
            { if: 'night',
              text: 'The abbey sleeps. Somewhere a door that should be closed is not.',
              else: `Sister Ada is copying a chart by the window. She has seen you. She sees
                     everything.` }
          ]
        ]
      },
      choices: [
        { id: 'tell-ada-the-truth',
          title: 'Tell Sister Ada who sent you, and why',
          show: 'not flag.biz_letter and not night',
          check: { skill: 'persuasion', level: 3, bonus: { if: 'quest.q_letter is done', add: 2 } },
          success: {
            text: `"Finally," says Ada, and puts down her pen. "For thirty years I have waited for
                   a Corvane to *ask*." She gives you the letter with both hands. "Everybody
                   believes that they know what is in it. Read it. Then decide who it belongs to."`,
            effect: { flag: ['biz_letter', 'biz_ada'] },
            xp: 3,
            go: 'st_letter'
          },
          failure: {
            text: `"I do not give away the dead," Ada says gently. "But you may read it here, and
                   the lock on that box has not worked since spring." She goes back to her chart,
                   and turns her chair a little, so that she cannot see you.`,
            effect: { flag: 'biz_letter' },
            go: 'st_letter'
          } },

        { id: 'take-letter',
          title: 'Take the letter in the dark',
          show: 'not flag.biz_letter and night',
          check: {
            skill: 'stealth',
            level: 4,
            bonus: { if: 'flag.biz_warned or flag.c3_jorik_ally', add: 1 }
          },
          success: {
            text: {
              if: 'flag.c3_accused',
              text: `You hear them before they hear you: two men in Corvane grey behind the third
                     shelf, breathing through their mouths. They are waiting for a thief to shout
                     about. You take the letter from under their noses, and lock them in when you
                     leave.`,
              else: 'The box, the seal, the letter. A moth watches you. Nobody else does.'
            },
            effect: { flag: 'biz_letter' },
            xp: 3,
            go: 'st_letter'
          },
          failure: {
            text: {
              if: 'flag.c3_accused',
              text: `"Thief!" shouts a man in Corvane grey, before you have even touched the box.
                     He sounds as if he has practised it. There are two of them, and they are
                     between you and the door. **It was a trap.**`,
              else: `A stool falls over. The night porters are not monks, whatever they are
                     wearing.`
            },
            fight: 'st_porters'
          } },

        { id: 'leave-room',
          title: 'Leave the reading room',
          repeat: true,
          go: 'w_sm_abbey' }
      ]
    },

    st_letter: {
      title: `Ysolde's Letter`,
      art: 'scene_reading_room',
      text: {
        if: 'flag.biz_read',
        text: [
          `*There were children on that one. I could hear them singing. So I put the lamp out. One
           night, one ship, and it went past the point as safe as a bird. In the morning my son
           came up the stair. He was not angry. He said that a lamp needs a keeper, and that a
           keeper needs a lock. He signed the order himself. I have kept the light burning for nine
           years since then, because he told me what would happen to the child if I did not. She is
           called Ismay. She likes ships.*`,
          'It is not a confession. It is the opposite.'
        ],
        else: `One sheet, folded small, sealed with grey wax. On the outside, in an old woman's
               writing: *For whoever comes after me.*`
      },
      choices: [
        { id: 'break-seal',
          title: 'Break the seal and read it',
          show: 'not flag.biz_read',
          text: `The wax is old, and it breaks almost without a sound. You read it standing up.
                 Then you read it again, sitting down.`,
          effect: { flag: 'biz_read' },
          xp: 3,
          go: 'st_letter' },

        { id: 'leave-letter-with-ada',
          title: 'Leave the letter with Sister Ada',
          show: 'flag.biz_read and not night',
          badge: '@talk',
          text: `Ada puts it back in its box, and then she takes it out again and puts it on the
                 open shelf, between the star-charts, where anybody can find it. "It has waited
                 this long," she says. "She knows where we are." You go without your sixty crowns.
                 Some weeks later the novices talk about a lady in a veil, who sat in the reading
                 room until it was dark.`,
          effect: {
            flag: { biz_end: 'shelf' },
            quest: { q_business: 'done' },
            gold: 10,
            xp: 10,
            item: 'antidote'
          },
          go: 'st_ismay_after' },

        { id: 'keep-letter',
          title: 'Keep it with you',
          repeat: true,
          text: `You put the letter inside your coat. **Bring it to Ismay in Saltmere, or to
                 Commander Hedda in Ysmund.**`,
          go: { if: 'night', go: 'w_saltmere', else: 'w_sm_abbey' } }
      ]
    },

    st_ismay_after: {
      title: 'Paid in Full',
      art: { if: 'flag.biz_end is hedda', art: 'scene_watchtower', else: 'scene_corvane_house' },
      text: { first: [
        { if: 'flag.biz_end is burned',
          text: `There is a little ash on the silver. You wipe it off, and it leaves a grey mark on
                 your thumb that takes days to go away. **+60 crowns, +2 Saltmere Merchants.**` },
        { if: 'flag.biz_end is read',
          text: `Within a month, twelve families along the coast get a purse of old silver and a
                 letter with no name on it. An old net-mender in the harbour shows you hers. She
                 has not opened the purse. She has read the letter so often that the folds are
                 breaking. "It says *sorry*," she says. "Who writes a thing like that?" **+60
                 crowns, +2 Saltmere Merchants, +1 Sunken Quay.**` },
        { if: 'flag.biz_end is refused',
          text: `On the stair you look back. She is still standing by the candle, with her back
                 very straight, and she is looking at her father's portrait. The next time you come
                 to Saltmere, the portrait is gone. **+60 crowns.**` },
        { if: 'flag.biz_end is shelf',
          text: `Sister Ada never tells you who the lady was. She only says that she came back the
                 next day, and that she had brought a chair. **+10 crowns from the abbey, +1
                 Antidote.**` },
        { if: 'flag.biz_end is hedda',
          text: `Hedda reads it out on the quay, in front of everybody, in her flat Watch voice. It
                 helps, in a way. People finally know whose hand it was. But you think about a
                 woman in a high room who heard it from the street. **+30 crowns, +2 Watch, −2
                 Saltmere Merchants.**` }
      ] },
      choices: [
        { id: 'back-to-harbour',
          title: 'Back to the harbour',
          show: 'not flag.biz_end is hedda',
          go: 'w_saltmere' },

        { id: 'back-to-square',
          title: 'Back to the square',
          show: 'flag.biz_end is hedda',
          go: 'w_ysmund' }
      ]
    }
  }
});
