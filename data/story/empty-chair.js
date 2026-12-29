// THE EMPTY CHAIR
// Greta's daughter Signe left eleven winters ago after a quarrel. She is the cook of the Striped
// Sail in Saltmere. Greta wrote to her every winter, and never sent one letter.

STORY({
  id: 'empty-chair',

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_chair',
    title: 'The Empty Chair',
    type: 'Side quest',
    where: 'The Frozen Kettle · Saltmere',
    glyph: 'E', colour: '#3F7778',
    text: {
      if: 'quest.q_chair is done',
      text: { first: [
        { if: 'flag.chair_end is home',
          text: `Signe came home. They fight about salt every day, and nobody has ever been
                 happier.` },
        { if: 'flag.chair_end is pot',
          text: `Signe is not coming home. Not yet. But this winter, Greta's letter went on the
                 boat.` },
        { if: 'flag.chair_end is yours',
          text: `Greta let the chair go. It is yours now. In Saltmere, a cook still asks every
                 ship.` }
      ] },
      else: `Greta keeps a chair free for her daughter Signe, who went south on the salt boat
             eleven winters ago after a quarrel about soup.`
    },
    steps: [
      { text: 'Find Signe in Saltmere, where people know about soup', done: 'flag.chair_found' },
      { text: 'Hear her side', done: 'flag.chair_asked' },
      { text: 'Ask Greta about the letters', done: 'flag.chair_letters' },
      { text: 'Set it right, or let it go', done: 'quest.q_chair is done' }
    ],
    choices: [
      { if: 'flag.chair_end is home and not flag.chair_lie',
        text: 'Told Signe the truth',
        note: 'She came home' },
      { if: 'flag.chair_lie', text: 'Said the letters were lost at sea', note: 'Greta knows' },
      { if: 'flag.chair_end is pot', text: 'Signe sent a pot of chowder', note: 'Not yet' },
      { if: 'flag.chair_end is yours', text: 'Told Greta to let it go', note: 'You got the chair' }
    ],
    reward: 'Fish stew · a place by the fire'
  },

  // ---------- Where the story starts and comes back: extra choices in other scenes ----------
  addTo: {
    w_ys_kettle: {
      text: { first: [
        { if: 'quest.q_chair is done and flag.chair_end is home',
          text: `Signe waves a ladle at you from the kitchen door. The chair by the hearth has a
                 shawl over it.` },
        { if: 'quest.q_chair is done and flag.chair_end is pot',
          text: `The chair by the hearth is still empty. There is a letter from Saltmere on the
                 seat, opened and read many times.` }
      ] },
      choices: [
        { id: 'sit-in-empty-chair',
          title: 'Sit down in the empty chair by the fire',
          show: 'quest.q_chair is not started',
          starts: 'q_chair', badge: '@talk', repeat: true,
          go: 'st_chair' },

        { id: 'tell-greta',
          title: 'Tell Greta that you found Signe',
          show: 'quest.q_chair is active and flag.chair_asked and not flag.chair_letters',
          repeat: true,
          go: 'st_drawer' },

        { id: 'follow-the-shouting',
          title: 'Follow the shouting into the kitchen',
          show: 'quest.q_chair is active and flag.chair_end is home',
          repeat: true,
          go: 'st_chair_home' },

        { id: 'give-pot',
          title: 'Give Greta the pot from Saltmere',
          show: 'quest.q_chair is active and flag.chair_pot',
          repeat: true,
          go: 'st_chair_taste' },

        { id: 'st_table',
          title: {
            if: 'flag.chair_end is home',
            text: 'Eat at the family table',
            else: 'Eat in your chair by the fire'
          },
          show: 'quest.q_chair is done and not flag.chair_end is pot',
          cooldown: 7, time: 1,
          text: {
            if: 'flag.chair_end is home',
            text: `Greta says it needs salt. Signe says it does not. You have learned to eat fast and
                   agree with both. **Full health, and Well fed for 3 days.**`,
            else: `Your feet on the warm stone, a bowl on your knees. **Full health, and Well fed for
                   3 days.**`
          },
          effect: { condition: { well_fed: 3 }, health: 'full' },
          go: 'w_ys_kettle' }
      ]
    },
    w_sm_tavern: [
      { id: 'look-in-kitchen',
        title: 'Look into the kitchen',
        show: 'quest.q_chair is active and not flag.chair_end',
        repeat: true,
        go: 'st_signe' }
    ]
  },

  // ---------- The scenes ----------
  scenes: {

    st_chair: {
      title: 'The Empty Chair',
      art: 'scene_empty_chair',
      text: [
        `There is a chair by the hearth of the Frozen Kettle that nobody uses. Not on market day,
         not on Lantern Night, not when men are drinking standing up. You are about to find out
         why, because you have just sat down in it.`,
        `The room goes quiet. Greta comes round the bar with a cloth in her hand. "Not that one,"
         she says. No shouting. That is the worrying part.`
      ],
      choices: [
        { id: 'ask-whose-chair',
          title: 'Get up and ask whose chair it is',
          starts: 'q_chair',
          text: `"My daughter's," Greta says, and wipes the seat although it is clean. "Signe. We
                 had words, eleven winters ago. About soup, if you must know. She said I would
                 never let anyone else near the pot. I said that was right." She folds the cloth.
                 "Went south on the salt boat. I keep the chair. That is all there is to it. Do you
                 want to eat or not?" **New task.**`,
          effect: { quest: { q_chair: 'active' } },
          xp: 2,
          go: 'w_ys_kettle' },

        { id: 'stay-seated',
          title: 'Stay where you are and look at the fire',
          starts: 'q_chair',
          text: `Greta looks at you for a long time. Then she sits down on the floor next to the
                 chair, which nobody in Ysmund has ever seen. "Signe used to put her feet right
                 there," she says. "On the warm stone. My girl. Eleven winters ago she went south
                 on the salt boat, after a quarrel about soup. *Soup*." She gets up again. "Now get
                 out of her chair." **New task.**`,
          effect: { quest: { q_chair: 'active' }, flag: 'chair_soft' },
          xp: 3,
          go: 'w_ys_kettle' }
      ]
    },

    st_signe: {
      title: 'The Cook of the Striped Sail',
      art: 'scene_signe_kitchen',
      text: [
        `The kitchen of the Striped Sail is hot, loud and very clean. The cook is a broad woman of
         about thirty with rolled-up sleeves. She polishes a ladle that has been clean for an hour.`,
        { if: 'flag.chair_found',
          text: `Signe does not look at you. She stirs. "Well?" she says to the pot. "Say it,
                 whatever it is. My chowder does not wait."`,
          else: `"No guests in the kitchen," she says. "Mud on my floor, sand in my soup, and now
                 you."` }
      ],
      choices: [
        { id: 'taste-the-chowder',
          title: 'Taste the chowder',
          show: 'not flag.chair_found',
          check: {
            skill: 'survival',
            level: 3,
            bonus: { if: 'recipe.fish_stew or recipe.spiced_chowder', add: 2 }
          },
          success: {
            text: `Cod, kelp, a warmth from the south. And under it, a breath of smoke that you
                   have tasted before, in a harbour three days north of here. "Who taught you to
                   smoke the salt?" you ask. The ladle stops. "Nobody," says **Signe**, much too
                   quickly.`,
            effect: { flag: 'chair_found' },
            go: 'st_signe'
          },
          failure: {
            text: `It is delicious. You say so. "I know," the cook says, in exactly the voice of a
                   woman you know in Ysmund. You both hear it. **Signe** puts down the ladle.`,
            effect: { flag: 'chair_found' },
            go: 'st_signe'
          } },

        { id: 'say-it-plainly',
          title: `Say it plainly: "You are Greta's daughter"`,
          show: 'not flag.chair_found',
          text: `The ladle hits the floor. Two kitchen boys disappear without being told to. "Who
                 wants to know?" says **Signe**.`,
          effect: { flag: 'chair_found' },
          go: 'st_signe' },

        { id: 'chair-kept-free',
          title: '"Your mother keeps your chair free"',
          show: 'flag.chair_found and not flag.chair_asked',
          text: `"She keeps a *chair*," Signe says. "Eleven winters, and not one letter. Not one! I
                 asked every ship. I stood on that quay like a dog." She turns round so you cannot
                 see her face. "Tell her the chair can go on the fire." **Signe never got a letter.
                 Ask Greta about it.**`,
          effect: { flag: 'chair_asked' },
          xp: 3,
          go: 'st_signe' },

        { id: 'tell-about-letters',
          title: 'Tell her the truth: Greta wrote every winter and was too proud to send them',
          show: 'flag.chair_letters and not flag.chair_end',
          check: {
            skill: 'persuasion',
            level: 3,
            bonus: [ { if: 'flag.chair_carry', add: 2 }, { if: 'flag.chair_soft', add: 1 } ]
          },
          success: {
            text: [
              { if: 'flag.chair_carry',
                text: `You put the eleven letters on the table. Signe reads the first one standing
                       up. She reads the second one sitting down.`,
                else: 'You tell her about the drawer, and the eleven letters in it.' },
              `It takes a long time. "She spelled *sorry* wrong," Signe says at last, and wipes her
               nose on her sleeve. "Every single year." She takes off her apron. "The boat goes at
               noon. If she says one word about my chowder, I am coming straight back." **See how
               it goes, at the Frozen Kettle in Ysmund.**`
            ],
            effect: { flag: { chair_end: 'home' } },
            go: 'w_sm_tavern'
          },
          failure: {
            text: `"Too proud," Signe repeats. "Yes. That sounds like her." She laughs, but it is
                   not a happy sound. She ladles chowder into a pot and ties a cloth over it. "Take
                   her this. Let her taste what she missed. I am not coming. Not yet." She thinks.
                   "You can say *not yet*."`,
            effect: { flag: { chair_end: 'pot' } },
            go: 'st_chair_pot'
          } },

        { id: 'lie-letters-lost',
          title: 'Lie: say the letters were lost at sea',
          show: 'flag.chair_letters and not flag.chair_end',
          check: { skill: 'deceit', level: 3 },
          success: {
            text: `"Lost," Signe says. "All of them?" "The Grey Tern," you say. "And other ships."
                   It is a good lie, because half of it is true. Something in her shoulders lets go
                   that has been tight for eleven years. "Then she did write," she says. "She did
                   write." She is already looking for her boots. **See how it goes, at the Frozen
                   Kettle in Ysmund.**`,
            effect: { flag: { chair_end: 'home', chair_lie: true } },
            go: 'w_sm_tavern'
          },
          failure: {
            text: `"Eleven winters," Signe says slowly, "and every letter on a ship that sank." She
                   has worked in a harbour inn for a long time. She knows what a lie smells like.
                   "Take her this pot. And tell her that if she has something to say, she can say
                   it herself."`,
            effect: { flag: { chair_end: 'pot' } },
            go: 'st_chair_pot'
          } },

        { id: 'back-to-taproom',
          title: 'Back to the taproom',
          go: 'w_sm_tavern' }
      ]
    },

    st_drawer: {
      title: 'The Drawer',
      art: 'scene_empty_chair',
      text: [
        `You tell Greta that you found her daughter, that she cooks, that she is good at it, and
         that she never got one letter.`,
        `Greta polishes a mug. Then she puts it down, opens the drawer under the bar, the one that
         sticks, and takes out a bundle tied with kitchen string. Eleven letters. Eleven winters.
         Not one of them has been sealed.`,
        '"I was going to," she says.'
      ],
      choices: [
        { id: 'carry-letters',
          title: 'Offer to carry the letters to Signe',
          text: `"They are full of mistakes," Greta says. She holds on to them for a moment after
                 you have taken hold. "Do not get them wet." **You carry Greta's letters to
                 Saltmere.**`,
          effect: { flag: ['chair_letters', 'chair_carry'] },
          xp: 3,
          go: 'w_ys_kettle' },

        { id: 'say-it-yourself',
          title: 'Tell her that she has to say it herself',
          text: `"I have an inn to run," Greta snaps. Then she sits down. "What would I even say?"
                 You tell her that *sorry* is quite short. She puts the letters back in the drawer,
                 but she leaves the drawer open. **Tell Signe about the letters, in Saltmere.**`,
          effect: { flag: 'chair_letters' },
          xp: 3,
          go: 'w_ys_kettle' },

        { id: 'let-chair-go',
          title: 'Tell her to let the chair go',
          show: 'not flag.chair_end',
          text: `It is quiet for so long that you hear the snow sliding off the roof. "Eleven
                 winters," Greta says. "You may be right." She picks up the chair, looks at the
                 fire, and then puts the chair down again. On your side of the table. "It is only a
                 chair," she says. "Sit. But wipe your boots."`,
          effect: { flag: { chair_letters: true, chair_end: 'yours' } },
          go: 'st_chair_yours' }
      ]
    },

    st_chair_home: {
      title: 'Two Cooks',
      art: 'scene_frozen_kettle',
      enter: {
        if: 'not quest.q_chair is done',
        quest: { q_chair: 'done' },
        xp: 10,
        item: { fish_stew: 2 },
        gold: 15
      },
      text: [
        `You hear them before you see them. The shouting in the kitchen of the Frozen Kettle is
         about how much salt goes in, and both of them are crying, and neither of them has noticed.`,
        { if: 'flag.chair_lie',
          text: `Later, Greta puts a bowl in front of you. "Lost at sea," she says, very quietly.
                 "All eleven." She looks at the drawer, and then at you, for a long time. "I will
                 tell her myself. When I am ready. Eat your soup."`,
          else: `Signe has her feet on the warm stone. The seat of the chair is worn on one side
                 only, and she fits it exactly.` },
        '**+15 crowns, +2 Hearty Fish Stew. There is a place for you at the family table now.**'
      ],
      choices: [ { id: 'leave-them', title: 'Leave them to it', go: 'w_ys_kettle' } ]
    },

    st_chair_pot: {
      title: 'Not Yet',
      art: 'scene_saltmere_tavern',
      enter: { if: 'not flag.chair_pot', flag: 'chair_pot', xp: 3 },
      text: [
        `The pot is heavy, and warm for longer than you would think. On the cloth, somebody has
         stitched a small kettle. The stitches are old. She has had it for years. **Bring the pot
         to Greta in Ysmund.**`
      ],
      choices: [ { id: 'back-to-taproom', title: 'Back to the taproom', go: 'w_sm_tavern' } ]
    },

    st_chair_taste: {
      title: 'Eleven Winters of Soup',
      art: 'scene_frozen_kettle',
      enter: {
        if: 'not quest.q_chair is done',
        quest: { q_chair: 'done' },
        xp: 8,
        item: { fish_stew: 2 },
        gold: 10
      },
      text: [
        'Greta takes one spoonful. She stands with the spoon in her mouth for a while.',
        `"Too much pepper," she says, and her voice breaks in the middle. She eats all of it. She
         does not offer you any.`,
        `"*Not yet*," she repeats, when you tell her. She takes a pen from behind the bar. This
         time she walks to the harbour with the letter herself, in her apron, in the snow. **+10
         crowns, +2 Hearty Fish Stew.**`
      ],
      choices: [ { id: 'back-to-bar', title: 'Back to the bar', go: 'w_ys_kettle' } ]
    },

    st_chair_yours: {
      title: 'It Is Only a Chair',
      art: 'scene_frozen_kettle',
      enter: {
        if: 'not quest.q_chair is done',
        quest: { q_chair: 'done' },
        xp: 6,
        item: { fish_stew: 2 }
      },
      text: [
        `The whole inn watches you sit down. Nobody says anything. After a while somebody starts
         talking about the price of rope, and the evening goes on.`,
        `It is a good chair. It is warm there. You notice that Greta does not look at it any more,
         and that she has stopped humming. In Saltmere, a cook goes on asking every ship. **+2
         Hearty Fish Stew. The chair by the fire is yours.**`
      ],
      choices: [ { id: 'back-to-bar', title: 'Back to the bar', go: 'w_ys_kettle' } ]
    }
  }
});
