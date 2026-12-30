// THE CROWN'S BARGAIN
// Chapter 3, in Saltmere, Ysmund and on Skerry Point, after chapter 2. Somebody in the south buys
// the blue crystal and pays in old Vael silver: House Corvane, for the southern Crown. Their man for
// the loading is Jorik Flint, who stole Ysmund's Sparkstone in chapter 1. The House kept the false
// light on Skerry Point for thirty years, and now it burns again: a black lamp, fed with blue
// crystal. Two leads are enough to go there. Endings: The Dark Tower, The Watch's Light, The Quay's
// Cut and The Crown's Bargain. None of them ends the game. While there is no chapter 4, the last
// step stays open.

STORY({
  id: 'crowns-bargain',
  part: 3,

  // ---------- Conditions that come back often ----------
  facts: {
    crown_runs: 'quest.q_crown is active and not flag.outcome3',
    a_lead: `number of [flag.c3_manifest, flag.c3_jorik, flag.c3_wenna, flag.c3_signal,
             flag.c3_ledger] >= 1`,
    one_lead: `number of [flag.c3_manifest, flag.c3_jorik, flag.c3_wenna, flag.c3_signal,
               flag.c3_ledger] is 1`,
    two_leads: `number of [flag.c3_manifest, flag.c3_jorik, flag.c3_wenna, flag.c3_signal,
                flag.c3_ledger] >= 2`,
    // Rurik's ledger put a Watch post on Skerry Point. Here you hear what became of it.
    watch_post: 'flag.rurik_harbourmaster or flag.hedda_ledger',
    guild_dug: 'flag.outcome2 is "The Blue Rush" or flag.outcome2 is "The Hollow Wakes"',
    crystal_stirs: `flag.silence_stirs or flag.outcome2 is "The Blue Rush" or
                    flag.outcome2 is "The Hollow Wakes"`
  },

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_crown',
    title: `The Crown's Bargain`,
    type: 'Main quest · Chapter 3',
    where: 'Saltmere · Skerry Point',
    glyph: 'III', colour: '#8C5A2E',
    text: {
      if: 'flag.outcome3',
      text: 'It ended as {flag.outcome3}.',
      else: `Someone in the south buys the blue crystal of Greyhold and pays in old Vael silver. In
             Saltmere, House Corvane has the money and the ships. On Skerry Point, the false light
             burns again.`
    },
    steps: [
      { text: 'Find out who pays in Vael silver, at the Salt Exchange in Saltmere',
        done: 'quest.q_crown is started' },
      { text: `Find two leads to the loading place: the cargo papers, Jorik Flint, old Wenna, or
               what you see on the road`,
        done: 'two_leads' },
      { text: 'Row out to Skerry Point on a dark night', done: 'flag.c3_out' },
      { text: 'Stop the Lamplighter', done: 'flag.c3_won' },
      { text: 'Decide what happens to the cargo', done: 'flag.outcome3' },
      { text: 'Ask Commander Hedda in Ysmund what the Watch saw at sea',
        done: 'chapter 4 exists and flag.c3_next' }
    ],
    choices: [
      { if: 'flag.c3_hedda', text: 'Told Hedda about the ship', note: 'The Watch came' },
      { if: 'flag.c3_jorik_ally', text: 'Made a deal with Jorik Flint', note: 'He kept it' },
      { if: 'flag.c3_rurik_wenna', text: 'Rurik met Wenna', note: 'He forgave her' },
      { if: 'flag.c3_mira',
        text: 'Made a deal with Mira',
        note: 'Smugglers are honest, sometimes' }
    ],
    reward: 'Crowns, and who rules the coast trade'
  },

  // ---------- The main card in the journal: what points the way to this chapter ----------
  stages: [
    { when: 'flag.ch2_done and quest.q_crown is not started',
      card: {
        title: `The Crown's Bargain`,
        type: 'Main quest · Chapter 3',
        where: 'Saltmere · the Salt Exchange',
        glyph: 'III', colour: '#8C5A2E',
        text: `Someone in the south pays for the blue crystal in old Vael silver. Ask at the Salt
               Exchange in Saltmere, and Chapter 3 begins.`,
        steps: [
          { text: 'Travel to Saltmere', done: 'visited.saltmere and flag.ch2_done' },
          { text: 'Ask at the Salt Exchange', done: 'quest.q_crown is started' }
        ],
        reward: `Chapter 3: The Crown's Bargain`
      } },
    { when: 'quest.q_crown is active and not flag.ch3_done', card: false }
  ],

  // ---------- What counts as a clue ----------
  clues: ['c3_manifest', 'c3_jorik', 'c3_wenna', 'c3_signal', { main: 'c3_ledger' }],

  // ---------- Where the story starts and comes back: additions to other scenes ----------
  addTo: {
    w_saltmere: { at: 'first', choices: [
      { id: 'ask-who-pays-in-silver',
        title: 'Ask at the Salt Exchange who pays in Vael silver',
        show: 'flag.ch2_done and quest.q_crown is not started',
        badge: '@chapter', day: true,
        go: 'c3_exchange' },

      { id: 'go-to-house-corvane',
        title: 'Go up to House Corvane',
        show: 'crown_runs',
        day: true,
        go: 'c3_exchange' },

      { id: 'talk-to-fishwives',
        title: 'Talk to the fishwives on the quay',
        show: 'crown_runs',
        day: true,
        go: 'c3_fishwives' },

      { id: 'find-wenna',
        title: 'Find old Wenna in the drying sheds',
        show: `crown_runs and (flag.c3_wenna_named or flag.c3_jorik_talked or
               rurik is here)`,
        go: 'c3_sheds' }
    ] },
    w_sm_tavern: [
      { id: 'look-for-jorik',
        title: 'Look for Jorik Flint in the back room',
        show: 'crown_runs and flag.c3_flint',
        go: 'c3_backroom' },

      { id: 'learn-chowder',
        title: `Ask the cook for the sailors' chowder`,
        show: 'not recipe.spiced_chowder',
        price: 4,
        text: `"Cod, kelp, and a pinch of something from the south," the cook says, ladling. "It
               brings them back from the dead. Mostly." She takes your four crowns and gives you a
               bowl and the recipe. **New recipe: Spiced Chowder.**`,
        effect: { recipe: 'spiced_chowder' },
        go: 'w_sm_tavern' }
    ],
    w_ys_watch: [
      { id: 'tell-hedda',
        title: `Tell Hedda about the Crown's ship`,
        show: 'crown_runs and a_lead',
        go: 'c3_hedda' },

      { id: 'ask-what-the-watch-saw',
        title: 'Ask Hedda what the Watch saw at sea',
        show: 'flag.outcome3',
        repeat: true,
        text: [
          `Hedda unrolls a chart of the southern coast and taps the salt marshes past Saltmere. "My
           boats came home through the fog that night. Down by Murkwater, the Frogfolk were singing
           on the water. All of them, at once, the same song. My sergeant says it sounded like they
           were answering someone." She rolls the chart up again. "Nobody answers the sea."`,
          { if: 'not chapter 4 exists',
            text: '*Chapter 4 is still being written. Until then, the Rimewild is yours.*' }
        ],
        effect: { flag: 'c3_next' },
        go: '@here' }
    ],
    w_ys_harbour: [
      { id: 'find-miras-people',
        title: `Find Mira's people on the night quay`,
        show: 'crown_runs and night',
        go: 'c3_nightquay' },

      { id: 'row-to-skerry-point',
        title: 'Row out to Skerry Point',
        show: 'crown_runs and two_leads',
        need: 'night', needText: 'Only on a dark night',
        badge: '@chapter', repeat: true, time: 1,
        go: 'c3_crossing' },

      { id: 'row-to-skerry-point',
        title: 'Row out to Skerry Point',
        show: 'crown_runs and one_lead',
        need: 'never', needText: 'Find out more first: two leads',
        go: 'w_ys_harbour' }
    ],
    w_sm_abbey: [
      { id: 'show-sea-glass',
        title: 'Show Sister Ada your sea glass',
        show: 'not recipe.clear_lens and material.sea_glass',
        text: `Ada holds the glass up to the window. "We grind these for the star-charts. Two
               pieces, a silver ring, and patience." She shows you how the abbey polishes a lens
               until it sees further than an eye. **New recipe: Clear Lens.**`,
        effect: { recipe: 'clear_lens' },
        xp: 1,
        go: 'w_sm_abbey' }
    ]
  },

  // ---------- Fights ----------
  fights: {
    c3_dicers: {
      enemies: ['lampwarden', 'lampwarden'],
      win: { go: 'c3_backroom', effect: { flag: ['c3_jorik', 'c3_jorik_talked'] } }
    },
    c3_wardens: { enemies: ['lampwarden', 'lampwarden'], win: { go: 'c3_cove' } },
    c3_lamplighter: {
      title: 'The Lamplighter',
      enemies: ['lamplighter'],
      boss: true,
      win: { go: 'c3_lamp' },
      lose: { go: 'c3_washed' },
      help: [
        { if: 'flag.c3_surprise', damage: 3,
          text: 'You come up out of the rock right behind him (−3).' },
        { if: 'flag.c3_lens', damage: 3,
          text: 'You strike where the Clear Lens showed you the crack (−3).' },
        { if: 'flag.c3_rurik_wenna or rurik is here', damage: 3,
          text: `Rurik comes up the stair roaring a name: his brother's (−3).` },
        { if: 'flag.c3_jorik_ally', damage: 2,
          text: `Below, the longboats drift loose. The Lamplighter looks down, one moment too
                 long (−2).` },
        { if: 'flag.c3_mira', damage: 2,
          text: `Mira's boats cut through the cove with burning oil (−2).` }
      ]
    }
  },

  // ---------- The scenes ----------
  scenes: {

    // ---------- Saltmere ----------

    c3_exchange: {
      title: 'House Corvane',
      art: 'scene_corvane_house',
      enter: { if: 'quest.q_crown is not started', quest: { q_crown: 'active' }, flag: 'c3_flint' },
      text: [
        `The clerk at the Salt Exchange goes pale at the words *Vael silver* and sends you up a
         marble stair. At the top, in a room full of maps and southern light, sits **Lady Ismay
         Corvane**, head of the richest house on the coast. She is a Felari with silver in her fur
         and a smile that has closed a hundred deals.`,
        [
          `"Old coins pay for old things," she says. "The Crown in the south is cold, and the north
           has light in its rocks. I buy it. That is all." She turns a ring on her finger. "My man
           Flint handles the loading. Perhaps you know him."`,
          { if: 'flag.jorik_done',
            text: `You do. The last time you saw Jorik Flint, he was lying among the barrels of a
                   storeroom in Ysmund.` }
        ]
      ],
      choices: [
        { id: 'ask-cargo-papers',
          title: 'Ask to see the cargo papers',
          once: 'c3_papers',
          check: { skill: 'persuasion', level: 4, bonus: { if: 'rep.merchants >= 1', add: 1 } },
          success: {
            text: `Ismay shrugs and has the clerk bring them. She does not hide what she is proud
                   of. *The Gilded Hind. The Crown's own ship. Cargo: "northern lamp-stone". Loaded
                   off Skerry Point, by night.* **Now you know where.**`,
            effect: { flag: 'c3_manifest' },
            xp: 3,
            go: 'c3_exchange'
          },
          failure: {
            text: `"Papers are for partners," Ismay says, and smiles, and the clerk takes them
                   away.`,
            go: 'c3_exchange'
          } },

        { id: 'trader-reads-ledgers',
          title: 'Let {crew.trader} read the Exchange ledgers while you talk',
          show: 'not flag.c3_manifest',
          crew: 'trader',
          check: { skill: 'lore', level: 3 },
          success: {
            text: `While Ismay talks about the weather in the south, {crew.trader} reads three
                   ledgers upside down. Outside, they whisper it: "The Gilded Hind. The Crown's
                   ship. Loading off Skerry Point, at night." **Now you know where.**`,
            effect: { flag: 'c3_manifest' },
            xp: 3,
            go: 'c3_exchange'
          },
          failure: {
            text: 'The clerk closes the ledger with a bang, and with a look.',
            go: 'c3_exchange'
          } },

        { id: 'ask-why-not-ysmund',
          title: 'Ask why the crystal does not go through Ysmund',
          once: 'c3_why',
          text: `"Commander Holm likes paperwork," Ismay says. "And the Watch has old rules about
                 lamp-stone. I prefer quieter harbours." She does not say which.`,
          xp: 1,
          go: 'c3_exchange' },

        { id: 'accuse-ismay',
          title: 'Tell her that her light at Skerry Point drowned twelve ships',
          show: 'flag.false_light',
          once: 'c3_accuse',
          text: `For a heartbeat the smile slips. Then it is back. "My grandmother's business,"
                 Ismay says. "And she paid for it, in a way. Good day." **−1 Saltmere Merchants.**
                 But you saw her face.`,
          effect: { rep: { merchants: -1 }, flag: 'c3_accused' },
          xp: 2,
          go: 'c3_exchange' },

        { id: 'back-to-harbour',
          title: 'Back to the harbour',
          go: 'w_saltmere' }
      ]
    },

    c3_backroom: {
      title: 'The Back Room',
      art: 'scene_saltmere_tavern',
      text: [
        `Behind a curtain at the back of the Striped Sail, men play dice for other people's money.
         At the head of the table sits a man in a southern coat that is too thin for the north:
         **Jorik Flint**. He has a tan now, and a gold tooth.`,
        [
          'He sees you, and the dice stop rolling.',
          { first: [
              { if: 'flag.jorik_jailed',
                text: `"You," he says, and rubs his wrists, where the irons were. "Hedda put me on
                       a ship south in chains. The Corvanes met it with a key."` },
              { if: 'flag.jorik_fought',
                text: '"You," he says, and touches the scar you gave him.' },
              { if: 'flag.confession', text: '"You," he says. "The one who made me talk."' },
              '"Do I know you? No. Good. Keep it that way."'
            ] }
        ]
      ],
      choices: [
        { id: 'ask-promised-ship',
          title: '"They promised you a ship south. Was it the Corvanes?"',
          check: {
            skill: 'intimidation',
            level: 3,
            bonus: [ { if: 'flag.confession', add: 1 }, { if: 'flag.jorik_done', add: 1 } ]
          },
          success: {
            text: `Jorik sags. "The Corvanes keep their promises. That is the worst thing about
                   them." He tells you all of it: the House pays for the crystal, the Crown pays
                   the House, and on moonless nights the old light on Skerry Point burns again, to
                   bring the longboats to a cove the Watch has never found. "Do not go there," he
                   says. "There is a man up in that tower who feeds the lamp. He is not quite right
                   any more." **A lead.**`,
            effect: { flag: ['c3_jorik', 'c3_jorik_talked'] },
            xp: 3,
            go: 'c3_backroom'
          },
          failure: {
            text: `Two of the dice players stand up. Jorik smiles his gold smile. "I think you were
                   leaving."`,
            fight: 'c3_dicers'
          } },

        { id: 'play-dice',
          title: 'Sit down and play dice with him (5 crowns)',
          need: 'gold >= 5', needText: 'Needs 5 crowns',
          once: 'c3_dice',
          check: { skill: 'deceit', level: 3 },
          success: {
            text: `You lose on purpose, twice, and laugh at his jokes. By the third round Jorik is
                   boasting: the House, the Crown, the light on Skerry Point, the cove "that only
                   the lamp can find". **−5 crowns. A lead.**`,
            effect: { gold: -5, flag: ['c3_jorik', 'c3_jorik_talked'] },
            xp: 3,
            go: 'c3_backroom'
          },
          failure: {
            text: `You win by accident. Jorik stops talking, and pays, and watches you. **+5
                   crowns.**`,
            effect: { gold: 5 },
            go: 'c3_backroom'
          } },

        { id: 'offer-friendship',
          title: `"When this goes wrong, you will need a friend. Help me, and I will not tell Hedda
                  where you are."`,
          show: 'flag.c3_jorik_talked',
          once: 'c3_jorik_deal',
          check: { skill: 'persuasion', level: 4 },
          success: {
            text: `He looks at you for a long time. "If I am on the beach that night," he says at
                   last, "and the ropes on the longboats happen to come loose... that is the sea's
                   fault, yes?" **Jorik will help you at Skerry Point.**`,
            effect: { flag: 'c3_jorik_ally' },
            xp: 2,
            go: 'c3_backroom'
          },
          failure: {
            text: '"I have had friends," Jorik says. "Friends are how I ended up here."',
            go: 'c3_backroom'
          } },

        { id: 'back-to-tavern',
          title: 'Back to the tavern',
          go: 'w_sm_tavern' }
      ]
    },

    c3_sheds: {
      title: 'The Drying Sheds',
      art: 'scene_drying_sheds',
      text: [
        `Behind the harbour, in the long sheds where fish hang to dry, an old woman mends nets in
         the half-dark. **Wenna**. Forty years ago she was married to the keeper of the light on
         Skerry Point.`,
        `"They paid us in silver," she says before you ask. "Old silver, with the Vael faces on it.
         My man lit the lamp on the nights they told him. Ships came onto the rocks. Then the House
         sent men to the wrecks with boats." Her hands do not stop. "He drank himself into the sea.
         I came south. I have been mending nets for forty years, and it is not enough."`,
        { if: 'rurik is here',
          text: `Rurik has gone very still beside you. His brother's ship is in that ledger.` }
      ],
      choices: [
        { id: 'ask-tower-unseen',
          title: 'Ask her how to get into the tower unseen',
          show: 'not flag.c3_wenna',
          text: `"There is a cave under the point," Wenna says. "At low tide you can walk in. A
                 stair goes up inside the rock, right under the lamp. My man used it when he was
                 too drunk for the boat." She draws it on a scrap of sailcloth with a burnt stick.
                 **A lead: the sea cave.**`,
          effect: { flag: 'c3_wenna' },
          xp: 3,
          go: 'c3_sheds' },

        { id: 'rurik-speaks',
          title: 'Let Rurik speak to her',
          show: 'rurik is here and not flag.c3_rurik_wenna',
          text: `Rurik kneels down so his face is level with hers. For a long time he says nothing.
                 Then: "My brother was on the Grey Tern." Wenna puts down the net. "I know," she
                 says. "I know all their names." She takes his big hand in both of hers, and he
                 lets her. **Rurik will fight beside you at Skerry Point.**`,
          effect: { flag: 'c3_rurik_wenna' },
          xp: 3,
          go: 'c3_sheds' },

        { id: 'ask-walk-the-flats',
          title: 'Ask her how the wreckers walked the flats in winter',
          show: 'not recipe.oilskin_coat',
          text: `Wenna laughs for the first time. "Oilskin. Two hides, and whale oil worked in
                 until they shine. The cold slides off." She shows you the seams on her own coat.
                 **New recipe: Oilskin Coat.**`,
          effect: { recipe: 'oilskin_coat' },
          xp: 1,
          go: 'c3_sheds' },

        { id: 'promise-lamp-dark',
          title: 'Promise her the lamp will not burn again',
          show: 'flag.c3_wenna',
          once: 'c3_promise',
          text: `Wenna nods once, as if you had told her the price of fish. Then she goes back to
                 her net. But her hands are shaking now.`,
          xp: 1,
          go: 'c3_sheds' },

        { id: 'back-to-harbour',
          title: 'Back to the harbour',
          go: 'w_saltmere' }
      ]
    },

    c3_fishwives: {
      title: 'Talk on the Quay',
      art: 'scene_saltmere',
      text: `The fishwives of Saltmere gut herring at a long table on the quay and know everything
             that happens on this coast, usually before it happens.`,
      choices: [
        { id: 'ask-skerry-point',
          title: 'Ask about Skerry Point',
          once: 'c3_ask_skerry',
          text: `"Lights on the point again," says one, not looking up. "Like the old days. Ask old
                 Wenna in the drying sheds about the old days. Nobody else will tell you." **You
                 know where to find Wenna.**`,
          effect: { flag: 'c3_wenna_named' },
          xp: 1,
          go: 'c3_fishwives' },

        { id: 'ask-house-corvane',
          title: 'Ask about House Corvane',
          once: 'c3_ask_house',
          text: '"Good employers," says another, too quickly, and the table goes quiet.',
          go: 'c3_fishwives' },

        { id: 'back-to-harbour',
          title: 'Back to the harbour',
          go: 'w_saltmere' }
      ]
    },

    // ---------- Ysmund ----------

    c3_hedda: {
      title: 'The Watchtower',
      art: 'scene_watchtower',
      text: [
        `Commander Hedda Holm listens without moving. When you say *Skerry Point*, she closes her
         eyes.`,
        { if: 'watch_post',
          text: `"I had a post on that rock," she says. "Two men and a horn, ever since the ledger.
                 In the autumn the harbour council took them off. Too dear, they said. The Salt
                 Exchange pays half that council's wages."` },
        [
          { if: 'flag.false_light',
            text: '"So the ledger was not the end of it.',
            else: `"The old wreckers' tower.` },
          `If the Crown's ship takes lamp-stone south past my harbour, the Watch has an old rule
           for that: we seize it." She looks out of the window at the sea. "But I need to know the
           night, and I need someone on that rock who can give us a sign."`
        ]
      ],
      choices: [
        { id: 'promise-a-sign',
          title: 'Promise her a sign from Skerry Point',
          show: 'not flag.c3_hedda',
          need: 'rep.watch >= 0 or flag.false_light', needText: 'The Watch does not trust you',
          text: `"Fire anything bright from the top of that tower," Hedda says, "and my boats will
                 be there before it goes out." She gives you two of the Watch's signal flares, and
                 shows you how they are made: whale oil and a pinch of spice. "It burns red.
                 Nothing else on this coast does." **The Watch will come. +2 Signal Flares. New
                 recipe: Signal Flare.**`,
          effect: {
            flag: 'c3_hedda',
            item: { signal_flare: 2 },
            recipe: 'signal_flare',
            rep: { watch: 1 }
          },
          xp: 3,
          go: 'c3_hedda' },

        { id: 'compare-ledger',
          title: `Lay the wreckers' ledger beside the Gilded Hind's manifest`,
          show: 'item.wreckers_ledger and flag.c3_manifest',
          once: 'c3_ledger',
          text: `Hedda puts the two side by side on her table. Thirty years apart, and the same
                 hand wrote "for lamp oil" in both, and the same small seal sits under the sums: a
                 corvid, wings closed. *Corvane.* "Now I can prove it," Hedda says quietly. **A new
                 lead: the House paid the wreckers. +1 Watch.**`,
          effect: { flag: 'c3_ledger', rep: { watch: 1 } },
          xp: 2,
          go: 'c3_hedda' },

        { id: 'ask-house-corvane',
          title: 'Ask Hedda what she knows about House Corvane',
          once: 'c3_hedda_house',
          text: `"Rich," Hedda says. "Polite. Every ten years one of their ships is lost, and every
                 ten years they are a little richer." She does not smile. "I have never been able
                 to prove anything."`,
          xp: 1,
          go: 'c3_hedda' },

        { id: 'back-to-square',
          title: 'Back to the square',
          go: 'w_ysmund' }
      ]
    },

    c3_nightquay: {
      title: 'The Night Quay',
      art: 'scene_sunken_quay',
      text: [
        `Under the harbour, where the old quay sank, Mira Saltfinger's people mend boats by the
         light of one lamp. Mira herself sits on an upturned barrel and eats an apple with a knife.`,
        `"House Corvane," she says, "has had the south to itself for thirty years. Do you know how
         much that annoys me?"`
      ],
      choices: [
        { id: 'offer-cargo-share',
          title: 'Offer her a share of the Corvane cargo',
          show: 'not flag.c3_mira',
          need: 'rep.quay >= 1', needText: 'The Quay does not trust you enough',
          text: `"A share," Mira repeats, tasting the word. "My boats will be off Skerry Point that
                 night. If the cargo happens to fall into the sea, my people swim very well."
                 **Mira's smugglers will come.**`,
          effect: { flag: 'c3_mira', rep: { quay: 1 } },
          xp: 2,
          go: 'c3_nightquay' },

        { id: 'ask-about-light',
          title: 'Ask Mira what she knows about the light',
          once: 'c3_mira_light',
          text: `"It burns blue now," she says. "Old glass, new fire. My lads row wide of it. The
                 mist does not."`,
          xp: 1,
          go: 'c3_nightquay' },

        { id: 'back-to-harbour',
          title: 'Back to the harbour',
          go: 'w_ys_harbour' }
      ]
    },

    // ---------- Skerry Point ----------

    c3_crossing: {
      title: 'Skerry Point',
      art: 'scene_skerry_night',
      enter: { flag: 'c3_out' },
      text: [
        [
          'No moon.',
          { if: 'rurik is here or flag.rurik_harbourmaster',
            text: 'Rurik rows, as quietly as a man that size can row.',
            else: 'The fisherman you paid rows without a word.' },
          'Ahead, on the black rocks, the old tower is alive',
          { if: 'watch_post',
            text: 'again, and the Watch hut below it is dark: nobody has kept it since the autumn:',
            else: 'again:' },
          'at the top burns a light of a colour no honest lamp has. Blue, cold and bright.'
        ],
        `Below it, in a cove you would never have seen in daylight, lanterns move. Longboats.
         Crates. And out on the sea, the mist has noticed. It is coming in, slowly, the way a cat
         crosses a room.`
      ],
      choices: [
        { id: 'take-the-sea-cave',
          title: `Take Wenna's way: the sea cave at low tide`,
          show: 'flag.c3_wenna',
          repeat: true,
          check: { skill: 'survival', level: 4 },
          success: {
            text: `The cave is exactly where Wenna drew it. Water to your waist, then to your
                   knees, then a stair in the rock, slick with weed. You climb in the dark, right
                   up under the lamp. Nobody has seen you.`,
            effect: { flag: 'c3_surprise' },
            go: 'c3_cove'
          },
          failure: {
            text: `The tide turns sooner than Wenna said. You come out of the cave soaked, frozen
                   and late. **You are Frostbitten.**`,
            effect: { condition: 'frostbitten' },
            go: 'c3_cove'
          } },

        { id: 'row-under-the-cliff',
          title: 'Row in under the cliff, in the shadow of the lamp',
          repeat: true,
          check: { skill: 'stealth', level: 5 },
          success: {
            text: `The blue light makes the shadows darker. You slide in under them and land among
                   the rocks below the cove.`,
            go: 'c3_cove'
          },
          failure: {
            text: `An oar knocks on rock. A lantern swings towards you, and men with hooks come
                   down to the water.`,
            fight: 'c3_wardens'
          } },

        { id: 'walk-in-from-beach',
          title: 'Land on the beach and walk in as if you belong there',
          show: 'flag.c3_manifest',
          repeat: true,
          check: { skill: 'deceit', level: 4 },
          success: {
            text: `"From the Exchange," you say, and name the Gilded Hind. A lampwarden waves you
                   past without looking twice. Paperwork is the best disguise.`,
            go: 'c3_cove'
          },
          failure: {
            text: '"The Exchange sends clerks," the lampwarden says. "Not you."',
            fight: 'c3_wardens'
          } },

        { id: 'turn-back',
          title: 'Turn back to Ysmund for tonight',
          go: 'w_ys_harbour' }
      ]
    },

    c3_cove: {
      title: 'The Hidden Cove',
      art: 'scene_skerry_night',
      text: [
        [
          `From up close the cove is busy. Lampwardens in oilskins carry crates from a cart track
           down to the longboats:`,
          { first: [
              { if: 'guild_dug',
                text: 'forty crates' },
              { if: 'flag.outcome2 is "The Light Returned"',
                text: 'a handful of crates, most of them gone dull and grey' },
              'a dozen crates'
            ] },
          'of blue crystal, packed in straw.',
          { if: 'flag.c3_jorik_ally',
            text: 'Jorik is among them, counting crates, and he does not look at you.' }
        ],
        `At the top of the tower stands a thin man in a long coat, feeding pieces of crystal into a
         lamp of black glass. **The Lamplighter.** Every time he feeds it, the blue light pulses,
         and out at sea the mist pulses back.`
      ],
      choices: [
        { id: 'look-through-lens',
          title: 'Look at the black lamp through the Clear Lens',
          show: 'item.clear_lens and not flag.c3_lens',
          text: `Through the lens the blue light is not a light at all. It is a *hook*, reaching
                 out over the water, pulling the mist in. And you see where the black glass is
                 cracked. **You know where to strike.**`,
          effect: { flag: 'c3_lens' },
          xp: 2,
          go: 'c3_cove' },

        { id: 'climb-the-tower',
          title: 'Climb the tower and stop the Lamplighter',
          repeat: true,
          fight: 'c3_lamplighter' }
      ]
    },

    c3_washed: {
      title: 'Washed Ashore',
      art: 'scene_harbour',
      enter: { time: 3, do: 'knocked-out' },
      text: [
        `You wake on the shingle below the Ysmund cliffs with the taste of salt in your mouth. A
         fisherman found you in the water and has already told the whole harbour. The blue light
         still burns on Skerry Point. It will burn again tomorrow night.`,
        `**The fishermen patch you up: full health, and what the fight did to you is gone. −2
         {patched_by}, and a Brush with Death for 3 days.**`
      ],
      choices: [ { id: 'back-to-harbour', title: 'Back to the harbour', go: 'w_ys_harbour' } ]
    },

    c3_lamp: {
      title: 'The Black Lamp',
      art: 'scene_black_lamp',
      enter: { flag: 'c3_won' },
      text: [
        `The Lamplighter lies on the stones, and the black lamp burns on without him. Below, the
         longboats wait. Out at sea the mist has stopped, as if it is waiting too.`,
        `A boat with a gilded prow comes round the point. In it, wrapped in furs, sits **Ismay
         Corvane**. She climbs the stair herself, and looks at you, and at the lamp, and at the
         dead man, and makes up her mind.`,
        `"A partner," she says, "is worth more than an enemy. The Crown pays well. One part in five
         of everything that sails south. Your name on the charter. Think of what this coast could
         be."`
      ],
      choices: [
        { id: 'smash-the-lamp',
          title: 'Smash the black lamp and let the crates go into the sea',
          go: 'c3_end_dark' },

        { id: 'fire-a-flare',
          title: 'Fire a red flare from the tower: call the Watch',
          need: 'flag.c3_hedda or item.signal_flare or rep.watch >= 2',
          needText: 'You have no way to call the Watch',
          go: 'c3_end_watch' },

        { id: 'whistle-for-mira',
          title: `Whistle for Mira's boats`,
          show: 'flag.c3_mira',
          go: 'c3_end_quay' },

        { id: 'take-ismays-hand',
          title: `Take Ismay's hand`,
          go: 'c3_end_bargain' }
      ]
    },

    // ---------- The endings: none of them ends the game ----------

    c3_end_dark: {
      title: 'The Dark Tower',
      art: 'ending_dark_tower',
      enter: [
        { if: 'item.signal_flare and not flag.outcome3', item: { signal_flare: -1 } },
        { if: 'chapter 4 exists and not flag.outcome3', quest: { q_crown: 'done' } },
        { if: 'not flag.outcome3',
          flag: { outcome3: 'The Dark Tower' },
          gold: 25, rep: { merchants: -2, watch: 1 }, xp: 10 }
      ],
      text: [
        `You bring the Lamplighter's iron bar down on the black glass. It does not break like
         glass. It breaks like ice on a river in spring, all at once, with a sound you feel in your
         teeth. The blue light goes out.`,
        [
          { if: 'flag.c3_jorik_ally',
            text: `Down in the cove, the longboat ropes come loose, all of them, and Jorik Flint is
                   suddenly nowhere to be seen.`,
            else: 'Down in the cove the lampwardens shout and run.' },
          `One by one the crates slide into the black water and sink, glowing, like a sky full of
           falling stars going the wrong way. Out at sea the mist hangs still for a long time. Then
           it turns, and goes back out to the deep, slowly, the way it came.`
        ],
        `Ismay Corvane looks at the empty sea for a long time. "You have no idea what you just
         threw away," she says. Perhaps you do.`
      ],
      choices: [ { id: 'row-home', title: 'Row home in the grey morning', go: 'c3_after' } ]
    },

    c3_end_watch: {
      title: `The Watch's Light`,
      art: 'ending_watch_light',
      enter: [
        { if: 'item.signal_flare and not flag.outcome3', item: { signal_flare: -1 } },
        { if: 'chapter 4 exists and not flag.outcome3', quest: { q_crown: 'done' } },
        { if: 'not flag.outcome3',
          flag: { outcome3: `The Watch's Light`, skerry_watch: true },
          gold: 40, rep: { watch: 3, merchants: -3 }, xp: 12 }
      ],
      text: [
        [
          `The flare goes up red, the only red light on the whole coast, and hangs over the point
           like a second moon. Before it has burned out, there are oars in the water: the Watch's
           longboats,`,
          { if: 'flag.rurik_harbourmaster', text: 'with Harbourmaster Rurik in the first one,' },
          'and Commander Hedda Holm standing in the bow.'
        ],
        `Ismay Corvane does not run. She is too proud for that. Hedda reads the cargo papers by the
         light of the black lamp, then puts it out with her own hands. "Forty years," she says to
         Ismay. "I have the ledger now, and the cargo, and a witness. Sit down."`,
        [
          'By spring there is a new lamp on Skerry Point. An honest one, yellow, kept by the Watch.',
          { if: 'flag.c3_wenna',
            text: `On the first night it burns, old Wenna walks out to the end of the Saltmere quay
                   and watches it until morning.`,
            else: 'Fishermen say you can see it all the way from Saltmere.' }
        ]
      ],
      choices: [ { id: 'row-home', title: 'Row home in the grey morning', go: 'c3_after' } ]
    },

    c3_end_quay: {
      title: `The Quay's Cut`,
      art: 'ending_quays_cut',
      enter: [
        { if: 'chapter 4 exists and not flag.outcome3', quest: { q_crown: 'done' } },
        { if: 'not flag.outcome3',
          flag: { outcome3: `The Quay's Cut`, quay_crystal: true },
          gold: 60, rep: { quay: 3, merchants: -3, watch: -1 }, xp: 10 }
      ],
      text: [
        `You put two fingers in your mouth and whistle. Out of the dark come Mira's boats, low and
         fast, with no lights at all. While the lampwardens are still shouting, half the crates are
         gone.`,
        `Mira climbs the stair last, bows to Ismay Corvane like a duchess, and blows out the black
         lamp. "Thirty years," she says. "My turn." She tosses you a purse. "Your share. I always
         pay."`,
        `The House is broken in Saltmere by summer. The blue crystal turns up in every back room on
         the coast instead of on one ship to the south. Whether that is better, nobody can quite
         say. Out at sea, the mist does not go away. It spreads out, thin, as if it does not know
         where to look any more.`
      ],
      choices: [ { id: 'row-home', title: 'Row home in the grey morning', go: 'c3_after' } ]
    },

    c3_end_bargain: {
      title: `The Crown's Bargain`,
      art: { if: 'crystal_stirs', art: 'ending_mist_south', else: 'ending_crowns_bargain' },
      enter: [
        { if: 'chapter 4 exists and not flag.outcome3', quest: { q_crown: 'done' } },
        // The mist follows the ship every time, also when nothing stirred before: the second text
        // below never shows. An old mistake, to be repaired on its own (docs/story-plan.md).
        { if: 'not flag.outcome3',
          flag: {
            outcome3: `The Crown's Bargain`,
            silence_stirs: true, crown_charter: true, mist_south: true
          },
          gold: 120, rep: { merchants: 3, watch: -2, quay: -1 }, xp: 8 }
      ],
      text: {
        if: 'flag.mist_south',
        text: [
          `You take her hand. The crates go into the longboats, the longboats go out to the Gilded
           Hind, and the Gilded Hind sails south with the blue light of the north in her hold.`,
          `And the mist follows her. Not fast. Not angrily. Patiently, like a dog that knows where
           its master went. Within a month the fishermen of Saltmere come home early because of
           fog. Within two, the southern ports send letters asking what the north has done.`,
          `Your name is on the Crown's charter, in gold ink. **The Silence has learned the way
           south.**`
        ],
        else: [
          `You take her hand. The crates go into the longboats, the longboats go out to the Gilded
           Hind, and the Gilded Hind sails south with the blue light of the north in her hold.`,
          `Your name is on the Crown's charter, in gold ink, and Saltmere bows a little lower when
           you pass. One part in five of everything that sails south. The House is very generous.`,
          `Out at sea, the mist watches the ship go. It does not follow. Not yet. **But it has seen
           where the light went.**`
        ]
      },
      choices: [ { id: 'row-home', title: 'Row home in the grey morning', go: 'c3_after' } ]
    },

    c3_after: {
      title: 'Morning in Ysmund',
      art: 'scene_harbour',
      enter: {
        flag: 'ch3_done',
        chapterDone: {
          number: 3,
          title: `The Crown's Bargain`,
          ending: 'outcome3',
          stars: {
            "The Watch's Light": 4,
            'The Dark Tower': 3,
            "The Quay's Cut": 2,
            "The Crown's Bargain": { if: 'flag.mist_south', is: 1, else: 2 }
          }
        }
      },
      text: [
        [
          'You come home on the morning tide.',
          { first: [
              { if: `flag.outcome3 is "The Watch's Light"`,
                text: 'The whole harbour is on the quay, and somebody has already made up a song.' },
              { if: `flag.outcome3 is "The Crown's Bargain"`,
                text: `Nobody on the quay looks you in the eye, but everybody has heard about the
                       charter.` },
              `The harbour is quiet. Only Greta, putting out the Kettle's sign, nods to you as if
               you had been gone a day.`
            ] }
        ],
        { if: 'not chapter 4 exists',
          text: `**Chapter 3, The Crown's Bargain, is done.** The Rimewild is yours again. Chapter
                 4 is still being written.` }
      ],
      choices: [ { id: 'into-ysmund', title: 'Into Ysmund', go: 'w_ysmund' } ]
    }
  }
});
