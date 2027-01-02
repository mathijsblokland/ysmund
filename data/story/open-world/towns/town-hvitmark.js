// HVITMARK CAMP
// The winter camp of the Rimeborn clans, on the white plain.

STORY({
  id: 'town-hvitmark',
  title: 'Hvitmark Camp',

  // ---------- The scenes ----------
  scenes: {

    w_camp: {
      title: 'Hvitmark Camp',
      art: 'scene_hvitmark',
      town: 'camp',
      text: [
        [
          { first: [
              { if: 'rep.rimeborn >= 2',
                text: `The guards lower their spears when they see you. A child runs ahead to tell
                       the elder.` },
              { if: 'rep.rimeborn < 0',
                text: 'Spears come up. Nobody smiles. They let you in, but they watch every step.' },
              `Tall figures look up from their fires as you walk in, the light shining faintly
               through the tips of their long ears.`
            ] },
          { if: 'night',
            text: 'Green and violet lights ripple across the sky.',
            else: 'Furs dry on racks of whalebone in the cold sun.' }
        ]
      ],
      choices: [
        { id: 'pick-a-pocket',
          title: 'Pick a pocket in the camp',
          show: 'background is thief or learned.light_fingers',
          day: true, cooldown: 7, limit: 2, time: 1,
          check: { skill: 'stealth', level: 3, bonus: { if: 'learned.light_fingers', add: 1 } },
          success: {
            text: `A trader from the south, come to buy furs. His purse is lighter when he leaves the fire. **+6 crowns.**`,
            effect: { gold: 6 },
            go: 'w_camp'
          },
          failure: {
            text: `A child sees it and tells everyone. In a camp this small, nobody forgets a thief, and the Watch hears of it too.`,
            effect: { crime: true },
            go: 'w_camp'
          } },

        { id: 'to-elder',
          title: `Go to the elder's tent`,
          go: 'w_camp_elder' },

        { id: 'to-fire',
          title: `Sit at the hunters' fire`,
          go: 'w_camp_fire' },

        { id: 'send-out-search', service: 'search' },

        { id: 'market',
          title: 'Trade at the clan fires',
          need: 'market.camp', needText: 'The clans no longer trust you',
          day: true,
          go: '@market' },

        { id: 'storehouse', service: 'store' },

        { id: 'sleep',
          title: 'Sleep by the fire {bed_time}',
          need: 'rep.rimeborn >= 0', needText: 'The clans do not trust you',
          repeat: true,
          text: `You sleep between strangers wrapped in furs. Nobody robs you. In the morning
                 someone has left you a cup of hot broth. {still_unwell}`,
          effect: { time: 'sleep' },
          go: 'w_camp' },

        { id: 'work-for-a-bed',
          title: 'Haul ice and wood for the clan, and sleep by the fire {bed_time}',
          show: 'rep.rimeborn < 0',
          repeat: true,
          text: `Nobody asks you to, and nobody stops you. When the last log is stacked, you may
                 lie down at the edge of the light. It is warm enough. {still_unwell}`,
          effect: { time: 'sleep' },
          go: 'w_camp' },

        { id: 'take-the-road',
          title: 'Take the road',
          go: '@map' }
      ]
    },

    w_camp_elder: {
      title: `The Elder's Tent`,
      art: 'scene_hvitmark',
      text: `Elder Siv sits a little way back from a small fire, wrapped in white fur. Age has made
             her skin as clear as old ice, and the frost on her face has grown into a whole forest
             of ferns. Her eyes are the colour of glacier water.`,
      choices: [
        { id: 'learn-whale-smoking',
          title: 'Ask Siv to teach you to smoke whale',
          show: 'not recipe.smoked_whale and rep.rimeborn >= 1',
          text: `Siv laughs. "A southerner who wants to eat like us." She shows you how to wrap the
                 fat in resin and smoke it slowly. **New recipe: Smoked Whale.**`,
          effect: { recipe: 'smoked_whale' },
          go: 'w_camp_elder' },

        { id: 'show-frostward',
          title: 'Show Siv your frostward charm',
          show: 'item.frostward_charm',
          once: 'siv_charm',
          text: `Siv holds it up to the light for a long time. "The old sign. Our grandmothers wore
                 it." She touches her forehead to yours.`,
          effect: { rep: { rimeborn: 1 } },
          xp: 2,
          go: 'w_camp_elder' },

        { id: 'ask-about-cloaks',
          title: 'Ask how the clans make their cloaks',
          show: 'not recipe.fur_cloak and rep.rimeborn >= 2',
          text: `Siv has one brought from the hunters' tent and shows you: two hides, worked supple
                 with fat, sealed with resin against the wet. "Now the cold has to ask before it
                 comes in." **New recipe: Rimeborn Fur Cloak.**`,
          effect: { recipe: 'fur_cloak' },
          xp: 2,
          go: 'w_camp_elder' },

        { id: 'back-to-camp',
          title: 'Back to the camp',
          go: 'w_camp' }
      ]
    },

    w_camp_fire: {
      title: `The Hunters' Fire`,
      art: 'scene_hvitmark',
      text: `Old hunters mend spears and argue about the weather in a language that sounds like
             cracking ice.`,
      choices: [
        { id: 'ask-aslak-along',
          title: 'Ask Aslak to scout for you',
          show: 'rep.rimeborn >= 1 and not aslak in crew and aslak can join',
          need: 'seat_free', needText: 'No seat left on your cart',
          text: `Aslak is on his feet before you finish. "My mother's clan went east when I was
                 small. If I travel with you, maybe I find them." **Aslak joins your crew
                 (Scout).**`,
          effect: { join: 'aslak' },
          go: 'w_camp_fire' },

        { id: 'look-for-people', service: 'hire' },

        { id: 'share-whale',
          title: 'Share smoked whale with the hunters',
          show: 'not recipe.smoked_whale',
          repeat: true, time: 1,
          check: { skill: 'survival', level: 3 },
          success: {
            text: `It tastes of fat, smoke and pine. You watch how they hang it over the fire and
                   remember. **New recipe: Smoked Whale.**`,
            effect: { recipe: 'smoked_whale' },
            go: 'w_camp_fire'
          },
          failure: {
            text: 'Chewy, smoky, strangely good. You are too busy chewing to pay attention.',
            go: 'w_camp_fire'
          } },

        { id: 'gather_camp',
          title: 'Go out hunting and foraging with the hunters',
          gather: { place: 'camp', skill: 'survival' },
          found: 'You come back with frost in your eyebrows and a full bag.',
          nothing: 'The plain is empty and white and laughs at you.',
          closed: 'The hunters go out without you for now' },

        { id: 'trade-stories',
          title: 'Trade stories for a hunting trick',
          time: 1,
          check: { skill: 'persuasion', level: 3 },
          success: {
            text: `They teach you to read wind on snow, and how they tie their snares. You feel
                   **Inspired**. **New recipe: Hunter's Snare.**`,
            effect: { condition: 'inspired', recipe: 'hunters_snare' },
            go: 'w_camp_fire'
          },
          failure: { text: 'They listen politely and teach you nothing.', go: 'w_camp_fire' } },

        { id: 'ask-binding-wounds',
          title: 'Ask the hunters how they bind their wounds',
          show: 'not recipe.resin_bandage',
          need: 'rep.rimeborn >= 1',
          needText: 'Only for friends of the Rimeborn',
          time: 1,
          text: `An old hunter cuts a strip of hide, warms a lump of pine resin in the fire, chews
                 a frostcap leaf and paints it all on. "Sticks, keeps the cold out, and the wound
                 closes." She binds your hand with it to show you. **New recipe: Resin Bandage.**`,
          effect: { recipe: 'resin_bandage' },
          xp: 1,
          go: 'w_camp_fire' },

        { id: 'visit-w-camp-bowyer',
          title: 'Visit Old Hakon, the bowyer',
          badge: '@learn',
          show: 'flag.craft_open',
          go: 'w_camp_bowyer' },

        { id: 'back-to-camp',
          title: 'Back to the camp',
          go: 'w_camp' }
      ]
    },

    // A master of leatherwork (1 January): crowns for ordinary lessons, a favour for the finest.
    w_camp_bowyer: {
      title: `Old Hakon's Lean-to`,
      art: { if: 'picture.scene_hakon_bowyer', art: 'scene_hakon_bowyer', else: 'scene_hvitmark' },
      text: `Old Hakon works under a lean-to of hides behind the hunters' fire. Bows hang from the
             poles, half finished, waiting for the right day. He does not look up. "Sit. Watch. Pay
             if you want to learn faster."`,
      choices: [
        { id: 'learn-rangers-bracer',
          title: `Learn Ranger's Bracer ({price} crowns)`,
          show: 'not recipe.rangers_bracer',
          price: 55,
          need: 'craft.leatherwork >= 4',
          needText: { if: 'craft.leatherwork < 4', text: 'Come back when your hands know leather', else: `Needs {price} crowns` },
          text: `A strip of leather for your arm. He burns a mark into it so you remember whose it was. **New recipe: Ranger's Bracer.**`,
          effect: { recipe: 'rangers_bracer' },
          xp: 1,
          go: 'w_camp_bowyer' },

        { id: 'learn-snowshoes',
          title: 'Learn Snowshoes ({price} crowns)',
          show: 'not recipe.snowshoes',
          price: 80,
          need: 'craft.leatherwork >= 7',
          needText: { if: 'craft.leatherwork < 7', text: 'Come back when your hands know leather', else: `Needs {price} crowns` },
          text: `Bent wood, sinew and leather. He makes you walk in them round the fire until the children laugh. **New recipe: Snowshoes.**`,
          effect: { recipe: 'snowshoes' },
          xp: 1,
          go: 'w_camp_bowyer' },

        { id: 'learn-hard-leather',
          title: 'Learn Hard Leather ({price} crowns)',
          show: 'not recipe.hard_leather',
          price: 70,
          need: 'craft.leatherwork >= 7',
          needText: { if: 'craft.leatherwork < 7', text: 'Come back when your hands know leather', else: `Needs {price} crowns` },
          text: `Leather boiled in fat until it is nearly wood. It smells terrible and lasts for ever. **New recipe: Hard Leather.**`,
          effect: { recipe: 'hard_leather' },
          xp: 1,
          go: 'w_camp_bowyer' },

        { id: 'earn-masterwork-bow',
          title: 'Bring him two wolf pelts and a bowstring',
          show: 'not recipe.masterwork_bow',
          need: 'craft.leatherwork >= 15 and material.wolf_pelt >= 2 and material.bowstring >= 1',
          needText: { if: 'craft.leatherwork < 15', text: 'Come back when your hands know leather', else: `Bring him two wolf pelts and a bowstring` },
          text: `He feels the pelts, pulls the string, and for the first time he looks at you. Then he shows you the bow he has never sold. **New recipe: Masterwork Bow.**`,
          effect: { material: { wolf_pelt: -2, bowstring: -1 }, recipe: 'masterwork_bow' },
          xp: 3,
          go: 'w_camp_bowyer' },

        { id: 'ask-what-else',
          title: 'Ask what else Old Hakon could teach you',
          once: 'w_camp_bowyer_asked',
          text: `"Some things cannot be bought," Old Hakon says, and tells you about one of them. **A rumour in your Recipe Book.**`,
          effect: { rumour: 'masterwork_bow' },
          go: 'w_camp_bowyer' },

        { id: 'back',
          title: 'Back',
          go: 'w_camp_fire' }
      ]
    }

  }
});
