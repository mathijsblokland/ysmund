// NEW EVENTS ON THE COAST ROAD AND IN THE TOWNS
// These came with chapter 3. Some of them are a lead, while The Crown's Bargain runs. Heroes who
// were already on their way when they came get them too (late).

STORY({
  id: 'rimewild-coast-events',
  title: 'New events on the coast and in the towns',
  late: true,

  facts: { crown_runs: 'quest.q_crown is active and not flag.outcome3' },

  scenes: {

    // ---------- Saltmere ----------

    wv_sm_auction: {
      title: 'City Event: The Wreck Auction',
      art: 'scene_saltmere',
      deck: 'city_saltmere',
      text: `On the quay, an auctioneer is selling things the sea gave back: a figurehead, a ship's
             bell, and a small sea-chest of black, wet coins with a strange face on them.`,
      choices: [
        { id: 'look-at-coins',
          title: 'Look closely at the coins',
          check: { skill: 'lore', level: 3 },
          success: {
            text: [
              `Vael faces, a thousand years old. And barnacles that grew on them for a few years at
               most. Somebody pulled these out of a recent wreck.`,
              { if: 'crown_runs',
                text: 'North of here. Off Skerry Point. **A lead.**' }
            ],
            effect: { if: 'crown_runs', flag: 'c3_signal' },
            xp: 2,
            go: '@after'
          },
          failure: { text: 'Old coins. Wet. You do not know more than that.', go: '@after' } },

        { id: 'bid-on-bell',
          title: `Bid on the ship's bell (8 crowns)`,
          need: 'gold >= 8', needText: 'Needs 8 crowns',
          text: `You win it. It rings beautifully, and nobody will tell you which ship it came
                 from. A collector on the quay buys it from you at once. **+4 crowns, in the end.**`,
          effect: { gold: -4 },
          go: '@after' },

        { id: 'walk-on',
          title: 'Walk on',
          text: 'The auctioneer sells the figurehead to a tavern for the price of a cart.',
          go: '@after' }
      ]
    },

    wv_sm_spicefire: {
      title: 'City Event: Smoke in Spice Row',
      art: 'scene_saltmere',
      deck: 'city_saltmere',
      text: `A warehouse in Spice Row is on fire. The smoke smells of pepper and cinnamon, and half
             the street is sneezing.`,
      choices: [
        { id: 'carry-sacks-out',
          title: 'Help carry sacks out before the roof goes',
          check: { skill: 'arms', level: 3 },
          success: {
            text: `You come out coughing, with your eyes streaming and a sack on each shoulder. The
                   owner kisses you on both cheeks. **+1 Saltmere Merchants, +2 Spices.**`,
            effect: { rep: { merchants: 1 }, material: { spices: 2 } },
            xp: 2,
            go: '@after'
          },
          failure: {
            text: 'The smoke drives you back. **−2 health.**',
            effect: { damage: 2 },
            go: '@after'
          } },

        { id: 'fill-your-pockets',
          title: 'Fill your pockets while nobody is looking',
          check: { skill: 'deceit', level: 4 },
          success: {
            text: 'Nobody is looking. **+3 Spices.**',
            effect: { material: { spices: 3 } },
            go: '@after'
          },
          failure: {
            text: 'Everybody is looking. **−1 Saltmere Merchants.**',
            effect: { rep: { merchants: -1 } },
            go: '@after'
          } }
      ]
    },

    wv_sm_painter: {
      title: 'City Event: The Harbour Painter',
      art: 'scene_saltmere',
      deck: 'city_saltmere',
      text: `A painter with paint in her whiskers has set up an easel on the quay. "You!" she says.
             "You have a face that has seen weather. Sit there and look out to sea."`,
      choices: [
        { id: 'sit-for-her',
          title: 'Sit for her',
          time: 1,
          text: `You look out to sea for an hour. The painting is of a hero, older and wiser than
                 you, and much better-looking. You feel **Inspired**.`,
          effect: { condition: 'inspired' },
          go: '@after' },

        { id: 'too-busy',
          title: '"I am busy saving the coast."',
          text: '"They all say that," she says, and paints a seagull instead.',
          go: '@after' }
      ]
    },

    // ---------- Ysmund ----------

    wv_ys_choir: {
      title: 'City Event: The Fog Choir',
      art: 'scene_harbour',
      deck: 'city_ysmund',
      text: `Fog has come into the harbour, and the boats are still out. The fishwives stand at the
             end of the quay and sing, loud and slow, so the boats can find their way home by the
             sound.`,
      choices: [
        { id: 'sing-along',
          title: 'Sing with them',
          check: { skill: 'persuasion', level: 2 },
          success: {
            text: `Your voice is not good, but it is loud. One by one the boats come out of the
                   fog. **+1 Sunken Quay.**`,
            effect: { rep: { quay: 1 } },
            xp: 1,
            go: '@after'
          },
          failure: { text: 'They ask you, politely, to hold the lantern instead.', go: '@after' } },

        { id: 'hold-up-lantern',
          title: 'Hold up a lantern at the end of the quay',
          text: `Your arm is numb by the time the last boat comes in. An old fisherman gives you a
                 fish for it. **+1 Cod.**`,
          effect: { material: 'cod' },
          go: '@after' }
      ]
    },

    // ---------- Greyhold ----------

    wv_gh_letter: {
      title: 'City Event: A Letter Home',
      art: 'scene_greyhold',
      deck: 'city_greyhold',
      text: `A young miner stops you in the street, cap in hand. "You can write? My mother is in
             Saltmere. I want to tell her I am all right. I am not, but I want to tell her."`,
      choices: [
        { id: 'write-it-for-him',
          title: 'Write it for him',
          check: { skill: 'lore', level: 2 },
          success: {
            text: `You write it the way he says it, and leave out the part about the cave-in. He
                   pays you in coal. **+1 Greyhold Guild, +2 Coal.**`,
            effect: { rep: { guild: 1 }, material: { coal: 2 } },
            xp: 1,
            go: '@after'
          },
          failure: {
            text: 'Your handwriting is so bad that he takes it to the Guild clerk anyway.',
            go: '@after'
          } },

        { id: 'write-it-himself',
          title: 'Tell him to write it himself',
          text: 'He looks at his hands. You feel worse about it than you thought you would.',
          go: '@after' }
      ]
    },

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
