// The games at the inns: a drinking contest in Ysmund, Goblin's Eye in Greyhold, Dragon's Dice in Saltmere and arm
// wrestling at Hvitmark. Here stand the texts and the choices. What the words game. and drink. mean, and what
// happens at do:, stands in js/tavern.js; stakes, rivals and what a game pays stand in data/tavern.js.
STORY({
  id: 'inn-games',
  title: 'Games at the Inns',

  names: {
    house_rules: { if: 'game.open',
      text: `Game {game.number} of {game.most} today. The stake doubles every game, and so does your rival's grin. After
             today the table is closed to you for a week.`,
      else: 'The table is closed to you until day {game.closed_until}.' },
    how_drunk: { first: [ { if: 'drink.mugs >= 4', text: 'seeing two of everything' }, { if: 'drink.mugs is 3', text: 'drunk' },
      { if: 'drink.mugs is 2', text: 'tipsy' }, 'warm in the face' ] },
    your_bet: { first: [ { if: 'game.bet is low', text: 'low (2 to 6)' }, { if: 'game.bet is high', text: 'high (8 to 12)' },
      { if: 'game.bet is seven', text: 'exactly seven' }, 'doubles' ] },
    winning_bet: { first: [ { if: 'game.bet is low', text: 'Low (2 to 6)' }, { if: 'game.bet is high', text: 'High (8 to 12)' },
      { if: 'game.bet is seven', text: 'Exactly seven' }, 'Doubles' ] }
  },

  addTo: {
    w_ys_kettle: [ { id: 'join-drinking-contest', title: 'Join the drinking contest', go: 'w_drink' } ],
    w_gh_inn: [ { id: 'play-goblins-eye', title: "Play Goblin's Eye at the back", go: 'w_eye' } ],
    w_sm_tavern: [ { id: 'play-dragons-dice', title: "Sit down at the Dragon's Dice table", go: 'w_dice' } ],
    w_camp_fire: [ { id: 'arm-wrestle-hunter', title: 'Arm-wrestle a hunter', go: 'w_arm' } ]
  },

  scenes: {
    // ==================== The drinking contest (the Frozen Kettle, Ysmund) ====================
    w_drink: {
      title: 'A Drinking Contest',
      art: 'scene_drinking_contest',
      text: [
        `Greta bangs a jug of cloudberry ale on the long table. "House rules. A mug each, round after round, and the first one
         who cannot finish pays." Somebody has already started a tally on the wall.`,
        `*Each round is a Survival test, and each round is harder than the last. Win and you take both stakes. Every game
         leaves you further gone, whoever wins; nobody has ever walked away from a third one in a straight line.*`,
        '*{house_rules}*'
      ],
      choices: [
        { id: 'put-down-stake',
          title: 'Put down {price} crowns',
          price: 'game.stake', repeat: true,
          need: 'game.open',
          needText: { if: 'game.open', text: 'Needs {price} crowns', else: 'Greta has seen enough of you for this week' },
          effect: { do: 'sit-down drink' },
          go: 'w_drink_round' },

        { id: 'not-tonight', title: 'Not tonight', go: 'w_ys_kettle' }
      ]
    },

    w_drink_round: {
      title: 'The Contest',
      art: 'scene_drinking_contest',
      text: { if: 'drink.on', text: [
        [ { if: 'drink.mugs >= 1', text: 'You are {how_drunk}.', else: 'The first mugs come foaming across the table.' },
          { if: 'drink.round >= 1', text: '{drink.rival} wipes their mouth and grins at you.',
            else: 'Across from you sits {drink.rival}, who has done this before.' } ],
        '*At stake: {drink.pot} crowns.*'
      ] },
      choices: [
        { id: 'drink',
          title: 'Drink',
          show: 'drink.on', repeat: true,
          check: { skill: 'survival', level: 'drink.level', bonus: { if: 'race is rimeborn', add: 1 } },   // the Rimeborn are raised on cloudberry spirit
          success: {
            text: { if: 'drink.on', text: 'Down in one. {drink.rival} drinks theirs too, and slams the mug down.',
              else: 'Down in one. {drink.rival} lifts the mug, stops halfway, and pushes it away. The room roars.' },
            effect: { do: 'empty-the-mug' },
            go: { if: 'drink.on', go: 'w_drink_round', else: 'w_drink_end' }
          },
          failure: {
            text: 'Halfway down the mug, your stomach says no. You put it down. The room roars, but not for you.',
            effect: { do: 'put-the-mug-down' },
            go: 'w_drink_end'
          } },

        { id: 'give-up',
          title: 'Give up while you can still stand',
          show: 'drink.on and drink.round >= 1',
          effect: { do: 'give-up' },
          go: 'w_drink_end' },

        { id: 'back-to-bar', title: 'Back to the bar', show: 'not drink.on', go: 'w_ys_kettle' }
      ]
    },

    w_drink_end: {
      title: 'The Tally',
      art: 'scene_drinking_contest',
      text: { if: 'drink.over', text: [
        { if: 'drink.won',
          text: `{drink.rival} raises a shaky hand in defeat. The table cheers and the coins slide your way.
                 **+{drink.pot} crowns.**`,
          else: '{drink.rival} collects the coins and buys the next round with them. **−{drink.paid} crowns.**' },
        { first: [
          { if: 'drink.games is 1', text: 'The lamps have soft edges. **You are tipsy.**' },
          { if: 'drink.games is 2', text: `There are two of Greta, and both of them are looking at you. **You are drunk: −1 on
                 every check, until tomorrow evening.**` },
          `That was the last one. The room is turning, slowly, like a ship at anchor. Now you only have to stand up.` ] }
      ] },
      choices: [
        { id: 'double-stake',
          title: 'Double the stake ({game.stake} crowns)',
          badge: '@game',
          show: 'game.open', repeat: true,
          need: 'gold >= game.stake', needText: 'Needs {game.stake} crowns',
          go: 'w_drink' },

        { id: 'stand-up',
          title: 'Try to stand up',
          show: 'drink.last and not drink.stood', repeat: true,
          check: { skill: 'survival', level: 4, bonus: { if: 'race is rimeborn', add: 1 } },
          success: {
            text: `You get up. The floor argues, but you win. Greta watches you walk to the bar in something that is nearly a
                   line. **You stay awake, but you will be drunk for two days: −1 on every check.**`,
            effect: { do: ['stand-up', 'leave-the-table'], condition: { drunk: 2 } },
            go: 'w_ys_kettle'
          },
          failure: {
            text: 'The table tilts. The floor comes up to meet you, quite gently.',
            effect: { do: 'black-out' },
            go: 'w_drink_out'
          } },

        { id: 'back-to-bar',
          title: 'Back to the bar',
          show: 'not drink.over or not drink.last or drink.stood',
          effect: { do: 'leave-the-table' },
          go: 'w_ys_kettle' }
      ]
    },

    // You blacked out: the screen goes black, a picture fills the whole page, and you wake up in the morning.
    w_drink_out: {
      title: 'Darkness',
      art: 'scene_drinking_contest',
      dark: 'scene_blackout',
      text: ['…'],
      choices: [ { id: 'wake-up', title: 'Wake up', go: 'w_drink_morning' } ]
    },

    w_drink_morning: {
      title: 'The Morning After',
      art: 'scene_frozen_kettle',
      enter: { do: 'leave-the-table' },
      text: [
        `You wake up on a bench by the cold hearth with somebody's coat over you. Greta puts a cup of something black and
         bitter in front of you. "{drink.mugs} mugs," she says. "People will talk about it. Not kindly." **Hangover, today and
         tomorrow: −1 on every check.**`
      ],
      choices: [ { id: 'get-up', title: 'Get up, slowly', go: 'w_ys_kettle' } ]
    },

    // ==================== Goblin's Eye (the Lamp and Pick, Greyhold) ====================
    w_eye: {
      title: "Goblin's Eye",
      art: 'scene_goblins_eye',
      text: [
        `In the back room a stump hangs on the rock wall, painted with three rings and a small red eye. "Three throws each,"
         says the miner who keeps score. "Knives or axes, your choice. Aim where you dare."`,
        `*Each throw is a test with your best of Arms and Stealth. The outer ring is worth 1, the inner ring 2, the eye 4. Most
         points wins both stakes; hit the eye twice and win three times your stake.*`,
        '*{house_rules}*'
      ],
      choices: [
        { id: 'put-down-stake',
          title: 'Put down {price} crowns',
          price: 'game.stake', repeat: true,
          need: 'game.open',
          needText: { if: 'game.open', text: 'Needs {price} crowns', else: 'The board is taken for the rest of the week' },
          effect: { do: 'sit-down eye' },
          go: 'w_eye_throw' },

        { id: 'not-tonight', title: 'Not tonight', go: 'w_gh_inn' }
      ]
    },

    w_eye_throw: {
      title: "Goblin's Eye",
      art: 'scene_goblins_eye',
      text: { if: 'game.on', text: [
        [ 'Throw {game.throw} of {game.throws}.',
          { if: 'game.throw >= 2', text: 'You have {game.points}, {game.rival} has {game.rival_points}.',
            else: '{game.rival} spits on their hands and nods at you.' } ],
        '*At stake: {game.pot} crowns.*'
      ] },
      choices: [
        { id: 'aim-outer-ring',
          title: 'Aim for the outer ring (worth 1)',
          show: 'game.on', repeat: true,
          check: { skill: 'game.throw_with', level: 3, bonus: { if: 'class is ranger', add: 1 } },
          success: {
            text: `Thunk. Your blade sits in the outer ring. **+1.** {game.rival} has {game.rival_points}, you have {game.points}.`,
            effect: { do: 'hit outer' },
            go: { if: 'game.on', go: 'w_eye_throw', else: 'w_game_end' }
          },
          failure: {
            text: `Your blade bounces off the stump and clatters across the floor. {game.rival} has {game.rival_points}, you have
                   {game.points}.`,
            effect: { do: 'miss' },
            go: { if: 'game.on', go: 'w_eye_throw', else: 'w_game_end' }
          } },

        { id: 'aim-inner-ring',
          title: 'Aim for the inner ring (worth 2)',
          show: 'game.on', repeat: true,
          check: { skill: 'game.throw_with', level: 5, bonus: { if: 'class is ranger', add: 1 } },
          success: {
            text: `Thunk. Your blade sits in the inner ring. **+2.** {game.rival} has {game.rival_points}, you have {game.points}.`,
            effect: { do: 'hit inner' },
            go: { if: 'game.on', go: 'w_eye_throw', else: 'w_game_end' }
          },
          failure: {
            text: `Your blade bounces off the stump and clatters across the floor. {game.rival} has {game.rival_points}, you have
                   {game.points}.`,
            effect: { do: 'miss' },
            go: { if: 'game.on', go: 'w_eye_throw', else: 'w_game_end' }
          } },

        // The eye is never made easier (noReach).
        { id: 'aim-goblins-eye',
          title: "Aim for the goblin's eye (worth 4)",
          show: 'game.on', repeat: true, noReach: true,
          check: { skill: 'game.throw_with', level: 7, bonus: { if: 'class is ranger', add: 1 } },
          success: {
            text: `Thunk. Your blade sits in the goblin's eye. **+4.** {game.rival} has {game.rival_points}, you have {game.points}.`,
            effect: { do: 'hit eye' },
            go: { if: 'game.on', go: 'w_eye_throw', else: 'w_game_end' }
          },
          failure: {
            text: `Your blade bounces off the stump and clatters across the floor. {game.rival} has {game.rival_points}, you have
                   {game.points}.`,
            effect: { do: 'miss' },
            go: { if: 'game.on', go: 'w_eye_throw', else: 'w_game_end' }
          } },

        { id: 'back-to-bar', title: 'Back to the bar', show: 'not game.on', go: 'w_gh_inn' }
      ]
    },

    // ==================== Dragon's Dice (the Striped Sail, Saltmere) ====================
    w_dice: {
      title: "Dragon's Dice",
      art: 'scene_dragons_dice',
      text: [
        `A Felari dealer rolls two bone dice across a table worn smooth by elbows. "Low, high, seven or doubles," she purrs.
         "Low and high pay double. Seven pays four times. Doubles, five."`,
        `*After the first die lands you may try to read the second (Lore) and change your bet. A changed bet on low or high pays
         one and a half times, not double. A loaded die (Deceit) wins for sure and pays double, once an evening, if nobody
         sees.*`,
        '*{house_rules}*'
      ],
      choices: [
        { id: 'put-down-stake',
          title: 'Put down {price} crowns',
          price: 'game.stake', repeat: true,
          need: 'game.open',
          needText: { if: 'game.open', text: 'Needs {price} crowns', else: 'The dealer has closed the table for you this week' },
          effect: { do: 'sit-down dice' },
          go: 'w_dice_bet' },

        { id: 'not-tonight', title: 'Not tonight', go: 'w_sm_tavern' }
      ]
    },

    w_dice_bet: {
      title: "Dragon's Dice",
      art: 'scene_dragons_dice',
      text: { if: 'game.on', text: ['Your {game.paid} crowns lie on the table. "Your bet?"'] },
      choices: [
        { id: 'bet-low', title: 'Bet on low (2 to 6)', show: 'game.on', effect: { do: 'bet low' }, go: 'w_dice_first' },
        { id: 'bet-high', title: 'Bet on high (8 to 12)', show: 'game.on', effect: { do: 'bet high' }, go: 'w_dice_first' },
        { id: 'bet-seven', title: 'Bet on exactly seven', show: 'game.on', effect: { do: 'bet seven' }, go: 'w_dice_first' },
        { id: 'bet-doubles', title: 'Bet on doubles', show: 'game.on', effect: { do: 'bet doubles' }, go: 'w_dice_first' },

        { id: 'loaded-die',
          title: 'Swap in a loaded die',
          show: 'game.on and not game.cheated_today', repeat: true,
          check: { skill: 'deceit', level: 4 },
          success: {
            text: 'Your hand passes over the table. Nobody blinks. The dice come up seven, of course.',
            effect: { do: 'loaded-die' },
            go: 'w_game_end'
          },
          failure: {
            text: `The dealer catches your wrist. "Not at my table." **Your stake is gone, and Saltmere will hear of it.**`,
            effect: { rep: { merchants: -1 }, do: 'caught-cheating' },
            go: 'w_game_end'
          } },

        { id: 'back-to-bar', title: 'Back to the bar', show: 'not game.on', go: 'w_sm_tavern' }
      ]
    },

    w_dice_first: {
      title: "Dragon's Dice",
      art: 'scene_dragons_dice',
      text: { if: 'game.on', text: [
        'The first die stops on **{game.first_die}**. The second is still spinning. Your bet: {your_bet}.'
      ] },
      choices: [
        { id: 'let-it-roll', title: 'Let it roll', show: 'game.on', effect: { do: 'roll' }, go: 'w_game_end' },

        { id: 'read-the-spin',
          title: 'Read the spin and change your bet',
          show: 'game.on and not game.read', repeat: true,
          check: { skill: 'lore', level: 3 },
          success: { text: 'You see how it wobbles. There is still time.', effect: { do: 'read-the-spin' }, go: 'w_dice_change' },
          failure: { text: 'It is just a spinning die.', effect: { do: ['read-the-spin', 'roll'] }, go: 'w_game_end' } },

        { id: 'back-to-bar', title: 'Back to the bar', show: 'not game.on', go: 'w_sm_tavern' }
      ]
    },

    w_dice_change: {
      title: "Dragon's Dice",
      art: 'scene_dragons_dice',
      text: { if: 'game.on', text: ['The first die shows **{game.first_die}**. Quick: what now?'] },
      choices: [
        { id: 'change-low', title: 'Change to low (2 to 6)', show: 'game.on', effect: { do: 'change low' }, go: 'w_game_end' },
        { id: 'change-high', title: 'Change to high (8 to 12)', show: 'game.on', effect: { do: 'change high' }, go: 'w_game_end' },
        { id: 'change-seven', title: 'Change to exactly seven', show: 'game.on', effect: { do: 'change seven' }, go: 'w_game_end' },
        { id: 'change-doubles', title: 'Change to doubles', show: 'game.on', effect: { do: 'change doubles' }, go: 'w_game_end' },
        { id: 'back-to-bar', title: 'Back to the bar', show: 'not game.on', go: 'w_sm_tavern' }
      ]
    },

    // ==================== Arm wrestling (the hunters' fire, Hvitmark) ====================
    w_arm: {
      title: 'Arm Wrestling',
      art: 'scene_arm_wrestling',
      text: [
        'A sawn log by the fire serves as a table. The hunters make room, and somebody is already taking bets.',
        `*Best of three rounds, each an Arms test against your rival's grip. The higher the stake, the stronger the arm across
         from you.*`,
        '*{house_rules}*'
      ],
      choices: [
        { id: 'put-down-stake',
          title: 'Put down {price} crowns',
          price: 'game.stake', repeat: true,
          need: 'game.open',
          needText: { if: 'game.open', text: 'Needs {price} crowns', else: 'Nobody here will wrestle you again this week' },
          effect: { do: 'sit-down arm' },
          go: 'w_arm_round' },

        { id: 'not-tonight', title: 'Not tonight', go: 'w_camp_fire' }
      ]
    },

    w_arm_round: {
      title: 'Arm Wrestling',
      art: 'scene_arm_wrestling',
      text: { if: 'game.on', text: [
        [ { if: 'game.round >= 2', text: 'Round {game.round}. It is {game.you}–{game.them}.',
            else: '{game.rival} sits down across the log and holds out a hand.' },
          { if: 'game.grip < 0', text: 'Their grip feels unsure.' },
          { if: 'game.grip > 0', text: 'They are angry now, and it shows in their grip.' } ],
        '*At stake: {game.pot} crowns.*'
      ] },
      choices: [
        { id: 'wrestle',
          title: 'Wrestle',
          show: 'game.on', repeat: true,
          check: { skill: 'arms', level: 'game.grip_level', bonus: { if: 'race is drakkin', add: 1 } },
          success: {
            text: "With a grunt you bend {game.rival}'s arm to the log. **{game.you}–{game.them}.**",
            effect: { do: 'arm won' },
            go: { if: 'game.on', go: 'w_arm_round', else: 'w_game_end' }
          },
          failure: {
            text: "{game.rival}'s arm is like a tree root. Your knuckles hit the log. **{game.you}–{game.them}.**",
            effect: { do: 'arm lost' },
            go: { if: 'game.on', go: 'w_arm_round', else: 'w_game_end' }
          } },

        { id: 'stare-them-down',
          title: 'Stare them down first',
          show: 'game.on and not game.stared', repeat: true,
          check: { skill: 'intimidation', level: 3 },
          success: {
            text: '{game.rival} looks away first. **Their grip is weaker for the rest of the match.**',
            effect: { do: 'stare won' },
            go: 'w_arm_round'
          },
          failure: {
            text: '{game.rival} grins. "Is that all?" **Their grip is stronger for the rest of the match.**',
            effect: { do: 'stare lost' },
            go: 'w_arm_round'
          } },

        { id: 'back-to-fire', title: 'Back to the fire', show: 'not game.on', go: 'w_camp_fire' }
      ]
    },

    // ==================== The end of Goblin's Eye, Dragon's Dice and arm wrestling ====================
    w_game_end: {
      title: 'The Tally',
      art: { first: [ { if: 'game.name is dice', art: 'scene_dragons_dice' }, { if: 'game.name is arm', art: 'scene_arm_wrestling' }, 'scene_goblins_eye' ] },
      text: { if: 'game.over', text: [ [
        // Goblin's Eye
        { if: 'game.name is eye', text: { first: [
          { if: 'game.how is jackpot', text: 'Two in the eye! The room goes quiet, then wild. The jackpot is yours.' },
          { if: 'game.how is won', text: '{game.rival} shrugs and pushes the coins your way.' },
          { if: 'game.how is draw', text: 'A draw. You both take your stake back.' },
          '{game.rival} pulls the knives out of the stump and pockets your coins.' ] } },
        // Dragon's Dice. Say the total and the bet, so a loss is clear: 5 and 5 make 10, which is not low (it is doubles,
        // but that was not the bet).
        { if: 'game.name is dice', text: { first: [
          { if: 'game.how is cheated', text: `A seven, as promised. The dealer pays double and looks at you for a long moment.
                 Better not try that again tonight.` },
          { if: 'game.how is caught', text: 'Thrown out of the game for the week.' },
          { if: 'game.how is won', text: `The dice show **{game.first_die} and {game.second_die}**: {game.total}. {winning_bet}: you
                 win! The dealer pays {game.pays} times your stake.` },
          `The dice show **{game.first_die} and {game.second_die}**: {game.total}. You bet on {your_bet}. The dealer sweeps your
           coins away with a smile.` ] } },
        // Arm wrestling
        { if: 'game.name is arm', text: { if: 'game.how is won',
          text: '{game.rival} laughs and rubs their wrist. "Again some time." The hunters cheer and pay up.',
          else: '{game.rival} raises both fists to the fire. The coins go round the circle to them.' } },
        // What it brought you
        { first: [ { if: 'game.gain > 0', text: '**+{game.gain} crowns.**' }, { if: 'game.gain is 0', text: '**±0 crowns.**' },
          '**−{game.paid} crowns.**' ] }
      ] ] },
      choices: [
        { id: 'double-stake',
          title: 'Double the stake ({game.stake} crowns)',
          badge: '@game',
          show: 'game.open', repeat: true,
          need: 'gold >= game.stake', needText: 'Needs {game.stake} crowns',
          go: { first: [ { if: 'game.name is dice', go: 'w_dice' }, { if: 'game.name is arm', go: 'w_arm' }, 'w_eye' ] } },

        { id: 'back-to-bar',
          title: 'Back to the bar',
          go: { first: [ { if: 'game.name is dice', go: 'w_sm_tavern' }, { if: 'game.name is arm', go: 'w_camp_fire' }, 'w_gh_inn' ] } }
      ]
    }
  }
});
