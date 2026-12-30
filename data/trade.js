// Trade in the Rimewild (phase B2).
// Every place makes its own goods and wants others. Prices move: buying pushes a price up, selling pushes it down,
// and both drift back a little every day. Your cart has limited space; each good takes one crate.
// Names and descriptions of goods are in the language file (goods).
(function () {
  window.TRADE = {
    // base: a fair price in crowns. icon: from js/icons.js, shown until the picture img exists (artwork/).
    // opens: the loose material a crate holds, ten of it (caravan.js: crate). Open it into your supplies, or pack ten into one.
    goods: {
      whale_oil: { base: 10, icon: 'lantern', img: 'mat_whale_oil', opens: 'whale_oil' },
      salted_fish: { base: 6, icon: 'fish', img: 'mat_salted_fish' },
      furs: { base: 14, icon: 'hood', img: 'mat_furs' },
      frost_crystals: { base: 24, icon: 'diamondgem', img: 'mat_frost_crystal' },
      whalebone: { base: 9, icon: 'amulet', img: 'mat_whalebone' },
      iron_ore: { base: 7, icon: 'gem', img: 'mat_iron_ore', opens: 'iron_ore' },
      tools: { base: 16, icon: 'hammer', img: 'mat_tools' },
      wine: { base: 12, icon: 'flask', img: 'mat_wine', opens: 'wine' },
      spices: { base: 20, icon: 'leaf', img: 'mat_spices', opens: 'spices' },
      cloth: { base: 11, icon: 'scroll', img: 'mat_cloth' },
      salt: { base: 5, icon: 'drop', img: 'mat_salt', opens: 'salt' }
    },

    // makes: goods you can buy here, with the stock the market keeps. wants: goods that sell well here.
    // faction: whose reputation sets the prices. need: S => true when a good may be sold to you.
    markets: {
      ysmund: { name: 'The Harbour Market', faction: 'quay', makes: { whale_oil: 10, salted_fish: 14 }, wants: ['wine', 'tools', 'cloth', 'iron_ore'] },
      camp: { name: 'The Clan Fires', faction: 'rimeborn', makes: { furs: 8, frost_crystals: 4, whalebone: 8 }, wants: ['tools', 'salt', 'spices'],
        need: { frost_crystals: S => (S.rep.rimeborn || 0) >= 1 } },
      greyhold: { name: 'The Guild Market', faction: 'guild', makes: { iron_ore: 14, tools: 8 }, wants: ['salted_fish', 'furs', 'whale_oil'] },
      saltmere: { name: 'The Salt Exchange', faction: 'merchants', makes: { wine: 10, spices: 6, cloth: 10, salt: 16 }, wants: ['furs', 'whale_oil', 'frost_crystals', 'whalebone'] }
    },

    // Rivals: when trade or a delivery wins you a friend, the rival trusts you a little less (never below Hostile).
    rivals: { quay: 'watch', watch: 'quay', guild: 'rimeborn', rimeborn: 'guild', merchants: 'quay' },
    rivalFloor: -2,

    made: 0.55,         // goods made here cost this much of the base price
    wanted: 1.5,        // goods wanted here fetch this much
    step: 0.06,         // each crate bought or sold moves the price by 6%
    spread: 0.08,       // you buy a little above and sell a little below the middle price
    floor: 0.45, ceiling: 1.9,
    hostile: -3,        // at this reputation a market will not trade with you

    // Market news. Each day a quiet market has a small chance of one of these. factor changes the price of one good.
    eventChance: 0.12,
    events: {
      ysmund: [
        { id: 'harbour_ice', good: 'salted_fish', factor: 1.7, days: 4, text: 'Ice has closed the harbour mouth. No boats, no fish.' },
        { id: 'whale_in', good: 'whale_oil', factor: 0.6, days: 3, text: 'The whalers brought in a giant. Oil runs in the gutters.' },
        { id: 'ys_wedding', good: 'wine', factor: 1.5, days: 3, text: 'The harbourmaster\'s daughter is getting married. Every cask of wine is spoken for.' }
      ],
      camp: [
        { id: 'clan_moot', good: 'tools', factor: 1.6, days: 4, text: 'The clans gather for a moot. They need knives, axes and needles.' },
        { id: 'good_hunt', good: 'furs', factor: 0.65, days: 3, text: 'The hunt went well. Furs are piled high by every tent.' }
      ],
      greyhold: [
        { id: 'pass_closed', good: 'salted_fish', factor: 1.7, days: 4, text: 'Snow has closed the high pass. Food is running short.' },
        { id: 'cave_in', good: 'tools', factor: 1.5, days: 3, text: 'A tunnel collapsed. Every pick and shovel in town is underground.' },
        { id: 'rich_seam', good: 'iron_ore', factor: 0.6, days: 3, text: 'The miners hit a rich seam. Ore is cheap this week.' }
      ],
      saltmere: [
        { id: 'spice_ship', good: 'spices', factor: 0.6, days: 3, text: 'A spice ship from the south came in on the tide.' },
        { id: 'harvest_feast', good: 'wine', factor: 1.4, days: 3, text: 'It is the harvest feast. Saltmere is drinking its own wine.' },
        { id: 'cold_snap', good: 'furs', factor: 1.6, days: 4, text: 'A cold wind from the north. Nobody in Saltmere owns a proper coat.' },
        { id: 'hind_in', good: 'cloth', factor: 0.7, days: 3, req: S => !!(S.quests || {}).q_crown, text: 'The Gilded Hind is in the harbour. The Crown\'s ship brought southern cloth, and the House is selling it cheap.' }
      ]
    },

    // The story changes markets for good (mods), or for as long as a chapter runs. when: S => true while it holds.
    mods: [
      { place: 'saltmere', good: 'frost_crystals', factor: 1.35, when: S => (S.quests || {}).q_crown === 'active' && !S.flags.outcome3, text: 'House Corvane buys every crate of blue crystal it can find, for a ship to the south.' },
      { place: 'saltmere', good: 'frost_crystals', factor: 1.6, when: S => !!S.flags.crown_charter, text: 'The Crown\'s charter: everything blue goes south, and the House pays for it.' },
      { place: 'saltmere', good: 'spices', factor: 0.8, when: S => !!S.flags.crown_charter, text: 'Southern ships come in under the Crown\'s charter. Spices are cheap.' },
      { place: 'ysmund', good: 'whale_oil', factor: 1.25, when: S => !!S.flags.skerry_watch, text: 'The Watch keeps a new lamp on Skerry Point, and it burns whale oil.' },
      { place: 'ysmund', good: 'frost_crystals', factor: 0.75, when: S => !!S.flags.quay_crystal, text: 'Since the Corvane cargo vanished, blue crystal turns up in every back room on the quay.' }
    ],

    // Delivery jobs. A merchant gives you the crates; you are paid when they arrive.
    orders: {
      perDay: 5,        // pay per day of travel
      perCrate: 3,      // and per crate
      lateRep: -1,      // late delivery: reputation with the sender, and half pay
      xp: 2,
      who: {
        ysmund: ['Rurik', 'the fish-wives\' guild', 'a Sunken Quay smuggler'],
        camp: ['Elder Siv', 'a clan trader', 'a young hunter'],
        greyhold: ['Foreman Brann', 'the Guild clerk', 'a Drakkin smith'],
        saltmere: ['Sister Ada', 'a wine merchant', 'the Salt Exchange']
      }
    },

    xpPerProfit: 30     // 1 xp for every 30 crowns of trading profit
  };
})();
