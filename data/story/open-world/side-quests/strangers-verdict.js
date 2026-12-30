// THE STRANGER'S VERDICT
// Vinna and Eivin part after nine winters and have halved everything, the tent too. One thing is
// left: their old lead dog, who is deaf. By custom a stranger judges, because a stranger has no
// cousins in the camp.

STORY({
  id: 'strangers-verdict',

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_verdict',
    title: `The Stranger's Verdict`,
    type: 'Side quest',
    where: 'Hvitmark Camp',
    glyph: 'V', colour: '#5E9A9B',
    text: {
      if: 'quest.q_verdict is done',
      text: { first: [
        { if: 'flag.verdict_end is vinna', text: 'You gave the dog to Vinna. Eivin went north.' },
        { if: 'flag.verdict_end is eivin',
          text: 'You gave the dog to Eivin. He comes when he feels the stamp.' },
        { if: 'flag.verdict_end is line',
          text: 'You let the dog guard the line. There is no line any more.' },
        { if: 'flag.verdict_end is camp',
          text: 'The dog belongs to the camp, and to whoever is warmest.' }
      ] },
      else: `Vinna and Eivin have halved everything they own. Only their old dog is left, and a
             stranger must judge.`
    },
    steps: [
      { text: 'Hear at least two sides. The dog has one too',
        done: 'number of [flag.verdict_vinna, flag.verdict_eivin, flag.verdict_dog] >= 2' },
      { text: 'Speak once', done: 'quest.q_verdict is done' }
    ],
    choices: [
      { if: 'flag.verdict_end is vinna',
        text: 'The dog went with Vinna',
        note: 'Eivin went north' },
      { if: 'flag.verdict_end is eivin', text: 'The dog went with Eivin', note: 'One stamp' },
      { if: 'flag.verdict_end is line',
        text: 'The dog stayed on the line',
        note: 'A crooked seam' },
      { if: 'flag.verdict_end is camp',
        text: 'The dog went to the camp',
        note: 'They blame the weather' },
      { if: 'flag.verdict_joke', text: 'Proposed to halve the dog', note: 'An old story' }
    ],
    reward: 'The trust of the clans'
  },

  // ---------- Where the story starts and comes back: extra choices in other scenes ----------
  addTo: {
    w_camp: {
      text: { first: [
        { if: 'flag.verdict_end is line',
          text: `Where two half tents stood, there is one tent now, with a crooked seam. A big grey
                 dog lies in the doorway.` },
        { if: 'flag.verdict_end is camp',
          text: `A big grey dog is asleep on somebody's feet by the fire.` }
      ] },
      choices: [
        { id: 'to-cut-tent',
          title: {
            if: 'quest.q_verdict is active',
            text: 'Go to the tent that was cut in half',
            else: 'Somebody is sawing a pot in two'
          },
          show: `quest.q_verdict is active or
                 (quest.q_verdict is not started and (quest.q_hunt is done or rep.rimeborn >= 1))`,
          starts: 'q_verdict', badge: '@talk', repeat: true,
          go: 'st_verdict' }
      ]
    }
  },

  // ---------- The scenes ----------
  scenes: {

    st_verdict: {
      title: `The Stranger's Verdict`,
      art: 'scene_half_tent',
      text: {
        if: 'quest.q_verdict is active',
        text: `The two halves of the tent stand ten paces apart, each with one side open to the
               wind. Exactly between them, on the line where the knife went through, lies a big
               grey dog.`,
        else: [
          'Somebody has cut a tent in half. Not torn it: *cut* it, along a line drawn with string.',
          `"**Vinna** and **Eivin**," says Elder Siv. "Nine winters. Now they part, and they part
           fairly. Six spears, three each. One pot, sawn through." She closes her eyes for a
           moment. "One dog is left. Our law says that a stranger must judge, because a stranger
           has no cousins here. The whole camp is somebody's cousin." She looks at you. "You have
           no cousins here."`
        ]
      },
      choices: [
        { id: 'agree-to-judge',
          title: 'Agree to judge',
          show: 'quest.q_verdict is not started',
          starts: 'q_verdict',
          text: `"Hear them both," says Siv. "Then speak once. What a stranger says cannot be taken
                 back. Also not by the stranger." **New task.**`,
          effect: { quest: { q_verdict: 'active' } },
          xp: 2,
          go: 'st_verdict' },

        { id: 'sit-with-vinna',
          title: 'Sit with Vinna in her half',
          show: 'quest.q_verdict is active',
          once: 'verdict_vinna',
          text: `She gives you half a bowl of soup. It is half a bowl because the bowl is half. "I
                 raised him from a pup," she says. "I chewed his meat for him. Eivin only taught
                 him to *pull*." She looks at the open side of the tent. "He snores. Eivin, I mean.
                 The dog too. It is very quiet now."`,
          xp: 2,
          go: 'st_verdict' },

        { id: 'sit-with-eivin',
          title: 'Sit with Eivin in his half',
          show: 'quest.q_verdict is active',
          once: 'verdict_eivin',
          text: `He gives you the other half of the same bowl. "He pulled me out of the river," he
                 says. "Twice. He goes where I point." He points. The dog does not move. "He is
                 deaf now," Eivin says. "So I stamp, and he feels it in the ice. She never learned
                 the stamping." He does not say it as if he is proud.`,
          xp: 2,
          go: 'st_verdict' },

        { id: 'sit-with-dog',
          title: 'Sit down with the dog',
          show: 'quest.q_verdict is active',
          once: 'verdict_dog',
          check: {
            skill: 'survival',
            level: 3,
            bonus: {
              if: 'background is hunter or learned.animal_companion or learned.calm_the_wild',
              add: 2
            }
          },
          success: {
            text: `You wait until it is dark. Vinna's lamp goes out, and Eivin's lamp goes out. The
                   dog gets up, walks to the one side, and sniffs. He walks to the other side, and
                   sniffs. Then he lies down on the line again, with his nose to one half and his
                   tail to the other, and sighs. **He is not choosing. He is *guarding*.**`,
            effect: { flag: 'verdict_guard' },
            xp: 3,
            go: 'st_verdict'
          },
          failure: {
            text: `He puts his head on your boot, and it weighs as much as an anvil. After an hour
                   you cannot feel your foot. You have learned that he is a good dog. You knew
                   that.`,
            xp: 1,
            go: 'st_verdict'
          } },

        { id: 'give-verdict',
          title: 'Give your verdict',
          show: 'quest.q_verdict is active',
          need: 'number of [flag.verdict_vinna, flag.verdict_eivin, flag.verdict_dog] >= 2',
          needText: 'Hear more first',
          repeat: true,
          go: 'st_judge' },

        { id: 'back-to-camp',
          title: 'Back to the camp',
          repeat: true,
          go: 'w_camp' }
      ]
    },

    st_judge: {
      title: 'Speak Once',
      art: 'scene_half_tent',
      text: [
        `The whole camp has come to listen. They stand in a circle in the snow, and nobody coughs.
         Vinna is on your left and Eivin is on your right. They look at you and not at each other,
         and they are standing in exactly the same way.`,
        'The dog yawns.'
      ],
      choices: [
        { id: 'cut-dog-in-half',
          title: 'Cut the dog in half',
          once: 'verdict_joke',
          text: `There is a silence. Then an old woman at the back begins to laugh, and it goes
                 round the whole circle. "That is a very old story," Siv tells you, wiping her
                 eyes. "My grandmother told it better. Try again, stranger."`,
          xp: 1,
          go: 'st_judge' },

        { id: 'dog-to-vinna',
          title: 'The dog goes with Vinna',
          text: `Vinna kneels down and puts her face in his neck. Eivin nods. He nods for a bit too
                 long. That night you hear him stamping on the ice, softly, twice. In the morning
                 he is gone to the northern hunt, with three spears and half a pot.`,
          effect: {
            flag: { verdict_end: 'vinna' },
            quest: { q_verdict: 'done' },
            xp: 8,
            rep: { rimeborn: 1 }
          },
          go: 'st_verdict_after' },

        { id: 'dog-to-eivin',
          title: 'The dog goes with Eivin',
          text: `Eivin stamps, once. The dog gets up and goes to him, because that is what the
                 stamp means. Vinna says that it is a fair verdict. She says it in a very clear
                 voice. Then she goes into her half of the tent, and you see that there is no side
                 left that she can close.`,
          effect: {
            flag: { verdict_end: 'eivin' },
            quest: { q_verdict: 'done' },
            xp: 8,
            rep: { rimeborn: 1 }
          },
          go: 'st_verdict_after' },

        { id: 'dog-stays-on-line',
          title: 'Nobody moves away: the dog stays on the line',
          show: 'flag.verdict_guard',
          text: `"He has work," you say. "He guards one camp, and somebody has cut it in two. So
                 nobody moves away. Both halves stay where they are, ten paces apart, and both of
                 you feed him." It is quiet for a long time. "That is not a verdict," says Eivin.
                 "That is a *sentence*." Vinna snorts. It is the first sound she has made at him
                 since autumn.`,
          effect: {
            flag: { verdict_end: 'line' },
            quest: { q_verdict: 'done' },
            xp: 12,
            rep: { rimeborn: 2 }
          },
          go: 'st_verdict_after' },

        { id: 'dog-to-nobody',
          title: 'If you cannot share him, nobody keeps him',
          check: { skill: 'intimidation', level: 3 },
          success: {
            text: `"Then he belongs to the camp," you say, "and you two can visit." You say it hard
                   enough that nobody argues. Vinna and Eivin look at each other at last. They look
                   like people who have broken something while they were fighting over it.`,
            effect: {
              flag: { verdict_end: 'camp', verdict_firm: true },
              quest: { q_verdict: 'done' },
              xp: 9,
              rep: { rimeborn: 1 }
            },
            go: 'st_verdict_after'
          },
          failure: {
            text: `You mean it to sound wise. It sounds like somebody who is cold and wants to go
                   inside. Still, a stranger speaks once. The dog looks round the circle, gets up,
                   and lies down on your feet. "Hm," says Siv. "*He* has judged." He sleeps by the
                   camp fire from now on, on whoever is warmest.`,
            effect: { flag: { verdict_end: 'camp' }, quest: { q_verdict: 'done' }, xp: 7 },
            go: 'st_verdict_after'
          } }
      ]
    },

    st_verdict_after: {
      title: 'What a Stranger Says',
      art: 'scene_hvitmark',
      enter: {
        if: 'not flag.verdict_gift',
        flag: 'verdict_gift',
        item: {
          fur_hat: { if: 'flag.verdict_end is line', is: 1 },
          smoked_whale: { if: 'not flag.verdict_end is line', is: 1 }
        }
      },
      text: { first: [
        { if: 'flag.verdict_end is vinna or flag.verdict_end is eivin',
          text: `"It was just," says Siv. "Just is not the same as good. But we asked for just."
                 She gives you smoked whale for the road. **+1 Rimeborn Clans, +1 Smoked Whale.**` },
        { if: 'flag.verdict_end is line',
          text: [
            `The next morning, somebody has hung a skin between the two halves, to keep the wind
             off the dog. By evening there is a second skin. Nobody in the camp says a word about
             it. They are all looking at it.`,
            `Siv puts a fur hat on your head herself. "Come and judge again," she says. "When we
             have cut something else." **+2 Rimeborn Clans, +1 Fur Hat.**`
          ] },
        { if: 'flag.verdict_end is camp',
          text: [
            [
              `Every evening, two people come to the big fire at different times to scratch the
               same ears. Last night, Siv tells you, they came at the same time. They blamed the
               weather.`,
              { if: 'flag.verdict_firm',
                text: '**+1 Rimeborn Clans, +1 Smoked Whale.**',
                else: '**+1 Smoked Whale.**' }
            ]
          ] }
      ] },
      choices: [ { id: 'back-to-camp', title: 'Back to the camp', go: 'w_camp' } ]
    }
  }
});
