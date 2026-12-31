// ROAD EVENTS THAT CAME WITH CHAPTER 3
// On the coast road, on every road, and at night. Some of them are a lead, while The Crown's
// Bargain runs. Heroes who were already on their way when these came get them too (late).

STORY({
  id: 'coast-road-events',
  title: 'Road events that came with chapter 3',
  late: true,

  facts: { crown_runs: 'quest.q_crown is active and not flag.outcome3' },

  // ---------- The scenes ----------
  scenes: {

    // ---------- The coast road between Ysmund and Saltmere ----------

    wv_co_pools: {
      title: 'Road Event: Rock Pools',
      art: 'scene_road_coast',
      deck: 'coast',
      text: `At low tide the coast road runs past a field of rock pools. In the clear water lie
             pieces of green and blue glass, worn smooth by the sea.`,
      choices: [
        { id: 'wade-in',
          title: 'Wade in and pick out the best pieces',
          check: { skill: 'survival', level: 3 },
          success: {
            text: 'Cold hands, full pockets. **+2 Sea glass.**',
            effect: { material: { sea_glass: 2 } },
            go: '@after'
          },
          failure: {
            text: `A crab finds your toe before you find the glass. You limp back to the road with
                   nothing but the limp.`,
            go: '@after'
          } },

        { id: 'keep-walking',
          title: 'Keep walking',
          text: 'The tide comes in behind you and covers the pools again.',
          go: '@after' }
      ]
    },

    wv_co_whale: {
      title: 'Road Event: A Stranded Whale',
      art: 'scene_road_coast',
      deck: 'coast',
      text: `A young whale lies in the shallows, breathing hard. The tide is going out. Gulls are
             already gathering.`,
      choices: [
        { id: 'dig-a-channel',
          title: 'Dig a channel and push it back to the sea',
          check: { skill: 'arms', level: 4 },
          success: {
            text: `It takes all morning. Then the whale slides free, rolls once, and blows a
                   fountain over you on its way out. You laugh like a child. You feel **Inspired**.`,
            effect: { condition: 'inspired' },
            xp: 3,
            go: '@after'
          },
          failure: {
            text: `It is too heavy. You sit with it until the end. You do not take anything from
                   it.`,
            go: '@after'
          } },

        { id: 'leave-it',
          title: 'Leave it to the gulls',
          text: 'You walk on, and do not look back, and hear the gulls for a long time.',
          go: '@after' }
      ]
    },

    wv_co_signal: {
      title: 'Road Event: Flashes on the Headland',
      art: 'scene_road_coast',
      deck: 'coast',
      text: `On a headland ahead, someone is flashing a mirror out to sea. Long, short, short.
             Long, long. Out on the water, something flashes back.`,
      choices: [
        { id: 'work-out-code',
          title: 'Work out the code',
          check: { skill: 'lore', level: 4 },
          success: {
            text: [
              'A merchant code, the kind the big houses use. *Corvane. New moon. Point.*',
              { if: 'crown_runs',
                text: '**A lead: the loading place is Skerry Point.**',
                else: 'It means nothing to you yet.' }
            ],
            effect: { if: 'crown_runs', flag: 'c3_signal' },
            xp: 2,
            go: '@after'
          },
          failure: {
            text: 'Long, short, short. You get a headache, and nothing else.',
            go: '@after'
          } },

        { id: 'climb-up',
          title: 'Climb up and see who it is',
          check: { skill: 'stealth', level: 3 },
          success: {
            text: `A boy in House Corvane colours, bored and cold. He runs when he sees you, and
                   leaves the mirror behind. The back says: *property of the Lamplighter*.`,
            effect: { if: 'crown_runs', flag: 'c3_signal' },
            xp: 1,
            go: '@after'
          },
          failure: {
            text: 'The flashing stops before you reach the top. Only footprints, going inland.',
            go: '@after'
          } }
      ]
    },

    // ---------- On every road ----------

    wv_rd_post: {
      title: 'Road Event: The Snowed-in Post Rider',
      art: 'scene_road_coast',
      deck: 'road',
      text: `A post rider sits in a snowdrift beside a lame horse, guarding a bag of letters with
             his life. "If the bag does not reach the next town, I lose my job," he says.`,
      choices: [
        { id: 'carry-post-bag',
          title: 'Carry the post bag for him',
          text: `You hand the bag in at the next town. The post master pays the carrier's fee. **+6
                 crowns, +1 Ysmund Watch.**`,
          effect: { gold: 6, rep: { watch: 1 } },
          xp: 1,
          go: '@after' },

        { id: 'read-the-letters',
          title: 'Read the letters on the way',
          check: { skill: 'deceit', level: 3 },
          success: {
            text: [
              `Love letters, debts, a recipe for eel pie. And one in a careful hand, sealed with a
               lamp: *the Hind will wait off the Point on the dark of the moon. Keep the glass
               fed.*`,
              { if: 'crown_runs', text: '**A lead.**' }
            ],
            effect: { if: 'crown_runs', flag: 'c3_signal' },
            xp: 1,
            go: '@after'
          },
          failure: {
            text: `A seal breaks with a loud crack. You deliver the bag very quickly and leave very
                   quickly.`,
            go: '@after'
          } }
      ]
    },

    // ---------- At night ----------

    wv_nt_walkers: {
      title: 'Road Event: The Lantern Walkers',
      art: 'scene_road_coast',
      deck: 'night',
      text: `A line of people walks past you in the dark, silent, each with a small lantern. They
             are walking towards the sea.`,
      choices: [
        { id: 'follow-to-shore',
          title: 'Follow them to the shore',
          check: { skill: 'lore', level: 3 },
          success: {
            text: `At the water's edge they put their lanterns out, one by one, and say something
                   you do not catch. An old woman explains: "We give a little light back. Every
                   winter. Our grandmothers did." She does not know why. You think of Ysa, and of
                   stolen light, and say nothing. **+1 health, and a strange peace.**`,
            effect: { health: 1 },
            xp: 2,
            go: '@after'
          },
          failure: {
            text: 'You lose them in the dark. Later, on the beach, you find a row of cold lanterns.',
            go: '@after'
          } },

        { id: 'give-a-coin',
          title: 'Give one of them a coin',
          text: 'The walker takes it, looks at it, and gives it back. "Not for money," she says.',
          go: '@after' }
      ]
    }
  }
});
