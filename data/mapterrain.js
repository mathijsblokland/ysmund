// The look of the Rimewild map. js/mapart.js paints it from this data, so the map stays sharp at every zoom
// and nobody has to paint one big map. Places and roads stay in data/world.js; this file is only the land.
// All positions are on the same 390 × 520 sheet as the places (0, 0 is the top left).
(function () {
  window.MAPART = {
    w: 390, h: 520,
    seed: 7,                     // the same seed always gives the same trees, peaks and waves
    // The coast from north to south. The sea (the Frostsea) is to the west of this line, the land to the east.
    coast: [[100, -20], [94, 30], [104, 72], [98, 118], [86, 160], [80, 196], [78, 222], [88, 250], [74, 284],
      [54, 318], [56, 350], [82, 372], [114, 386], [116, 410], [96, 428], [74, 452], [64, 488], [70, 540], [62, 620]],
    // Little islands: centre, size, and a number that shapes the coastline.
    islands: [{ x: 52, y: 92, r: 13, shape: 3 }, { x: 30, y: 170, r: 8, shape: 5 }, { x: 22, y: 410, r: 11, shape: 8 }, { x: 40, y: 468, r: 6, shape: 9 }],
    // Drift ice in the northern sea.
    ice: { x: [0, 92], y: [0, 150], count: 26 },
    // Areas of land, painted as soft washes. kind decides the colour and which little drawings grow there.
    regions: [
      { kind: 'snow', x: 236, y: 92, rx: 150, ry: 92, shape: 21 },       // the white plain of Hvitmark
      { kind: 'forest', x: 168, y: 178, rx: 62, ry: 44, shape: 22 },     // the Icewood
      { kind: 'peaks', x: 326, y: 300, rx: 64, ry: 120, shape: 23 },     // the grey ridge of Greyhold
      { kind: 'marsh', x: 92, y: 322, rx: 46, ry: 34, shape: 24 },       // Murkwater
      { kind: 'south', x: 210, y: 470, rx: 190, ry: 110, shape: 25 }     // the warmer south around Saltmere
    ],
    lakes: [{ x: 206, y: 256, r: 13, shape: 31 }, { x: 262, y: 186, r: 8, shape: 32 }],
    // Names of seas and lands, painted on the map. size in px at zoom 1; turn in degrees.
    labels: [
      { text: 'Frostsea', x: 26, y: 300, size: 17, turn: -82, colour: '#A9C8D8' },
      { text: 'Hvitmark', x: 214, y: 48, size: 18, colour: '#E3EAF0' },
      { text: 'Icewood', x: 146, y: 158, size: 11, colour: '#CFE3D8', near: true },
      { text: 'Murkwater', x: 74, y: 300, size: 11, colour: '#CFE3C8', near: true },
      { text: 'Greyhold Ridge', x: 262, y: 226, size: 11, colour: '#E5D6B4', near: true }
    ],
    // Zoom levels: below roads, only places and names; from roads, town pictures and travel days; from detail, the drawings on the land.
    zoom: { min: 1, max: 3.5, roads: 1.5, detail: 2.2 }
  };
})();
