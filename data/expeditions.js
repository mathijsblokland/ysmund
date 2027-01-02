// Search parties (phase C2). See "Search parties" in the roadmap.
// You send crew out from a town to a ruin, a wreck or a deep mine. They are gone for some days.
// When you are back in that town after they return, they report: materials (some only found here),
// crowns, and the first good search finds something unique: a recipe, a clue, a keepsake.
// A site has only so much to give: after `finds` good searches it is picked clean for `regrow` days.
(function () {
  window.EXPED = {
    sites: {
      skerry_point: { from: 'ysmund', days: 2, skill: 'survival', roles: ['scout', 'guard'], dc: 4, danger: 1,   // a wreckers' tower: who lured the ships?
        common: ['salt', 'kelp', 'whale_oil', 'cod'], rare: ['pearl', 'sea_glass'], gold: [4, 12],
        known: S => !!S.flags.spire_done, unique: 'skerry_point' },
      seventh_shaft: { from: 'greyhold', days: 2, skill: 'arms', roles: ['guard', 'gatherer'], dc: 5, danger: 2,
        common: ['iron_ore', 'coal', 'coal', 'iron_ore'], rare: ['silver', 'frost_crystal', 'quicksilver'], gold: [2, 8],
        known: S => !!(S.visited || {}).greyhold, unique: 'seventh_shaft' },
      ice_barrows: { from: 'camp', days: 1, skill: 'survival', roles: ['scout', 'gatherer'], dc: 4, danger: 1,
        common: ['hide', 'snowberries', 'pine_resin', 'frostcap', 'bone'], rare: ['frost_crystal', 'ice_bear_pelt'], gold: [0, 4],
        known: S => (S.rep.rimeborn || 0) >= 1, unique: 'ice_barrows' },
      salt_shoals: { from: 'saltmere', days: 1, skill: 'survival', roles: ['scout', 'trader'], dc: 3, danger: 0,
        common: ['salt', 'kelp', 'spices', 'wine'], rare: ['pearl', 'gold_leaf'], gold: [6, 16],
        known: S => !!(S.visited || {}).saltmere, unique: 'salt_shoals' }
    },
    finds: 3, regrow: 10,      // good searches per site, then days until it has something again
    great: 2,                  // a result this far over the difficulty is a great find
    roleBonus: 1,              // when someone in the party has a role that suits the site
    extraHand: 1,              // each extra member after the first
    mood: { back: 1, failed: -2 }
  };
})();
