// THREE IN THE LIFT
// The mine lift of Greyhold must be signed for by the Guild and by the clan, together, because
// neither trusts the other to do it alone. You go down with them as the witness. Half way, the lift
// stops. There is one candle, and nobody can walk away. Plays in and after chapter 2.

STORY({
  id: 'three-in-the-lift',

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_lift',
    title: 'Three in the Lift',
    type: 'Side quest',
    where: 'Greyhold mine, by day',
    glyph: 'L', colour: '#8C6A3F',
    text: { first: [
      { if: 'flag.lift_end is together',
        text: 'You stayed below, so that they had to go up together. They did.' },
      { if: 'flag.lift_end is orsa',
        text: 'Orsa Vane waited alone in the dark. There is a lamp in the lift now.' },
      { if: 'flag.lift_end is hesk',
        text: 'Hesk waited alone in the dark. The clan takes the ladders now.' },
      `You are in a lift with Orsa Vane and Hesk. It is not moving. They have not said a kind word
       to each other in thirty years.`
    ] },
    steps: [
      { text: 'Go down with the Guild and the clan as their witness', done: 'flag.lift_stuck' },
      { text: 'Get through the first hour', done: 'flag.lift_light' },
      { text: 'Get out', done: 'quest.q_lift is done' }
    ],
    choices: [
      { if: 'flag.lift_light is out', text: 'Blew out the candle', note: 'To save it' },
      { if: 'flag.lift_light is on', text: 'Let the candle burn', note: 'Down to the last inch' },
      { if: 'flag.lift_secret is kept', text: 'Said nothing about it', note: 'She noticed' },
      { if: 'flag.lift_secret is swapped', text: 'Told them what you are afraid of',
        note: 'It went round' },
      { if: 'flag.lift_secret is told', text: 'Said it out loud', note: 'It was very quiet' }
    ],
    reward: 'Crowns, and what they think of you'
  },

  // ---------- Where the story starts and comes back: additions to other scenes ----------
  addTo: {
    w_gh_mine: {
      text: { first: [
        { if: 'flag.lift_end is together',
          text: `There is a bench in the lift now. Somebody has carved *Guild* on one half and
                 *clan* on the other. In the middle stands a jar of spare candles, which belongs
                 to nobody.` },
        { if: 'flag.lift_end is orsa',
          text: `A lamp burns in the lift now, day and night. The Guild pays for the oil. Nobody has
                 dared to ask why.` },
        { if: 'flag.lift_end is hesk',
          text: `The lift goes up and down half empty. The clan takes the ladders now, every one of
                 them, four hundred rungs, without a word about it.` }
      ] },
      choices: [
        { id: 'to-the-lift',
          title: 'Two people stand in the lift with their backs to each other',
          show: 'flag.c2_side and quest.q_lift is not started',
          starts: 'q_lift', badge: '@talk', day: true, repeat: true,
          go: 'st_lift' }
      ]
    },

    c2_mouth: {
      text: {
        if: 'flag.lift_end is together',
        text: `Orsa and Hesk stand side by side at the last lamp. They are arguing. They do it
               facing each other.`
      }
    }
  },

  // ---------- The scenes ----------
  scenes: {

    st_lift: {
      title: 'Three in the Lift',
      art: 'scene_greyhold_mine',
      text: [
        `The mine lift is a wooden box with a rail round it, on one rope. In the left corner stands
         **Orsa Vane** of the Guild, with a ledger. In the right corner stands **Hesk** of the old
         clan, with nothing, because she remembers everything.`,
        `"Every winter the lift is looked at," says Brann. "By the Guild *and* the clan. Neither of
         them believes a word the other one signs. And nobody goes down until they have both
         signed." He looks tired. "There has to be a witness. The last one says he has a bad back.
         He had a good back yesterday." He holds the gate open for you. "It takes ten minutes," he
         says.`
      ],
      choices: [
        { id: 'step-in',
          title: 'Step in, and stand in the middle',
          starts: 'q_lift',
          text: `You go down past the first level, and nobody speaks. You go down past the second
                 level, and nobody speaks. Then there is a bang above you, and a jerk, and the box
                 swings, once, twice, and hangs still. There is rock in front of the gate. There is
                 rock behind it. "Ah," says Orsa. **New task.**`,
          effect: { quest: { q_lift: 'active' }, flag: 'lift_stuck' },
          xp: 2,
          go: 'st_stuck' },

        { id: 'bad-back',
          title: '"I have a bad back, too."',
          go: 'w_gh_mine' }
      ]
    },

    st_stuck: {
      title: 'Between Two Levels',
      art: 'scene_greyhold_mine',
      text: [
        `Far above you Brann shouts something. It takes a while to fall down the shaft. The rope has
         frozen to the wheel. They are fetching hot water. It will take "a bit". You all know what
         a bit is in a mine.`,
        `There is one candle in the lamp, as long as your finger. Three people look at it. "The
         Guild *said* that the wheel needs grease," says Orsa to the rock. "The clan *said* it in
         the autumn," says Hesk to the other rock.`,
        { if: 'flag.lift_climb is fell', text: 'Your hands sting. Nobody mentions your climb.' },
        { if: 'flag.lift_climb is up',
          text: `Now and then a last piece of ice comes down from the wheel, and ticks on the
                 roof.` }
      ],
      choices: [
        { id: 'climb-the-rope',
          title: 'Climb the rope and kick the ice off the wheel',
          once: 'lift_climbed',
          check: { skill: 'arms', level: 4 },
          success: {
            text: `Forty feet of frozen rope, and then the wheel, white and fat with ice. You hang
                   by one hand and kick. It comes off in plates. When you slide back down, both of
                   them are standing under you with their arms out, one on each side. They let
                   their arms drop at once.`,
            effect: { flag: { lift_climb: 'up' } },
            xp: 3,
            go: 'st_stuck'
          },
          failure: {
            text: `You get up quite far. You come down quite fast. Hesk breaks your fall with her
                   shoulder, which is a very good shoulder. "Do not do that again," says Orsa. You
                   are not sure which of you she means. **−2 health.**`,
            effect: { damage: 2, flag: { lift_climb: 'fell' } },
            go: 'st_stuck'
          } },

        { id: 'blow-it-out',
          title: 'Blow out the candle, and save it',
          text: `It is a kind of dark that you do not get above the ground. You hold your hand in
                 front of your face, and there is no hand. For a while there are three people
                 breathing. You begin to hear which is which.`,
          effect: { flag: { lift_light: 'out' } },
          go: 'st_hour' },

        { id: 'let-it-burn',
          title: 'Let it burn while it lasts',
          text: `Nobody disagrees. It is the first time today. You put the lamp in the middle of the
                 floor, and all three of you look at it, as if it were about to say something.`,
          effect: { flag: { lift_light: 'on' } },
          go: 'st_hour' }
      ]
    },

    st_hour: {
      title: 'The Second Hour',
      art: 'scene_greyhold_mine',
      text: [
        {
          if: 'flag.lift_light is out',
          text: `It is Hesk's breathing that is wrong. It is too fast, and too high, and she is
                 trying to hide it, the way you hide a limp.`,
          else: `Orsa counts figures in her ledger, to have something to look at. So she does not
                 see Hesk's hand on the rail. The knuckles have gone white under the scales.`
        },
        `**Hesk is afraid.** She is the mother of a clan that has lived under this mountain for
         three hundred years, and she cannot bear a small place. She knows that you know. She
         looks straight ahead. She does not ask you for anything.`
      ],
      choices: [
        { id: 'say-nothing',
          title: 'Say nothing, and move over so that she has more room',
          text: `You stand a bit closer to Orsa than anybody likes to stand to Orsa. There is a
                 whole step of empty floor next to Hesk now. After a while she breathes out.
                 Something pats you on the arm, once, like a door that closes softly.`,
          effect: { flag: { lift_secret: 'kept' } },
          xp: 2,
          go: 'st_basket' },

        { id: 'say-what-scares-you',
          title: 'Talk about what you are afraid of yourself',
          text: `You are surprised how long it takes. When you have finished it is quiet. Then Orsa
                 says: "Dogs." Just that. "The small ones," she says. "You cannot see what they
                 think." The rail creaks. "Lifts," says Hesk. Nobody laughs. A minute later all
                 three of you are laughing, and it goes on for much too long, and at the top of the
                 shaft Brann asks if everything is all right.`,
          effect: { flag: { lift_secret: 'swapped' } },
          xp: 2,
          go: 'st_basket' },

        { id: 'say-it-out-loud',
          title: '"Hesk is afraid. We have to do something."',
          text: `You mean well. You can hear, while you say it, that it does not help. "Is she?"
                 says Orsa. It is not even an unkind voice. She writes nothing down. But Hesk has
                 let go of the rail, and stands up very straight, and will not lean on anything
                 again today.`,
          effect: { flag: { lift_secret: 'told' } },
          xp: 1,
          go: 'st_basket' }
      ]
    },

    st_basket: {
      title: 'The Coal Basket',
      art: 'scene_greyhold_mine',
      text: [
        {
          if: 'flag.lift_climb is up',
          text: `Because you cleared the wheel it goes quicker than Brann thought. Something bumps
                 on the roof of the box.`,
          else: `It takes another hour, and it gets very cold. Then something bumps on the roof of
                 the box.`
        },
        `It is a coal basket, on a rope of its own. "It holds two!" Brann shouts down the shaft.
         "Not three! I am not trying three! Whoever stays has to wait till we have thawed the
         rest!"`,
        {
          if: 'flag.lift_light is out',
          text: `You light the candle again. It is still as long as your finger. It will keep
                 somebody company for a good while.`,
          else: `The candle leans over in its own wax, thinks about it, and goes out. Whoever stays
                 will wait in the dark.`
        },
        'They both look at you. You are the witness.'
      ],
      choices: [
        { id: 'stay-yourself',
          title: '"You two go. I will wait."',
          text: [
            `They look at the basket. It is not a big basket. They will have to hold on to each
             other. "I would rather—" says Orsa. "So would I," says Hesk. Then they climb in.`,
            {
              if: 'flag.lift_light is out',
              text: `You watch four feet disappear upwards. You have a candle, and a floor to
                     yourself. It is not a bad hour.`,
              else: `You listen to them go up, quarrelling about whose elbow it is. Then you sit
                     in the dark, and count. You get to four thousand and eleven.`
            }
          ],
          effect: { flag: { lift_end: 'together' }, quest: { q_lift: 'done' }, time: 1, gold: 12 },
          xp: 10,
          go: 'st_daylight' },

        { id: 'take-hesk-up',
          title: 'Go up with Hesk. Orsa stays',
          text: `"Of course," says Orsa. "Somebody has to look after the lift." She sits down on her
                 ledger. She sits very neatly. From the basket you see her get smaller, and just
                 before the bend in the shaft you hear her begin to say the prices of last winter,
                 one after the other, out loud. **−1 Greyhold Guild.**`,
          effect: {
            flag: { lift_end: 'orsa' },
            quest: { q_lift: 'done' },
            time: 1, gold: 6, rep: { guild: -1 }
          },
          xp: 8,
          go: 'st_daylight' },

        { id: 'take-orsa-up',
          title: 'Go up with Orsa. Hesk stays',
          text: [
            {
              if: 'flag.lift_secret is told or flag.lift_secret is swapped',
              text: `Orsa has one leg in the basket. She looks round at Hesk, and opens her mouth,
                     and shuts it again.`,
              else: '"Sensible," says Orsa, and has one leg in the basket already.'
            },
            `"Go," says Hesk. Half way up you hear her sing. It is an old song, and very slow, and
             the rock hums along with it. You have never heard anybody hold on to a song so hard.
             **+1 Greyhold Guild.**`
          ],
          effect: {
            flag: { lift_end: 'hesk' },
            quest: { q_lift: 'done' },
            time: 1, gold: 6, rep: { guild: 1 }
          },
          xp: 8,
          go: 'st_daylight' }
      ]
    },

    st_daylight: {
      title: 'Daylight',
      art: 'scene_greyhold_mine',
      text: { first: [
        { if: 'flag.lift_end is together',
          text: [
            `When the lift comes up at last, with you in it, they are both still there. They could
             have gone home an hour ago. They stand at the gate, with one blanket, and each of them
             has hold of a corner.`,
            {
              if: 'flag.lift_secret is swapped',
              text: `"There is a small dog in the yard," Hesk tells Orsa. "I will walk on that
                     side."`,
              else: `"The wheel gets grease," says Orsa. "In the *autumn*," says Hesk. They sign.
                     It is one sheet of paper. Brann holds it up to the light, to see if it is
                     real.`
            },
            `Both of them pay the witness. Neither wants to know what the other one paid. **+12
             crowns.**`
          ] },
        { if: 'flag.lift_end is orsa',
          text: [
            `Orsa comes up an hour later with not a hair out of place. She signs. She thanks Brann.
             She pays you, to the crown. Then she walks into the lamp store, and stands there for a
             bit, between all those lamps.`,
            {
              if: 'flag.lift_secret is kept',
              text: `"You did not tell her why it had to be me," says Hesk next to you. She does not
                     look at you. "I will remember that." **+6 crowns.**`,
              else: `"I would have stayed," says Hesk next to you, after a while. You both know that
                     she would have. **+6 crowns.**`
            }
          ] },
        [
          `Hesk is still singing when the lift comes up. She stops when the light falls on her
           face. She signs without reading it. Then she walks across the yard, out through the
           gate, and up the mountain, to where there is nothing over her but sky.`,
          'Orsa watches her go. She counts out your money twice, and gets it wrong. **+6 crowns.**'
        ]
      ] },
      choices: [ { id: 'back-to-mine', title: 'Back to the mine', go: 'w_gh_mine' } ]
    }
  }
});
