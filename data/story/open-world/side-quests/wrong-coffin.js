// THE WRONG COFFIN
// Osvald Brask, a rich and unpleasant shipowner, is not dead. He has paid for his own funeral
// in Ysmund, where he was born, because he wants to hear what people say. Nobody is planning to come.

STORY({
  id: 'wrong-coffin',

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_coffin',
    title: 'The Wrong Coffin',
    type: 'Side quest',
    where: 'From Saltmere to Ysmund',
    glyph: 'B',
    colour: '#7D8C97',
    text: { first: [ // the first piece that fits
      { if: 'quest.q_coffin is done and flag.coffin_end is up', text: `Captain Brask got up at his own funeral. He says good evening now.` },
      { if: 'quest.q_coffin is done', text: `Captain Brask is buried by the harbour wall. The cook on the salt boat has a red nose.` },
      { if: 'flag.coffin_open', text: `Captain Brask is not dead. He wants to know who comes to his funeral.` },
      `A coffin has to go from Saltmere to Ysmund. Keep it flat, and out of the rain.`
    ] },
    steps: [
      { text: 'Bring the coffin to Ysmund', done: 'flag.coffin_open' },
      { text: 'Find out who is coming', done: 'flag.coffin_asked' },
      { text: 'Go to the funeral, in the evening', done: 'quest.q_coffin is done' }
    ],
    choices: [
      { if: 'flag.coffin_honest', text: 'Asked Rurik to come', note: 'He said it to his face' },
      { if: 'flag.coffin_paid', text: 'Paid three men to cry', note: 'With dignity' },
      { if: 'flag.coffin_end is up', text: 'Told Brask to get up', note: 'Good evening' },
      { if: 'flag.coffin_end is gone', text: 'Let Brask stay dead', note: 'Nobody yet' }
    ],
    reward: '20 crowns, or a little more'
  },

  // ---------- Where the story starts and comes back: extra choices in other scenes ----------
  addTo: {
    w_saltmere: [
      { id: 'undertaker',
        title: 'Somebody is measuring your cart',
        show: 'journeys >= 3 and quest.q_coffin is not started',
        starts: 'q_coffin', badge: '@talk', day: true, repeat: true,
        go: 'st_undertaker' }
    ],
    w_ysmund: [
      { id: 'coffin',
        title: { if: 'flag.coffin_open', text: 'Lift the lid of the coffin', else: 'Your coffin is snoring' },
        show: 'quest.q_coffin is active',
        repeat: true,
        go: 'st_brask' },

      { id: 'who-is-coming',
        title: 'Ask who is coming to the funeral',
        show: 'quest.q_coffin is active and flag.coffin_open',
        repeat: true,
        go: 'st_mourners' },

      { id: 'to-the-funeral',
        title: 'Go to the funeral of Captain Brask',
        show: 'quest.q_coffin is active and flag.coffin_asked',
        need: 'time >= evening', needText: 'In the evening',
        repeat: true,
        go: 'st_funeral' }
    ]
  },

  // ---------- The scenes ----------
  scenes: {

    st_undertaker: {
      title: 'The Wrong Coffin',
      art: 'scene_saltmere',
      text: [
        `A Felari in very clean black gloves is standing next to your cart, measuring it with her
         eyes. "**Mirren**," she says. "Funerals. You go to Ysmund, I believe? I have a gentleman
         who has to be there."`,
        `The gentleman is in an oak box with brass handles. *Captain Osvald Brask*, says the lid.
         "He passed away on Tuesday," says Mirren. "He was very *organised* about it. He even
         chose the pillow."`
      ],
      choices: [
        { id: 'take-coffin',
          title: 'Take the coffin to Ysmund (20 crowns)',
          starts: 'q_coffin',
          text: `"Half now, half when he is under," says Mirren. "Keep him flat, and keep him out
                 of the rain." She hesitates. "And if he seems *restless*, that is only the road."
                 **+10 crowns. New task: bring the coffin to Ysmund.**`,
          effect: { gold: 10, quest: { q_coffin: 'active' } },
          xp: 2,
          go: 'w_saltmere' },

        { id: 'no',
          title: 'You do not carry the dead',
          repeat: true,
          go: 'w_saltmere' }
      ]
    },

    st_brask: {
      title: 'A Restless Gentleman',
      art: 'scene_coffin_cart',
      text: {
        if: 'flag.coffin_open',
        text: `Brask has moved the lid just far enough to see you with one eye. "Well?" he hisses. "Who
               is coming? Is it many?" There are crumbs in his moustache.`,
        else: [
          `You stop in the square of Ysmund, and in the silence you hear it. A long, wet, comfortable
           sound. The coffin is snoring.`,
          `You lift the lid. A man of seventy with a red nose lies on a very good pillow, with half a
           cheese in his arms. He opens one eye. "Are we there?" he says. "Do not stand there with your
           mouth open. I have *paid* for this funeral, and I mean to attend it."`
        ]
      },
      choices: [
        { id: 'ask-why',
          title: 'Ask him why, in the name of the Hearth',
          show: 'not flag.coffin_open',
          text: `"I was ill in the autumn," says **Brask**. "Three weeks. Do you know who came to see
                 me? The man who wanted the bed." He looks at the cheese. "I own nine ships. I was
                 born in that street there. I want to know who comes. That is all. Tonight, at dusk,
                 by the harbour wall. Go and see who is coming." **Ask round in Ysmund, then go to
                 the funeral in the evening.**`,
          effect: { flag: 'coffin_open' },
          xp: 3,
          go: 'st_brask' },

        { id: 'tell-truth',
          title: { first: [
            { if: 'flag.coffin_honest', text: 'Tell him the truth: one man' },
            { if: 'flag.coffin_paid', text: 'Tell him the truth: three men, and you paid them' },
            'Tell him the truth: nobody'
          ] },
          show: 'flag.coffin_open and flag.coffin_asked and not flag.coffin_told',
          text: [
            { first: [
              { if: 'flag.coffin_honest', text: `"One," Brask repeats.` },
              { if: 'flag.coffin_paid', text: `"Paid," Brask repeats.` },
              `"Nobody," Brask repeats.`
            ] },
            { if: 'flag.coffin_rurik',
              text: `You tell him about the good evenings, and the boots. He listens to all of it. "I
                     remember the boots," he says after a long time. "They were good boots. I thought:
                     it is a waste."`,
              else: `You tell him about the good evenings. He listens to all of it. "Thirty years," he
                     says after a long time. "I thought that they did not like the *table*."` },
            `He pulls the lid shut himself, very softly.`
          ],
          effect: { flag: 'coffin_told' },
          xp: 3,
          go: 'st_brask' },

        { id: 'tell-half-the-town',
          title: 'Tell him that half the town is coming',
          show: 'flag.coffin_open and flag.coffin_asked and not flag.coffin_told',
          check: { skill: 'deceit', level: 2 },
          success: {
            text: `"Half the town!" whispers Brask. He is so happy that it is hard to look at. He
                   combs his moustache with his fingers and lies down very straight, like a boy who
                   is waiting for his birthday.`,
            effect: { flag: ['coffin_told', 'coffin_lied'] },
            xp: 2,
            go: 'st_brask' },
          failure: {
            text: `"I have bought fish from better liars than you," says Brask. He does not sound
                   angry. He offers you some of the cheese.`,
            effect: { flag: 'coffin_told' },
            xp: 1,
            go: 'st_brask' } },

        { id: 'leave',
          title: 'Put the lid back on',
          repeat: true,
          go: 'w_ysmund' }
      ]
    },

    st_mourners: {
      title: 'Who Comes?',
      art: 'scene_ysmund_square',
      text: [
        `You go from door to door. *Brask? Dead? Oh.* People are polite about it. They have roofs to
         mend, and nets, and a pot on the fire.`,
        { if: 'not flag.coffin_asked',
          text: `Greta puts it best. "Every night for thirty years he sat at that table there," she
                 says, "and he never once said good evening. I would come. But I would only stand
                 there and be glad about the table."` }
      ],
      choices: [
        { id: 'ask-rurik',
          title: 'Ask Rurik, who sailed for him',
          once: 'coffin_rurik',
          check: {
            skill: 'persuasion',
            level: 3,
            bonus: { if: 'flag.rurik_friend or quest.q_compass is done', add: 1 } },
          success: {
            text: `"BRASK?" Rurik stops mending. "A man drowned on my watch, and Brask took the price
                   of his boots off the widow's money. The *boots!*" You wait. He pulls the net tight.
                   "I will come," he says at last. "Somebody should say it to him. Even if he cannot
                   hear it."`,
            effect: { flag: ['coffin_asked', 'coffin_honest'] },
            xp: 3,
            go: 'st_mourners' },
          failure: {
            text: `Rurik tells you about a drowned man, and about the price of his boots, which Brask
                   took off the widow's money. "So no," he says. He says it quietly, and you did not
                   know that he could.`,
            effect: { flag: 'coffin_asked' },
            xp: 1,
            go: 'st_mourners' } },

        { id: 'pay-mourners',
          title: 'Pay three fishermen to cry ({price} crowns)',
          once: 'coffin_pay',
          price: { if: 'learned.velvet_purse', is: 6, else: 10 },
          needText: 'Not enough crowns',
          text: `"Loud, or with dignity?" asks the oldest. You say: with dignity. They look
                 disappointed. They ask what he was like. "Generous," you hear yourself say.`,
          effect: { flag: ['coffin_asked', 'coffin_paid'] },
          xp: 1,
          go: 'st_mourners' },

        { id: 'enough',
          title: 'That will have to do',
          repeat: true,
          effect: { flag: 'coffin_asked' },
          go: 'w_ysmund' }
      ]
    },

    st_funeral: {
      title: 'Captain Osvald Brask',
      art: 'scene_funeral',
      text: [
        `Dusk, and a thin snow. The priest of the Hearth has a cold. The coffin stands next to the
         hole, and you know that there is an ear against the inside of it.`,
        [ // a list in the list: these pieces form one paragraph
          { if: 'flag.coffin_honest',
            text: `Rurik takes off his cap. "You were a hard man, and you were a *small* one," he
                   tells the lid. "His name was Anders. They were his father's boots." And then, more
                   quietly: "You did pay on time. Always. I will say that."` },
          { if: 'flag.coffin_paid',
            text: `Three fishermen weep beautifully. "So generous," sobs the oldest. Inside the
                   coffin, somebody snorts.` },
          { if: 'not flag.coffin_honest and not flag.coffin_paid',
            text: `There is you, and there is the priest, and there is a gull. The gull leaves first.` }
        ],
        `The priest looks at you. The ropes are ready.`
      ],
      choices: [
        { id: 'say-a-few-words',
          title: 'Say a few words yourself',
          once: 'coffin_words',
          check: { skill: 'persuasion', level: 3 },
          success: {
            text: `"I did not know him for long," you say. "He snored. He shared his cheese. He wanted
                   to know if anybody would come." You look at the box. "I think it is a thing that
                   everybody wants to know. I think that you have to ask it a bit earlier." The lid is
                   very quiet.`,
            effect: { flag: 'coffin_said' },
            xp: 3,
            go: 'st_funeral' },
          failure: {
            text: `"He was," you begin, "a man." You think about how to go on. "With a moustache." The
                   priest pats your arm.`,
            xp: 1,
            go: 'st_funeral' } },

        { id: 'knock-on-lid',
          title: 'Knock on the lid: "It is time to get up"',
          text: [
            `For a moment nothing happens. Then the lid slides off, and Captain Brask sits up in the
             snow with a cheese in his arms. The priest screams. The gull comes back.`,
            { if: 'flag.coffin_honest',
              text: `"Anders," says Brask to Rurik. He is crying, and it does not look as if he is used
                     to it. "Where does she live? The widow. Show me. *Now*, man, before I think about
                     it."`,
              else: `He looks at the empty street, all of it, for a long time. "Good evening," he says
                     to the priest. His voice cracks. He says it again, to you. He is practising.` }
          ],
          effect: {
            flag: { coffin_end: 'up' },
            quest: { q_coffin: 'done' },
            gold: { if: 'flag.coffin_honest', is: 30, else: 20 },
            xp: 10 },
          go: 'st_coffin_after' },

        { id: 'bury-the-box',
          title: 'Bury the box, and dig him up tonight',
          text: `They let him down. You come back in the dark with a spade. He climbs out by himself
                 and stands there with earth in his moustache, looking at his own name on the stone.
                 "Nine ships," he says. "Let them fight about it." He asks which road goes south, and
                 what you think a man could be called, if he had not been anybody yet.`,
          effect: {
            flag: { coffin_end: 'gone' },
            quest: { q_coffin: 'done' },
            gold: 25,
            time: 'next morning',
            xp: 9 },
          go: 'st_coffin_after' }
      ]
    },

    st_coffin_after: {
      title: 'Under, or Not',
      art: 'scene_ysmund_square',
      text: { first: [
        { if: 'flag.coffin_end is gone',
          text: `There is a grave by the harbour wall with a very good pillow in it. Months later, a
                 peddler tells you about a cook on a salt boat, a terrible one, with a red nose. He
                 says good evening to everybody, all day long. **+25 crowns.**` },
        { if: 'flag.coffin_honest',
          text: `Nobody knows what was said in the widow's kitchen. But in the morning there is a new
                 pair of boots on her step, and a man of seventy is chopping her wood, badly.
                 **+30 crowns.**` },
        `That night he sits at his old table in the Frozen Kettle. The door opens and closes, and
         every time, a red-nosed man half gets up and says good evening. Greta gives him soup. She
         says it is because of the shock. **+20 crowns.**`
      ] },
      choices: [
        { id: 'back',
          title: 'Back to the square',
          go: 'w_ysmund' }
      ]
    }
  }
});
