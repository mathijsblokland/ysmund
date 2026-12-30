// SOMEBODY'S EGG
// The ice auks have flown and left one egg behind. The children of Hvitmark Camp cannot sit still,
// so you carry it in your hood for two days. What comes out has never seen another auk. It has seen
// you, and it does whatever you do. That is a problem, because auks must learn to jump in the sea.

STORY({
  id: 'somebodys-egg',

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_auk',
    title: `Somebody's Egg`,
    type: 'Side quest',
    where: 'Hvitmark Camp · Ysmund',
    glyph: 'E', colour: '#5E9A9B',
    text: { first: [
      { if: 'flag.auk_end is jump', text: 'You jumped. {flag.auk_name} jumped after you.' },
      { if: 'flag.auk_end is fish',
        text: '{flag.auk_name} went after a cod, and never looked back.' },
      { if: 'flag.auk_end is stove',
        text: '{flag.auk_name} lives behind the stove of the Frozen Kettle.' },
      { if: 'flag.auk_name',
        text: `{flag.auk_name} thinks that you are an auk. Somebody has to show it the sea, and there
               is only you.` },
      'There is an egg in your hood. It must stay warm for two days.'
    ] },
    steps: [
      { text: 'Keep the egg warm until it hatches', done: 'flag.auk_name' },
      { text: 'By day, take the chick to the harbour of Ysmund', done: 'quest.q_auk is done' }
    ],
    choices: [
      { if: 'flag.auk_stone', text: 'Greta warmed a stone for it', note: 'Not the pan' },
      { if: 'flag.auk_pushed', text: 'Pushed it off the quay', note: 'It has not forgotten' },
      { if: 'flag.auk_end is jump', text: 'Jumped into the harbour first', note: 'In winter' },
      { if: 'flag.auk_end is fish', text: 'Threw it a cod', note: 'It was a good cod' },
      { if: 'flag.auk_end is stove', text: 'Let it stay indoors', note: 'It is getting round' }
    ],
    reward: 'Somebody who looks up to you'
  },

  // ---------- Choices that stand in more than one scene ----------
  shared: {
    'hood-moves': [
      { id: 'hood-moves',
        title: 'Your hood is moving',
        show: 'quest.q_auk is active and not flag.auk_name and day >= flag.auk_day',
        badge: '@talk', repeat: true,
        go: 'st_hatch' }
    ]
  },

  // ---------- Where the story starts and comes back: additions to other scenes ----------
  addTo: {
    w_camp: [
      { id: 'to-the-ring-of-children',
        title: 'Seven children are sitting on something',
        show: 'quest.q_auk is not started and journeys >= 3 and rep.rimeborn >= 0 and not night',
        starts: 'q_auk', badge: '@talk', repeat: true,
        go: 'st_egg' },

      { id: 'tell-the-children',
        title: 'Tell the children what became of {flag.auk_name}',
        show: 'quest.q_auk is done and not night',
        once: 'auk_told',
        text: { first: [
          { if: 'flag.auk_end is jump',
            text: `They want to hear the jump three times. At the third telling the smallest one
                   jumps off a sledge into the snow, flat on her face, arms out, exactly right.
                   By evening the whole camp is doing it. Siv watches with her eyes shut. "What
                   have you brought us," she says. **+1 Rimeborn Clans.**` },
          { if: 'flag.auk_end is fish',
            text: `"It went for a *fish*?" says the smallest one. She thinks about it. "I would
                   go for a fish." The others nod. In this camp there is no higher praise.
                   **+1 Rimeborn Clans.**` },
          `"Indoors," says the smallest one slowly. "By a stove. With stew." They look at one
           another. The next morning two of them have packed a bag. **+1 Rimeborn Clans.**`
        ] },
        effect: { rep: { rimeborn: 1 } },
        xp: 2,
        go: '@here' },

      { use: 'hood-moves' }
    ],
    w_ysmund: [ { use: 'hood-moves' } ],
    w_greyhold: [ { use: 'hood-moves' } ],
    w_saltmere: [ { use: 'hood-moves' } ],

    w_ys_kettle: {
      text: {
        if: 'flag.auk_end is stove',
        text: `Something black and white and very round stands behind the stove. When you sit down,
               it sits down.`
      },
      choices: [
        { id: 'ask-greta-about-egg',
          title: 'Ask Greta how to keep an egg warm',
          show: 'quest.q_auk is active and not flag.auk_name',
          once: 'auk_stone',
          text: `Greta looks at the egg. She looks at the pan in her hand. "No," you say. "I said
                 nothing," says Greta. She puts the pan down, a little slowly, and wraps a hot
                 stone from the hearth in one of her good cloths. "Change it when you stop. And do
                 not sit on it. You are not built for it."`,
          xp: 1,
          go: '@here' }
      ]
    },

    w_ys_harbour: {
      text: {
        if: 'flag.auk_end is jump or flag.auk_end is fish',
        text: `Among the gulls on the breakwater stands one black and white bird, a bit too upright.
               It looks at you as if you had forgotten your coat.`
      },
      choices: [
        { id: 'to-the-edge',
          title: `Take {flag.auk_name} to the edge of the quay`,
          show: 'quest.q_auk is active and flag.auk_name',
          day: true, badge: '@talk', repeat: true,
          go: 'st_edge' }
      ]
    }
  },

  // ---------- The scenes ----------
  scenes: {

    st_egg: {
      title: `Somebody's Egg`,
      art: 'scene_hvitmark',
      text: [
        `Seven children of the camp sit in a ring in the snow, very close together, and very
         straight. The one in the middle sits higher than the others. "We take turns," she says.
         "I am the best at it." She falls off.`,
        `Under her lies an egg as big as your two fists, grey, with black spots. "The ice auks left
         before the storm," says **Elder Siv** behind you. "They counted wrong. It needs two more
         days of warmth. These are good children, but not one of them has ever sat still for two
         days." She looks at the hood of your cloak for a long time. "That is a deep hood," she
         says.`
      ],
      choices: [
        { id: 'take-the-egg',
          title: 'Put the egg in your hood',
          starts: 'q_auk',
          text: `It is heavier than it looks, and warm as bread. The children line up to say goodbye
                 to it, one by one. The smallest whispers something into your hood. "That was
                 private," she tells you. **New task. In two days it will hatch.**`,
          effect: { quest: { q_auk: 'active' }, flag: { auk_day: { inDays: 2 } } },
          xp: 2,
          go: 'w_camp' },

        { id: 'ask-about-breakfast',
          title: 'Ask why nobody has eaten it',
          once: 'auk_breakfast',
          text: `Seven heads turn. It gets so quiet that you can hear the snow. "You did not hear
                 that," the oldest child tells the egg, with her hands over the place where its ears
                 will be.`,
          go: '@here' },

        { id: 'back-to-camp',
          title: 'Back to the camp',
          go: 'w_camp' }
      ]
    },

    st_hatch: {
      title: 'Good Morning',
      art: '@town',
      text: [
        `You put your hood down in the snow, and it says: *tock*. Then, for a while, nothing. Then
         *tock, tock*, like somebody who has the right door and is getting cross.`,
        `A beak comes out. Then an eye. The eye looks at the sky, and at the street, and at you, and
         there it stops. You can see something being decided. You try to step out of the way of it.
         You are too late.`,
        {
          if: 'flag.auk_stone',
          text: `It climbs out, grey and wet, and stands up at once. It has slept against a warm
                 stone for days, and it is ready for anything.`,
          else: `It climbs out, grey and wet, and falls over your foot. It seems to like the foot. It
                 stays there.`
        },
        `You scratch your head. The chick lifts one stump of a wing, and scratches its head. It is
         going to need a name.`
      ],
      choices: [
        { id: 'call-it-pudding',
          title: 'Call it Pudding',
          text: `"Pudding," you say. It opens its beak as wide as it goes, to see if there is any.
                 **It follows you now. By day, the harbour of Ysmund is the place to learn to
                 swim.**`,
          effect: { flag: { auk_name: 'Pudding' } },
          xp: 2,
          go: '@town' },

        { id: 'call-it-commander',
          title: 'Call it Commander',
          text: `"Commander," you say. It stands a little straighter. It walks round your boots once,
                 slowly, and finds something wrong with the left one. **It follows you now. By day,
                 the harbour of Ysmund is the place to learn to swim.**`,
          effect: { flag: { auk_name: 'Commander' } },
          xp: 2,
          go: '@town' },

        { id: 'call-it-nobody',
          title: '"I am not giving you a name. You are going to leave."',
          text: `It listens to all of it, with its head on one side. By evening you have said "Not
                 Now" to it so often that it comes when you say it. **Not Now follows you. By day,
                 the harbour of Ysmund is the place to learn to swim.**`,
          effect: { flag: { auk_name: 'Not Now' } },
          xp: 2,
          go: '@town' }
      ]
    },

    st_edge: {
      title: 'The Edge of the Quay',
      art: 'scene_harbour',
      text: [
        `The tide has pushed the ice away from the end of the quay. The water there is black. Far
         out, on a flat rock, stand forty ice auks in their good black coats. They shout something.
         {flag.auk_name} looks up at you, to hear what it means.`,
        `An old fisherman puts down his pipe. "They have to jump," he says. "Once they have jumped,
         they know the rest. But they do what the old one does." He looks at {flag.auk_name}, and
         then at you, and picks up his pipe again. "Take your time," he says.`,
        { if: 'flag.auk_pushed',
          text: '{flag.auk_name} is standing behind you now. It has learned that much.' }
      ],
      choices: [
        { id: 'jump-in',
          title: 'Take off your boots, and jump',
          text: [
            `There are no words for how cold it is. You come up shouting one anyway. On the edge of
             the quay, high above you, a small grey shape tucks in its chin, spreads its arms the
             way you did, and shouts the same word. Then there is a splash next to you that is
             hardly a splash at all.`,
            { if: 'not item.frostward_charm and not learned.frostblood',
              text: '**You are Frostbitten.**' }
          ],
          effect: {
            flag: { auk_end: 'jump' },
            quest: { q_auk: 'done' },
            condition: 'frostbitten',
            xp: 12
          },
          go: 'st_swim' },

        { id: 'throw-a-cod',
          title: 'Throw a cod into the water',
          need: 'material.cod', needText: 'Needs 1 Cod',
          check: { skill: 'survival', level: 3, bonus: { if: 'flag.auk_stone', add: 1 } },
          success: {
            text: `You wait until it is very hungry. You let it smell the cod. Then you throw it, low
                   and flat, so that it jumps over the water like a thing alive. {flag.auk_name}
                   forgets that you exist. It is off the quay before it remembers that it has never
                   done this. **−1 Cod.**`,
            effect: {
              material: { cod: -1 },
              flag: { auk_end: 'fish' },
              quest: { q_auk: 'done' },
              xp: 9
            },
            go: 'st_swim'
          },
          failure: {
            text: `The cod flies in a high, beautiful arc. {flag.auk_name} watches it go. Then it
                   lifts one stump of a wing and throws something too: your glove. **−1 Cod.**`,
            effect: { material: { cod: -1 } },
            xp: 1,
            go: 'st_edge'
          } },

        { id: 'give-it-a-push',
          title: 'Give it a small push',
          once: 'auk_pushed',
          text: `It goes in like a stone, comes up like a cork, and is back on the quay before you
                 have straightened your back. It shakes itself out over your boots. Then it looks at
                 you. Nobody has looked at you like that since you were six.`,
          xp: 1,
          go: 'st_edge' },

        { id: 'take-it-indoors',
          title: 'Not everybody has to jump: take it to the Kettle',
          text: `{flag.auk_name} walks in ahead of you, past the bar, past the guests, and behind the
                 stove, as if it had a room there. Greta looks at it for a while. "Does it do
                 anything?" she says. It looks at Greta for a while. She puts her hands on her hips.
                 It does its best to have hips. "Fine," says Greta.`,
          effect: {
            flag: { auk_end: 'stove' },
            quest: { q_auk: 'done' },
            item: 'fish_stew',
            xp: 8
          },
          go: 'st_stove' },

        { id: 'back-to-harbour',
          title: 'Back to the harbour',
          go: 'w_ys_harbour' }
      ]
    },

    st_swim: {
      title: 'Forty-One',
      art: 'scene_harbour',
      enter: {
        if: 'flag.auk_end is jump and not flag.auk_glass',
        flag: 'auk_glass',
        material: 'sea_glass'
      },
      text: [
        `Under water {flag.auk_name} is somebody else. The round thing that fell over your foot
         turns once, like a thrown knife, and is gone. A long way out it comes up between the forty
         black coats on the rock. They look at it. They move up a little, to make room.`,
        { if: 'flag.auk_end is jump',
          text: [
            `You are back on the quay, in the fisherman's coat, with your teeth knocking together,
             when something slaps on to the stones beside you. {flag.auk_name} puts a piece of
             green glass on your boot, pushes it straight, and looks at you to see if you
             understand. Then it jumps. It does not look down first. **+1 Sea glass.**`
          ],
          else: `You stand there a bit longer than you need to. "They never say goodbye," says the
                 old fisherman. "Mine went to be a tailor."` }
      ],
      choices: [ { id: 'back-to-harbour', title: 'Back to the harbour', go: 'w_ys_harbour' } ]
    },

    st_stove: {
      title: 'A Place by the Stove',
      art: 'scene_frozen_kettle',
      text: [
        `By evening it has a cushion. By the end of the evening it has a bowl with its name on it,
         in chalk. Greta polishes a tankard, and holds it up to the light, and frowns at it. Behind
         the stove {flag.auk_name} holds up a spoon.`,
        `"It is only until the spring," says Greta. She says it to the spoon. Then she fills a jar
         for you, to the very top. **+1 Hearty Fish Stew.**`
      ],
      choices: [ { id: 'back-to-taproom', title: 'Back to the taproom', go: 'w_ys_kettle' } ]
    }
  }
});
