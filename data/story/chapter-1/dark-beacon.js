// THE DARK BEACON
// Act 2, the main story of chapter 1. The Beacon is dark, somebody took the Sparkstone, and there
// are six nights before the Pale Silence reaches the harbour.

STORY({
  id: 'dark-beacon',
  title: 'The Dark Beacon',
  chapter: 1,

  // ---------- Pieces of text that come back often ----------
  names: {
    left: { if: 'nights_left is 1', text: '1 night', else: '{nights_left} nights' },
    attack: { first: [
      { if: 'nights >= 3', text: '0 nights' },
      { if: 'nights is 2', text: '1 night' },
      { if: 'nights is 1', text: '2 nights' },
      '3 nights'
    ] }
  },

  // ---------- The page of this chapter in the journal ----------
  main: {
    title: 'The Dark Beacon',
    type: 'Main quest',
    where: 'Ysmund',
    glyph: 'B', colour: '#B8752A',
    text: { first: [
      { if: 'act is 1',
        text: `You came north to Ysmund on the last ship before the ice. The beacon on the cliff
               has burned for three hundred years. Lately its keeper looks worried.` },
      { if: 'act is 2',
        text: `On Lantern Night the beacon went dark. With it gone, the Pale Silence comes off the
               sea, and nobody knows how many nights the harbour has left.` },
      `The longest night is over. Ysmund counts what it lost and what it kept. Finish what you
       still want to do here, say your goodbyes, and set out for Greyhold.`
    ] },
    steps: [
      { text: 'Arrive in Ysmund', done: 'always' },
      { text: 'Find your feet in town before Lantern Night', done: 'act >= 2' },
      { text: 'Learn what the Pale Silence is', done: 'flag.stilte_kennis or act >= 3' },
      { text: 'Find out who put the beacon out',
        done: 'flag.confession or flag.suspect_jorik or act >= 3' },
      { text: 'Find a way to light it again',
        done: 'flag.sparkrune_learned or item.sparkstone or act >= 3' },
      { text: 'Light the beacon before the nights run out', done: 'act >= 3' },
      { text: 'Set out for Greyhold when you are ready: choose it in the streets of Ysmund',
        done: 'scene is chapter_end' }
    ],
    choices: [
      { if: 'flag.hedda_ally', text: 'Stood with Commander Hedda', note: '+ Watch' },
      { if: 'flag.mira_partner', text: 'Made a deal with Mira Saltfinger', note: '+ Quay' },
      { if: 'flag.mira_no', text: 'Turned Mira down', note: '− Quay' },
      { if: 'flag.camp_spared', text: 'Spared the Rimeborn camp', note: '+ Rimeborn' },
      { if: 'flag.rime_ally', text: 'Won the Rimeborn as allies', note: 'Help at the beacon' },
      { if: 'flag.war', text: 'Chose the raid on Hvitmark', note: '− Rimeborn' },
      { if: 'flag.confession', text: 'Got a confession', note: 'You know the truth' },
      { if: 'flag.jorik_jailed and flag.jorik_when is before',
        text: 'Handed Jorik to Commander Hedda',
        note: 'The attack was called off' },
      { if: 'flag.jorik_jailed and not flag.jorik_when is before',
        text: 'Handed Jorik to Commander Hedda',
        note: '+ Watch' }
    ],
    reward: 'The fate of Ysmund'
  },

  // ---------- What counts as a clue ----------
  clues: [
    'rurik',
    'stilte_kennis',
    'fake_claw',
    'suspect_jorik',
    'mira_told',
    'witness',
    'confession',
    'sparkrune_learned',
    'hedda_ally',
    'rime_ally',
    'saw_jorik',
    'jorik_ticket',
    'jorik_dream',
    'ysa_hint'
  ],

  // ---------- What is told at the end of the chapter ----------
  echoes: [
    { if: 'flag.jorik_jailed', text: 'You handed Jorik Flint over to the Watch.' },
    { if: 'flag.confession and not flag.jorik_jailed', text: 'You made Jorik Flint confess.' },
    { if: 'flag.rime_ally', text: 'You stood with the Rimeborn when others would not.' },
    { if: 'flag.war', text: 'You marched with the Watch, and the camp burned.' },
    { if: 'flag.rurik_friend', text: `You brought Rurik his brother's compass.` },
    { if: 'flag.lies_friend', text: 'You set Lies free of her debt.' },
    { if: 'flag.ilvi_home', text: 'You brought Ilvi home to her father.' },
    { if: 'flag.ilvi_seer', text: 'You let Ilvi stay and learn the old runes.' },
    { if: 'flag.beacon_fell', text: 'You fell at the Beacon, and stood up again.' },
    { if: 'flag.mira_partner', text: 'Mira Saltfinger wants to do business with you.' }
  ],

  // ---------- Choices that stand in more than one scene ----------
  shared: { 'jorik-to-hedda': [
    { id: 'take-jorik-to-hedda',
      title: 'Take Jorik to Commander Hedda',
      show: 'flag.confession and not flag.jorik_jailed',
      text: [
        'You march Jorik up to the Watchtower by the collar.',
        { if: 'flag.jorik_gate',
          text: 'The guards cross their spears, see who you have brought, and uncross them.' },
        `In front of Hedda's map he says it all again: the stone, the sack, the ship south.`,
        { first: [
            { if: 'flag.jorik_when is before',
              text: `"I was going to burn their tents," Hedda says at last. She turns to her
                     sergeant. "Lock him up. And tell the others to put their swords away." **The
                     attack on the Rimeborn camp is called off.**` },
            { if: 'flag.jorik_when is war',
              text: `Hedda looks past him, to the north. "Then we burned the wrong camp," she says.
                     Nobody in the room says anything. "Lock him up. And leave me alone."` },
            { if: 'flag.jorik_when is after',
              text: `"One of mine," Hedda says. "All this time, one of mine." She unhooks the keys
                     from her belt herself. **Jorik Flint is locked up.**` }
          ] }
      ],
      effect: [
        { flag: {
            jorik_when: { first: [
              { if: 'not flag.raid_done', is: 'before' },
              { if: 'flag.war', is: 'war' },
              'after'
            ] },
            jorik_jailed: true,
            jorik_gate: { if: 'flag.watch_closed', is: true, else: false },
            watch_closed: false
          },
          rep: { watch: 1 } },
        { if: 'not flag.raid_done', flag: ['raid_done', 'hedda_peace'], rep: { rimeborn: 2 } }
      ],
      xp: 3,
      go: 'watch' }
  ] },

  // ---------- Fights ----------
  fights: {
    crew: {
      enemies: ['mira_crew', 'mira_crew'],
      win: {
        go: 'mira_loot',
        effect: { rep: { quay: -3 }, item: 'sparkstone', flag: 'quay_done' }
      }
    },
    spears: {
      enemies: ['rimeborn_spear', 'rimeborn_spear'],
      win: {
        go: 'camp_after',
        effect: { rep: { rimeborn: -4 }, flag: 'camp_done' }
      }
    },
    raid: {
      enemies: ['rimeborn_spear', 'rimeborn_spear'],
      win: {
        go: 'raid_after',
        effect: { rep: { rimeborn: -6, watch: 2 }, flag: ['war', 'raid_done', 'camp_done'] }
      }
    },
    jorik: {
      enemies: ['jorik'],
      win: {
        go: 'jorik_after',
        effect: { flag: ['confession', 'jorik_done', 'jorik_fought'] }
      }
    },
    tunnel: {
      enemies: ['drowned_thug', 'drowned_thug'],
      win: {
        go: 'cellar_end',
        effect: { rep: { quay: -1 } }
      }
    },
    silence: {
      enemies: ['pale_silence'],
      boss: true,
      help: [
        { if: 'flag.rime_ally',
          damage: 4,
          text: 'The Rimeborn sing from the ice. The Silence falters (−4).' },
        { if: 'rep.watch >= 2',
          damage: 3,
          text: 'Watch archers loose burning arrows into the mist (−3).' },
        { if: 'flag.rurik_friend',
          damage: 3,
          text: 'Rurik roars up the cliff with a harpoon and drives it into the mist (−3).' },
        { if: 'rep.quay >= 2 or flag.lies_friend',
          damage: 2,
          text: `Mira's smugglers roll burning oil barrels into the fog (−2).` }
      ],
      win: {
        go: 'finale',
        effect: { if: 'flag.beacon_fell', condition: { near_death: 3 } }
      },
      lose: { go: { if: 'flag.beacon_fell', go: 'end_silence', else: 'beacon_fall' } }
    }
  },

  // ---------- The scenes ----------
  scenes: {

    square: {
      title: 'The Square of Ysmund',
      art: 'scene_ysmund_square',
      event: 'city',
      redirect: { first: [
        { if: 'nights_left < 1', go: 'silence_comes' },
        { if: 'nights >= 3 and flag.watch_visited and not flag.raid_done', go: 'raid_without' }
      ] },
      text: [
        `Snow drifts between crooked houses. People hurry past with their collars up, glancing at
         the dark Beacon on the cliff.`,
        '**{left}** until the Silence reaches the harbour.',
        { if: 'flag.watch_visited and not flag.raid_done',
          text: `Hedda's attack on the camp: in **{attack}**.` },
        { if: 'flag.confession and not flag.jorik_jailed',
          text: {
            if: 'flag.raid_done',
            text: `Jorik Flint sits locked in his own storeroom. Commander Hedda should hear what
                   he did.`,
            else: `Jorik Flint sits locked in his own storeroom. Commander Hedda should hear what
                   he did, before she marches on the wrong people.`
          } },
        { if: 'item.sparkstone or flag.sparkrune_learned',
          text: 'You can feel it: you could light the Beacon now.' }
      ],
      choices: [
        { use: 'jorik-to-hedda' },

        { id: 'to-watchtower',
          title: 'Go to the Watchtower',
          go: 'watch' },

        { id: 'to-kettle',
          title: 'Go to the Frozen Kettle',
          go: 'kettle' },

        { id: 'to-harbour',
          title: 'Go to the harbour',
          go: 'harbour' },

        { id: 'to-sunken-quay',
          title: 'Go to the Sunken Quay',
          show: 'not flag.quay_done',
          cost: 1,
          go: 'quay' },

        { id: 'to-shrine',
          title: 'Cross the Icewood to the shrine',
          show: 'not flag.shrine_done',
          cost: 1, event: 'road',
          go: 'icewood' },

        { id: 'to-camp',
          title: 'Visit the Rimeborn camp',
          show: 'flag.camp_known and not flag.camp_done',
          cost: 1, event: 'road',
          go: 'camp' },

        { id: 'join-the-march',
          title: {
            if: 'flag.hedda_ally',
            text: 'March with the Watch to the camp',
            else: `Join Hedda's attack and try to stop it`
          },
          show: 'flag.watch_visited and not flag.raid_done',
          cost: 1,
          go: 'raid' },

        { id: 'to-store',
          title: `Go to the Quartermaster's Store`,
          show: 'flag.suspect_jorik and not flag.jorik_done',
          go: 'store' },

        { id: 'to-new-store',
          title: `Go to the Quartermaster's Store`,
          show: 'flag.jorik_jailed',
          go: 'store_watch' },

        { id: 'climb-to-beacon',
          title: 'Climb to the Beacon',
          need: 'item.sparkstone or flag.sparkrune_learned',
          needText: 'Needs the Sparkstone or the Sparkrune',
          go: 'beacon' }
      ]
    },

    watch: {
      title: 'The Watchtower',
      art: 'scene_watchtower',
      enter: { flag: ['watch_visited', 'camp_known'] },
      text: {
        if: 'flag.watch_closed',
        text: 'The guards at the door cross their spears. "Not you. Not again."',
        else: [
          [
            'A woman with a tight grey braid looks up from a map. **Commander Hedda Holm.**',
            { if: 'flag.rurik', text: '"Rurik says you can work. Good."' },
            { if: 'race is rimeborn',
              text: `Her eyes linger on your pointed ears, and the frost on your cheekbones, a
                     moment too long.` }
          ],
          { if: 'flag.raid_done',
            text: [
              { first: [
                  { if: 'flag.jorik_jailed',
                    text: [
                      [
                        '"Flint is in the cells," she says.',
                        { if: 'flag.war',
                          text: 'She does not say anything about the camp.',
                          else: '"And the Rimeborn are in their tents, where they belong."' },
                        '"Now find me that stone."'
                      ]
                    ] },
                  { if: 'flag.war',
                    text: '"The camp is gone," she says. "And we still have no stone."' },
                  { if: 'flag.hedda_peace',
                    text: `"No attack," she says. "But somebody took that stone, and I want to know
                           who."` },
                  '"Empty tents," she says. "They are gone, and we still have no stone."'
                ] }
            ],
            else: `"The Rimeborn stole the **Sparkstone**, the heart of the Beacon. They left a
                   claw mark in the ice. In three nights, when the moon is full, we take their
                   camp."` }
        ]
      },
      choices: [
        { use: 'jorik-to-hedda' },

        { id: 'join-attack',
          title: 'Join the attack',
          show: 'not flag.watch_closed and not flag.hedda_ally and not flag.raid_done',
          text: `She hands you a grey Watch cloak. "Full moon. The gate. Don't be late."`,
          effect: { flag: 'hedda_ally', rep: { watch: 2 } },
          xp: 1,
          go: 'watch' },

        { id: 'ask-claw-mark',
          title: 'Ask to see the claw mark',
          show: 'not flag.watch_closed and not flag.confession',
          once: 'w_proof',
          check: {
            skill: 'lore',
            level: 3,
            bonus: { if: 'class is ranger or background is hunter', add: 1 }
          },
          success: {
            text: `She shows you a plaster cast. The claw mark is too even, too clean. **Someone
                   stamped it into the ice with iron.**`,
            effect: { flag: 'fake_claw' },
            xp: 2,
            go: 'watch'
          },
          failure: {
            text: '"I have no time for scholars." Hedda is already back at her map.',
            effect: { rep: { watch: -1 } },
            go: 'watch'
          } },

        { id: 'read-the-frost',
          title: 'Read the frost around the claw mark',
          show: `not flag.watch_closed and not flag.confession and (class is mage or
                 learned.rune_sight)`,
          once: 'w_rune',
          check: { skill: 'arcana', level: 3 },
          success: {
            text: `No Rimeborn rune-song clings to the ice. Only iron, and the sour smell of
                   spilled wine. **The claw mark is fake.**`,
            effect: { flag: 'fake_claw' },
            xp: 2,
            go: 'watch'
          },
          failure: { text: 'The frost tells you nothing you can understand.', go: 'watch' } },

        { id: 'pose-as-inspector',
          title: 'Pose as an inspector of the Crown',
          show: 'not flag.watch_closed and not flag.confession',
          once: 'w_lie',
          check: {
            skill: 'deceit',
            level: 4,
            bonus: [ { if: 'flag.rurik', add: 1 }, { if: 'background is noble', add: 1 } ]
          },
          success: {
            text: `Hedda sighs and slides the supply ledger across. Three nights ago, quartermaster
                   **Jorik Flint** signed for "oil for the Beacon". The Beacon does not burn oil.`,
            effect: { flag: 'suspect_jorik' },
            xp: 3,
            go: 'watch'
          },
          failure: {
            text: 'Hedda laughs once. "An inspector? Here? Out."',
            effect: { rep: { watch: -2 }, flag: 'watch_closed' },
            go: 'square'
          } },

        { id: 'back-to-square',
          title: 'Back to the square',
          go: 'square' }
      ]
    },

    // After Jorik: the same store, a new keeper (data/shops.js, bodil). Act 2 once he is jailed, and act 3 always.
    store_watch: {
      title: `The Quartermaster's Store`,
      art: 'scene_store_bodil',   // artwork 305: scene_quartermaster shows Jorik himself
      text: [
        `The barrels stand in the same neat rows, but somebody has scrubbed the counter. Behind it sits
         **Corporal Bodil**, a broad woman with ink on her fingers and the crest of the Watch on her sleeve.`,
        `"Hedda gave me Jorik's keys," she says. "And his ledger. Do you know how many bottles of wine
         one quartermaster can drink? I do now."`
      ],
      choices: [
        { id: 'buy', shop: 'bodil' },
        { id: 'back-to-town', title: 'Back into town', go: { if: 'act is 2', go: 'square', else: 'aftermath' } }
      ]
    },

    store: {
      title: `The Quartermaster's Store`,
      art: 'scene_quartermaster',
      text: `**Jorik Flint** is counting barrels in a cold storeroom. His nose is red with wine.
             His boots carry the crest of the Watch. When he sees you, he freezes.`,
      choices: [
        { id: 'confront-jorik',
          title: 'Confront him with what you know',
          check: {
            skill: 'intimidation',
            level: 3,
            bonus: [
              { if: 'flag.fake_claw', add: 1 },
              { if: 'flag.mira_told', add: 1 },
              { if: 'flag.witness', add: 1 },
              { if: 'flag.jorik_ticket', add: 1 }
            ]
          },
          success: {
            text: [
              'He crumples. "They promised me a ship south! I only wanted out of this cold!"',
              { if: 'not item.sparkstone',
                text: '"Mira Saltfinger has the stone, in the Sunken Quay."' },
              '**Jorik has confessed.**'
            ],
            effect: { flag: ['confession', 'jorik_done'] },
            xp: 3,
            go: 'square'
          },
          failure: { text: 'He pulls a knife. "Nobody needs to know!"', fight: 'jorik' } },

        { id: 'pick-pocket',
          title: `Pick Jorik's pocket`,
          show: 'background is thief or learned.light_fingers',
          once: 'st_pick',
          check: { skill: 'stealth', level: 3 },
          success: {
            text: `A crumpled receipt, signed with a little salt-crusted fingerprint: *"One blue
                   stone. Paid in full. M."* That is Mira's mark.`,
            effect: { flag: 'mira_told' },
            xp: 2,
            go: 'store'
          },
          failure: { text: 'He slaps your hand away. "Oi!"', go: 'store' } },

        { id: 'look-for-the-cellar',
          title: 'Look for the cellar beneath the store',
          show: 'not flag.cellar_done',
          go: 'cellar1' },

        { id: 'pretend-to-help',
          title: 'Pretend you want to help him escape',
          check: { skill: 'deceit', level: 3 },
          success: {
            text: `"Really? A ship?" Relieved, he tells you everything: the fake claw, the sale to
                   Mira, the promised ship. "It wasn't stealing," he adds. "It was... early
                   inheritance." **Jorik has confessed.**`,
            effect: { flag: ['confession', 'jorik_done', 'fake_claw', 'mira_told'] },
            xp: 3,
            go: 'square'
          },
          failure: { text: 'He narrows his eyes and reaches for his belt.', fight: 'jorik' } },

        { id: 'leave',
          title: 'Leave',
          go: 'square' }
      ]
    },

    jorik_after: {
      title: 'Jorik on the Floor',
      art: 'scene_quartermaster',
      text: [
        [
          `Jorik lies gasping among the barrels. "All right! All right! I did it! For a ship
           south!"`,
          { if: 'not item.sparkstone', text: '"Mira has the stone!"' }
        ]
      ],
      choices: [
        { use: 'jorik-to-hedda' },

        { id: 'lock-him-in',
          title: 'Lock him in and go back to the square',
          go: 'square' }
      ]
    },

    cellar1: {
      title: 'The Drowned Cellar',
      art: 'scene_cellar',
      text: `Behind a stack of sacks you find a trapdoor, and below it, steps leading down into
             black water. The cellar has flooded and frozen, then flooded again. Somewhere below, a
             lantern was left burning.`,
      choices: [
        { id: 'wade-down',
          title: 'Wade down carefully',
          check: { skill: 'survival', level: 3 },
          success: {
            text: `Ankle-deep, then knee-deep, then mercifully shallow again. You keep your feet
                   and your warmth.`,
            go: 'cellar2'
          },
          failure: {
            text: 'You slip and go under. The cold is like a fist. **Frostbitten.**',
            effect: { condition: 'frostbitten' },
            go: 'cellar2'
          } },

        { id: 'not-now',
          title: 'Not now',
          go: 'square' }
      ]
    },

    cellar2: {
      title: 'Wine Racks',
      art: 'scene_cellar',
      text: `Racks of wine, far too many for a quartermaster's pay. A desk, a ledger, and a smell
             of lamp oil. Beyond the racks, a tunnel leads on into the dark, towards the harbour.`,
      choices: [
        { id: 'study-ledger',
          title: 'Study the ledger',
          once: 'ce_ledger',
          check: { skill: 'lore', level: 3 },
          success: {
            text: `Page after page of small thefts. And then, three days ago: *"Iron claw-stamp,
                   from the smith. 2 crowns."* And: *"M. pays on delivery."* **Proof.**`,
            effect: { flag: ['fake_claw', 'mira_told'] },
            xp: 3,
            go: 'cellar2'
          },
          failure: {
            text: `Jorik's handwriting is a crime in itself. You cannot read a word.`,
            go: 'cellar2'
          } },

        { id: 'follow-the-tunnel',
          title: 'Follow the tunnel',
          go: 'cellar3' },

        { id: 'climb-up',
          title: 'Climb back up',
          go: 'square' }
      ]
    },

    cellar3: {
      title: 'The Tunnel',
      art: 'scene_cellar',
      text: `The tunnel runs towards the Sunken Quay. Halfway along, two smugglers are loading
             crates by lantern light. "Jorik said nobody comes down here," one grumbles.`,
      choices: [
        { id: 'sneak-past',
          title: 'Sneak past them',
          check: { skill: 'stealth', level: 4 },
          success: {
            text: 'You flatten yourself into the shadows until they turn their backs.',
            xp: 2,
            go: 'cellar_end'
          },
          failure: { text: `"Oi! Who's that?"`, fight: 'tunnel' } },

        { id: 'bluff',
          title: 'Bluff: "Jorik sent me to check the crates"',
          check: { skill: 'deceit', level: 3 },
          success: {
            text: `"About time he sent someone." They wave you through and even hold the lantern
                   for you.`,
            xp: 2,
            go: 'cellar_end'
          },
          failure: {
            text: `"Jorik doesn't send anyone. Jorik doesn't have friends."`,
            fight: 'tunnel'
          } },

        { id: 'attack',
          title: 'Attack',
          fight: 'tunnel' }
      ]
    },

    cellar_end: {
      title: `Jorik's Bag`,
      art: 'scene_cellar',
      enter: { flag: ['cellar_done', 'jorik_ticket', 'suspect_jorik'], gold: 15,
               item: { soft_boots: 1, good_wine: 1, ship_ticket: 1 } },
      text: [
        `At the end of the tunnel, hidden behind a crate, you find a travel bag: spare boots, a
         bottle of good wine, 15 crowns and a ticket for passage on the first ship to **Saltmere**,
         in the name of J. Flint.`,
        '**+15 crowns, Soft Boots, a Bottle of Good Wine and a Ticket to Saltmere.** The ticket alone should loosen his tongue.'
      ],
      choices: [ { id: 'back-to-square', title: 'Back to the square', xp: 2, go: 'square' } ]
    },

    mira: {
      title: 'Mira Saltfinger',
      art: 'scene_sunken_quay',
      text: [
        `Mira sits on a throne of barrels, smiling like a knife. A small pouch at her throat
         **glows blue**.`,
        '"A new face. What are you after, love?"',
        { if: 'flag.mira_no', text: '*She has already turned down your offer.*' }
      ],
      choices: [
        { id: 'ask-glowing-stone',
          title: 'Ask about the glowing stone',
          once: 'm_ask',
          text: `"Bought it from a man in Watch boots with a wine nose. Called himself **J.**
                 Didn't know what it was. Now I do. And now, love, it is *expensive*."`,
          effect: { flag: ['mira_told', 'suspect_jorik'] },
          xp: 1,
          go: 'mira' },

        { id: 'buy-stone',
          title: 'Buy the stone ({price} crowns)',
          needText: 'Not enough crowns',
          price: { if: 'learned.velvet_purse or background is merchant', is: 50, else: 60 },
          text: 'She counts the coins twice and tosses you the pouch. **You have the Sparkstone.**',
          effect: { item: 'sparkstone', flag: 'quay_done', rep: { quay: 1 } },
          xp: 2,
          go: 'square' },

        { id: 'persuade',
          title: 'Persuade her: without the Beacon, her trade freezes too',
          show: 'not flag.mira_no',
          check: {
            skill: 'persuasion',
            level: 4,
            bonus: [ { if: 'flag.stilte_kennis', add: 1 }, { if: 'race is felari', add: 1 } ]
          },
          success: {
            text: `She looks at the fog beyond the window for a long time. "...Take it. But you owe
                   me." **You have the Sparkstone.**`,
            effect: { item: 'sparkstone', flag: 'quay_done', rep: { quay: 2 } },
            xp: 3,
            go: 'square'
          },
          failure: {
            text: '"Lovely story. No."',
            effect: { flag: 'mira_no' },
            go: 'mira'
          } },

        { id: 'lie-about-raid',
          title: 'Lie: "The Watch raids this place within the hour"',
          check: { skill: 'deceit', level: 4 },
          success: {
            text: `Panic! Barrels roll and smugglers scatter. In the chaos you snatch the pouch.
                   **You have the Sparkstone.**`,
            effect: { item: 'sparkstone', flag: 'quay_done', rep: { quay: -2 } },
            xp: 3,
            go: 'square'
          },
          failure: { text: '"Liar." She nods to her crew.', fight: 'crew' } },

        { id: 'steal-pouch',
          title: 'Lift the pouch from her neck',
          check: {
            skill: 'stealth',
            level: 4,
            bonus: [
              { if: 'flag.mira_overheard or flag.lies_friend', add: 1 },
              { if: 'learned.light_fingers', add: 1 }
            ]
          },
          success: {
            text: `A pat on the shoulder, a joke, and the pouch is gone. Only outside do you hear
                   her swear. **You have the Sparkstone.**`,
            effect: { item: 'sparkstone', flag: 'quay_done', rep: { quay: -3 } },
            xp: 3,
            go: 'square'
          },
          failure: { text: 'Her hand clamps around your wrist. "Wrong."', fight: 'crew' } },

        { id: 'take-it-by-force',
          title: 'Take it by force',
          fight: 'crew' },

        { id: 'leave',
          title: 'Leave',
          go: 'square' }
      ]
    },

    mira_loot: {
      title: 'Quiet in the Quay',
      art: 'scene_sunken_quay',
      text: `Mira's crew groan among the barrels. Mira herself has fled, but the pouch lies on the
             floor. **You have the Sparkstone.** The smugglers will not forget this.`,
      choices: [ { id: 'back-to-square', title: 'Back to the square', go: 'square' } ]
    },

    shrine: {
      title: 'The Ice Shrine',
      art: 'scene_ice_shrine',
      enter: { flag: ['shrine_done', 'camp_known'] },
      text: [
        `In a cave of blue ice burns a single candle. **Seer Ottelien** looks older than the ice
         itself.`,
        '"You seek light. I can see it on you."'
      ],
      choices: [
        { id: 'ask-pale-silence',
          title: 'Ask about the Pale Silence',
          once: 's_silence',
          text: `"The Silence is hunger without a body. The Beacon is a promise: while there is
                 light, she stays at sea. The Rimeborn fear her too. They were the first to lose
                 someone to her." She pauses. "*She.* Yes. I said she."`,
          effect: { flag: 'stilte_kennis' },
          xp: 1,
          go: { if: 'act is 1', go: 'shrine_a1', else: 'shrine' } },

        { id: 'learn-sparkrune',
          title: 'Ask her to teach you the Sparkrune',
          need: 'skill.arcana >= 2', needText: 'Needs Arcana 2',
          once: 's_rune',
          check: {
            skill: 'arcana',
            level: 4,
            bonus: [
              { if: 'flag.stilte_kennis', add: 1 },
              { if: 'background is acolyte', add: 1 }
            ]
          },
          success: {
            text: `She draws a rune on your palm. It burns, and keeps burning. **You know the
                   Sparkrune.** With it you could light the Beacon, even without the stone.`,
            effect: { flag: 'sparkrune_learned' },
            xp: 4,
            go: { if: 'act is 1', go: 'shrine_a1', else: 'shrine' }
          },
          failure: {
            text: 'The rune gutters out, leaving a burn. "Not yet," she says softly.',
            effect: { damage: 2 },
            xp: 1,
            go: { if: 'act is 1', go: 'shrine_a1', else: 'shrine' }
          } },

        { id: 'ask-peace-token',
          title: 'Ask for a token of peace for the Rimeborn',
          once: 's_feather',
          text: `She gives you a **feather of ice** that does not melt. "Show them this before they
                 raise their spears."`,
          effect: { item: 'ice_feather' },
          go: { if: 'act is 1', go: 'shrine_a1', else: 'shrine' } },

        { id: 'back-to-ysmund',
          title: 'Return to Ysmund',
          go: 'square' }
      ]
    },

    camp: {
      title: 'Hvitmark',
      art: 'scene_hvitmark',
      text: [
        `Beneath the northern lights stand tents of whalebone and hide. The **Rimeborn** stand
         among them, tall and still, with skin like blue ice and long, pointed ears. Frost glitters
         along their cheekbones. They reach for their spears when they see you.`,
        { if: 'race is rimeborn',
          text: 'Then one of them sees your face, and lowers her spear a little.' }
      ],
      choices: [
        { id: 'greet-in-old-tongue',
          title: 'Greet them in the old tongue of the clans',
          show: 'race is rimeborn or learned.song_of_clans',
          text: `The words come from somewhere deep in you. The spears drop. An old woman steps
                 forward.`,
          go: 'camp_peace' },

        { id: 'show-feather',
          title: 'Show the ice feather',
          need: 'item.ice_feather', needText: 'Needs a token of peace',
          text: 'The spears lower. An old woman steps forward.',
          go: 'camp_peace' },

        { id: 'speak-openly',
          title: 'Speak with open hands',
          check: { skill: 'persuasion', level: 4, bonus: { if: 'flag.stilte_kennis', add: 1 } },
          success: { text: 'Your words are slow and honest. The spears lower.', go: 'camp_peace' },
          failure: {
            text: 'A spear whistles past your ear. Too late for talking.',
            fight: 'spears'
          } },

        { id: 'attack',
          title: 'Attack',
          fight: 'spears' },

        { id: 'withdraw',
          title: 'Withdraw',
          go: 'square' }
      ]
    },

    camp_peace: {
      title: 'Elder Siv',
      art: 'scene_hvitmark',
      enter: {
        flag: ['witness', 'suspect_jorik', 'rime_ally', 'camp_done'],
        rep: { rimeborn: 3 },
        xp: 3
      },
      text: [
        `**Elder Siv** listens without blinking. "We took nothing. We need the light as much as you
         do."`,
        `"That night, our hunter saw a man on the cliff, with a lantern and heavy boots. He put the
         stone in a sack. **He smelled of wine.**"`,
        '"The ice remembers what your people forgot," she adds, and says nothing more about it.',
        { if: 'flag.hedda_ally',
          text: 'You remember that you swore to fight these people alongside the Watch.' }
      ],
      choices: [ { id: 'back-to-ysmund', title: 'Return to Ysmund', go: 'square' } ]
    },

    camp_after: {
      title: 'After the Fight',
      art: 'scene_hvitmark',
      text: `The Rimeborn fall back into the snow. In their tents you find fishing nets, bone
             needles and a child's carved seal. **No Sparkstone.**`,
      choices: [ { id: 'back-to-ysmund', title: 'Return to Ysmund', go: 'square' } ]
    },

    raid: {
      title: 'Full Moon',
      art: 'scene_battle',
      text: [
        `At first light the Watch marches across the snow. Hedda raises her sword towards the camp
         in the distance.`,
        { if: 'flag.rime_ally', text: 'You know these people. They are innocent.' }
      ],
      choices: [
        { id: 'charge',
          title: 'Charge with the Watch',
          show: 'flag.hedda_ally',
          fight: 'raid' },

        { id: 'push-jorik-forward',
          title: 'Push Jorik forward and make him say it again',
          show: 'flag.confession and not flag.jorik_jailed',
          text: `You dragged Jorik all the way through the snow for this. He says it in front of
                 everyone: the stone, the sack, the ship south. The Watch stands very still. Hedda
                 lowers her sword. "Take him back to the tower," she says. "And the rest of you, go
                 home." **The attack is called off.**`,
          effect: [
            { flag: {
                jorik_when: { first: [
                  { if: 'not flag.raid_done', is: 'before' },
                  { if: 'flag.war', is: 'war' },
                  'after'
                ] },
                jorik_jailed: true,
                jorik_gate: { if: 'flag.watch_closed', is: true, else: false },
                watch_closed: false
              },
              rep: { watch: 1 } },
            { if: 'not flag.raid_done', flag: ['raid_done', 'hedda_peace'], rep: { rimeborn: 2 } }
          ],
          xp: 3,
          go: 'square' },

        { id: 'halt-attack',
          title: 'Halt the attack and show your proof',
          show: 'not flag.confession',
          need: 'flag.fake_claw or flag.witness or flag.mira_told',
          needText: 'Needs proof the Rimeborn are innocent',
          check: {
            skill: 'persuasion',
            level: 3,
            bonus: [ { if: 'flag.fake_claw', add: 1 }, { if: 'learned.old_blood', add: 1 } ]
          },
          success: {
            text: `Hedda reads, swears, and lowers her sword. "Back to the tower. All of you." The
                   attack is called off.`,
            effect: { flag: ['raid_done', 'hedda_peace'], rep: { watch: 1, rimeborn: 2 } },
            xp: 3,
            go: 'square'
          },
          failure: {
            text: '"Later!" Hedda shoves you aside. There is no turning back now.',
            fight: 'raid'
          } },

        { id: 'lie-camp-empty',
          title: 'Lie that the camp is already empty',
          check: { skill: 'deceit', level: 4 },
          success: {
            text: `"Empty? They ran?" Hedda swears and turns her troops around. The Rimeborn are
                   safe, for now.`,
            effect: { flag: ['raid_done', 'camp_spared'], rep: { watch: -1 } },
            xp: 2,
            go: 'square'
          },
          failure: {
            text: `A scout shouts that there is smoke from the tents. Hedda gives you a filthy look
                   and charges.`,
            effect: { rep: { watch: -2 } },
            fight: 'raid'
          } },

        { id: 'stay-behind',
          title: 'Stay behind (the attack goes on)',
          text: 'You watch the Watch disappear into the snow.',
          effect: [
            { flag: 'raid_done' },
            { if: 'flag.rime_ally', flag: 'fled', else: { flag: 'war' } },
            { rep: { rimeborn: -2 } }
          ],
          go: 'square' }
      ]
    },

    raid_after: {
      title: 'Smoke over the Snow',
      art: 'scene_battle',
      text: [
        `The camp burns. The Watch cheers. But when the smoke clears, there is no Sparkstone
         anywhere.`,
        'Hedda stares at the empty tents for a long time, and says nothing.'
      ],
      choices: [ { id: 'back-to-ysmund', title: 'Return to Ysmund', go: 'square' } ]
    },

    raid_without: {
      title: 'Horns in the Night',
      art: 'scene_battle',
      enter: [
        { flag: 'raid_done' },
        { if: 'flag.rime_ally', flag: 'fled', else: { flag: 'war', rep: { rimeborn: -3 } } }
      ],
      text: {
        if: 'flag.fled',
        text: `In the night you hear horns. The Watch has marched on the camp. But the Rimeborn had
               come to know you, and trusted their instincts. **They were already gone.** The Watch
               found only empty tents.`,
        else: `In the night you hear horns. The Watch has marched. At dawn, black smoke rises in
               the north. **The Rimeborn camp is no more.**`
      },
      choices: [ { id: 'continue', title: 'Continue', go: 'square' } ]
    },

    silence_comes: {
      title: 'The Mist Comes',
      art: 'scene_pale_silence',
      text: {
        if: 'item.sparkstone or flag.sparkrune_learned',
        text: `The last night. Mist rolls over the quay and the houses turn grey. Only one thing
               matters now: **the Beacon.**`,
        else: `The last night. Mist rolls over the quay. You have no stone and no rune. There is
               nothing left that you can do...`
      },
      choices: [
        { id: 'run-to-beacon',
          title: 'Run for the Beacon',
          show: 'item.sparkstone or flag.sparkrune_learned',
          go: 'beacon' },

        { id: 'watch-it-fall',
          title: 'Watch the silence fall',
          show: 'not (item.sparkstone or flag.sparkrune_learned)',
          go: 'end_silence' }
      ]
    },

    beacon: {
      title: 'The Beacon',
      art: 'scene_beacon_dark',
      fatal: true,
      enter: { do: 'warm-stones' },
      text: `On the cliff stands the Beacon: a tower of black stone with an empty bowl at the top.
             The old stones still hold a little warmth, and you take a breath of it. A white mist
             is climbing the cliff. A face is forming in it. **The Pale Silence has seen you.**`,
      choices: [
        { id: 'set-stone-back',
          title: 'Set the Sparkstone back in the bowl',
          need: 'item.sparkstone', needText: 'Needs the Sparkstone',
          text: 'You climb. The Silence does not want the light to return. It attacks!',
          fight: 'silence' },

        { id: 'light-with-sparkrune',
          title: 'Light the Beacon with the Sparkrune',
          need: 'flag.sparkrune_learned', needText: 'Needs the Sparkrune',
          check: {
            skill: 'arcana',
            level: 5,
            bonus: [
              { if: 'item.sparkstone', add: 2 },
              { if: 'item.spark_shard', add: 1 },
              { if: 'flag.ilvi_seer', add: 1 }
            ]
          },
          success: {
            text: `You slam your burning hand against the bowl. A pillar of light bursts upwards.
                   The Silence shrieks and recoils...`,
            xp: 3,
            go: 'finale'
          },
          failure: {
            text: 'The light flickers and dies. It costs you dearly. The Silence seizes its chance!',
            effect: { damage: 4 },
            fight: 'silence'
          } },

        { id: 'keep-the-stone',
          title: 'Keep the Sparkstone for yourself',
          need: 'item.sparkstone and skill.arcana >= 3',
          needText: 'Needs the Sparkstone and Arcana 3',
          repeat: true,
          go: 'beacon_keep' }
      ]
    },

    beacon_keep: {
      title: 'The Stone in Your Hand',
      art: 'scene_beacon_dark',
      text: [
        `The Sparkstone beats against your palm like a second heart. If you close your fist now,
         you will never be cold again. In the mist, the face stops moving. It is waiting to see
         what you do.`,
        `Below you there is a light in one window, then in another. People are looking up at a dark
         tower, and at you.`,
        '**If you keep the stone, the story of {name} ends here.** This cannot be undone.'
      ],
      choices: [
        { id: 'close-your-fist',
          title: 'Yes. Close your fist around the light',
          repeat: true,
          go: 'end_frostlord' },

        { id: 'open-your-hand',
          title: 'No. Open your hand',
          repeat: true,
          go: 'beacon' }
      ]
    },

    beacon_fall: {
      title: 'The Last Warmth',
      art: 'scene_beacon_dark',
      enter: {
        flag: 'beacon_fell',
        cure: ['wounded', 'poisoned', 'frostbitten', 'exhausted'],
        health: 'full',
        do: 'count-a-death'
      },
      text: [
        `You fall. The mist closes over you, and for a moment there is no cold, no sound, and
         nothing left to be afraid of.`,
        `Then something warm touches your back. The old stones of the Beacon give you the last of
         three hundred years of fire. It is enough to stand up. **It will not be enough twice.**`,
        `**You are back at full health, but what you used in the fight is gone. If you win, you pay
         for it afterwards with a Brush with Death: −4 maximum health and −1 on every check, for
         three days. If you fall again, your story ends here.**`
      ],
      choices: [
        { id: 'stand-up',
          title: 'Stand up and face the Silence again',
          fight: 'silence' },

        { id: 'stay-down',
          title: 'Stay down, and let the light go out',
          go: 'end_silence' }
      ]
    },

    finale: {
      title: 'The Light Returns',
      art: 'ending_true_light',
      redirect: { first: [
        { if: 'flag.war', go: 'end_bitter' },
        { if: `flag.confession and (flag.rime_ally or flag.hedda_peace or flag.camp_spared or
               flag.fled)`,
          go: 'end_light' },
        'end_half'
      ] }
    },

    end_light: {
      title: 'The True Light',
      art: 'ending_true_light',
      enter: { flag: { outcome: 'The True Light' } },
      text: [
        `The Beacon flares and a golden pillar climbs into the sky. The Pale Silence draws back
         across the Frostsea, like a tide that has changed its mind.`,
        [
          { if: 'not flag.jorik_jailed',
            text: 'By the light of the Beacon, you bring Jorik to Hedda at last.' },
          `Jorik Flint is put in irons on the first ship south. He gets his voyage after all. A
           week later, Hedda Holm shares bread with Elder Siv at a single fire.`
        ],
        'Ysmund knows who saved it. **{name}** is no longer a stranger here.'
      ],
      choices: [
        { id: 'continue',
          title: 'Continue',
          effect: { act: 3, day: { add: 1 }, cityEvent: true },
          go: 'aftermath' }
      ]
    },

    end_half: {
      title: 'Light Without Answers',
      art: 'ending_true_light',
      enter: { flag: { outcome: 'Light Without Answers' } },
      text: [
        'The Beacon burns again and the Silence retreats. Ysmund cheers.',
        [
          'But who truly stole the stone remains a question that drifts through the harbour.',
          { if: 'flag.confession',
            text: 'You know, but the truth has not reached everyone.',
            else: 'Somewhere in Ysmund, someone pours a relieved glass of wine.' },
          { if: 'flag.rime_ally',
            text: 'The Rimeborn nod to you when you pass.',
            else: 'The Rimeborn stay far away, and wary.' }
        ]
      ],
      choices: [
        { id: 'continue',
          title: 'Continue',
          effect: { act: 3, day: { add: 1 }, cityEvent: true },
          go: 'aftermath' }
      ]
    },

    end_bitter: {
      title: 'A Bitter Flame',
      art: 'ending_bitter_flame',
      enter: { flag: { outcome: 'A Bitter Flame' } },
      text: [
        `The Beacon burns and the Silence falls back. But for days the snow to the north was
         stained red. The Rimeborn camp is gone.`,
        { if: 'flag.confession',
          text: `And you know it was all for nothing. Jorik Flint stole the stone, not them. The
                 thought will not leave you.`,
          else: 'Hedda is hailed as a hero. You wonder whether you ever had the right enemy.' }
      ],
      choices: [
        { id: 'continue',
          title: 'Continue',
          effect: { act: 3, day: { add: 1 }, cityEvent: true },
          go: 'aftermath' }
      ]
    },

    end_frostlord: {
      title: 'Ending: The Frost Lord',
      art: 'ending_frost_lord',
      enter: { flag: { outcome: 'The Frost Lord' } },
      text: [
        `You close your fist around the Sparkstone. The light does not flow into the Beacon, but
         into **your veins**. The Pale Silence stops at the edge of the cliff... and bows.`,
        `Not to the light. To you. Ysmund is saved, but the Beacon stays dark. Only you hold back
         the mist now, and everyone knows it. {name} is no longer a hero. {name} is a ruler.`
      ],
      end: true,
      passed: {
        how: 'Lost to the light',
        why: 'Kept the light of the Sparkstone, and became the ruler of a town that is afraid.'
      }
    },

    end_silence: {
      title: 'Ending: The Pale Silence',
      art: 'ending_silence',
      enter: { flag: { outcome: 'The Pale Silence' } },
      text: [
        `The mist rolls over Ysmund. Sounds vanish one by one: first the gulls, then the bells,
         then the voices.`,
        `Somewhere beneath the white silence, a harbour sleeps. Perhaps someone will find a new
         Sparkstone one day. Not you.`
      ],
      end: true,
      passed: {
        how: 'Passed away',
        why: 'The Beacon stayed dark, and the Pale Silence rolled over Ysmund.'
      }
    }
  }
});
