// The Rimewild: the map of the open world between the chapters. Only names, texts and numbers; the rules stand in
// js/world-rules.js and js/map.js, and what happens in the places stands in the story files (data/story).
// You travel between places on the map. Travel takes days; things you do in a place take parts of the day
// (time: 1 = one part). A day has a morning, afternoon, evening and night. Choices with day: true are closed at night.
window.WORLD = {
  startKnown: { ysmund: 1, camp: 1, greyhold: 1, saltmere: 1 },
  // Where the open world begins after chapter 1: you set out for Greyhold, so you arrive there, two days later.
  // day: 1 is the last day of chapter 1, so day 3 is two days after it; the count of chapter 1 goes on (js/engine.js enterWorld).
  start: { place: 'greyhold', day: 3, text: 'Two days over the pass. The beacon of Ysmund stays behind you for a long time: a gold spark, then a glow, then only a feeling between your shoulders. On the second evening you sleep in a shepherd\'s hut that smells of sheep. On the third morning you see smoke, a great deal of it, and under the smoke lies <b>Greyhold</b>.' },
  // x, y: position on the map (390 × 400 area). colour: the pin.
  places: {
    ysmund: { name: 'Ysmund', kind: 'Harbour town', hub: 'w_ysmund', x: 92, y: 222, colour: '#E0A040',
      desc: 'Frozen quays, crooked houses and the beacon on its cliff. Home, for now.', goods: ['Whale oil', 'Salted fish'] },
    camp: { name: 'Hvitmark Camp', kind: 'Rimeborn winter camp', hub: 'w_camp', x: 236, y: 96, colour: '#5E9A9B',
      desc: 'Tents of whalebone and hide on the white plain. The clans trade, and watch.', goods: ['Furs', 'Frost crystals', 'Whalebone'] },
    greyhold: { name: 'Greyhold', kind: 'Mining town', hub: 'w_greyhold', x: 318, y: 312, colour: '#B04A34',
      desc: 'Stone houses stacked up a grey mountainside, forges burning day and night.', goods: ['Iron ore', 'Tools'] },
    saltmere: { name: 'Saltmere', kind: 'Southern harbour', hub: 'w_saltmere', x: 128, y: 404, colour: '#8C7BB8',
      desc: 'Colourful merchant houses, striped sails and an abbey full of old star-charts.', goods: ['Wine', 'Spices', 'Cloth'] },
    ruin: { name: 'The Drowned Spire', kind: 'Old ruin', hub: 'w_ruin', x: 54, y: 90, colour: '#5B6E7C',
      desc: 'A half-sunken stone tower on a sea stack, reached only at low tide. Built by the same hands as the beacon?', goods: [],
      rumour: ['q_ruin', 'q_letter'] }   // on the map as a rumour while one of these tasks runs
  },
  cityEvent: 0.2,   // the chance that a town has something for you after you arrive (js/world-rules.js: arrive)
  // The chance of a road event on a journey, by the danger of the road (low, moderate, high), and how much more at night.
  roadEvent: { danger: [0.15, 0.25, 0.4], night: 0.1 },
  // days: travel time. danger: 0 low, 1 moderate, 2 high.
  routes: [
    { a: 'ysmund', b: 'camp', days: 1, danger: 1, deck: 'snow' },
    { a: 'ysmund', b: 'greyhold', days: 2, danger: 2, deck: 'pass' },
    { a: 'ysmund', b: 'saltmere', days: 3, danger: 0, deck: 'coast' },
    { a: 'camp', b: 'greyhold', days: 2, danger: 1, deck: 'snow' },
    { a: 'greyhold', b: 'saltmere', days: 3, danger: 1, deck: 'pass' },
    { a: 'ysmund', b: 'ruin', days: 1, danger: 2 }
  ],
  gather: { perWeek: 3 },   // how often a week you can look for materials at one place (weeks run from day 1, 8, 15...)
  // The main card in the journal when no chapter points the way (stages in a story file); textDone: after chapter 3.
  main: { title: 'The Rimewild', type: 'Between the chapters', glyph: 'R', colour: '#5E9A9B', where: 'The Rimewild coast', text: 'The roads are open.',
    textDone: 'The coast is quiet again, one way or another. Chapter 4 is still being written; until then, the Rimewild is yours.', reward: 'The next chapter is still being written' }
};
