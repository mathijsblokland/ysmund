// GREYHOLD
// The mining town: the inn, the mine and the forge.

STORY({
  id: 'town-greyhold',
  title: 'Greyhold',

  // ---------- The scenes ----------
  scenes: {

    w_greyhold: {
      title: 'Greyhold',
      art: 'scene_greyhold',
      town: 'greyhold',
      text: [
        `Greyhold clings to the mountain like a goat. Smoke rises from a hundred chimneys and the
         forges never sleep.`,
        { if: 'night',
          text: `The night shift trudges up to the mine with lanterns. Down in the valley,
                 everything else is dark.`,
          else: 'Carts of grey ore rumble down the steep street.' }
      ],
      choices: [
        { id: 'pick-a-pocket',
          title: `Pick a pocket in the miners' crowd`,
          show: 'background is thief or learned.light_fingers',
          day: true, cooldown: 7, limit: 2, time: 1,
          check: { skill: 'stealth', level: 3, bonus: { if: 'learned.light_fingers', add: 1 } },
          success: {
            text: `A foreman counting his pay in the street. He counts it again later, and wonders. **+6 crowns.**`,
            effect: { gold: 6 },
            go: 'w_greyhold'
          },
          failure: {
            text: `A miner's hand closes round your wrist like a vice. "Guild town," he says, and drags you to the clerk. Your name goes in a book.`,
            effect: { crime: true },
            go: 'w_greyhold'
          } },

        { id: 'to-inn',
          title: 'Go to the Lamp and Pick',
          go: 'w_gh_inn' },

        { id: 'to-mine',
          title: 'Go to the mine',
          go: 'w_gh_mine' },

        { id: 'to-forge',
          title: 'Visit the forge',
          day: true,
          go: 'w_gh_forge' },

        { id: 'send-out-search', service: 'search' },

        { id: 'market',
          title: 'Trade at the Guild market',
          need: 'market.greyhold', needText: 'The Guild no longer trusts you',
          day: true,
          go: '@market' },

        { id: 'storehouse', service: 'store' },

        { id: 'take-the-road',
          title: 'Take the road',
          go: '@map' }
      ]
    },

    w_gh_inn: {
      title: 'The Lamp and Pick',
      art: 'scene_greyhold_inn',
      text: `A low inn that smells of coal dust and onion soup. Miners sleep at the tables between
             shifts.`,
      choices: [
        { id: 'look-for-people', service: 'hire' },

        { id: 'sleep',
          title: 'Take a room {bed_time} ({price} crowns)',
          repeat: true,
          price: 6,
          text: `The bed is hard and the walls shake every time a cart goes by. You sleep anyway.
                 {still_unwell}`,
          effect: { time: 'sleep' },
          go: 'w_gh_inn' },

        { id: 'work-for-a-bed',
          title: 'Carry coal for a bed {bed_time}',
          show: 'gold < 6',
          repeat: true,
          text: `Forty sacks, up from the yard and down to the cellar. The innkeeper counts every
                 one. Then you may sleep. {still_unwell}`,
          effect: { time: 'sleep' },
          go: 'w_gh_inn' },

        { id: 'listen-miners',
          title: 'Listen to the miners',
          time: 1,
          text: `"There's knocking in the old shaft," a miner mutters. "Every night. Three knocks,
                 then nothing. Foreman Brann won't let anyone near it." The others shush him.`,
          effect: { flag: 'heard_knocking' },
          go: 'w_gh_inn' },

        { id: 'eat-miners-pie',
          title: `Eat a miner's pie (4 crowns)`,
          show: 'not recipe.miners_pie',
          need: 'gold >= 4', needText: 'Needs 4 crowns',
          repeat: true,
          check: { skill: 'survival', level: 3 },
          success: {
            text: `Cod, whale fat and something earthy under a crust as thick as a boot. Frostcap,
                   you realise: it keeps for days. **+4 health. New recipe: Miner's Pie.**`,
            effect: { gold: -4, health: 4, recipe: 'miners_pie' },
            go: 'w_gh_inn'
          },
          failure: {
            text: `It is good, and it is gone, and you have no idea how they made it. **+4
                   health.**`,
            effect: { gold: -4, health: 4 },
            go: 'w_gh_inn'
          } },

        { id: 'back-to-street',
          title: 'Back to the street',
          go: 'w_greyhold' }
      ]
    },

    w_gh_mine: {
      title: 'The Mine',
      art: 'scene_greyhold_mine',
      text: `Foreman Brann, a Drakkin with soot in his scales, blocks the entrance to the old shaft
             with his arms crossed.`,
      choices: [
        { id: 'gather_greyhold',
          title: 'Dig through the spoil heaps',
          gather: { place: 'greyhold', skill: 'arms' },
          found: 'The miners throw away more than you would think.',
          nothing: 'Mostly you find rock. Grey rock.',
          closed: 'Your back has had enough of the spoil heaps',
          bonus: { if: 'flag.supper_end is kept', add: 1 } },

        { id: 'back-to-street',
          title: 'Back to the street',
          go: 'w_greyhold' }
      ]
    },

    w_gh_forge: {
      title: 'The Forge',
      art: 'scene_greyhold_forge',
      text: `The smith works with her back to you, hammering a glowing bar. "If you want something
             made, wait. If you want to work, take a hammer."`,
      choices: [
        { id: 'work-bellows',
          title: 'Work the bellows for a day',
          time: 2,
          check: { skill: 'craft', level: 2 },
          success: {
            text: [
              `By evening your arms are on fire and the smith nods at you once. That is a lot, from
               her. **+8 crowns.**`,
              { if: 'flag.spikes_taught',
                text: `She shows you how she makes iron spikes for the ice. **New recipe: Iron
                       Spikes.**` }
            ],
            effect: {
              gold: 8,
              flag: { spikes_taught: { if: 'not recipe.iron_spikes', is: true, else: false } },
              recipe: 'iron_spikes'
            },
            go: 'w_gh_forge'
          },
          failure: {
            text: 'You burn your sleeve and nearly the smith. She sends you away without a coin.',
            go: 'w_gh_forge'
          } },

        { id: 'mend-worn-cart',
          title: 'Have the smith mend your worn cart ({price} crowns)',
          show: 'cart_worn',
          repeat: true, time: 1,
          price: 5,
          text: `She bends an iron band around each wheel without looking up. **Your cart is as
                 good as new.**`,
          effect: { cart: 'repaired' },
          go: 'w_gh_forge' },

        { id: 'repair-cart',
          title: 'Have the smith repair your broken cart ({price} crowns)',
          show: 'cart_damaged',
          repeat: true, time: 1,
          price: 12,
          text: `"This was a cart?" she says. Then she repairs it. **Repaired.**`,
          effect: { cart: 'repaired' },
          go: 'w_gh_forge' },

        { id: 'learn-silver-blade',
          title: 'Ask the smith to teach you a silver blade (70 crowns)',
          show: 'not recipe.silver_blade',
          need: 'gold >= 70 and rep.guild >= 1',
          needText: {
            if: 'rep.guild < 1',
            text: 'Only for friends of the Guild',
            else: 'Needs 70 crowns'
          },
          text: `"Silver on the edge, iron in the heart," the smith says. "The hollowed hate it. Do
                 not ask me how I know." **New recipe: Silver Blade.**`,
          effect: { gold: -70, recipe: 'silver_blade' },
          go: 'w_gh_forge' },

        { id: 'work-guild-shift',
          title: 'Work a shift at the Guild anvil',
          show: 'flag.craft_open and not recipe.tools_crate',
          repeat: true, day: true, cooldown: 1, time: 2,
          text: `Two pigs of ore, a shovel of coal, and the foreman counting every blow. He does not let you near the grips yet. **+3 crowns.**`,
          effect: { gold: 3, flag: { shifts_guild: { add: 1 } } },
          xp: 1,
          go: 'w_gh_forge' },

        { id: 'work-guild-shift-learn',
          title: 'Work a shift at the Guild anvil',
          show: 'flag.craft_open and not recipe.tools_crate and flag.shifts_guild >= 2',
          instead: 'work-guild-shift',
          day: true, time: 2,
          text: `Two pigs of ore, a shovel of coal, resin to glue the grips, and the foreman
                 counting every blow. By evening there is a crate of picks and chisels, and you
                 know how it is done. **+3 crowns. New recipe: a crate of tools.**`,
          effect: { gold: 3, recipe: 'tools_crate' },
          xp: 1,
          go: 'w_gh_forge' },

        { id: 'visit-w-gh-master',
          title: 'Ask the smith what she teaches',
          badge: '@learn',
          show: 'flag.craft_open',
          go: 'w_gh_master' },

        { id: 'back-to-street',
          title: 'Back to the street',
          go: 'w_greyhold' }
      ]
    },

    // A master of smithing (1 January): crowns for ordinary lessons, a favour for the finest.
    w_gh_master: {
      title: `The Smith's Back Room`,
      art: { if: 'picture.scene_smith_back_room', art: 'scene_smith_back_room', else: 'scene_greyhold_forge' },
      text: `Behind the forge is a narrow room with a bench, a window black with soot and a row of
             tools that nobody else may touch. The smith wipes her hands. "I teach what I know to
             those who come back. Crowns for the ordinary things. The rest, you earn." `,
      choices: [
        { id: 'learn-balanced-sword',
          title: 'Learn Balanced Sword ({price} crowns)',
          show: 'not recipe.balanced_sword',
          price: 60,
          need: 'craft.smithing >= 3',
          needText: { if: 'craft.smithing < 3', text: 'Come back when the forge knows your hands better', else: `Needs {price} crowns` },
          text: `She makes you balance a blank on one finger until you feel where a blade wants its weight. **New recipe: Balanced Sword.**`,
          effect: { recipe: 'balanced_sword' },
          xp: 1,
          go: 'w_gh_master' },

        { id: 'learn-steel-bar',
          title: 'Learn Steel Bar ({price} crowns)',
          show: 'not recipe.steel_bar',
          price: 75,
          need: 'craft.smithing >= 5',
          needText: { if: 'craft.smithing < 5', text: 'Come back when the forge knows your hands better', else: `Needs {price} crowns` },
          text: `Iron, folded and folded again in the coal until it rings. She counts the folds under her breath. **New recipe: Steel Bar.**`,
          effect: { recipe: 'steel_bar' },
          xp: 1,
          go: 'w_gh_master' },

        { id: 'learn-hauberk',
          title: 'Learn Hauberk ({price} crowns)',
          show: 'not recipe.hauberk',
          price: 110,
          need: 'craft.smithing >= 8',
          needText: { if: 'craft.smithing < 8', text: 'Come back when the forge knows your hands better', else: `Needs {price} crowns` },
          text: `Ring after ring, riveted shut. By the end your fingers know the pattern without you. **New recipe: Hauberk.**`,
          effect: { recipe: 'hauberk' },
          xp: 1,
          go: 'w_gh_master' },

        { id: 'earn-masters-toolkit',
          title: 'Bring her three steel bars of your own',
          show: 'not recipe.masters_toolkit',
          need: 'craft.smithing >= 15 and material.steel_bar >= 3',
          needText: { if: 'craft.smithing < 15', text: 'Come back when the forge knows your hands better', else: `Bring her three steel bars` },
          text: `She rings each bar against the anvil and listens. Then she opens the drawer under the bench and gives you what is in it: the way to make a toolkit for every trade. **New recipe: Master's Toolkit.**`,
          effect: { material: { steel_bar: -3 }, recipe: 'masters_toolkit' },
          xp: 3,
          go: 'w_gh_master' },

        { id: 'ask-what-else',
          title: 'Ask what else the smith could teach you',
          once: 'w_gh_master_asked',
          text: `"Some things cannot be bought," the smith says, and tells you about one of them. **A rumour in your Recipe Book.**`,
          effect: { rumour: 'masters_toolkit' },
          go: 'w_gh_master' },

        { id: 'back',
          title: 'Back',
          go: 'w_gh_forge' }
      ]
    }

  }
});
