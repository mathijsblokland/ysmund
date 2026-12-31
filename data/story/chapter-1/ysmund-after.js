// YSMUND, AFTER
// Act 3. The light is back. Finish what you started, say your goodbyes and set out for Greyhold.

STORY({
  id: 'ysmund-after',
  title: 'Ysmund, After',
  chapter: 1,

  // ---------- The scenes ----------
  scenes: {

    aftermath: {
      title: 'Ysmund, After',
      art: 'ending_true_light',
      event: 'city',
      text: [
        `The Beacon burns steady and gold. The mist has gone back to sea. Ysmund is loud again:
         hammers, gulls, arguments about fish prices.`,
        { if: 'flag.war',
          text: `But the Rimeborn do not come to the harbour any more, and some of the Watch will
                 not meet your eyes.`,
          else: {
            if: 'flag.rime_ally',
            text: 'A Rimeborn trader is selling furs on the quay. People are buying.'
          } },
        `There is no hurry. Finish what you started, say your goodbyes, and set out for Greyhold
         when you are ready.`
      ],
      choices: [
        { id: 'to-watchtower',
          title: 'Go to the Watchtower',
          go: 'watch_a3' },

        { id: 'to-kettle',
          title: 'Go to the Frozen Kettle',
          go: 'kettle' },

        { id: 'to-harbour',
          title: 'Go to the harbour',
          go: 'harbour' },

        { id: 'to-store',
          title: `Go to the Quartermaster's Store`,
          go: 'store_watch' },

        { id: 'to-sunken-quay',
          title: 'Go to the Sunken Quay',
          go: 'mira_a3' },

        { id: 'to-shrine',
          title: 'Visit the Seer at the Ice Shrine',
          cost: 1, event: 'road',
          go: 'shrine_a3' },

        { id: 'to-camp',
          title: 'Visit Hvitmark',
          show: 'flag.rime_ally',
          cost: 1, event: 'road',
          go: 'siv_a3' },

        { id: 'set-out',
          title: 'Set out for Greyhold',
          badge: '@chapter',
          go: 'farewell' }
      ]
    },

    watch_a3: {
      title: 'Commander Holm',
      art: 'scene_watchtower',
      text: {
        if: 'flag.war',
        text: `Hedda is writing a report. She does not look up. "We were wrong about them. I was
               wrong." A long pause. "Go well."`,
        else: `Hedda actually stands up when you enter. "The town owes you." She pushes a small
               iron badge across the table: the crest of the Watch.`
      },
      choices: [
        { id: 'accept-badge',
          title: 'Accept the badge',
          show: 'not flag.war',
          once: 'w3_badge',
          text: `"It opens doors, all along the coast. Try not to make me regret it." **+20
                 crowns** and the Watch's respect.`,
          effect: { gold: 20, rep: { watch: 1 }, item: 'watch_badge' },
          xp: 3,
          go: 'watch_a3' },

        { id: 'leave',
          title: 'Leave',
          go: 'aftermath' }
      ]
    },

    mira_a3: {
      title: 'Mira Saltfinger',
      art: 'scene_sunken_quay',
      text: [
        [
          'Mira raises a cup to you.',
          { if: 'rep.quay >= 1',
            text: `"The hero of Ysmund. Good for business, heroes. Everyone wants to drink where
                   you drink."`,
            else: `"Oh, it's you. Have you come to steal something else, love?"` }
        ]
      ],
      choices: [
        { id: 'talk-business',
          title: 'Talk business',
          show: 'rep.quay >= 1',
          once: 'm3_biz',
          text: `"Greyhold, is it? They pay well for whale oil up there, and better for things the
                 Guild doesn't know about." She winks. "When you've got a cart, come and see me."
                 **Mira will trade with you later.**`,
          effect: { flag: 'mira_partner' },
          xp: 2,
          go: 'mira_a3' },

        { id: 'leave',
          title: 'Leave',
          go: 'aftermath' }
      ]
    },

    shrine_a3: {
      title: 'The Seer',
      art: 'scene_ice_shrine',
      text: [
        [
          'Ottelien is sitting exactly where you left her.',
          { if: 'flag.ilvi_seer',
            text: 'Ilvi is beside her, already drawing a rune that glows faintly.' },
          '"The light holds," she says. "For now."'
        ]
      ],
      choices: [
        { id: 'ask-what-silence-is',
          title: 'Ask what the Silence really is',
          once: 's3_truth',
          text: `"Hunger," she says. "Grief, perhaps. Something that had its light taken, a long
                 time ago, and wants it back." She looks at you with milky eyes. "Go to Greyhold.
                 They are digging into the dark there. They should not be."`,
          effect: { flag: 'ysa_hint' },
          xp: 3,
          go: 'shrine_a3' },

        { id: 'back-to-ysmund',
          title: 'Return to Ysmund',
          go: 'aftermath' }
      ]
    },

    siv_a3: {
      title: 'Hvitmark',
      art: 'scene_hvitmark',
      text: `Elder Siv meets you at the edge of the camp, and the clan gathers to watch. "You spoke
             for us when others did not."`,
      choices: [
        { id: 'accept-gift',
          title: 'Accept her gift',
          once: 'siv_gift',
          text: `She gives you a strip of smoked whale and a recipe carved on bone. "So you are
                 never cold on the road." **You learn the Smoked Whale recipe.** And a hunter
                 offers to guide you, one day.`,
          effect: { flag: 'recipe_smoked_whale', rep: { rimeborn: 1 } },
          xp: 3,
          go: 'siv_a3' },

        { id: 'back-to-ysmund',
          title: 'Return to Ysmund',
          go: 'aftermath' }
      ]
    },

    farewell: {
      title: 'The Road South',
      // Leaving town for the mountains: the road over the pass, until scene_road_south (artwork 304) is painted.
      art: 'scene_road_pass',
      text: [
        [
          'You stand at the edge of town with your pack on your back.',
          { if: 'flag.rurik_friend',
            text: 'Rurik shouts something rude and affectionate from the harbour.' },
          { if: 'flag.lies_friend', text: 'Lies waves from a rooftop, grinning.' },
          { if: 'quest.q_cask is done',
            text: 'Greta has packed you a pie. It is, she says, "nothing special". It is excellent.' }
        ],
        'Ahead, the mountains. Greyhold. And whatever is waiting in the dark beneath it.',
        { if: 'open_tasks >= 1',
          text: [
            [
              '**Not finished in Ysmund:** {open_tasks}.',
              { if: 'open_tasks > 1',
                text: 'Once you leave, these tasks are over.',
                else: 'Once you leave, this task is over.' }
            ]
          ] }
      ],
      choices: [
        { id: 'begin',
          title: 'Begin the journey',
          badge: '@chapter',
          go: 'chapter_end' },

        { id: 'not-yet',
          title: 'Not yet, stay a while',
          go: 'aftermath' }
      ]
    },

    chapter_end: {
      title: 'End of Chapter 1',
      art: 'scene_road_pass',
      text: `Your story continues in **Chapter 2: The Hollow Below**, in the mining town of
             Greyhold, where Foreman Brann is asking for you. The roads of the Rimewild are open:
             Hvitmark, Greyhold, Saltmere and whatever lies between. Everything you are, everything
             you carry and everyone you helped comes with you.`,
      end: true,
      next: 'world'
    }
  }
});
