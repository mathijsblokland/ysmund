// Shops: a counter where you buy from a keeper and, where they want it, sell what you carry.
// Each shop gets its own scene (<host>_shop) with the same picture as the place it is in.
// In it, the Buy block (light) shows what the keeper sells; the Sell block (dark, like your Pack)
// shows your Pack, with a price on everything this keeper buys. What you buy goes into your Pack.
//   chapter  the chapter the host scene is in (1 or 'world')
//   host     the scene with the counter; it gets a choice that opens the shop
//   open     the text of that choice
//   title, hello  the title and opening line of the shop scene
//   stock    item: price in crowns
//   buys     true: the keeper buys what you carry: made things (prices in data/crafting.js, sell), and
//            anything a shop sells, for part of its price (gear you bought, too). Not keepsakes.
//   place    whose prices and wishes count when you sell (the open world uses where you are)
(function () {
  window.SHOPS = {
    greta1: { chapter: 1, host: 'kettle', open: 'Buy and sell at the bar', place: 'ysmund',
      title: 'At the Bar', hello: 'Greta wipes the bar in front of you. "Buying or selling? I have no time for both."',
      stock: { healing_draught: 8 }, buys: true },
    jorik: { chapter: 1, host: 'store_a1', open: "Look at Jorik's shelves", leave: 'Back to the store',
      title: "Jorik's Shelves", hello: 'Jorik spreads his hands over the counter. "All honest goods. Mostly honest. Look, look."',
      stock: { healing_draught: 8, smokebomb: 10, firepot: 12 }, buys: false },
    // Once Jorik is in irons (or shipped south after the Beacon), the Watch puts its own corporal behind his counter.
    // Fewer tricks, more of what a guard on the wall needs, and Bodil buys what you carry, as Jorik never did.
    bodil: { chapter: 1, host: 'store_watch', open: "Look at Bodil's shelves", leave: 'Back to the store',
      title: "Bodil's Shelves", hello: 'Corporal Bodil taps the ledger. "Watch prices. Fair, written down, and nothing under the counter."',
      stock: { healing_draught: 8, firepot: 12, antidote: 10, resin_bandage: 6, frost_salve: 11 }, buys: true },
    greta: { chapter: 'world', host: 'w_ys_kettle', open: 'Buy and sell at the bar',
      title: 'At the Bar', hello: 'Greta leans on the bar. "Something for the road? And if you made anything worth eating, I will take it off your hands."',
      // A blueprint Hallvard left behind the bar to pay his tab.
      stock: { healing_draught: 9, bp_cart_harness: 35 }, buys: true },
    lamp_pick: { chapter: 'world', host: 'w_gh_inn', open: 'Buy and sell at the bar',
      title: 'At the Bar', hello: 'The cook of the Lamp and Pick wipes her hands on her apron. "Miners eat like wolves. Got any food? Pies? I pay for pies."',
      // The Guild clerk drinks here, and sells a few blueprints under the counter.
      stock: { healing_draught: 9, firepot: 13, bp_lockpicks: 30 }, buys: true },
    striped_sail: { chapter: 'world', host: 'w_sm_tavern', open: 'Buy and sell at the bar',
      title: 'At the Bar', hello: 'The landlady of the Striped Sail looks you over. "Southern prices, northern customers. Let us see what you have."',
      stock: { healing_draught: 9, antidote: 10 }, buys: true },
    hunters: { chapter: 'world', host: 'w_camp_fire', open: 'Trade with the hunters',
      title: 'By the Fire', hello: 'The hunters make room on a log. Out here, people swap what they have for what they need.',
      stock: { healing_draught: 9, frost_salve: 11, longbow: 50, studded_leather: 35, fur_hat: 12, archers_bracer: 30 }, buys: true },
    // Gear: weapons, armour and the rest, one shop in each town, each with what that town is good at.
    smith: { chapter: 'world', host: 'w_gh_forge', open: "Look at the smith's rack", leave: 'Back to the forge',
      title: "The Smith's Rack", hello: 'The smith puts down her hammer. "Guild steel. Pay what it says, or go and buy rubbish in Saltmere."',
      stock: { steel_sword: 45, war_axe: 75, scale_mail: 90, round_shield: 30, iron_helm: 35, work_gloves: 15, brass_goggles: 18, pestle_mace: 40 }, buys: true },
    outfitter: { chapter: 'world', host: 'w_sm_market', open: "Visit the outfitter's stall", leave: 'Back to the market',
      title: "The Outfitter's Stall", hello: 'A Felari tailor with pins in her mouth waves you closer. "Southern cut, northern cloth. Try anything on."',
      stock: { stiletto: 40, ash_wand: 25, runed_staff: 60, rune_band: 35, warded_robes: 55, dark_hood: 18, soft_boots: 18, vial_bandolier: 45 }, buys: true },
    chandler: { chapter: 'world', host: 'w_ys_harbour', open: "Look in at the ship's chandler", leave: 'Back to the harbour',
      title: "The Ship's Chandler", hello: 'Ropes, lamps and oilcloth hang from every beam. The chandler does not look up. "Sea boots, charms, a blade if you lost yours."',
      stock: { sea_boots: 14, lucky_charm: 15, sword: 15, dagger: 8, leather_armour: 12 }, buys: true }
  };

  // The scene of one shop, and the choice that opens it. A story file calls this for { shop: 'greta1' } (js/story.js).
  window.openShop = (C, id, host, art) => {
    const sh = window.SHOPS[id], shopId = host + '_shop';
    C.scenes[shopId] = { art, title: sh.title, shop: id, text: () => `<p>${sh.hello}</p>`,
      choices: [{ t: sh.leave || 'Leave the bar', go: host }] };
    return { t: sh.open, badge: '@shop', repeat: true, go: shopId };
  };
  // Scenes that are still code.
  for (const id in window.SHOPS) {
    const sh = window.SHOPS[id], C = window.CHAPTERS[sh.chapter], host = C && C.scenes[sh.host]; if (!host) continue;
    host.choices.splice(host.choices.length - 1, 0, window.openShop(C, id, sh.host, host.art));   // before the way out
  }
})();
