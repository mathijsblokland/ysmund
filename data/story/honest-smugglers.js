// HONEST SMUGGLERS
// Somebody tells the Watch when Mira's boats go out. It is Harke, her oldest hand: his grandson has
// the winter cough, and the Watch's doctor treats the boy in return for names. The clue is a tin of
// Watch salve.

STORY({
  id: 'honest-smugglers',

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_leak',
    title: 'Honest Smugglers',
    type: 'Side quest',
    where: 'Ysmund harbour, at night',
    glyph: 'M', colour: '#5E4C8E',
    text: {
      if: 'quest.q_leak is done',
      text: { first: [
        { if: 'flag.leak_end is truth',
          text: `Harke went ashore with a pension, and Mira pays the doctor. You promised not to
                 tell anybody.` },
        { if: 'flag.leak_end is kept',
          text: 'Harke stopped talking to the Watch, and only you know why.' },
        { if: 'flag.leak_end is caught', text: 'Mira saw through you, and then through Harke.' },
        { if: 'flag.leak_end is tobbe',
          text: 'You blamed Tobbe. The Watch took another boat a week later.' },
        { if: 'flag.leak_end is watch', text: `You sold Mira's next run to the Watch.` }
      ] },
      else: `Somebody tells the Watch when Mira Saltfinger's boats go out. Three people know the
             nights: Tobbe, Siska and old Harke.`
    },
    steps: [
      { text: `Talk to Mira's people under the pier, at night`,
        done: 'number of [flag.leak_tobbe, flag.leak_siska, flag.leak_harke] >= 2' },
      { text: 'Find out who it is, and why', done: 'flag.leak_truth or quest.q_leak is done' },
      { text: 'Decide what Mira hears', done: 'quest.q_leak is done' }
    ],
    choices: [
      { if: 'flag.leak_end is truth',
        text: 'Told Mira the whole truth',
        note: 'She was kinder than she wants people to know' },
      { if: 'flag.leak_end is kept', text: `Kept Harke's secret`, note: 'A wooden boat' },
      { if: 'flag.leak_end is tobbe', text: 'Blamed Tobbe', note: 'It was not Tobbe' },
      { if: 'flag.leak_end is watch', text: 'Went to Hedda', note: '+ Watch · − Quay' }
    ],
    reward: '40 crowns · what the Quay thinks of you'
  },

  // ---------- Where the story starts and comes back: extra choices in other scenes ----------
  addTo: {
    w_ys_harbour: [
      { id: 'to-sunken-quay',
        title: {
          if: 'quest.q_leak is active',
          text: 'Go down to the Sunken Quay',
          else: 'Somebody whistles from under the old pier'
        },
        show: `night and (quest.q_leak is not started or quest.q_leak is active and not
               flag.leak_end)`,
        badge: '@talk', repeat: true,
        go: 'st_mira' }
    ],
    w_ys_watch: [
      { id: 'betray-mira',
        title: `Tell Hedda the night of Mira's next run`,
        show: 'quest.q_leak is active and not flag.leak_end',
        text: `Hedda writes it down. "I know about it already," she says. "But it is useful to know
               who else will tell me." You think about that for longer than you want to.`,
        effect: {
          flag: { leak_end: 'watch' },
          quest: { q_leak: 'done' },
          gold: 50,
          rep: { watch: 2, quay: -3 },
          xp: 6
        },
        go: 'st_mira_after' }
    ]
  },

  // ---------- The scenes ----------
  scenes: {

    st_mira: {
      title: 'Honest Smugglers',
      art: 'scene_sunken_quay',
      text: {
        if: 'quest.q_leak is active',
        text: [
          `Mira cuts an apple into very thin slices and does not eat any of them. "Well, love? Who
           is it?"`,
          { if: 'number of [flag.leak_tobbe, flag.leak_siska, flag.leak_harke] < 2',
            text: '*You do not know enough yet. Talk to her people first.*' }
        ],
        else: [
          { if: 'rep.quay < 0',
            text: `"You have a nerve," Mira Saltfinger says from her barrel. "Lucky for you, I need
                   somebody my own people do not like."`,
            else: `"There you are, love," Mira Saltfinger says from her barrel. "I need somebody
                   who is not one of mine."` },
          `Three boats in one month, she tells you. Three times the Watch was waiting on the beach
           with lanterns and a cart. "Once is bad luck. Three times is somebody with a mouth." She
           points her knife at three people round the lamp. "Tobbe. Siska. Harke. Only they know
           the nights. I would trust each of them with my life, and one of them is selling it."`
        ]
      },
      choices: [
        { id: 'promise-find-leak',
          title: 'Promise to find the leak',
          show: 'quest.q_leak is not started',
          text: `"Forty crowns," Mira says. "And do be gentle. If I start asking questions myself,
                 there will be nobody left to row." **New task.**`,
          effect: { quest: { q_leak: 'active' } },
          xp: 2,
          go: 'st_mira_crew' },

        { id: 'talk-to-crew',
          title: 'Talk to her people',
          show: 'quest.q_leak is active and not flag.leak_end',
          repeat: true,
          go: 'st_mira_crew' },

        { id: 'tell-it-is-harke',
          title: 'Tell Mira: it is Harke, and tell her why',
          show: 'quest.q_leak is active and not flag.leak_end and flag.leak_truth',
          text: `You put the salve tin on the barrel and tell her about the boy. Mira turns it over
                 in her fingers for a long time. "Twenty years," she says. "He taught me to row."
                 You wait for the knife. It does not come. "He goes ashore," she says at last.
                 "With a pension. And I pay the doctor, a better one, and Hedda can go and
                 whistle." She looks up. "If you tell *anybody* that I did that, I will have you
                 drowned."`,
          effect: {
            flag: { leak_end: 'truth' },
            quest: { q_leak: 'done' },
            gold: 40,
            rep: { quay: 2 },
            xp: 10
          },
          go: 'st_mira_after' },

        { id: 'tell-it-is-tobbe',
          title: 'Tell Mira: it is young Tobbe',
          show: `quest.q_leak is active and not flag.leak_end and number of [flag.leak_tobbe,
                 flag.leak_siska, flag.leak_harke] >= 2 and not flag.leak_truth`,
          text: `New boots, no good answer. It fits. Mira nods once. Tobbe shouts that it is not
                 true, all the way down the quay, until you cannot hear him any more. In the
                 corner, old Harke has put down his net. He looks at you, and you see that he knows
                 that you do not know. **A week later, the Watch takes a fourth boat.**`,
          effect: {
            flag: { leak_end: 'tobbe' },
            quest: { q_leak: 'done' },
            gold: 40,
            rep: { quay: -1 },
            xp: 4
          },
          go: 'st_mira_after' },

        { id: 'lie-new-lookout',
          title: 'Lie: say the Watch has a new lookout on the cliff',
          show: 'quest.q_leak is active and not flag.leak_end and flag.leak_promise',
          check: { skill: 'deceit', level: 3 },
          success: {
            text: `"On the cliff," Mira says. "With a glass." You nod. It is the sort of thing
                   Hedda would do. Mira spits into the water and moves the landing place one bay
                   north. Harke goes on mending his net, and he does not look at you, and there are
                   no more lanterns on the beach.`,
            effect: {
              flag: { leak_end: 'kept' },
              quest: { q_leak: 'done' },
              gold: 40,
              rep: { quay: 2 },
              xp: 10
            },
            go: 'st_mira_after'
          },
          failure: {
            text: `Mira listens with her head on one side. "There is no path up that cliff, love,"
                   she says kindly. She looks past you at the lamp, at three faces, and stops at
                   one. She is not stupid. She was only hoping. "Harke," she says. "Walk with me."
                   **He goes ashore the same night. She pays you half.**`,
            effect: { flag: { leak_end: 'caught' }, quest: { q_leak: 'done' }, gold: 20, xp: 6 },
            go: 'st_mira_after'
          } },

        { id: 'back-to-harbour',
          title: 'Back to the harbour',
          go: 'w_ys_harbour' }
      ]
    },

    st_mira_crew: {
      title: 'Three Honest Faces',
      art: 'scene_sunken_quay',
      text: [
        `They are mending a sail by the light of one lamp. **Tobbe**, seventeen, with very new
         boots. **Siska**, a Felari who keeps the books and does not blink much. And **Harke**, who
         was rowing for smugglers before Mira could walk.`,
        { if: 'flag.leak_truth', text: `Harke's hands are not quite steady.` }
      ],
      choices: [
        { id: 'ask-tobbe-boots',
          title: 'Ask Tobbe where he got the boots',
          once: 'leak_tobbe',
          check: { skill: 'persuasion', level: 2 },
          success: {
            text: `He goes red to the ears. "I won them. At dice. In the Watchtower kitchen." He
                   hears himself say it. "With the *cook!* She is... we are... Mira must not know I
                   go there." You believe him. Nobody could make up a face like that. "Old Harke
                   goes there too," he adds. "For the doctor."`,
            effect: { flag: 'leak_doctor' },
            xp: 2,
            go: 'st_mira_crew'
          },
          failure: {
            text: `"Bought them," says Tobbe, far too fast, and looks at the Watchtower when he
                   says it. He will not say another word.`,
            go: 'st_mira_crew'
          } },

        { id: 'ask-siska-books',
          title: 'Ask Siska to show you the books',
          once: 'leak_siska',
          check: { skill: 'lore', level: 3 },
          success: {
            text: `Every coin is there, in tiny neat writing. You find what she wanted you to find:
                   "Harke has not taken his share for three months," Siska says softly. "He says he
                   does not need it. Everybody needs it." She blinks, once. "I did not like to
                   say."`,
            effect: { flag: 'leak_share' },
            xp: 2,
            go: 'st_mira_crew'
          },
          failure: {
            text: `Every coin is there, in tiny neat writing, and it makes your eyes water. "Are
                   you finished?" Siska asks. You are.`,
            go: 'st_mira_crew'
          } },

        { id: 'trader-reads-books',
          title: `Let {crew.trader} go through Siska's books`,
          show: 'not flag.leak_share',
          crew: 'trader',
          text: `{crew.trader} runs one finger down the page and stops. "This one, Harke. Three
                 months without his share. Either he is a saint, or somebody else is paying him."`,
          effect: { flag: ['leak_siska', 'leak_share'] },
          xp: 2,
          go: 'st_mira_crew' },

        { id: 'help-with-net',
          title: 'Help Harke with the net',
          once: 'leak_harke',
          check: {
            skill: 'survival',
            level: 3,
            bonus: { if: 'background is sailor or flag.leak_doctor or flag.leak_share', add: 1 }
          },
          success: {
            text: `You work side by side without talking. When he bends down, something falls out
                   of his coat: a flat round tin of frost salve, with the mark of the Watch on the
                   lid. Only their patrols carry those. Harke covers it with his hand. Too late.`,
            effect: { flag: 'leak_tin' },
            xp: 2,
            go: 'st_mira_crew'
          },
          failure: {
            text: `He is faster than you, and he talks about the weather. But his coat smells of
                   something. Camphor, and pine. A sickroom.`,
            go: 'st_mira_crew'
          } },

        { id: 'take-harke-aside',
          title: 'Take Harke aside',
          show: `not flag.leak_truth and (flag.leak_tin or flag.leak_doctor and flag.leak_share or
                 number of [flag.leak_tobbe, flag.leak_siska, flag.leak_harke] is 3)`,
          text: `"My grandson," Harke says, before you have asked anything. "Six years old. The
                 winter cough. There is one doctor in this town, and she wears a Watch coat." He
                 looks at his hands. "They never asked for money. They only asked which night."
                 **Now you know.**`,
          effect: { flag: 'leak_truth' },
          xp: 3,
          go: 'st_mira_crew' },

        { id: 'give-draught-for-boy',
          title: 'Give Harke a healing draught for the boy',
          show: 'flag.leak_truth and not flag.leak_promise and item.healing_draught',
          text: `He holds the little bottle as if it could break the world. "I will not tell them
                 another night," he says. "Not one. On the boy." He means it. **−1 Healing Draught.
                 You could keep his secret.**`,
          effect: { item: { healing_draught: -1 }, flag: 'leak_promise' },
          xp: 2,
          go: 'st_mira_crew' },

        { id: 'make-him-swear',
          title: 'Make him swear to stop',
          show: 'flag.leak_truth and not flag.leak_promise',
          check: { skill: 'intimidation', level: 3 },
          success: {
            text: `"Three boats," you say. "Eleven people in the Watch's cells. They have children
                   too." Harke shuts his eyes. "No more," he says. "I swear it." **You could keep
                   his secret.**`,
            effect: { flag: 'leak_promise' },
            xp: 2,
            go: 'st_mira_crew'
          },
          failure: {
            text: '"What would *you* do?" Harke asks. You do not have an answer that you like.',
            go: 'st_mira_crew'
          } },

        { id: 'back-to-mira',
          title: 'Back to Mira',
          repeat: true,
          go: 'st_mira' }
      ]
    },

    st_mira_after: {
      title: 'The Price of a Mouth',
      art: 'scene_sunken_quay',
      text: { first: [
        { if: 'flag.leak_end is truth',
          text: `Harke leaves in the morning with a bag over his shoulder and a small boy by the
                 hand. The boy coughs once, and waves at the boats. Mira is standing where nobody
                 can see her. You can see her. **+40 crowns, +2 Sunken Quay.**` },
        { if: 'flag.leak_end is kept',
          text: `Weeks later a small boy you have never met runs up to you on the harbour, puts a
                 carved wooden boat in your hand and runs away again without a word. He is not
                 coughing. **+40 crowns, +2 Sunken Quay.**` },
        { if: 'flag.leak_end is caught',
          text: `You do not hear what they say to each other at the end of the quay. When Mira
                 comes back she is alone, and she eats her apple, all of it, with the core. "Next
                 time," she says, "just tell me." **+20 crowns.**` },
        { if: 'flag.leak_end is tobbe',
          text: `The purse is heavy. Nobody round the lamp looks at you when you leave. Siska
                 closes her book without a sound. **+40 crowns, −1 Sunken Quay.**` },
        { if: 'flag.leak_end is watch',
          text: `There are lanterns on the beach that night, many of them. In the morning Hedda
                 pays you in front of everybody, and says your name clearly, and you understand
                 that she did that on purpose. **+50 crowns, +2 Watch, −3 Sunken Quay.**` }
      ] },
      choices: [
        { id: 'back-to-harbour',
          title: 'Back to the harbour',
          show: 'not flag.leak_end is watch',
          go: 'w_ys_harbour' },

        { id: 'back-to-square',
          title: 'Back to the square',
          show: 'flag.leak_end is watch',
          go: 'w_ysmund' }
      ]
    }
  }
});
