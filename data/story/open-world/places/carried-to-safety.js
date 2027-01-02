// You lost a fight: somebody finds you and carries you to the inn of the place (from the Drowned Spire: back to Ysmund).
// What it costs you stands in data/rules.js (death): {fall.days} and {fall.rep}.
STORY({
  id: 'carried-to-safety',
  title: 'Carried to Safety',

  names: {
    the_inn: { first: [ { if: 'place is camp', text: "the hunters' fire at Hvitmark" }, { if: 'place is greyhold', text: 'the Lamp and Pick' },
      { if: 'place is saltmere', text: 'the Striped Sail' }, 'the Frozen Kettle' ] }
  },

  scenes: {
    ko: {
      title: 'Carried to Safety',
      art: { first: [ { if: 'place is camp', art: 'scene_hvitmark' }, { if: 'place is greyhold', art: 'scene_greyhold_inn' },
        { if: 'place is saltmere', art: 'scene_saltmere_tavern' }, 'scene_frozen_kettle' ] },
      enter: { do: ['back-from-the-spire', 'knocked-out'], time: 'next morning' },
      text: [
        `Someone finds you in the snow and carries you to {the_inn}. They clean your wounds and sit you by the fire, and by
         morning you can stand again. Nobody asks for money, but everybody talks about it. **Full health, and what the fight did
         to you is gone. −{fall.rep} {patched_by}. And a Brush with Death:** −4 maximum health and −1 on every check for
         {fall.days} days. Nothing cures it but time.`,
        { if: 'fall.market_closed', text: `The people here have had enough of your trouble. **Their market is closed to you**,
           until you make your peace with them.` }
      ],
      choices: [
        { id: 'get-up',
          title: 'Get up',
          go: { first: [ { if: 'place is camp', go: 'w_camp_fire' }, { if: 'place is greyhold', go: 'w_gh_inn' },
            { if: 'place is saltmere', go: 'w_sm_tavern' }, 'w_ys_kettle' ] } }
      ]
    }
  }
});
