// CITY EVENTS THAT CAME WITH CHAPTER 3
// In Saltmere, Ysmund and Greyhold. Some of them are a lead, while The Crown's Bargain runs.
// Heroes who were already on their way when these came get them too (late).

STORY({
  id: 'coast-city-events',
  title: 'City events that came with chapter 3',
  late: true,

  facts: { crown_runs: 'quest.q_crown is active and not flag.outcome3' },

  // ---------- The scenes ----------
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
    }
  }
});
