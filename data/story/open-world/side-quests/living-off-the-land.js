// LIVING OFF THE LAND
// The first time you choose "Cook and craft" somebody shows you how it works. After that it opens
// your cooking and crafting at once.

STORY({
  id: 'living-off-the-land',

  // ---------- The task in the journal ----------
  quest: {
    id: 'q_craft',
    title: 'Living off the Land',
    type: 'Side quest',
    where: 'Anywhere in the Rimewild',
    glyph: 'L', colour: '#8FB56A',
    text: {
      if: 'quest.q_craft is done',
      text: 'You can feed yourself now, and more. The road feels shorter.',
      else: 'Learn to live off the land: gather, cook, eat what you made, and learn something new.'
    },
    steps: [
      { text: 'Gather something (fish, hunt, dig or forage in a town)',
        done: 'flag.craft_gathered' },
      { text: 'Cook a meal at a campfire (Cook and craft)', done: 'flag.craft_cooked' },
      { text: 'Eat what you cooked (Hero → Pack)', done: 'flag.craft_ate' },
      { text: 'Learn a new recipe', done: 'flag.craft_learned' }
    ],
    choices: [],
    reward: `10 crowns · a hunter's snare`,
    finish: {
      effect: { gold: 10, item: 'hunters_snare', xp: 3 },
      text: `Quest done: Living off the Land. +10 crowns, +1 Hunter's Snare.`
    }
  },

  // ---------- Choices that stand in more than one scene ----------
  shared: { cook: [
    { id: 'cook',
      title: 'Cook and craft',
      show: 'flag.craft_open',
      go: '@craft' },

    { id: 'cook-first-time',
      title: 'Cook and craft',
      show: 'not flag.craft_open',
      starts: 'q_craft', badge: '@craft',
      go: 'w_craft_intro' }
  ] },

  // ---------- Where the story starts and comes back: additions to other scenes ----------
  addTo: {
    w_ysmund: { before: 'market', choices: [ { use: 'cook' } ] },
    w_camp: { before: 'market', choices: [ { use: 'cook' } ] },
    w_greyhold: { before: 'market', choices: [ { use: 'cook' } ] },
    w_saltmere: { before: 'market', choices: [ { use: 'cook' } ] }
  },

  // ---------- The scenes ----------
  scenes: {

    w_craft_intro: {
      title: 'Living off the Land',
      art: '@town',
      enter: {
        if: 'not flag.craft_open',
        recipe: 'fish_stew',
        flag: 'craft_open',
        quest: { q_craft: 'active' },
        material: { salt: 1, cod: 2 }
      },
      text: [
        { first: [
            { if: 'place is camp',
              text: `A young hunter called Aslak drops down beside your fire and looks at your
                     empty pot with pity. "Southerners. You carry gold and starve. Listen."` },
            { if: 'place is greyhold',
              text: `The smith wipes her hands and squats next to you, her scales still warm from
                     the forge. "Everything up here is made, not bought. Pay attention, I say it
                     once."` },
            { if: 'place is saltmere',
              text: `An old herb-seller from the market settles next to you with a sigh and a
                     basket of leaves. "Dearie, you look like someone who buys their soup. Let me
                     fix that."` },
            { if: 'place is ruin',
              text: `You sit down on the cliff, alone with the wind, and go through your pack.
                     Nobody to teach you here, but you remember what the old folk always said.` },
            `Greta comes out of the Kettle with a pot under her arm and sits down next to you. "You
             eat like a sparrow and you cook like a Watchman. Let me show you something."`
          ] },
        `"What you need comes from the land, not the market. Fish, hunt, dig, pick berries. Keep it
         on your cart, dry and out of the wind. Then you cook it, brew it, forge it. And when you
         don't know how, you try things until something works."`,
        '**Cooking and crafting are open.**',
        { list: [
            `**Gather** in every town: at the harbour, the hunters' fire, the mine or the salt
             flats (half a day, three tries a week at each place), and find things on the road
             while you travel. Markets sell loose **Supplies** too.`,
            'Materials go in the **supplies** on your cart: Hero → Caravan.',
            `**Cook and craft** at a station: a campfire anywhere, a forge, a workbench, an alchemy
             table, a runestone.`,
            `Learn **recipes** from people, by tasting food, by buying them, by taking things
             apart, by finding them, or by **experimenting**.`
          ] },
        `You get a recipe to start with, a pinch of salt and two cod: just enough for a stew. **New
         quest: Living off the Land.**`
      ],
      choices: [
        { id: 'open',
          title: 'Open Cook & Craft',
          badge: '@craft',
          go: '@craft' },

        { id: 'later',
          title: 'Later',
          go: '@town' }
      ]
    }
  }
});
