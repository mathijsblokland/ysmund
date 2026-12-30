// THE HOLLOW BELOW
// Chapter 2, in and under Greyhold, with your crew and your caravan. What you did in chapter 1 and in
// the Rimewild opens and closes the ways through. Endings: The Light Returned, The Sealed Deep, The
// Blue Rush or The Hollow Wakes, and The Cold Heart, which is the end of this hero.

STORY({
  id: 'hollow-below',
  part: 2,

  // ---------- Pieces of text that come back often ----------
  names: { remark: [
    { if: 'rurik is here', text: `Rurik grips his axe. "I don't like a place that breathes."` },
    { if: 'lies is here',
      text: `Lies is already working out what a crate of that blue would fetch in Saltmere, and
             hating herself for it.` },
    { if: 'aslak is here',
      text: `Aslak has gone very quiet. "My grandmother sang about this," he whispers. "I thought
             it was a story."` }
  ] },

  // ---------- Conditions that come back often ----------
  facts: {
    clan_listens: 'flag.clan >= 1 or (flag.clan >= 0 and learned.clan_oath)',
    clan_trusts: 'flag.clan >= 2 or (flag.clan >= 1 and learned.clan_oath)',
    clan_is_family: 'flag.clan >= 3 or (flag.clan >= 2 and learned.clan_oath)',
    knows_truth: 'flag.ysa_hint or flag.c2_lore or flag.two_fires'
  },

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_hollow',
    title: 'The Hollow Below',
    type: 'Main quest · Chapter 2',
    where: 'Greyhold · the new seam',
    glyph: 'II', colour: '#3F6E8C',
    text: {
      if: 'flag.outcome2',
      text: 'It ended as {flag.outcome2}.',
      else: `A new seam of blue crystal under Greyhold, a sound like breathing, and two miners who
             did not come up: Doran and Pell. The Guild wants to dig. The old clan wants it sealed.`
    },
    steps: [
      { text: `Hear out the Guild and the clan, in Brann's office`, done: 'flag.c2_side' },
      { text: 'Go down into the Hollow', done: 'flag.c2_down' },
      { text: 'Find the missing miners', done: 'flag.c2_doran' },
      { text: 'Reach the heart of the Hollow', done: 'flag.c2_heart' },
      { text: 'Decide what happens to the Heartstone', done: 'flag.outcome2' },
      { text: 'Ask Brann in Greyhold what comes next', done: 'flag.c2_next' }
    ],
    choices: [
      { if: 'flag.c2_lamp', text: `The Keeper's Lantern showed the way`, note: 'A Vael light' },
      { if: 'flag.doran_up', text: 'Brought Doran out alive', note: 'Brann owes you' },
      { if: 'flag.pell_saved', text: 'Woke Pell with a light', note: 'He went home' },
      { if: 'flag.c2_fell', text: 'Someone held the bridge', note: 'Not forgotten' }
    ],
    reward: 'Crowns, and how Greyhold remembers you'
  },

  // ---------- The main card in the journal: what points the way to this chapter ----------
  stages: [
    { when: 'quest.q_hollow is not started',
      card: {
        title: 'The Hollow Below',
        type: 'Main quest · Chapter 2',
        where: 'Greyhold · the mine',
        glyph: 'II', colour: '#3F6E8C',
        text: {
          if: 'flag.ch2_hook',
          text: `Something breathes in the new seam at Greyhold, and two miners are missing.
                 Promise Foreman Brann to find them, and Chapter 2 begins.`,
          else: `The beacon burns and the roads are open. In Greyhold, Foreman Brann has been
                 asking for you: something has turned up in the mine.`
        },
        steps: [
          { text: 'Travel to Greyhold', done: 'visited.greyhold' },
          { text: 'Ask Foreman Brann about the new seam', done: 'flag.ch2_hook' },
          { text: 'Promise Brann you will find his lads',
            done: 'not quest.q_hollow is not started' }
        ],
        choices: [
          { if: 'flag.two_fires', text: 'Learned about the two fires', note: 'Lore for Chapter 2' }
        ],
        reward: 'Chapter 2: The Hollow Below'
      } },
    { when: 'quest.q_hollow is active and not flag.ch2_done', card: false }
  ],

  // ---------- What counts as a clue ----------
  clues: [
    'c2_lore',
    'c2_buyer',
    { main: 'false_light' },
    'shaft_clue'
  ],

  // ---------- Where the story starts and comes back: additions to other scenes ----------
  addTo: {
    w_greyhold: {
      at: 'first',
      choices: [
        { id: 'brann-is-asking',
          title: 'Foreman Brann is asking for you at the mine',
          show: 'quest.q_hollow is not started and not flag.outcome2',
          badge: '@chapter', repeat: true,
          go: 'w_gh_seam' }
      ]
    },
    w_gh_mine: [
      { before: 'tell-what-you-found',
        choices: [
          { id: 'ask-about-seam',
            title: 'Ask Brann about the new seam',
            show: 'quest.q_hollow is not started',
            badge: '@chapter', repeat: true,
            go: 'w_gh_seam' }
        ] },
      { choices: [
          { id: 'ask-what-comes-next',
            title: 'Ask Brann what comes next',
            show: 'flag.outcome2 and quest.q_crown is not started',
            badge: '@chapter', repeat: true,
            text: `Brann looks south, towards the coast. "That buyer of Orsa's paid in old Vael
                   silver, and he came up from Saltmere. Go and ask at the Salt Exchange who has
                   that kind of money." He spits. "And the fishermen talk of a false light on
                   Skerry Point again. Whatever is moving, it is not down there any more."`,
            effect: { flag: 'c2_next' },
          go: 'w_gh_mine' },

          { id: 'down-the-new-seam',
            title: 'Go down to the new seam',
            show: 'quest.q_hollow is active',
            go: 'c2_mouth' }
        ] }
    ]
  },

  // ---------- Fights ----------
  fights: {
    c2_crawlers: {
      enemies: ['deepcrawler', 'deepcrawler', 'deepcrawler'],
      win: { go: 'c2_gallery' }
    },
    c2_shades: {
      enemies: ['hollow_miner', 'hollow_miner'],
      win: {
        go: 'c2_vault',
        effect: { if: 'not flag.pell_saved', flag: 'pell_lost' }
      }
    }
  },

  // ---------- The scenes ----------
  scenes: {

    w_gh_seam: {
      title: 'The New Seam',
      art: 'scene_greyhold_mine',
      enter: { flag: 'ch2_hook' },
      text: [
        `Brann wipes his hands on his apron and lowers his voice. "You have been all over the
         coast, so you will hear it soon enough. Three days ago the night shift broke into a new
         seam. Blue crystal, the same as that stone of yours in Ysmund."`,
        `He looks at the dark mouth of the mine. "Since then there is a sound down there. Not
         knocking. Breathing. The Guild wants to dig on. The old clan wants it sealed. And two of
         my lads did not come up this morning: Doran and young Pell."`
      ],
      choices: [
        { id: 'promise-brann',
          title: 'Promise Brann you will find his lads',
          show: 'quest.q_hollow is not started',
          badge: '@chapter',
          go: 'c2_brief' },

        { id: 'to-the-hollow',
          title: 'Go to the mouth of the Hollow',
          show: 'quest.q_hollow is active',
          go: 'c2_mouth' },

        { id: 'back-to-mine',
          title: 'Back to the mine',
          go: 'w_gh_mine' }
      ]
    },

    c2_brief: {
      title: 'Two Sides',
      art: 'scene_greyhold_mine',
      enter: { if: 'quest.q_hollow is not started', quest: { q_hollow: 'active' } },
      text: [
        `Brann's office is a shed full of maps and coal dust, and it is too small for the two
         people in it.`,
        `**Orsa Vane**, master of the Greyhold Guild, taps the table with one ringed finger. "Blue
         crystal. A whole seam of it. Do you know what Saltmere pays for one ounce? We dig, we find
         the lads on the way, and this town eats meat all winter."`,
        `**Hesk**, mother of the old Drakkin clan, has scales gone grey with age. She does not
         raise her voice. "My grandmother's grandmother closed that place. It is not a seam. It is
         a *door*. You do not dig through a door. You leave it shut."`,
        [
          'They both look at you.',
          { if: 'flag.outcome is "A Bitter Flame"',
            text: `Hesk looks a moment longer. Word of what happened on the plain has come this
                   far.` }
        ]
      ],
      choices: [
        { id: 'side-with-guild',
          title: 'Side with the Guild: dig, and find the lads on the way',
          text: `Orsa smiles and counts out thirty crowns. "Half now. A Guild friend never goes
                 hungry." Hesk walks out without a word. **+30 crowns, +1 Greyhold Guild.**`,
          effect: { flag: { c2_side: 'guild' }, gold: 30, rep: { guild: 1 } },
          xp: 2,
          go: 'c2_mouth' },

        { id: 'side-with-clan',
          title: 'Side with the clan: find the lads, and leave the door shut',
          text: `Hesk inclines her head, slowly. "Then you will need to know what is down there.
                 Come to me first." Orsa sighs like a ledger that will not balance. **The clan
                 trusts you. −1 Greyhold Guild.**`,
          effect: { flag: { c2_side: 'clan', clan: { add: 2 } }, rep: { guild: -1 } },
          xp: 2,
          go: 'c2_mouth' },

        { id: 'lads-first',
          title: '"First the lads. We argue about the crystal when they are home."',
          check: {
            skill: 'persuasion',
            level: 3,
            bonus: { if: 'flag.outcome is "The True Light"', add: 1 }
          },
          success: {
            text: `For a moment neither of them speaks. Then Hesk nods, and Orsa shrugs. "Fine.
                   Bring them up." **Both sides will hear you out.**`,
            effect: { flag: { c2_side: 'none', clan: { add: 1 } } },
            xp: 3,
            go: 'c2_mouth'
          },
          failure: {
            text: `"Easy to say," Orsa snaps. "Easy to say," Hesk agrees, which is worse. Still,
                   nobody stops you going down. **Nobody owes you anything.**`,
            effect: { flag: { c2_side: 'none' } },
            go: 'c2_mouth'
          } }
      ]
    },

    c2_mouth: {
      title: 'The Mouth of the Hollow',
      art: 'scene_greyhold_mine',
      text: `Past the last lamp of the new seam, the tunnel stops being a tunnel. The walls are
             smooth and curve away into the dark, and from below comes the sound Brann talked
             about: a slow breath in, a long breath out. {remark}`,
      choices: [
        { id: 'ask-what-hollow-is',
          title: 'Ask Hesk what the Hollow really is',
          show: 'not flag.c2_lore and (not flag.c2_side is guild or clan_listens)',
          once: 'c2_ask_hesk',
          text: `"The Vael did not build it for treasure," Hesk says. "They built it as a jar. When
                 they took the light from the Silence, long ago, the biggest piece would not burn
                 in any tower. So they put it down here and closed the lid." She looks at the dark.
                 "A hungry thing always knows where its food is."`,
          effect: { flag: 'c2_lore' },
          xp: 2,
          go: 'c2_mouth' },

        { id: 'ask-what-hollow-is',
          title: 'Ask Hesk what the Hollow really is',
          show: 'not flag.c2_lore and flag.c2_side is guild and not clan_listens',
          once: 'c2_ask_hesk2',
          check: { skill: 'persuasion', level: 4 },
          success: {
            text: `Hesk looks at the Guild coin on your belt for a long time. Then she tells you
                   anyway: a Vael jar, the biggest piece of the Silence's stolen light, a lid that
                   was never meant to be opened. **She trusts you a little.**`,
            effect: { flag: { c2_lore: true, clan: { add: 1 } } },
            xp: 2,
            go: 'c2_mouth'
          },
          failure: { text: '"Ask your Guild," she says, and turns her back.', go: 'c2_mouth' } },

        { id: 'ask-crystal-buyer',
          title: 'Ask Orsa who buys the blue crystal',
          once: 'c2_ask_orsa',
          text: `"Already sold a crate," Orsa says. "To a buyer from the south who paid in *old
                 Vael silver*. Odd coins. Good weight." She shrugs. "Silver is silver."`,
          effect: { flag: 'c2_buyer' },
          xp: 1,
          go: 'c2_mouth' },

        { id: 'show-blue-shard',
          title: 'Show Hesk the blue shard from the Seventh Shaft',
          show: 'item.blue_shard',
          once: 'c2_hesk_shard',
          text: `"From the seventh shaft," Hesk breathes. "So it has been calling for forty years,
                 and nobody listened." She puts her old hand on yours. **The clan trusts you.**`,
          effect: { flag: { clan: { add: 1 } } },
          xp: 2,
          go: 'c2_mouth' },

        { id: 'light-keepers-lantern',
          title: `Light the Keeper's Lantern at the edge of the dark`,
          show: 'item.keepers_lantern',
          once: 'c2_lamp_lit',
          text: `The little brass lantern flares gold. Its light does not fall on the walls. It
                 falls on the floor, in a line, going down. **The Vael lamp shows you the way.**`,
          effect: { flag: 'c2_lamp' },
          xp: 2,
          go: 'c2_mouth' },

        { id: 'go-down',
          title: 'Go down into the Hollow',
          time: 1,
          effect: { flag: 'c2_down' },
          go: 'c2_descent' },

        { id: 'back-to-greyhold',
          title: 'Back to Greyhold for now',
          go: 'w_greyhold' }
      ]
    },

    c2_descent: {
      title: 'The Breathing Dark',
      art: 'scene_hollow_stair',
      text: [
        [
          `The miners' rope ladder hangs over a drop you cannot see the bottom of. The air coming
           up is cold, then warm, then cold again, in time with the breathing.`,
          { if: 'flag.c2_lamp',
            text: `The lantern's golden line runs off to the side, along the wall.` }
        ]
      ],
      choices: [
        { id: 'follow-golden-line',
          title: `Follow the lantern's golden line`,
          show: 'flag.c2_lamp',
          text: `The line leads to a stair cut into the wall, so worn that it looks like part of
                 the rock. You walk down it as if you had always known it was there.`,
          go: 'c2_gallery' },

        { id: 'scout-times-climb',
          title: 'Let {crew.scout} time the climb to the breathing',
          crew: 'scout',
          check: { skill: 'survival', level: 4 },
          success: {
            text: `{crew.scout} listens for a while, then nods. "When it breathes in, the air pulls
                   you to the wall. Climb then. Hold still when it breathes out." It works.`,
            go: 'c2_gallery'
          },
          failure: {
            text: `You get the rhythm wrong once, and the breath of the Hollow tries to pull you
                   off the rock. **−2 health.**`,
            effect: { damage: 2 },
            go: 'c2_gallery'
          } },

        { id: 'follow-chalk-marks',
          title: 'Follow the chalk marks the miners left',
          check: { skill: 'lore', level: 3 },
          success: {
            text: `Arrows, numbers, a joke about Brann's beard. The miners knew what they were
                   doing, until they didn't. The marks bring you safely down.`,
            go: 'c2_gallery'
          },
          failure: {
            text: `You lose the marks in the dark, and something with too many legs finds you
                   first.`,
            fight: 'c2_crawlers'
          } },

        { id: 'climb-broken-ladder',
          title: 'Climb down the broken ladder',
          check: { skill: 'survival', level: 4 },
          success: {
            text: 'Rung by rung, and where the rungs are missing, by your fingertips.',
            go: 'c2_gallery'
          },
          failure: {
            text: `A rung snaps. You fall the last stretch and land hard. **−3 health**, and you
                   are **Wounded**.`,
            effect: { damage: 3, condition: 'wounded' },
            go: 'c2_gallery'
          } },

        { id: 'climb-back-up',
          title: 'Climb back up to Greyhold',
          go: 'w_greyhold' }
      ]
    },

    c2_gallery: {
      title: 'The Crystal Gallery',
      art: 'scene_crystal_gallery',
      enter: { flag: 'c2_doran' },
      text: [
        `The rock opens into a long gallery, and the walls are blue. Not painted: *grown*. The
         crystal gives off a light like moonlight through ice.`,
        `Against the wall sits a young Drakkin miner, frost in his scales, hugging his knees.
         **Doran.** "Pell went on," he says through chattering teeth. "He said he could hear
         singing. He said it was his mother."`,
        { if: 'flag.doran_up',
          text: 'Doran is safe now. The gallery is quiet, apart from the breathing.' }
      ],
      choices: [
        { id: 'warm-doran',
          title: 'Give Doran something warm',
          show: `not flag.doran_up and (item.mulled_wine or item.fish_stew or item.smoked_whale or
                 item.healing_draught)`,
          text: `He drinks, and the colour comes back into his scales. "The singing," he says. "It
                 isn't a song. It's someone *asking*." He climbs the ladder on his own, and calls
                 back down: "His mum calls him *Pelle*. Like a little bell." **Doran is safe.**`,
          effect: [
            { first: [
                { if: 'item.mulled_wine', item: { mulled_wine: -1 } },
                { if: 'item.fish_stew', item: { fish_stew: -1 } },
                { if: 'item.smoked_whale', item: { smoked_whale: -1 } },
                { if: 'item.healing_draught', item: { healing_draught: -1 } }
              ] },
            { flag: ['doran_up', 'doran_told'] }
          ],
          xp: 3,
          go: 'c2_gallery' },

        { id: 'send-doran-up',
          title: 'Send Doran up with {companion}',
          show: 'not flag.doran_up and crew is here',
          text: `{companion} gets Doran onto their back and starts to climb. "Go on," they call
                 down. "I'll be back before you miss me." **Doran is safe.**`,
          effect: { flag: 'doran_up' },
          xp: 2,
          go: 'c2_gallery' },

        { id: 'carry-doran-up',
          title: 'Carry Doran up yourself, then come back',
          show: 'not flag.doran_up',
          time: 2,
          text: `It takes hours. At the top, Brann takes the boy in his arms without a word, and
                 Orsa, for once, has nothing to say. You go back down. **+1 Greyhold Guild.**`,
          effect: { flag: 'doran_up', rep: { guild: 1 } },
          xp: 3,
          go: 'c2_gallery' },

        { id: 'follow-the-singing',
          title: 'Follow the singing',
          effect: { if: 'not flag.doran_up', flag: 'doran_left' },
          go: 'c2_deep' },

        { id: 'climb-back-up',
          title: 'Climb back up to Greyhold',
          go: 'w_greyhold' }
      ]
    },

    c2_deep: {
      title: 'The Singing Deep',
      art: 'scene_singing_deep',
      text: [
        `The singing is clear now: one long note, rising and falling with the breath. Between the
         crystals stand miners. Pale, still, frost on their eyelashes. **Hollowed**, like the
         people the Silence took in Ysmund.`,
        'One of them is barely more than a boy. **Pell.** His lips move with the song.'
      ],
      choices: [
        { id: 'show-rune-light',
          title: 'Hold up a rune of light to Pell',
          show: 'not flag.pell_saved and item.rune_of_light',
          text: `The rune blazes and crumbles to dust in your hand. Pell blinks. The frost runs off
                 his face like water. "Where's my mum?" he asks, and starts to cry. The other
                 hollowed turn their heads, slowly, and step back from the light. **Pell wakes. The
                 way is open.**`,
          effect: { item: { rune_of_light: -1 }, flag: 'pell_saved' },
          xp: 4,
          go: 'c2_vault' },

        { id: 'call-pell',
          title: 'Call Pell the way his mother does',
          show: 'not flag.pell_saved and flag.doran_told',
          check: { skill: 'persuasion', level: 3 },
          success: {
            text: `"Pelle. Pelle, supper's cold." Doran told you how she calls him. The boy's lips
                   stop moving. Then he blinks, and the frost runs off his face like water. "That's
                   not her," he says. "But thanks." **Pell wakes. The other hollowed step back.**`,
            effect: { flag: 'pell_saved' },
            xp: 4,
            go: 'c2_vault'
          },
          failure: {
            text: 'The name echoes off the crystal. Every pale head turns towards you.',
            fight: 'c2_shades'
          } },

        { id: 'cook-draws-them-off',
          title: 'Let {crew.cook} draw them off with the smell of a hot meal',
          crew: 'cook',
          check: { skill: 'survival', level: 3 },
          success: {
            text: `{crew.cook} lights a little stove in a side gallery and stirs. One by one, the
                   hollowed turn their pale faces towards the smell of home, and shuffle after it.
                   You walk through.`,
            go: 'c2_vault'
          },
          failure: {
            text: 'The pot tips over. The hollowed turn towards the noise, and towards you.',
            fight: 'c2_shades'
          } },

        { id: 'slip-past',
          title: 'Slip past them in the dark between the crystals',
          check: { skill: 'stealth', level: 4 },
          success: {
            text: `You move when the breath goes out, and stand still when it comes in. They never
                   turn their heads.`,
            go: 'c2_vault'
          },
          failure: { text: 'Your boot cracks a crystal. Every head turns.', fight: 'c2_shades' } },

        { id: 'fight-your-way',
          title: 'Fight your way through',
          fight: 'c2_shades' },

        { id: 'climb-back-up',
          title: 'Climb back up to Greyhold',
          go: 'w_greyhold' }
      ]
    },

    c2_vault: {
      title: 'The Hollow',
      art: 'scene_heartstone',
      enter: { flag: 'c2_heart' },
      text: [
        `The cave is round, and bigger than the harbour of Ysmund. Every wall is carved with Vael
         runes. In the middle, across a chasm, hangs a crystal the size of a house, and inside it a
         light moves, slowly, like something asleep. **The Heartstone.**`,
        'A single stone bridge leads to it, and it is already cracking. {remark}'
      ],
      choices: [
        { id: 'throw-firepot',
          title: 'Throw a firepot onto the bridge to see which stones still hold',
          show: 'item.firepot',
          text: `The fire runs across the bridge and the cracks glow red in it. You cross on the
                 dark stones only, and the bridge falls away behind you. **−1 Firepot.**`,
          effect: { item: { firepot: -1 } },
          go: 'c2_heart' },

        { id: 'swing-on-snare',
          title: `Throw your hunter's snare across and swing over`,
          show: 'item.hunters_snare',
          text: `The loop catches on a Vael carving. You swing across as the bridge falls away
                 beneath you. **−1 Hunter's Snare.**`,
          effect: { item: { hunters_snare: -1 } },
          go: 'c2_heart' },

        { id: 'let-them-hold',
          title: 'Let {holder} hold the bridge',
          show: 'crew is here',
          go: 'c2_sacrifice' },

        { id: 'run-across',
          title: 'Run across before it falls',
          check: { skill: 'survival', level: 5 },
          success: {
            text: 'You run. Behind you, the bridge drops into the dark stone by stone. You make it.',
            go: 'c2_heart'
          },
          failure: {
            text: `The last stretch goes from under your feet. You catch the edge and pull yourself
                   up, bleeding. **−4 health**, and you are **Exhausted**.`,
            effect: { health: -4, condition: 'exhausted' },
            go: 'c2_heart'
          } }
      ]
    },

    c2_sacrifice: {
      title: 'Hold the Bridge',
      art: 'scene_heartstone',
      text: [
        `{holder} looks at the bridge, then at you, and understands before you say it. "Someone has
         to hold it while you cross. And someone has to stay on this side."`,
        '**{holder} will not come back.** This cannot be undone.'
      ],
      choices: [
        { id: 'let-them-hold',
          title: 'Yes. Let {holder} hold it',
          repeat: true,
          text: `{fallen} braces their back against the cracking stone and holds it up with both
                 arms. You cross. When you turn round, the bridge is gone, and so are they. You
                 will tell the story right, one day.`,
          effect: { falls: { who: 'holder', flag: 'c2_fell' } },
          go: 'c2_heart' },

        { id: 'find-another-way',
          title: 'No. Find another way',
          repeat: true,
          go: 'c2_vault' }
      ]
    },

    c2_heart: {
      title: 'The Heartstone',
      art: 'scene_heartstone',
      fatal: true,
      text: [
        `Up close, the light inside the crystal is not asleep. It is *listening*. And then a voice
         fills the cave, not loud, not cruel. Tired.`,
        { first: [
            { if: 'flag.outcome is "A Bitter Flame"',
              text: `"You smell of smoke. You burned the ones who sang to me. Why should I listen
                     to you?"` },
            { if: 'flag.outcome is "The True Light" or not flag.outcome',
              text: `"You lit my sister-fire in Ysmund and did not keep it for yourself. Strange
                     creature. Why are you here?"` },
            '"You lit the fire in Ysmund. You did not ask why it was stolen. Ask now."'
          ] },
        { if: 'knows_truth',
          text: `You know what this is. The light of the Silence, taken by the Vael, locked in a
                 jar of stone. Everything the mist does, it does to get this back.`,
          else: `You do not know what this voice is. Only that the mist that came for Ysmund came
                 for *this*.` },
        { if: 'flag.c2_buyer',
          text: 'And somewhere in the south, someone paying in Vael silver wants it too.' }
      ],
      choices: [
        { id: 'give-it-back',
          title: 'Give the light back to the Silence',
          show: 'knows_truth',
          need: 'not flag.outcome is "A Bitter Flame" or clan_is_family',
          needText: 'The Silence does not trust you',
          go: 'c2_end_light' },

        { id: 'seal-it',
          title: `Seal the Hollow again with the clan's runes`,
          need: 'clan_trusts or rep.rimeborn >= 2',
          needText: `You need the trust of the old clan, or the Rimeborn's rune-songs`,
          go: 'c2_end_sealed' },

        { id: 'let-guild-dig',
          title: 'Let the Guild dig it out',
          go: 'c2_end_rush' },

        { id: 'take-its-light',
          title: 'Put your hands on the Heartstone and take its light',
          repeat: true,
          go: 'c2_take' }
      ]
    },

    c2_take: {
      title: 'The Light Under Your Hands',
      art: 'scene_heartstone',
      text: [
        `The crystal is warm. Then it is not warm, and neither are your hands. The light leans
         towards you, the way a flame leans towards an open door, and for one breath you know what
         it would be like to never be tired, or afraid, or cold again.`,
        `"Put it down," says the voice, very quietly. "The last one who carried it is the reason I
         have no name."`,
        '**If you take the light, the story of {name} ends here.** This cannot be undone.'
      ],
      choices: [
        { id: 'take-the-light',
          title: 'Yes. Take the light, and pay for it',
          repeat: true,
          go: 'c2_end_cold' },

        { id: 'pull-back',
          title: 'No. Pull your hands back',
          repeat: true,
          go: 'c2_heart' }
      ]
    },

    c2_end_light: {
      title: 'The Light Returned',
      art: 'ending_light_returned',
      enter: {
        if: 'not flag.outcome2',
        flag: { outcome2: 'The Light Returned', clan: { add: 2 } },
        quest: { q_hollow: 'done' },
        gold: 40,
        rep: { guild: -1, rimeborn: 1 },
        xp: 10
      },
      text: [
        `You put your hand on the crystal and say it: *take it back*. The light pours out of the
         stone like a tide going home, up through the rock, up through the mine, out into the sky
         over Greyhold. For one moment the whole mountain glows.`,
        `Then the Heartstone is only glass. The breathing stops. Far out over the Frostsea, a white
         mist that has hung there for a hundred years thins, and parts, and for the first time
         anyone remembers, the sailors of Ysmund see stars on the northern horizon.`,
        [
          { first: [
              { if: 'flag.pell_saved', text: `Pell walks out of the mine holding Brann's hand.` },
              { if: 'flag.doran_left',
                text: `They do not find Pell. Doran, left alone in the gallery, does not come up
                       either. It is the price nobody will mention to you.` },
              'Doran tells everyone who will listen. Pell is not found.'
            ] },
          `The Guild has nothing left to dig. Orsa will not forgive you soon. Hesk, they say,
           laughed for the first time in years. **+40 crowns, +2 trust with the clan, +1 Rimeborn,
           −1 Greyhold Guild.**`
        ]
      ],
      choices: [ { id: 'climb-back-up', title: 'Climb back up into the light', go: 'c2_after' } ]
    },

    c2_end_sealed: {
      title: 'The Sealed Deep',
      art: 'ending_sealed_deep',
      enter: {
        if: 'not flag.outcome2',
        flag: { outcome2: 'The Sealed Deep', clan: { add: 2 } },
        quest: { q_hollow: 'done' },
        gold: 30,
        rep: { guild: -2 },
        xp: 8
      },
      text: [
        [
          { if: 'clan_trusts',
            text: 'Hesk taught you the words.',
            else: `The Rimeborn rune-song comes back to you, the one Siv's people sang at the fire.` },
          `You sing them into the stone, and the Vael carvings on the walls wake one by one, blue,
           then white. The crystal goes still. The breathing slows, and slows, and stops.`
        ],
        [
          'The clan brings down rock and mortar and closes the gallery for good.',
          { first: [
              { if: 'flag.pell_saved', text: 'Pell is home.' },
              { if: 'flag.doran_left', text: 'Doran is not found in time.' },
              'Pell is not found.'
            ] },
          `Greyhold is safe, and poorer. The light is still down there, still waiting. Some day,
           someone will open the jar again. **+30 crowns, +2 trust with the clan, −2 Greyhold
           Guild.**`
        ]
      ],
      choices: [ { id: 'climb-back-up', title: 'Climb back up', go: 'c2_after' } ]
    },

    c2_end_rush: {
      title: 'The Blue Rush',
      art: {
        if: 'flag.outcome2 is "The Hollow Wakes"',
        art: 'ending_hollow_wakes',
        else: 'ending_blue_rush'
      },
      enter: {
        if: 'not flag.outcome2',
        flag: {
          outcome2: {
            if: 'flag.outcome is "A Bitter Flame" and not flag.pell_saved',
            is: 'The Hollow Wakes',
            else: 'The Blue Rush'
          },
          clan: { add: -3 },
          silence_stirs: true
        },
        quest: { q_hollow: 'done' },
        gold: { if: 'flag.outcome2 is "The Hollow Wakes"', is: 20, else: 80 },
        rep: { guild: 2 },
        xp: 8
      },
      text: {
        if: 'flag.outcome2 is "The Hollow Wakes"',
        text: [
          `The Guild comes down with picks and carts. The first blow on the Heartstone rings like a
           bell, and the light inside it *wakes*. The breath of the Hollow becomes a wind. The
           miners run. Mist comes up out of the mine, thick and white, and settles over Greyhold
           like snow that will not melt.`,
          `The town is not lost. Not yet. But every night now, the lamps burn lower, and people
           talk less. The Silence has found a door, and someone left it open. **+20 crowns, +2
           Greyhold Guild, −3 trust with the clan.**`
        ],
        else: [
          [
            `The Guild comes down with picks and carts, and Greyhold gets rich. Blue crystal goes
             south by the wagonload. Orsa buys a new ring for every finger.`,
            { if: 'flag.pell_saved', text: 'Pell is home, at least.', else: 'Pell is not found.' }
          ],
          `But the miners say the crystal is warm when it comes out of the rock, and cold by the
           time it reaches the cart. And out on the Frostsea, the fishermen of Ysmund say the mist
           is a little closer every week. **+80 crowns, +2 Greyhold Guild, −3 trust with the
           clan.**`
        ]
      },
      choices: [ { id: 'climb-back-up', title: 'Climb back up', go: 'c2_after' } ]
    },

    c2_end_cold: {
      title: 'Ending: The Cold Heart',
      art: 'ending_cold_heart',
      enter: [
        { if: 'not flag.outcome1', flag: { outcome1: { sameAs: 'outcome' } } },
        { flag: { outcome2: 'The Cold Heart', outcome: 'The Cold Heart' },
          quest: { q_hollow: 'done' } }
      ],
      text: [
        `The light comes into you like winter into a lake. You feel the breath of the Hollow become
         your breath. The voice in the cave says one more word, very softly: *thief*.`,
        `You walk out of the mine and the mist walks with you. In Greyhold they lower their eyes.
         In Ysmund the beacon flickers when you pass. {name} has the light of the Silence now, and
         the Silence will never stop coming for it.`
      ],
      end: true,
      passed: {
        how: 'Lost to the light',
        why: 'Took the light of the Hollow, and the Silence will never stop coming for it.'
      },
      chapterNo: 2,
      chapterTitle: 'The Hollow Below'
    },

    c2_after: {
      title: 'Back in the Light',
      art: 'scene_greyhold_mine',
      enter: [
        { flag: 'ch2_done' },
        { if: 'flag.outcome1', flag: { outcome: { sameAs: 'outcome1' } } },
        { chapterDone: {
            number: 2,
            title: 'The Hollow Below',
            ending: 'outcome2',
            stars: {
              'The Light Returned': 4,
              'The Sealed Deep': 3,
              'The Blue Rush': 2,
              'The Hollow Wakes': 1
            }
          } }
      ],
      text: [
        [
          'Greyhold is loud with the news.',
          { if: 'flag.c2_fell',
            text: `In the inn, somebody raises a mug to {flag.c2_fell}, and the whole room stands
                   up.`,
            else: 'In the inn, everybody wants to buy you a drink.' },
          'Brann shakes your hand for a long time.'
        ],
        `**Chapter 2, The Hollow Below, is done.** The Rimewild is yours again. When you are ready
         for Chapter 3, ask Foreman Brann at the mine what comes next.`
      ],
      choices: [
        { id: 'go-to-brann',
          title: 'Go to Brann at the mine and ask what comes next',
          show: 'chapter 3 exists',
          badge: '@chapter',
          go: 'w_gh_mine' },

        { id: 'into-greyhold',
          title: 'Out into Greyhold',
          go: 'w_greyhold' }
      ]
    }
  }
});
