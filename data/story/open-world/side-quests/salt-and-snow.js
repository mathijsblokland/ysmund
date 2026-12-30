// SALT AND SNOW
// Everybody is in favour of this wedding. But a fisherman's wedding and a Rimeborn wedding are two
// different things, and each side quietly believes that the other one does not count. You choose
// the place, the food and the vow.

STORY({
  id: 'salt-and-snow',

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_wedding',
    title: 'Salt and Snow',
    type: 'Side quest',
    where: 'Ysmund harbour',
    glyph: 'N', colour: '#3F7778',
    text: {
      if: 'quest.q_wedding is done',
      text: { first: [
        { if: 'flag.wed_end is both', text: 'Nils and Ivri are married. Everybody agrees on it.' },
        { if: 'flag.wed_end is salt',
          text: 'Nils and Ivri are married, according to eleven aunts.' },
        { if: 'flag.wed_end is snow',
          text: 'Nils and Ivri are married, according to seven uncles.' }
      ] },
      else: `Nils, a fisherman, and Ivri, a Rimeborn hunter, are getting married. Each family
             thinks that the other wedding does not count.`
    },
    steps: [
      { text: 'Choose the place, the food and the vow', done: 'flag.wed_step >= 3' },
      { text: {
          if: 'flag.wed_day',
          text: 'Go to the wedding, on day {flag.wed_day}',
          else: 'Go to the wedding'
        },
        done: 'quest.q_wedding is done' }
    ],
    choices: [
      { if: 'flag.wed_end is both', text: 'Made one wedding out of two', note: 'A frozen loaf' },
      { if: 'flag.wed_end is salt', text: 'A wedding from Ysmund', note: 'With pepper' },
      { if: 'flag.wed_end is snow', text: 'A wedding from Hvitmark', note: 'Nine hours' },
      { if: 'flag.wed_saved', text: 'Kept your head on the day', note: 'Mixed company' }
    ],
    reward: 'A place at the table, on both sides'
  },

  // ---------- Where the story starts and comes back: extra choices in other scenes ----------
  addTo: {
    w_ys_harbour: {
      text: { if: 'flag.wed_end',
        text: `One of the boats has a new name on it: *Salt and Snow*. There is a hunting spear where
               the boathook should be.` },
      choices: [
        { id: 'talk-to-couple',
          title: {
            if: 'quest.q_wedding is active',
            text: 'Talk to Nils and Ivri about the wedding',
            else: 'Two families are smiling very hard'
          },
          show: `quest.q_wedding is active or quest.q_wedding is not started and journeys >= 4 and
                 rep.rimeborn >= 1`,
          starts: 'q_wedding', badge: '@talk', day: true, repeat: true,
          go: 'st_wedding' },

        { id: 'go-to-wedding',
          title: 'Go to the wedding',
          show: 'quest.q_wedding is active and flag.wed_day',
          need: 'day >= flag.wed_day', needText: 'On day {flag.wed_day}',
          repeat: true,
          go: 'st_wed_day' }
      ]
    }
  },

  // ---------- The scenes ----------
  scenes: {

    st_wedding: {
      title: 'Salt and Snow',
      art: 'scene_harbour',
      text: { first: [
        { if: 'quest.q_wedding is not started',
          text: [
            [
              `A young fisherman is standing on the quay with a Rimeborn hunter, and they are
               holding hands inside one mitten. "**Nils**," he says. "And **Ivri**. We are getting
               married!"`,
              { if: 'flag.war',
                text: `He says it a little too loudly. After what happened to the camp, people turn
                       their heads.`,
                else: 'Behind them two families are smiling at each other very hard.' }
            ],
            `"Everybody is happy about it," says Ivri. "That is the problem. In Ysmund you are
             married when the bread is broken. With us, you are married when you have been silent
             together until the sun comes up. His aunts say that ours is only a walk. My uncles say
             that his is only *lunch*." She looks at you. "You know both. Please."`
          ] },
        { if: 'flag.wed_step < 3',
          text: [
            { first: [
                { if: 'flag.wed_step is 0',
                  text: `First: the place. Eleven aunts and seven uncles wait for your answer. One
                         of the aunts is writing everything down.` },
                { if: 'flag.wed_step is 1',
                  text: `Next: the food. This is where it can really go wrong. The aunts put down
                         their knitting. The uncles put down their spears.` },
                { if: 'flag.wed_step is 2',
                  text: `Last: the vow. The moment when it counts. Nobody is smiling now, and Nils
                         and Ivri have stopped breathing.` }
              ] }
          ] },
        `It is all decided. Nils is trying on his father's coat, and Ivri is sewing the sleeves
         back on. "Two days," they say. "You will be there? You *have* to be there. If it goes
         wrong, we want to be able to look at somebody."`
      ] },
      choices: [
        { id: 'promise-to-run-it',
          title: 'Promise to run the wedding',
          show: 'quest.q_wedding is not started',
          starts: 'q_wedding',
          text: `Ivri lets out a long breath, and it freezes in the air like a small cloud. "The
                 place, the food and the vow," she says. "Whatever you say, they will do. We made
                 them swear. Separately." **New task.**`,
          effect: { quest: { q_wedding: 'active' } },
          xp: 2,
          go: 'st_wedding' },

        { id: 'place-kettle',
          title: 'In the Frozen Kettle, where it is warm',
          show: 'quest.q_wedding is active and flag.wed_step is 0',
          text: 'The aunts look at the uncles. They do not say anything. They only sit up a little.',
          effect: { flag: { wed_salt: { add: 1 }, wed_step: { add: 1 } } },
          xp: 1,
          go: 'st_wedding' },

        { id: 'place-hvitmark',
          title: 'Under the open sky at Hvitmark',
          show: 'quest.q_wedding is active and flag.wed_step is 0',
          text: `"*Outside*?" says an aunt. "In *this*?" says another. An uncle offers them his
                 second-best furs, and he is very gracious about it.`,
          effect: { flag: { wed_snow: { add: 1 }, wed_step: { add: 1 } } },
          xp: 1,
          go: 'st_wedding' },

        { id: 'place-ice',
          title: 'On the harbour ice, half salt and half snow',
          show: 'quest.q_wedding is active and flag.wed_step is 0',
          text: `Both families frown. Then they notice that the others are frowning too, and that
                 seems to cheer them up.`,
          effect: { flag: { wed_ice: true, wed_step: { add: 1 } } },
          xp: 2,
          go: 'st_wedding' },

        { id: 'food-stew',
          title: `Greta's fish stew and white bread`,
          show: 'quest.q_wedding is active and flag.wed_step is 1',
          text: '"With *pepper*?" asks an uncle, in the voice of a man who has faced bears.',
          effect: { flag: { wed_salt: { add: 1 }, wed_step: { add: 1 } } },
          xp: 1,
          go: 'st_wedding' },

        { id: 'food-seal',
          title: 'Frozen seal, cut thin, and ice berries',
          show: 'quest.q_wedding is active and flag.wed_step is 1',
          text: `"And when does it get cooked?" asks an aunt. Nobody wants to be the one to tell
                 her.`,
          effect: { flag: { wed_snow: { add: 1 }, wed_step: { add: 1 } } },
          xp: 1,
          go: 'st_wedding' },

        { id: 'food-both',
          title: 'Each family cooks for the other',
          show: 'quest.q_wedding is active and flag.wed_step is 1',
          check: { skill: 'persuasion', level: 3, bonus: { if: 'learned.common_tongue', add: 1 } },
          success: {
            text: `There is a terrible silence. Then the smallest aunt walks up to the biggest
                   uncle. "What do you *like*?" she asks him. Nobody has ever asked him that
                   before. He has to think. "Butter," he says.`,
            effect: { flag: { wed_salt: { add: 1 }, wed_snow: { add: 1 }, wed_step: { add: 1 } } },
            xp: 3,
            go: 'st_wedding'
          },
          failure: {
            text: `It sounded better in your head. Each side is now cooking to *win*. There will be
                   enough food for a siege.`,
            effect: { flag: { wed_salt: { add: 1 }, wed_snow: { add: 1 }, wed_step: { add: 1 } } },
            xp: 1,
            go: 'st_wedding'
          } },

        { id: 'vow-bread',
          title: 'They break the bread',
          show: 'quest.q_wedding is active and flag.wed_step is 2',
          text: `The aunts nod at each other. The uncles look at the sky, politely, and you know
                 that in a year from now they will still ask Ivri when she is going to get married.`,
          effect: { flag: { wed_salt: { add: 1 }, wed_step: { add: 1 }, wed_day: { inDays: 2 } } },
          xp: 1,
          go: 'st_wedding' },

        { id: 'vow-silence',
          title: 'They walk in silence until the sun comes up',
          show: 'quest.q_wedding is active and flag.wed_step is 2',
          text: `The uncles put their hands on their hearts. "And *we*?" says an aunt. "What do we
                 do all night?" You had not thought about that.`,
          effect: { flag: { wed_snow: { add: 1 }, wed_step: { add: 1 }, wed_day: { inDays: 2 } } },
          xp: 1,
          go: 'st_wedding' },

        { id: 'vow-both',
          title: 'They walk until sunrise, and carry one loaf',
          show: 'quest.q_wedding is active and flag.wed_step is 2',
          text: `"They go out with it whole," you say, "and they say nothing. And when the sun
                 comes up, they break it." It is quiet for a while. "It will be frozen," says an
                 aunt. "Good," says an uncle. "Then it is *work*." They look at each other with
                 something like respect.`,
          effect: { flag: {
            wed_salt: { add: 1 },
            wed_snow: { add: 1 },
            wed_step: { add: 1 },
            wed_day: { inDays: 2 }
          } },
          xp: 2,
          go: 'st_wedding' },

        { id: 'back-to-harbour',
          title: 'Back to the harbour',
          repeat: true,
          go: 'w_ys_harbour' }
      ]
    },

    st_wed_day: {
      title: 'The Day Itself',
      art: 'scene_ice_wedding',
      text: [
        [
          { if: 'flag.wed_ice',
            text: 'Lanterns stand in a ring on the harbour ice. Eleven aunts have put down carpets.',
            else: `Lanterns everywhere. Eleven aunts, seven uncles, and a great many knives and
                   forks.` },
          'Nils has lost a glove. Ivri has not said a word since yesterday, to be on the safe side.'
        ],
        [
          'And then',
          { if: 'flag.wed_ice',
            text: `the ice speaks: one long, low groan, from one side of the harbour to the other.
                   Everybody stands still and looks at you.`,
            else: `somebody's uncle sits down on somebody's aunt's hat. It was her mother's hat.
                   Everybody stops talking and looks at you.` }
        ]
      ],
      choices: [
        { id: 'spread-them-out',
          title: 'Spread them out, calmly, two by two',
          show: 'flag.wed_ice',
          check: { skill: 'survival', level: 3 },
          success: {
            text: `"Two by two," you say, "and not with your own family. The weight has to be
                   *mixed*." It is even true. They walk off over the ice in pairs, aunt and uncle,
                   aunt and uncle, holding on to each other for dear life. The ice sighs, and
                   holds.`,
            effect: { flag: 'wed_saved' },
            xp: 3,
            go: 'st_wed_end'
          },
          failure: {
            text: `You are two steps too late. An uncle goes in up to his waist, and four aunts
                   pull him out by his beard. He says that it is a lucky sign. Everybody agrees,
                   with chattering teeth.`,
            xp: 1,
            go: 'st_wed_end'
          } },

        { id: 'put-on-flat-hat',
          title: 'Put the flat hat on your own head and bow',
          show: 'not flag.wed_ice',
          check: { skill: 'deceit', level: 3 },
          success: {
            text: `"In the south," you announce, "this is how you know that a wedding has started."
                   Nobody here has been to the south. The aunt looks at the uncle. "Well," she
                   says, "sit on the *other* one too, then." He does. They are inseparable for the
                   rest of the evening.`,
            effect: { flag: 'wed_saved' },
            xp: 3,
            go: 'st_wed_end'
          },
          failure: {
            text: `It does not help. The hat looks like a dead gull, and now you look like somebody
                   who is wearing one. But Nils starts to laugh, and then Ivri does, without a
                   sound, with tears running down her face.`,
            xp: 1,
            go: 'st_wed_end'
          } }
      ]
    },

    st_wed_end: {
      title: 'Until the Sun Comes Up',
      art: 'scene_ice_wedding',
      enter: {
        if: 'not quest.q_wedding is done',
        flag: { wed_end: { first: [
          { if: 'flag.wed_salt is 0', is: 'snow' },
          { if: 'flag.wed_snow is 0', is: 'salt' },
          { if: 'flag.wed_salt is 3 and flag.wed_snow is 1', is: 'salt' },
          { if: 'flag.wed_snow is 3 and flag.wed_salt is 1', is: 'snow' },
          'both'
        ] } },
        quest: { q_wedding: 'done' },
        xp: { if: 'flag.wed_end is both', is: 10, else: 7 },
        gold: 15,
        rep: {
          rimeborn: { if: 'not flag.wed_end is salt', is: 1 },
          watch: { if: 'not flag.wed_end is snow', is: 1 }
        },
        item: {
          smoked_whale: { if: 'flag.wed_end is both', is: 1 },
          fish_stew: { if: 'not flag.wed_end is both', is: 1 }
        },
        time: 'next morning'
      },
      text: { first: [
        { if: 'flag.wed_end is both',
          text: [
            `In the first light, two people come back over the ice. They stop. You hear a crack
             like a branch in winter, and a cheer goes up from both sides at once, because this
             time everybody saw it, and everybody agrees what it was.`,
            `An aunt is asleep on an uncle's shoulder. He is sitting very straight, so as not to
             wake her. **+15 crowns, +1 Rimeborn Clans, +1 Ysmund Watch, +1 Smoked Whale.**`
          ] },
        { if: 'flag.wed_end is salt',
          text: `It is a good party. There is singing, and there is pepper. The uncles clap in the
                 right places. But before dawn you see them standing outside in a row, in the cold,
                 with Ivri, saying nothing. Nils sees it too. He puts down his mug, and goes out,
                 and stands next to her. **+15 crowns, +1 Ysmund Watch, +1 Hearty Fish Stew.**` },
        { if: 'flag.wed_end is snow',
          text: `It is very beautiful, and very cold, and nobody says a word for nine hours. When
                 the sun comes up, the smallest aunt takes something out of her sleeve. It is a
                 bread roll. She has kept it warm all night. She breaks it, and gives them each a
                 half, and looks round as if she would like to see somebody object. **+15 crowns,
                 +1 Rimeborn Clans, +1 Hearty Fish Stew.**` }
      ] },
      choices: [ { id: 'find-your-bed', title: 'Go and find your bed', go: 'w_ys_harbour' } ]
    }
  }
});
