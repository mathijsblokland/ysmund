// THE LOST HUNTERS
// Five hunters went out after the great white bear and did not come back. The grandson of Elder Siv
// is with them.

STORY({
  id: 'lost-hunters',

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_hunt',
    title: 'The Lost Hunters',
    type: 'Side quest',
    where: 'Hvitmark Camp',
    glyph: 'H', colour: '#5E9A9B',
    text: {
      if: 'quest.q_hunt is done',
      text: `You brought Siv's hunters home.`,
      else: 'Five Rimeborn hunters went after the great white bear and never came back.'
    },
    steps: [
      { text: `Follow the hunters' trail from the fire, by day`, done: 'flag.hunters_found' },
      { text: 'Tell Elder Siv', done: 'quest.q_hunt is done' }
    ],
    choices: [],
    reward: '15 crowns · +2 Rimeborn'
  },

  // ---------- Where the story starts and comes back: additions to other scenes ----------
  addTo: {
    w_camp_elder: {
      before: 'ask-about-cloaks',
      choices: [
        { id: 'ask-why-quiet',
          title: 'Ask why the camp is so quiet',
          show: 'quest.q_hunt is not started',
          starts: 'q_hunt',
          text: `"Five hunters went out three days ago, after the great white bear. They should be
                 back. My grandson is with them." Her voice does not shake, but her hands do.
                 "Follow their trail. Bring them home." **New task.**`,
          effect: { quest: { q_hunt: 'active' } },
          xp: 1,
          go: 'w_camp_elder' },

        { id: 'hunters-are-safe',
          title: 'Tell Siv her hunters are safe',
          show: 'quest.q_hunt is active and flag.hunters_found',
          text: `Siv closes her eyes and breathes out for a long time. Then she presses a bone
                 charm into your hand. "From now on, you have a place at our fires." **+15 crowns,
                 +2 Rimeborn.**`,
          effect: { quest: { q_hunt: 'done' }, gold: 15, rep: { rimeborn: 2 } },
          xp: 5,
          go: 'w_camp_elder' }
      ]
    },
    w_camp_fire: {
      before: 'gather_camp',
      choices: [
        { id: 'follow-hunters-trail',
          title: `Follow the missing hunters' trail`,
          show: 'quest.q_hunt is active and not flag.hunters_found',
          day: true, time: 2,
          check: {
            skill: 'survival',
            level: 3,
            bonus: { if: 'race is rimeborn or background is hunter', add: 1 }
          },
          success: {
            text: `The trail is faint, but you keep it. By afternoon you hear shouting from a
                   ravine.`,
            go: 'w_camp_ravine'
          },
          failure: {
            text: `You lose the trail twice and the cold bites deep. You find them in the end, but
                   you are **Frostbitten**.`,
            effect: { condition: 'frostbitten' },
            go: 'w_camp_ravine'
          } }
      ]
    }
  },

  // ---------- Fights ----------
  fights: { ice_bear: {
    enemies: ['ice_bear'],
    win: {
      go: 'w_camp_saved',
      effect: { rep: { rimeborn: 1 } }
    }
  } },

  // ---------- The scenes ----------
  scenes: {

    w_camp_ravine: {
      title: 'The Ravine',
      art: 'scene_icewood',
      text: `Five hunters are trapped on a ledge. Below them, a white bear the size of a cart paces
             back and forth, waiting.`,
      choices: [
        { id: 'fight-the-bear',
          title: 'Fight the bear',
          fight: 'ice_bear' },

        { id: 'scout-leads-bear',
          title: 'Let {crew.scout} lead the bear away',
          crew: 'scout',
          check: { skill: 'survival', level: 4 },
          success: {
            text: `{crew.scout} drags a bloody hide along the ridge and whistles. The bear follows.
                   The hunters climb down.`,
            effect: { flag: 'hunters_found' },
            xp: 3,
            go: 'w_camp_saved'
          },
          failure: {
            text: 'The bear is not fooled for long. It turns back towards you.',
            fight: 'ice_bear'
          } },

        { id: 'roar-at-bear',
          title: 'Make yourself huge and roar',
          check: { skill: 'intimidation', level: 4, bonus: { if: 'race is drakkin', add: 2 } },
          success: {
            text: `The bear stares at you. You stare back. It decides you are not worth it and
                   lumbers away.`,
            effect: { flag: 'hunters_found' },
            xp: 3,
            go: 'w_camp_saved'
          },
          failure: { text: 'The bear is not impressed. It turns towards you.', fight: 'ice_bear' } },

        { id: 'lure-with-your-meat',
          title: 'Lay a trail with the meat from your supplies',
          uses: ['bear_meat', 'venison', 'smoked_cod'], spend: true, instead: 'lure-with-meat',
          text: `Real meat, and plenty of it. The bear follows the trail down the ravine without a
                 look back. The hunters climb down while it eats.`,
          effect: { flag: 'hunters_found' },
          xp: 3,
          go: 'w_camp_saved' },

        { id: 'lure-with-meat',
          title: 'Lure it away with a trail of meat',
          check: { skill: 'survival', level: 4 },
          success: {
            text: `The bear follows the scent down the ravine. The hunters climb down while it
                   eats.`,
            effect: { flag: 'hunters_found' },
            xp: 3,
            go: 'w_camp_saved'
          },
          failure: {
            text: 'The bear ignores the meat and comes for the one holding it: you.',
            fight: 'ice_bear'
          } }
      ]
    },

    w_camp_saved: {
      title: 'Home Before Dark',
      art: 'scene_hvitmark',
      enter: { flag: 'hunters_found' },
      text: `The hunters walk back with you, limping and laughing. The youngest, Siv's grandson,
             will not stop asking where you come from.`,
      choices: [ { id: 'back-to-camp', title: 'Back to the camp', go: 'w_camp' } ]
    }
  }
});
