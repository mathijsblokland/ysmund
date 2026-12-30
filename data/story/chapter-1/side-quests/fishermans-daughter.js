// THE FISHERMAN'S DAUGHTER
// Oskar asks for help in a city event (ysmund-city-events.js). His daughter Ilvi walked off towards the
// Ice Shrine, and she does not want to go home.

STORY({
  id: 'fishermans-daughter',
  chapter: 1,

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_ilvi',
    title: `The Fisherman's Daughter`,
    type: 'Side quest',
    where: 'The harbour · the Ice Shrine',
    glyph: 'I', colour: '#3F7778',
    text: { first: [
      { if: 'quest.q_ilvi is done',
        text: {
          if: 'flag.ilvi_home',
          text: 'Ilvi is home with her father.',
          else: 'Ilvi stays with the Seer, learning the old runes.'
        } },
      { if: 'flag.ilvi_found', text: 'You found Ilvi at the Ice Shrine.' },
      `Oskar the fisherman's daughter Ilvi is missing. She was last seen walking towards the
       Icewood.`
    ] },
    steps: [
      { text: `Find Ilvi. She talked about candles in the ice: look at the Ice Shrine, beyond the
               Icewood`,
        done: 'flag.ilvi_found' },
      { text: 'Decide where Ilvi belongs', done: 'quest.q_ilvi is done' }
    ],
    choices: [
      { if: 'flag.ilvi_home',
        text: 'Brought Ilvi home to her father',
        note: '+ Watch · a blessing' },
      { if: 'flag.ilvi_seer',
        text: 'Let Ilvi stay with the Seer',
        note: 'She learns the old runes' }
    ],
    reward: 'Depends on your choice'
  },

  // ---------- Choices that stand in more than one scene ----------
  shared: {
    talk: [
      { id: 'persuade-ilvi',
        title: 'Persuade Ilvi to come home',
        show: 'quest.q_ilvi is active',
        check: { skill: 'persuasion', level: 3 },
        success: {
          text: `Ilvi sighs the enormous sigh of a ten-year-old. "Fine. But I'm coming back."
                 Ottelien almost smiles. You walk her home, and Oskar weeps into his beard.`,
          effect: {
            quest: { q_ilvi: 'done' },
            flag: 'ilvi_home',
            rep: { watch: 1 },
            gold: 10,
            card: 'blessing'
          },
          xp: 4,
          go: '@town'
        },
        failure: {
          text: `"No!" Ilvi hides behind the Seer. Maybe someone else could talk to her father
                 instead.`,
          go: '@here'
        } },

      { id: 'let-ilvi-stay',
        title: 'Let Ilvi stay, and tell her father yourself',
        show: 'quest.q_ilvi is active',
        text: `Oskar is quiet for a long time. Then: "Her mother saw things too." He gives you a
               dried fish and goes back to his nets. Ilvi will learn runes. One day that may
               matter.`,
        effect: { quest: { q_ilvi: 'done' }, flag: 'ilvi_seer' },
        xp: 4,
        go: '@town' }
    ],
    look: [
      { id: 'look-for-ilvi',
        title: 'Look for Ilvi at the Ice Shrine',
        show: 'quest.q_ilvi is active and (act is 3 or flag.shrine_done)',
        cost: 1, event: 'road',
        go: { if: 'act is 3', go: 'shrine_a3', else: 'icewood' } }
    ]
  },

  // ---------- Where the story starts and comes back: additions to other scenes ----------
  addTo: {
    shrine_a1: {
      text: {
        if: 'quest.q_ilvi is active',
        text: `Beside her, a girl of ten sits cross-legged, drawing runes in the frost with one
               finger. **Ilvi.**`
      },
      choices: [ { use: 'talk' } ],
      enter: { if: 'quest.q_ilvi is active', flag: 'ilvi_found' }
    },
    shrine: {
      text: {
        if: 'quest.q_ilvi is active',
        text: `Beside her, a girl of ten sits cross-legged, drawing runes in the frost with one
               finger. **Ilvi.**`
      },
      choices: [ { use: 'talk' } ],
      enter: { if: 'quest.q_ilvi is active', flag: 'ilvi_found' }
    },
    shrine_a3: {
      text: {
        if: 'quest.q_ilvi is active',
        text: `Beside her, a girl of ten sits cross-legged, drawing runes in the frost with one
               finger. **Ilvi.**`
      },
      at: 'first',
      choices: [ { use: 'talk' } ],
      enter: { if: 'quest.q_ilvi is active', flag: 'ilvi_found' }
    },
    town: { before: 'search-for-sled', choices: [ { use: 'look' } ] },
    square: { at: 'last', choices: [ { use: 'look' } ] },
    aftermath: { before: 'search-for-sled', choices: [ { use: 'look' } ] }
  }
});
