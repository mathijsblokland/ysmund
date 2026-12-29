// The Rimewild: the open world between chapters (phase B1).
// You travel between places on the map. Travel takes days; things you do in a place take parts of the day
// (time: 1 = one part). A day has a morning, afternoon, evening and night. Choices with day: true are
// closed at night. Each place has its own city events, drawn when you arrive, and one small quest.
(function () {
  const A = '@after';
  const has = (S, item) => (S.items[item] || 0) > 0;
  // Gathering: at its own place (the harbour, the hunters' fire, the mine, the salt flats), up to `perWeek` tries a week
  // at each place (weeks run from day 1, 8, 15...), and a failed try finds nothing.
  const GATHER = { perWeek: 3 };
  const week = S => Math.floor(((S.time ? S.time.day : 1) - 1) / 7);
  const triedThisWeek = (S, k) => { const g = S.gathered || {}; return g.week === week(S) ? (g[k] || 0) : 0; };
  const tryOnce = (S, k) => { if ((S.gathered || {}).week !== week(S)) S.gathered = { week: week(S) }; S.gathered[k] = (S.gathered[k] || 0) + 1; };
  const nextWeek = S => week(S) * 7 + 8;
  const gatherAt = (place, back, t, skill, okTxt, failTxt, doneTxt) => ({ id: 'gather_' + place, t: S => `${t} (${GATHER.perWeek - triedThisWeek(S, place)} of ${GATHER.perWeek} left this week)`, show: S => !!S.flags.craft_open, day: true, time: 2, repeat: true, check: [skill, 3],
    need: S => triedThisWeek(S, place) < GATHER.perWeek, needTxt: S => `${doneTxt}. Again on day ${nextWeek(S)}`,
    ok: { txt: S => `${okTxt} <b>Found: ${S.lastFind}.</b>`, fx: S => { tryOnce(S, place); S.lastFind = H.gather(S, place, true); }, go: back },
    fail: { txt: `${failTxt} <b>You come back empty-handed.</b>`, fx: S => tryOnce(S, place), go: back } });
  const q = (S, id) => (S.quests || {})[id];
  const active = (S, id) => q(S, id) === 'active';
  const done = (S, id) => q(S, id) === 'done';
  const night = S => H.isNight(S);
  const f = k => S => !!S.flags[k];

  window.WORLD = {
    startKnown: { ysmund: 1, camp: 1, greyhold: 1, saltmere: 1 },
    // Where the open world begins after chapter 1: you set out for Greyhold, so you arrive there, two days later.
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
        rumour: S => active(S, 'q_ruin') || active(S, 'q_letter') }
    },
    cityEvent: 0.3,   // the chance that a town has something for you after you arrive (see arrive below)
    // days: travel time. danger: 0 low, 1 moderate, 2 high.
    routes: [
      { a: 'ysmund', b: 'camp', days: 1, danger: 1, deck: 'snow' },
      { a: 'ysmund', b: 'greyhold', days: 2, danger: 2, deck: 'pass' },
      { a: 'ysmund', b: 'saltmere', days: 3, danger: 0 },
      { a: 'camp', b: 'greyhold', days: 2, danger: 1, deck: 'snow' },
      { a: 'greyhold', b: 'saltmere', days: 3, danger: 1, deck: 'pass' },
      { a: 'ysmund', b: 'ruin', days: 1, danger: 2 }
    ]
  };

  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // A city event does not wait at the gate: you arrive in peace (perhaps just after a road event), and it
  // finds you while you go about the town, after one or two visits to an inn, a shop or the harbour.
  const arrive = place => S => {
    if (S.pendingCity) { S.pendingCity = false; S.cityIn = 1 + Math.floor(Math.random() * 2); return; }
    if (S.cityIn > 0 && --S.cityIn === 0 && Math.random() < window.WORLD.cityEvent) { const e = H.drawEvent(S, 'city_' + place, window.WORLD.places[place].hub); if (e) return e; }
  };
  const leave = { t: 'Take the road', go: '@map' };
  const outcome = S => S.flags.outcome || 'The True Light';
  const CHEST = 'Inside, wrapped in oilcloth, lies a small stone tablet: a rune carved into silver and frost crystal, step by step. Beside it, a nugget of silver and a blue shard. <b>New recipe: Frostward Charm. +1 Silver, +1 Frost crystal, +5 crowns.</b>';
  const SORE = 3, sore = S => (S.sore || {}).spire || 0, strain = S => { S.sore = S.sore || {}; S.sore.spire = sore(S) + 1; };
  const chestFx = S => { S.flags.spire_chest = true; H.learn(S, 'frostward_charm'); H.giveMat(S, 'silver', 1); H.giveMat(S, 'frost_crystal', 1); S.gold += 5; };
  // Cooking, crafting and gathering open with a short quest (q_craft), started from the first "Cook and craft".
  const open_ = S => !!S.flags.craft_open;
  const craftChoice = [{ t: 'Cook and craft', show: open_, go: '@craft' }, { t: 'Cook and craft', starts: 'q_craft', badge: '@craft', show: S => !open_(S), go: 'w_craft_intro' }];
  const MENTOR = {
    ysmund: ['Greta comes out of the Kettle with a pot under her arm and sits down next to you.', '"You eat like a sparrow and you cook like a Watchman. Let me show you something."'],
    camp: ['A young hunter called Aslak drops down beside your fire and looks at your empty pot with pity.', '"Southerners. You carry gold and starve. Listen."'],
    greyhold: ['The smith wipes her hands and squats next to you, her scales still warm from the forge.', '"Everything up here is made, not bought. Pay attention, I say it once."'],
    saltmere: ['An old herb-seller from the market settles next to you with a sigh and a basket of leaves.', '"Dearie, you look like someone who buys their soup. Let me fix that."'],
    ruin: ['You sit down on the cliff, alone with the wind, and go through your pack.', 'Nobody to teach you here, but you remember what the old folk always said.']
  };
  // Search parties (C2): from a town with a known site nearby, once you have crew.
  const searchChoice = { t: 'Send out a search party', show: S => !!(S.crew || []).length && H.sitesFrom(S, S.place).length > 0, go: 'w_exped' };
  const hubArt = S => (scenes[window.WORLD.places[S.place || 'ysmund'].hub] || {}).art || 'scene_frozen_kettle';
  const partyChoice = ids => ({ repeat: true, t: S => { const p = ids(S); if (!p.length) return ''; const id = S.exSite; return `Send ${p.map(m => m.name).join(' and ')} (${H.partyChance(S, id, p.map(m => m.id))}% chance, ${H.partyCost(S, id, p.map(m => m.id))} crowns wages)`; },
    show: S => ids(S).length > 0, need: S => S.gold >= H.partyCost(S, S.exSite, ids(S).map(m => m.id)), needTxt: 'Not enough crowns for their wages',
    txt: S => `${S.lastParty} shoulder their packs and set off for ${H.siteName(S.exSite)}. They will be back in ${window.WORLD.places[S.place].name} on day ${S.time.day + window.EXPED.sites[S.exSite].days}.`,
    fx: S => { const p = ids(S); S.lastParty = p.map(m => m.name).join(' and '); H.sendParty(S, S.exSite, p.map(m => m.id)); }, go: 'w_exped' });
  // An empty purse still gets a bed, for a night of work. At Hvitmark, where a bed is free, it is for who is not trusted.
  // It pays nothing and mends no reputation: for that, see data/peace.js.
  const workForBed = (place, price, scene, t, story) => ({ t: S => `${t} ${H.bedTime(S)}`, repeat: true, show: S => place === 'camp' ? S.rep.rimeborn < 0 : S.gold < price && !(place === 'ysmund' && S.flags.free_rooms),
    txt: S => story + H.stillUnwell(S), fx: S => { H.sleep(S); }, go: scene });
  // Selling what you made: a stall in every town, by day.
  // Selling what you made: to the innkeeper, from your Pack. Inns are open day and night.
  // The inn of each place: its scene, its picture, and how the story names it.
  const INN = { ysmund: ['w_ys_kettle', 'scene_frozen_kettle', 'the Frozen Kettle'], camp: ['w_camp_fire', 'scene_hvitmark', "the hunters' fire at Hvitmark"], greyhold: ['w_gh_inn', 'scene_greyhold_inn', 'the Lamp and Pick'], saltmere: ['w_sm_tavern', 'scene_saltmere_tavern', 'the Striped Sail'] };
  const exploredAll = S => ['camp', 'greyhold', 'saltmere', 'ruin'].every(p => (S.visited || {})[p]);

  const scenes = {
    w_travel: { art: 'scene_road_coast', title: 'On the Road', text: () => '', choices: [] },
    // You fell. Someone carries you to the inn of the place (from the Drowned Spire: back to Ysmund).
    ko: { art: S => INN[S.place === 'ruin' ? 'ysmund' : S.place][1], title: 'Carried to Safety',
      enter: S => { if (S.place === 'ruin') S.place = 'ysmund'; H.knockedOut(S); H.untilMorning(S); },
      text: S => `<p>Someone finds you in the snow and carries you to ${INN[S.place][2]}. They clean your wounds and sit you by the fire, and by morning you can stand again. Nobody asks for money, but everybody talks about it. <b>Full health, and what the fight did to you is gone. −${-window.RULES.death.rep} ${window.LANG.en.ui.factions[S.lastPatched]}. And a Brush with Death:</b> −4 maximum health and −1 on every check for ${window.RULES.death.days} days. Nothing cures it but time.</p>${H.tradeClosed(S, S.place) ? '<p>The people here have had enough of your trouble. <b>Their market is closed to you</b>, until you make your peace with them.</p>' : ''}`,
      choices: [{ t: 'Get up', go: S => INN[S.place][0] }] },

    // ---------------- YSMUND ----------------
    w_ysmund: { art: 'scene_ysmund_square', title: 'Ysmund', redirect: arrive('ysmund'),
      text: S => `<p>${({ 'The True Light': 'The beacon burns gold above the town, and Ysmund has started to laugh again.', 'Light Without Answers': 'The beacon burns, but people still glance at the sea before they go to bed.', 'A Bitter Flame': 'The beacon burns. Out on the plain, smoke still rises where a camp once stood.', 'The Frost Lord': 'A cold blue light burns in the beacon now. Nobody talks about it.', 'The Pale Silence': 'It is very quiet in Ysmund. People move their lips, and you only hear them when they stand close to you. It is as if you remember the town more than you see it.' })[outcome(S)] || 'The beacon burns above the town.'}</p><p>${night(S) ? 'Lanterns sway in the dark streets. Most doors are shut.' : 'Fishermen chop at the harbour ice and children drag sleds through the snow.'}</p>`,
      choices: [
        { t: 'Go to the Frozen Kettle', go: 'w_ys_kettle' },
        { t: 'Go to the harbour', go: 'w_ys_harbour' },
        { t: 'Climb to the beacon', go: 'w_ys_beacon' },
        { t: 'Visit the Watchtower', day: true, go: 'w_ys_watch' },
        searchChoice,
        ...craftChoice,
        { t: 'Trade at the harbour market', day: true, need: S => !H.tradeClosed(S, 'ysmund'), needTxt: 'They no longer trust you', go: '@market' },
        { t: 'Visit the wainwright', day: true, go: 'w_ys_wright' },
        leave
      ] },
    w_ys_kettle: { art: 'scene_frozen_kettle', title: 'The Frozen Kettle',
      text: S => `<p>Greta looks up from the bar. "Back again? Sit. Eat. You look like the road chewed on you."</p>`,
      choices: [
        { t: 'Look for people to hire', fx: S => { S.hireBack = 'w_ys_kettle'; }, go: 'w_hire' },
        { t: "Eat a bowl of Greta's fish stew (3 crowns)", show: S => !H.knows(S, 'fish_stew'), repeat: true, need: S => S.gold >= 3, needTxt: 'Needs 3 crowns', check: ['survival', 3],
          ok: { txt: 'You eat slowly and taste every spoonful: cod, salt, a breath of smoke. You could make this. <b>+3 health. New recipe: Hearty Fish Stew.</b>', fx: S => { S.gold -= 3; S.hp = Math.min(H.maxhp(S), S.hp + 3); H.learn(S, 'fish_stew'); }, go: 'w_ys_kettle' },
          fail: { txt: 'Delicious. You have no idea what is in it. <b>+3 health.</b>', fx: S => { S.gold -= 3; S.hp = Math.min(H.maxhp(S), S.hp + 3); }, go: 'w_ys_kettle' } },
        { id: 'learn-stew', t: 'Ask Greta to teach you her stew', show: S => !H.knows(S, 'fish_stew') && done(S, 'q_cask'), txt: '"For the one who brought my cloudberry wine home? Sit." She shows you, and tells you twice not to forget the salt. <b>New recipe: Hearty Fish Stew.</b>', fx: S => { H.learn(S, 'fish_stew'); }, go: 'w_ys_kettle' },
        { t: S => S.flags.free_rooms ? `Sleep in your free room ${H.bedTime(S)}` : `Take a room ${H.bedTime(S)} (5 crowns)`, repeat: true, need: S => S.flags.free_rooms || S.gold >= 5, needTxt: 'Needs 5 crowns',
          txt: S => 'You sleep like the dead. In the morning Greta puts porridge in front of you without asking.' + H.stillUnwell(S), fx: S => { if (!S.flags.free_rooms) S.gold -= 5; H.sleep(S); }, go: 'w_ys_kettle' },
        workForBed('ysmund', 5, 'w_ys_kettle', 'Scrub pots for a bed', 'Greta hands you a brush and a tower of pans. "Bed is upstairs when I can see my face in them." You sleep like the dead.'),
        { id: 'ask-about-roads', t: 'Ask Greta what the roads are like', time: 1, txt: '"The coast road to Saltmere is long but safe. Greyhold pass? Rovers, and worse when it snows. And nobody with sense travels at night." She wipes a mug. "You don\'t have sense. Be careful anyway."', go: 'w_ys_kettle' },
        { t: 'Ask about the old ruin on the sea stack', show: S => active(S, 'q_ruin') && !S.known.ruin, repeat: true, check: ['lore', 3], time: 1,
          ok: { txt: 'An old fisherman at the next table snorts. "The Drowned Spire? North along the cliffs, a day\'s walk. You can only cross at low tide, by day." <b>The Drowned Spire is on your map.</b>', fx: S => { S.known.ruin = 1; S.flags.ruin_known = true; }, xp: 2, go: 'w_ys_kettle' },
          fail: { txt: 'Nobody here wants to talk about that place. Maybe someone who knows the water would.', go: 'w_ys_kettle' } },
        { t: 'Back to the square', go: 'w_ysmund' }
      ] },
    w_ys_harbour: { art: 'scene_harbour', title: 'The Harbour',
      text: S => (S.flags.parted || {}).rurik === 'fell' ? '<p>Rurik\'s upturned barrel still stands at the end of the quay. Somebody has carved his name into it, and a small axe.</p>' : `<p>${S.flags.rurik_friend ? 'Rurik waves a frozen net at you. "Look who it is! Come here!"' : 'Rurik mends a net on an upturned barrel and nods at you.'}</p>`,
      choices: [
        { id: 'ask-rurik-along', t: 'Ask Rurik to come with you', show: S => (done(S, 'q_compass') || S.flags.rurik_friend) && !H.inCrew(S, 'rurik') && H.canRejoin(S, 'rurik'), need: S => H.seatFree(S), needTxt: 'No seat left on your cart',
          txt: 'Rurik looks at the sea for a long time. "The harbour can freeze without me for a while." He throws a bag on your cart. <b>Rurik joins your crew (Guard).</b>', fx: S => { H.joinNamed(S, 'rurik'); }, go: 'w_ys_harbour' },
        { id: 'ask-rurik-sea-light', t: 'Ask Rurik about the light on the sea stack', show: S => active(S, 'q_ruin') && !S.known.ruin, txt: '"The Drowned Spire," he says at once. "North, a day along the cliffs. My grandfather said the Vael built it, same as our beacon. And that there was a fire on top once. Only go at low tide, in daylight. The sea takes the causeway at night." <b>The Drowned Spire is on your map.</b>', fx: S => { S.known.ruin = 1; S.flags.ruin_known = true; }, xp: 2, go: 'w_ys_harbour' },
        { t: "Give Rurik his brother's compass", show: S => has(S, 'brass_compass'), repeat: true, txt: 'Rurik turns the compass over in his big hands and does not say anything for a while. "He would have liked you," he says at last. "Keep your crowns. Next time you need a boat, you have one." <b>+1 Sunken Quay.</b>',
          fx: S => { H.take(S, 'brass_compass'); H.quest(S, 'q_compass', 'done'); S.flags.rurik_friend = true; S.rep.quay = (S.rep.quay || 0) + 1; }, xp: 2, go: 'w_ys_harbour' },
        gatherAt('ysmund', 'w_ys_harbour', 'Fish off the harbour wall', 'survival', 'You spend hours with a line and a basket. The gulls are jealous.', 'The fish are smarter than you today.', 'The fish have moved on'),
        { id: 'haul-morning-catch', t: 'Help haul the morning catch', day: true, time: 1, check: ['arms', 2], ok: { txt: 'Your arms ache, your boots are full of seawater, and Rurik pays you in coins and fish. <b>+6 crowns, +2 Cod.</b>', fx: S => { S.gold += 6; H.giveMat(S, 'cod', 2); }, go: 'w_ys_harbour' }, fail: { txt: 'You drop half a net of cod back into the sea. Rurik laughs so hard he has to sit down.', go: 'w_ys_harbour' } },
        { t: 'Back to the square', go: 'w_ysmund' }
      ] },
    w_ys_beacon: { art: 'scene_beacon_keeper', title: 'The Beacon',
      text: S => night(S) ? '<p>The beacon roars above you. Old Edda, the keeper, feeds the fire with her sleeves rolled up and soot on her face. "Night is when I work," she says. "Day is when I sleep. Talk while I feed it."</p>' : '<p>The beacon door is shut. A sign hangs on it: <i>Keeper asleep. Come back after dark.</i></p>',
      choices: [
        { id: 'ask-old-logbook', t: 'Ask Edda about the old logbook', show: S => night(S) && !q(S, 'q_ruin'), txt: '"The first logbook?" She taps a cracked leather book. "When the first settlers came, they found two old towers. This one, and one on a sea stack north of here: the Drowned Spire. They got this one to burn. The other never would. Nobody\'s been out there in a hundred years." She looks at you. "Something\'s still out there. I see a light on the stack some nights. Go and look, would you?" <b>New task.</b>', fx: S => { H.quest(S, 'q_ruin', 'active'); }, xp: 1, go: 'w_ys_beacon' },
        { id: 'give-abbey-letter', t: 'Give Edda the letter from Saltmere Abbey', show: S => night(S) && has(S, 'sealed_letter'), txt: 'Edda breaks the seal and reads by the firelight. Twice. "The sisters kept the star-charts of the first settlers," she says slowly. "They say our beacon was never meant to burn alone." She writes a reply and seals it. "Take this back to them." <b>You get the keeper\'s reply.</b>', fx: S => { H.take(S, 'sealed_letter'); H.give(S, 'keeper_reply'); if (!q(S, 'q_ruin')) H.quest(S, 'q_ruin', 'active'); }, xp: 2, go: 'w_ys_beacon' },
        { id: 'tell-about-spire', t: 'Tell Edda what you found at the Drowned Spire', show: S => night(S) && active(S, 'q_ruin') && S.flags.spire_done, txt: S => `You tell her about the runes, ${has(S, 'keepers_lantern') ? 'and show her the old lantern. She holds it to the fire, and for a moment the flame turns gold all the way through. "Keep it," she says. "It chose you."' : 'and the thing that guarded them.'} "Two fires," she whispers. "One on the land and one on the sea. That is how they kept the Silence away." <b>+20 crowns.</b>`, fx: S => { H.quest(S, 'q_ruin', 'done'); S.gold += 20; S.flags.two_fires = true; }, xp: 5, go: 'w_ys_beacon' },
        { t: 'Wait here until nightfall', show: S => !night(S), repeat: true, txt: 'You find a sheltered corner and watch the sun sink into the sea. When it is dark, the beacon door opens.', fx: S => { S.time.phase = 3; }, go: 'w_ys_beacon' },
        { t: 'Back to the square', go: 'w_ysmund' }
      ] },
    w_ys_wright: { art: 'scene_harbour', title: 'The Wainwright',
      text: S => `<p>Old Hallvard builds carts and sleds in a shed that smells of tar and pine shavings. ${H.cartDamaged(S) ? 'He crouches by your cart and whistles. "Who did this to her? Give me an hour."' : S.cart && S.cart.kind !== 'handcart' ? 'He pats the side of your cart. "Still rolling? Good. Bring it back if it squeaks."' : 'He looks at your handcart and shakes his head. "Six crates and your back breaks. You want a mule cart. Or a covered wagon, if you are rich."'}</p>`,
      choices: [
        { id: 'learn-cart-harness', t: 'Pay Hallvard to teach you a cart harness (10 crowns)', show: S => !H.knows(S, 'cart_harness'), need: S => S.gold >= 10, needTxt: 'Needs 10 crowns', txt: '"Three hides, a bit of resin to keep it supple, and you pull two crates more without breaking your back." <b>New recipe: Cart Harness.</b> Make it at a workbench.', fx: S => { S.gold -= 10; H.learn(S, 'cart_harness'); }, go: 'w_ys_wright' },
        { t: 'Have Hallvard repair your cart (10 crowns)', show: S => H.cartDamaged(S), need: S => S.gold >= 10, needTxt: 'Needs 10 crowns', repeat: true, time: 1, txt: 'An hour of hammering and swearing later, your cart rolls like new. <b>Repaired.</b>', fx: S => { S.gold -= 10; H.repairCart(S); }, go: 'w_ys_wright' },
        { id: 'buy-mule-cart', t: 'Buy a mule cart (40 crowns)', show: S => S.cart && S.cart.kind === 'handcart', need: S => S.gold >= 40, needTxt: 'Needs 40 crowns',
          txt: 'Hallvard spits on his hand before he shakes yours. A stubborn grey mule comes with it. <b>Mule Cart: 10 crates, 2 seats for crew.</b> Your goods move over.', fx: S => { S.gold -= 40; H.buyCart(S, 'mule_cart'); }, go: 'w_ys_wright' },
        { id: 'buy-covered-wagon', t: 'Buy a covered wagon (120 crowns)', show: S => S.cart && S.cart.kind !== 'covered_wagon', need: S => S.gold >= 120, needTxt: 'Needs 120 crowns',
          txt: 'A real wagon, with oiled canvas and two mules who hate each other. <b>Covered Wagon: 14 crates, 3 seats for crew, and the weather cannot spoil your load.</b>', fx: S => { S.gold -= 120; H.buyCart(S, 'covered_wagon'); }, go: 'w_ys_wright' },
        { id: 'ask-how-trade-works', t: 'Ask him how trade works up here', time: 1, txt: '"Buy where a thing is made, sell where it is missing. Furs go south, wine comes north, fish goes up the mountain. And do not sell twenty crates in one town, lad, or you will be paying them to take it."', go: 'w_ys_wright' },
        { t: 'Back to the square', go: 'w_ysmund' }
      ] },
    w_ys_watch: { art: 'scene_watchtower', title: 'The Watchtower',
      text: () => '<p>Commander Hedda Holm looks up from a map of the coast. "If you\'re travelling, keep your eyes open. Rovers on the pass, wolves on the plain. Report what you see."</p>',
      choices: [
        { id: 'ask-road-work', t: 'Ask for work on the roads', time: 1, txt: '"Clear the rovers off the Greyhold pass and I\'ll pay. Bring proof." She does not say what proof. You decide not to ask.', fx: S => { S.flags.hedda_rovers = true; }, go: 'w_ys_watch' },
        { id: 'report-pass-clear', t: 'Report: the pass is clear of rovers', show: S => S.flags.hedda_rovers && S.flags.rovers_beaten, txt: 'Hedda counts the scarves you took from the rovers and pays without a word. Then, almost, she smiles. <b>+15 crowns, +1 Watch.</b>', fx: S => { S.gold += 15; S.rep.watch += 1; }, xp: 3, go: 'w_ys_watch' },
        { id: 'show-ledger', t: "Show Hedda the wreckers' ledger", show: S => has(S, 'wreckers_ledger'), once: 'hedda_ledger', txt: 'Hedda reads it standing up, then sits down. "Twelve ships in thirty years. And every one of them steering for a light they thought was ours." She tears a page from her own map and marks Skerry Point in red. "Whoever kept that lamp was paid. I want to know by whom." <b>+15 crowns, +2 Watch.</b>', fx: S => { S.gold += 15; S.rep.watch = (S.rep.watch || 0) + 2; S.flags.false_light = true; }, xp: 3, go: 'w_ys_watch' },
        { t: 'Back to the square', go: 'w_ysmund' }
      ] },

    // ---------------- HVITMARK CAMP ----------------
    w_camp: { art: 'scene_hvitmark', title: 'Hvitmark Camp', redirect: arrive('camp'),
      text: S => `<p>${S.rep.rimeborn >= 2 ? 'The guards lower their spears when they see you. A child runs ahead to tell the elder.' : S.rep.rimeborn < 0 ? 'Spears come up. Nobody smiles. They let you in, but they watch every step.' : 'Tall figures look up from their fires as you walk in, the light shining faintly through the tips of their long ears.'} ${night(S) ? 'Green and violet lights ripple across the sky.' : 'Furs dry on racks of whalebone in the cold sun.'}</p>`,
      choices: [
        { t: "Go to the elder's tent", go: 'w_camp_elder' },
        { t: "Sit at the hunters' fire", go: 'w_camp_fire' },
        searchChoice,
        ...craftChoice,
        { t: 'Trade at the clan fires', day: true, need: S => !H.tradeClosed(S, 'camp'), needTxt: 'The clans no longer trust you', go: '@market' },
        { t: S => `Sleep by the fire ${H.bedTime(S)}`, repeat: true, need: S => S.rep.rimeborn >= 0, needTxt: 'The clans do not trust you', txt: S => 'You sleep between strangers wrapped in furs. Nobody robs you. In the morning someone has left you a cup of hot broth.' + H.stillUnwell(S), fx: S => { H.sleep(S); }, go: 'w_camp' },
        workForBed('camp', 0, 'w_camp', 'Haul ice and wood for the clan, and sleep by the fire', 'Nobody asks you to, and nobody stops you. When the last log is stacked, you may lie down at the edge of the light. It is warm enough.'),
        leave
      ] },
    w_camp_elder: { art: 'scene_hvitmark', title: "The Elder's Tent",
      text: () => '<p>Elder Siv sits a little way back from a small fire, wrapped in white fur. Age has made her skin as clear as old ice, and the frost on her face has grown into a whole forest of ferns. Her eyes are the colour of glacier water.</p>',
      choices: [
        { id: 'learn-whale-smoking', t: 'Ask Siv to teach you to smoke whale', show: S => !H.knows(S, 'smoked_whale') && (S.rep.rimeborn || 0) >= 1, txt: 'Siv laughs. "A southerner who wants to eat like us." She shows you how to wrap the fat in resin and smoke it slowly. <b>New recipe: Smoked Whale.</b>', fx: S => { H.learn(S, 'smoked_whale'); }, go: 'w_camp_elder' },
        { id: 'show-frostward', t: 'Show Siv your frostward charm', show: S => has(S, 'frostward_charm'), once: 'siv_charm', txt: 'Siv holds it up to the light for a long time. "The old sign. Our grandmothers wore it." She touches her forehead to yours. <b>+1 Rimeborn.</b>', fx: S => { S.rep.rimeborn = (S.rep.rimeborn || 0) + 1; }, xp: 2, go: 'w_camp_elder' },
        { id: 'ask-why-quiet', t: 'Ask why the camp is so quiet', starts: 'q_hunt', show: S => !q(S, 'q_hunt'), txt: '"Five hunters went out three days ago, after the great white bear. They should be back. My grandson is with them." Her voice does not shake, but her hands do. "Follow their trail. Bring them home." <b>New task.</b>', fx: S => { H.quest(S, 'q_hunt', 'active'); }, xp: 1, go: 'w_camp_elder' },
        { id: 'hunters-are-safe', t: 'Tell Siv her hunters are safe', show: S => active(S, 'q_hunt') && S.flags.hunters_found, txt: 'Siv closes her eyes and breathes out for a long time. Then she presses a bone charm into your hand. "From now on, you have a place at our fires." <b>+15 crowns, +2 Rimeborn.</b>', fx: S => { H.quest(S, 'q_hunt', 'done'); S.gold += 15; S.rep.rimeborn += 2; }, xp: 5, go: 'w_camp_elder' },
        { t: 'Back to the camp', go: 'w_camp' }
      ] },
    w_camp_fire: { art: 'scene_hvitmark', title: "The Hunters' Fire",
      text: () => '<p>Old hunters mend spears and argue about the weather in a language that sounds like cracking ice.</p>',
      choices: [
        { id: 'ask-aslak-along', t: 'Ask Aslak to scout for you', show: S => (S.rep.rimeborn || 0) >= 1 && !H.inCrew(S, 'aslak') && H.canRejoin(S, 'aslak'), need: S => H.seatFree(S), needTxt: 'No seat left on your cart',
          txt: 'Aslak is on his feet before you finish. "My mother\'s clan went east when I was small. If I travel with you, maybe I find them." <b>Aslak joins your crew (Scout).</b>', fx: S => { H.joinNamed(S, 'aslak'); }, go: 'w_camp_fire' },
        { t: 'Look for people to hire', fx: S => { S.hireBack = 'w_camp_fire'; }, go: 'w_hire' },
        { t: 'Share smoked whale with the hunters', show: S => !H.knows(S, 'smoked_whale'), repeat: true, time: 1, check: ['survival', 3],
          ok: { txt: 'It tastes of fat, smoke and pine. You watch how they hang it over the fire and remember. <b>New recipe: Smoked Whale.</b>', fx: S => { H.learn(S, 'smoked_whale'); }, go: 'w_camp_fire' },
          fail: { txt: 'Chewy, smoky, strangely good. You are too busy chewing to pay attention.', go: 'w_camp_fire' } },
        { id: 'follow-hunters-trail', t: 'Follow the missing hunters\' trail', show: S => active(S, 'q_hunt') && !S.flags.hunters_found, day: true, time: 2, check: ['survival', 3], bonus: S => S.race === 'rimeborn' || S.bg === 'hunter' ? 1 : 0,
          ok: { txt: 'The trail is faint, but you keep it. By afternoon you hear shouting from a ravine.', go: 'w_camp_ravine' },
          fail: { txt: 'You lose the trail twice and the cold bites deep. You find them in the end, but you are <b>Frostbitten</b>.', fx: S => { H.addCondition(S, 'frostbitten'); }, go: 'w_camp_ravine' } },
        gatherAt('camp', 'w_camp_fire', 'Go out hunting and foraging with the hunters', 'survival', 'You come back with frost in your eyebrows and a full bag.', 'The plain is empty and white and laughs at you.', 'The hunters go out without you for now'),
        { id: 'trade-stories', t: 'Trade stories for a hunting trick', time: 1, check: ['persuasion', 3], ok: { txt: 'They teach you to read wind on snow, and how they tie their snares. You feel <b>Inspired</b>. <b>New recipe: Hunter\'s Snare.</b>', fx: S => { S.conditions.inspired = true; H.learn(S, 'hunters_snare'); }, go: 'w_camp_fire' }, fail: { txt: 'They listen politely and teach you nothing.', go: 'w_camp_fire' } },
        { t: 'Back to the camp', go: 'w_camp' }
      ] },
    w_camp_ravine: { art: 'scene_icewood', title: 'The Ravine',
      text: () => '<p>Five hunters are trapped on a ledge. Below them, a white bear the size of a cart paces back and forth, waiting.</p>',
      choices: [
        { t: 'Fight the bear', fight: 'ice_bear' },
        { id: 'scout-leads-bear', t: S => `Let ${H.crewName(S, 'scout')} lead the bear away`, crew: 'scout', check: ['survival', 4],
          ok: { txt: S => `${H.crewName(S, 'scout')} drags a bloody hide along the ridge and whistles. The bear follows. The hunters climb down.`, fx: S => { S.flags.hunters_found = true; }, xp: 3, go: 'w_camp_saved' },
          fail: { txt: 'The bear is not fooled for long. It turns back towards you.', fight: 'ice_bear' } },
        { id: 'roar-at-bear', t: 'Make yourself huge and roar', check: ['intimidation', 4], bonus: S => S.race === 'drakkin' ? 2 : 0,
          ok: { txt: 'The bear stares at you. You stare back. It decides you are not worth it and lumbers away.', fx: S => { S.flags.hunters_found = true; }, xp: 3, go: 'w_camp_saved' },
          fail: { txt: 'The bear is not impressed. It turns towards you.', fight: 'ice_bear' } },
        { id: 'lure-with-meat', t: 'Lure it away with a trail of meat', check: ['survival', 4],
          ok: { txt: 'The bear follows the scent down the ravine. The hunters climb down while it eats.', fx: S => { S.flags.hunters_found = true; }, xp: 3, go: 'w_camp_saved' },
          fail: { txt: 'The bear ignores the meat and comes for the one holding it: you.', fight: 'ice_bear' } }
      ] },
    w_camp_saved: { art: 'scene_hvitmark', title: 'Home Before Dark',
      enter: S => { S.flags.hunters_found = true; },
      text: () => '<p>The hunters walk back with you, limping and laughing. The youngest, Siv\'s grandson, will not stop asking where you come from.</p>',
      choices: [{ t: 'Back to the camp', go: 'w_camp' }] },

    // ---------------- GREYHOLD ----------------
    w_greyhold: { art: 'scene_greyhold', title: 'Greyhold', redirect: arrive('greyhold'),
      text: S => `<p>Greyhold clings to the mountain like a goat. Smoke rises from a hundred chimneys and the forges never sleep.</p><p>${night(S) ? 'The night shift trudges up to the mine with lanterns. Down in the valley, everything else is dark.' : 'Carts of grey ore rumble down the steep street.'}</p>`,
      choices: [
        { t: 'Go to the Lamp and Pick', go: 'w_gh_inn' },
        { t: 'Go to the mine', go: 'w_gh_mine' },
        { t: 'Visit the forge', day: true, go: 'w_gh_forge' },
        searchChoice,
        ...craftChoice,
        { t: 'Trade at the Guild market', day: true, need: S => !H.tradeClosed(S, 'greyhold'), needTxt: 'The Guild no longer trusts you', go: '@market' },
        leave
      ] },
    w_gh_inn: { art: 'scene_greyhold_inn', title: 'The Lamp and Pick',
      text: () => '<p>A low inn that smells of coal dust and onion soup. Miners sleep at the tables between shifts.</p>',
      choices: [
        { t: 'Look for people to hire', fx: S => { S.hireBack = 'w_gh_inn'; }, go: 'w_hire' },
        { id: 'buy-lockpick-blueprint', t: 'Buy a lockpick blueprint from the Guild clerk (12 crowns)', show: S => !H.knows(S, 'lockpicks'), need: S => S.gold >= 12, needTxt: 'Needs 12 crowns', txt: 'The clerk looks left, looks right, and slides a folded paper across the table. "For opening your own chests, of course." <b>New recipe: Iron Lockpicks.</b>', fx: S => { S.gold -= 12; H.learn(S, 'lockpicks'); }, go: 'w_gh_inn' },
        { t: S => `Take a room ${H.bedTime(S)} (6 crowns)`, repeat: true, need: S => S.gold >= 6, needTxt: 'Needs 6 crowns', txt: S => 'The bed is hard and the walls shake every time a cart goes by. You sleep anyway.' + H.stillUnwell(S), fx: S => { S.gold -= 6; H.sleep(S); }, go: 'w_gh_inn' },
        workForBed('greyhold', 6, 'w_gh_inn', 'Carry coal for a bed', 'Forty sacks, up from the yard and down to the cellar. The innkeeper counts every one. Then you may sleep.'),
        { id: 'listen-miners', t: 'Listen to the miners', time: 1, txt: '"There\'s knocking in the old shaft," a miner mutters. "Every night. Three knocks, then nothing. Foreman Brann won\'t let anyone near it." The others shush him.', fx: S => { S.flags.heard_knocking = true; }, go: 'w_gh_inn' },
        { t: 'Back to the street', go: 'w_greyhold' }
      ] },
    w_gh_mine: { art: 'scene_greyhold_mine', title: 'The Mine',
      text: () => '<p>Foreman Brann, a Drakkin with soot in his scales, blocks the entrance to the old shaft with his arms crossed.</p>',
      choices: [
        // Pell tells you where to dig, if he kept the voice (Supper's Cold).
        Object.assign(gatherAt('greyhold', 'w_gh_mine', 'Dig through the spoil heaps', 'arms', 'The miners throw away more than you would think.', 'Mostly you find rock. Grey rock.', 'Your back has had enough of the spoil heaps'), { bonus: S => S.flags.supper_end === 'kept' ? 1 : 0 }),
        { id: 'ask-knocking', t: 'Ask Brann about the knocking', starts: 'q_mine', show: S => !q(S, 'q_mine'), txt: '"So you heard." He sighs. "Three knocks, every night, from a shaft that caved in forty years ago. My men won\'t go down. Will you?" <b>New task.</b> "Only at night. That\'s when it knocks."', fx: S => { H.quest(S, 'q_mine', 'active'); }, xp: 1, go: 'w_gh_mine' },
        { t: 'Go down the old shaft', show: S => active(S, 'q_mine') && !S.flags.mine_done, need: S => night(S), needTxt: 'Only at night', go: 'w_gh_deep' },
        { t: 'Wait at the mine until nightfall', show: S => active(S, 'q_mine') && !night(S), repeat: true, txt: 'You sit on an ore cart and watch the shifts change. When it is dark, Brann hands you a lantern.', fx: S => { S.time.phase = 3; }, go: 'w_gh_mine' },
        { t: 'Ask Brann about the new seam', show: S => exploredAll(S) && !S.flags.ch2_hook, go: 'w_gh_seam' },
        { id: 'tell-what-you-found', t: 'Tell Brann what you found', show: S => active(S, 'q_mine') && S.flags.mine_done, txt: 'Brann listens, then laughs until he coughs. "Old Ottar! Forty years down there, and still too stubborn to die." He pays you double. <b>+25 crowns.</b>', fx: S => { H.quest(S, 'q_mine', 'done'); S.gold += 25; }, xp: 5, go: 'w_gh_mine' },
        { t: 'Back to the street', go: 'w_greyhold' }
      ] },
    w_craft_intro: { art: S => (scenes[window.WORLD.places[S.place || 'ysmund'].hub] || {}).art || 'scene_frozen_kettle', title: 'Living off the Land',
      enter: S => { if (!S.flags.craft_open) { H.learn(S, 'fish_stew'); S.flags.craft_open = true; H.quest(S, 'q_craft', 'active'); H.giveMat(S, 'salt', 1); H.giveMat(S, 'cod', 2); } },
      text: S => { const m = MENTOR[S.place] || MENTOR.ysmund; return `<p>${m[0]} ${m[1]}</p>
        <p>"What you need comes from the land, not the market. Fish, hunt, dig, pick berries. Keep it in a bag, not on your cart. Then you cook it, brew it, forge it. And when you don't know how, you try things until something works."</p>
        <p class="note"><b>Cooking and crafting are open.</b></p><ul class="howto">
        <li><b>Gather</b> in every town: at the harbour, the hunters' fire, the mine or the salt flats (half a day, three tries a week at each place), and find things on the road while you travel. Markets sell loose <b>Supplies</b> too.</li>
        <li>Materials go in your <b>bag</b>: Hero → Materials.</li>
        <li><b>Cook and craft</b> at a station: a campfire anywhere, a forge, a workbench, an alchemy table, a runestone.</li>
        <li>Learn <b>recipes</b> from people, by tasting food, by buying them, by taking things apart, by finding them, or by <b>experimenting</b>.</li></ul>
        <p>You get a recipe to start with, a pinch of salt and two cod: just enough for a stew. <b>New quest: Living off the Land.</b></p>`; },
      choices: [{ t: 'Open Cook & Craft', badge: '@craft', go: '@craft' }, { t: 'Later', go: S => window.WORLD.places[S.place || 'ysmund'].hub }] },
    w_hire: { art: S => (scenes[S.hireBack] || {}).art || 'scene_frozen_kettle', title: 'Looking for Hands',
      text: S => { const h = H.hires(S, S.place); return `<p>${h.length ? 'Word gets round that you are hiring. ' + (h.length === 1 ? 'Someone comes over to your table.' : 'Two people come over to your table.') : 'Nobody here is looking for work right now. Try again in a few days.'}</p>${h.map(m => `<p><b>${m.name}</b>, ${H.roleName(m.role)}, level ${m.lv}. ${m.motto}</p>`).join('')}`; },
      choices: [0, 1].map(i => ({ t: S => { const m = H.hires(S, S.place)[i]; return m ? `Hire ${m.name} (${H.roleName(m.role)}, ${m.wage} crowns a day)` : ''; }, show: S => !!H.hires(S, S.place)[i], repeat: true,
        need: S => H.seatFree(S), needTxt: 'No seat left on your cart', txt: S => `${S.lastHire} throws a bag on your cart. <b>${S.lastHire} joins your crew.</b> Wages are paid at the end of every journey.`,
        fx: S => { S.lastHire = H.hires(S, S.place)[i].name; H.hire(S, i); }, go: 'w_hire' })).concat([{ t: 'Back', go: S => S.hireBack || 'w_ysmund' }]) },
    w_exped: { art: hubArt, title: 'Search Parties',
      text: S => { const ids = H.sitesFrom(S, S.place), away = H.awayFrom(S, S.place);
        return `<p>Your crew gathers round. There are places near ${window.WORLD.places[S.place].name} where nobody goes any more, and that is exactly why there may be something left to find.</p>${ids.map(id => `<p><b>${H.siteName(id)}</b> (${window.EXPED.sites[id].days} ${window.EXPED.sites[id].days === 1 ? 'day' : 'days'}). ${H.siteDesc(id)}${H.partyAt(S, id).length ? ` <i>${H.partyAt(S, id).map(m => m.name).join(' and ')} ${H.partyAt(S, id).length > 1 ? 'are' : 'is'} out there now.</i>` : H.pickedClean(S, id) ? ` <i>Picked clean until day ${H.cleanUntil(S, id)}.</i>` : ''}</p>`).join('')}${away.length ? '' : H.present(S).length ? '' : '<p>Everyone in your crew is already out searching.</p>'}`; },
      choices: [0, 1, 2, 3].map(i => ({ repeat: true, t: S => { const id = H.sitesFrom(S, S.place)[i]; return id ? `Plan a search of ${H.siteName(id)}` : ''; },
        show: S => { const id = H.sitesFrom(S, S.place)[i]; return !!id && !H.partyAt(S, id).length && !H.pickedClean(S, id); }, need: S => H.present(S).length > 0, needTxt: 'Everyone is away',
        fx: S => { S.exSite = H.sitesFrom(S, S.place)[i]; }, go: 'w_exped_site' })).concat([
        { t: S => `Wait in town until the search party is back (day ${Math.min(...H.awayFrom(S, S.place).map(m => m.away.back))})`, show: S => H.awayFrom(S, S.place).length > 0, repeat: true,
          txt: 'You rest, mend your gear and watch the road.', fx: S => { H.waitForParty(S, S.place); }, go: S => window.WORLD.places[S.place].hub },
        { t: 'Back', go: S => window.WORLD.places[S.place].hub }]) },
    w_exped_site: { art: S => (window.IMAGES || {})['scene_' + S.exSite] ? 'scene_' + S.exSite : hubArt(S), title: 'Planning the Search',
      text: S => { const X = window.EXPED, site = X.sites[S.exSite];
        return `<p><b>${H.siteName(S.exSite)}.</b> ${H.siteDesc(S.exSite)}</p><p>The search takes ${site.days} ${site.days === 1 ? 'day' : 'days'} there and back. It needs ${({ survival: 'Survival', arms: 'Arms', lore: 'Lore' })[site.skill] || site.skill}. A ${site.roles.map(r => H.roleName(r).toLowerCase()).join(' or ')} helps, and so does every extra pair of hands. While they are gone, they do not help you on the road.</p>`; },
      choices: [0, 1, 2].map(i => partyChoice(S => { const p = H.present(S)[i]; return p ? [p] : []; }))
        .concat([partyChoice(S => H.present(S).length > 1 ? H.present(S) : []), { t: 'Back', go: 'w_exped' }]) },
    w_gh_seam: { art: 'scene_greyhold_mine', title: 'The New Seam',
      enter: S => { S.flags.ch2_hook = true; },
      text: () => '<p>Brann wipes his hands on his apron and lowers his voice. "You will hear it soon enough. Three days ago the night shift broke into a new seam. Blue crystal, the same as that stone of yours in Ysmund."</p><p>He looks at the dark mouth of the mine. "Since then there is a sound down there. Not knocking. Breathing. The Guild wants to dig on. The old clan wants it sealed. And two of my lads did not come up this morning."</p><p class="ch2note"><b>Chapter 2, The Hollow Below, begins here.</b> It is still being written. Until then the Rimewild is yours: trade, explore, and finish what you started.</p>',
      choices: [{ t: 'Back to the mine', go: 'w_gh_mine' }] },
    w_gh_deep: { art: 'scene_greyhold_mine', title: 'The Old Shaft',
      text: () => '<p>Your lantern lights rotten beams and fallen rock. Then you hear it: three knocks. And beneath them, the scrabbling of many legs.</p>',
      choices: [
        { t: 'Fight your way through', fight: 'crawlers' },
        { id: 'guard-holds-off', t: S => `Let ${H.crewName(S, 'guard')} hold them off`, crew: 'guard', check: ['arms', 4],
          ok: { txt: S => `${H.crewName(S, 'guard')} plants their feet in the tunnel and swings at anything with too many legs. You slip through behind.`, go: 'w_gh_ottar' },
          fail: { txt: 'There are too many of them. They come for you both.', fight: 'crawlers' } },
        { id: 'sneak-past', t: 'Shield your lantern and sneak past', check: ['stealth', 3],
          ok: { txt: 'Pale, eyeless things crawl over the rocks around you. Not one of them notices.', go: 'w_gh_ottar' },
          fail: { txt: 'A stone rolls under your boot. Every head turns.', fight: 'crawlers' } }
      ] },
    w_gh_ottar: { art: 'scene_greyhold_mine', title: 'The Knocker',
      enter: S => { S.flags.mine_done = true; },
      text: () => '<p>Behind a wall of fallen stone sits an ancient Drakkin with a pickaxe and a long white beard. "Took you long enough," he says. "Forty years I\'ve been knocking." He found a seam of blue crystal and refused to leave it. You help him out anyway.</p>',
      choices: [{ t: 'Climb back up', go: 'w_gh_mine' }] },
    w_gh_forge: { art: 'scene_greyhold_forge', title: 'The Forge',
      text: () => '<p>The smith works with her back to you, hammering a glowing bar. "If you want something made, wait. If you want to work, take a hammer."</p>',
      choices: [
        { id: 'work-bellows', t: 'Work the bellows for a day', time: 2, check: ['craft', 2], ok: { txt: S => `By evening your arms are on fire and the smith nods at you once. That is a lot, from her. <b>+8 crowns.</b>${S.flags.spikes_taught ? ' She shows you how she makes iron spikes for the ice. <b>New recipe: Iron Spikes.</b>' : ''}`, fx: S => { S.gold += 8; if (H.learn(S, 'iron_spikes')) S.flags.spikes_taught = true; else S.flags.spikes_taught = false; }, go: 'w_gh_forge' }, fail: { txt: 'You burn your sleeve and nearly the smith. She sends you away without a coin.', go: 'w_gh_forge' } },
        { t: 'Back to the street', go: 'w_greyhold' }
      ] },

    // ---------------- SALTMERE ----------------
    w_saltmere: { art: 'scene_saltmere', title: 'Saltmere', redirect: arrive('saltmere'),
      text: S => `<p>After the north, Saltmere feels almost warm. Merchant houses painted yellow and blue lean over the harbour, and somebody is always singing.</p><p>${night(S) ? 'The market stalls are shuttered. Music drifts from the taverns along the quay.' : 'The market is loud with spices, cloth and arguments.'}</p>`,
      choices: [
        { t: 'Walk through the market', day: true, go: 'w_sm_market' },
        searchChoice,
        ...craftChoice,
        { t: 'Trade at the Salt Exchange', day: true, need: S => !H.tradeClosed(S, 'saltmere'), needTxt: 'The merchants no longer trust you', go: '@market' },
        { t: 'Walk out to the salt flats', day: true, go: 'w_sm_flats' },
        { t: 'Visit Saltmere Abbey', day: true, go: 'w_sm_abbey' },
        { t: 'Go to the Striped Sail tavern', go: 'w_sm_tavern' },
        leave
      ] },
    w_sm_market: { art: 'scene_saltmere', title: 'The Market',
      text: () => '<p>Stalls of saffron, silk, oranges and dried fish. Trade will come later; for now you look, listen and try not to buy everything.</p>',
      choices: [
        { id: 'buy-wine-recipe', t: 'Buy the recipe for mulled wine (6 crowns)', show: S => !H.knows(S, 'mulled_wine'), need: S => S.gold >= 6, needTxt: 'Needs 6 crowns', txt: '"Wine, spices, and berries from the snow," the stallholder says. "Never let it boil." <b>New recipe: Mulled Spiced Wine.</b>', fx: S => { S.gold -= 6; H.learn(S, 'mulled_wine'); }, go: 'w_sm_market' },
        { id: 'buy-draught-recipe', t: 'Buy the recipe for healing draughts (10 crowns)', show: S => !H.knows(S, 'healing_draught'), need: S => S.gold >= 10, needTxt: 'Needs 10 crowns', txt: 'A herb-seller writes it down for you, slowly, with her tongue between her teeth. <b>New recipe: Healing Draught.</b> Brew it at an alchemy table.', fx: S => { S.gold -= 10; H.learn(S, 'healing_draught'); }, go: 'w_sm_market' },
        { t: 'Haggle for a healing draught (6 crowns)', repeat: true, need: S => S.gold >= 6, needTxt: 'Needs 6 crowns', txt: 'The seller sighs as if you have broken her heart. <b>+1 Healing Draught.</b>', fx: S => { S.gold -= 6; H.give(S, 'healing_draught'); }, go: 'w_sm_market' },
        { id: 'listen-merchants', t: 'Listen to the merchants', time: 1, txt: '"Northern furs sell for double here," a cloth merchant tells you. "And whale oil. If you ever have a cart, come and see me." <i>Trade arrives in a later update.</i>', go: 'w_sm_market' },
        { t: 'Back to the harbour', go: 'w_saltmere' }
      ] },
    w_sm_flats: { art: 'scene_salt_flats', title: 'The Salt Flats',
      text: () => '<p>South of the town the land gives up and becomes mud, pools and white crusts of salt. Salt-rakers in wide hats walk out with the tide, and come back before it.</p>',
      choices: [
        gatherAt('saltmere', 'w_sm_flats', 'Comb the salt flats at low tide', 'survival', 'Mud to your knees, salt in your hair, and something to show for it.', 'The tide comes in faster than you thought.', 'The rakers have taken the best of it'),
        { t: 'Back to the harbour', go: 'w_saltmere' }
      ] },
    w_sm_abbey: { art: 'scene_saltmere_abbey', title: 'Saltmere Abbey',
      text: () => '<p>Quiet halls of white stone. Felari sisters in grey robes walk between shelves of rolled star-charts.</p>',
      choices: [
        { id: 'ask-old-herbals', t: 'Ask Sister Ada about the old herbals', show: S => done(S, 'q_letter') && !H.knows(S, 'antidote'), txt: 'Ada brings a book older than the abbey. "Frostcap and bog herb," she reads. "Against every poison of the deep places." <b>New recipe: Antidote.</b>', fx: S => { H.learn(S, 'antidote'); }, go: 'w_sm_abbey' },
        { id: 'speak-with-ada', t: 'Speak with Sister Ada', starts: 'q_letter', show: S => !q(S, 'q_letter'), txt: '"You come from Ysmund?" Sister Ada\'s ears twitch. "Then carry this to the keeper of the beacon. Only the keeper. It is about the first fire." She presses a sealed letter into your hand. <b>New task.</b>', fx: S => { H.quest(S, 'q_letter', 'active'); H.give(S, 'sealed_letter'); }, xp: 1, go: 'w_sm_abbey' },
        { id: 'give-keepers-reply', t: "Give Sister Ada the keeper's reply", show: S => active(S, 'q_letter') && has(S, 'keeper_reply'), txt: 'Ada reads the reply and her tail goes very still. "Two fires," she says. "Then the old charts are right." She gives you the chart: a sea stack north of Ysmund, marked with a small flame. <b>+15 crowns, +1 Sea Chart.</b>', fx: S => { H.take(S, 'keeper_reply'); H.quest(S, 'q_letter', 'done'); S.gold += 15; H.give(S, 'sea_chart'); S.known.ruin = 1; S.flags.ruin_known = true; }, xp: 4, go: 'w_sm_abbey' },
        { t: 'Study the star-charts', show: S => !S.flags.saw_charts, repeat: true, time: 1, check: ['lore', 3], ok: { txt: 'You find a chart of the northern coast centuries old. The beacon is on it, and another flame, out at sea.', fx: S => { S.flags.saw_charts = true; }, xp: 2, go: 'w_sm_abbey' }, fail: { txt: 'The stars swim together. A sister gently takes the chart away before you drool on it.', go: 'w_sm_abbey' } },
        { t: 'Back to the harbour', go: 'w_saltmere' }
      ] },
    w_sm_tavern: { art: 'scene_saltmere_tavern', title: 'The Striped Sail',
      text: () => '<p>Lanterns, music and the smell of grilled fish. Sailors from five countries argue in four languages.</p>',
      choices: [
        { id: 'sit-with-lies', t: 'Sit down with Lies', show: S => !H.inCrew(S, 'lies') && H.canRejoin(S, 'lies'), need: S => H.seatFree(S), needTxt: 'No seat left on your cart',
          txt: 'A familiar laugh: Lies, from the boat to Ysmund, with a pile of other people\'s coins in front of her. "You again! Still dragging crates up and down the coast? Take me along. I know every price on this sea." <b>Lies joins your crew (Trader).</b>', fx: S => { H.joinNamed(S, 'lies'); }, go: 'w_sm_tavern' },
        { t: 'Look for people to hire', fx: S => { S.hireBack = 'w_sm_tavern'; }, go: 'w_hire' },
        { t: S => `Take a room ${H.bedTime(S)} (8 crowns)`, repeat: true, need: S => S.gold >= 8, needTxt: 'Needs 8 crowns', txt: S => 'Clean sheets. A window over the sea. You almost forget the north.' + H.stillUnwell(S), fx: S => { S.gold -= 8; H.sleep(S); }, go: 'w_sm_tavern' },
        workForBed('saltmere', 8, 'w_sm_tavern', 'Gut fish in the kitchen for a bed', 'A barrel of cod, a blunt knife, and a cook who sings. You sleep under the stairs and smell of the sea.'),
        { t: 'Back to the harbour', go: 'w_saltmere' }
      ] },

    // ---------------- THE DROWNED SPIRE ----------------
    w_ruin: { art: 'scene_drowned_spire', title: 'The Drowned Spire',
      text: S => `<p>The stone tower rises out of the grey sea on its stack of black rock. ${night(S) ? 'At night the tide is high and the causeway is gone under the waves.' : 'At low tide a causeway of slick stones leads out to it.'}</p>`,
      choices: [
        { t: S => `Let ${H.crewName(S, 'scout')} find a safe way across`, crew: 'scout', show: S => !S.flags.spire_done, repeat: true, need: S => !night(S), needTxt: 'Only at low tide, by day', check: ['survival', 3],
          ok: { txt: S => `${H.crewName(S, 'scout')} reads the stones like a book. You cross with dry boots.`, go: 'w_spire_in' }, fail: { txt: 'A wave catches you both. You reach the rock soaked. <b>−1 health.</b>', fx: S => { S.hp -= 1; }, go: 'w_spire_in' } },
        { t: 'Cross the causeway', show: S => !S.flags.spire_done, repeat: true, need: S => !night(S), needTxt: 'Only at low tide, by day', check: ['survival', 3],
          ok: { txt: 'You pick your way across the slick stones and reach the rock dry.', go: 'w_spire_in' },
          fail: { txt: 'A wave knocks you flat. You crawl the last stretch soaked and shaking. <b>−2 health</b>, and you are <b>Frostbitten</b>.', fx: S => { S.hp -= 2; H.addCondition(S, 'frostbitten'); }, go: 'w_spire_in' } },
        { t: 'Cross with iron spikes on your boots', show: S => !S.flags.spire_done && has(S, 'iron_spikes'), repeat: true, need: S => !night(S), needTxt: 'Only at low tide, by day', txt: 'The spikes bite into the slick stones. You walk across as if it were a dry road.', go: 'w_spire_in' },
        { t: 'Cook and craft', show: S => !!S.flags.spire_done, go: '@craft' },
        { t: 'Make camp on the cliff and wait for low tide', show: S => night(S) && !S.flags.spire_done, repeat: true, txt: 'You wait out the night in a hollow of the cliff, watching a faint light flicker on top of the tower.', fx: S => { H.untilMorning(S); }, go: 'w_ruin' },
        leave
      ] },
    w_spire_in: { art: 'scene_spire_stairs', title: 'Inside the Spire',
      text: () => '<p>Stairs spiral up through the inside of the tower. The walls are carved with runes, and some of them still glow faintly.</p>',
      choices: [
        // The chest: pick the lock (a test; a failed one breaks the picks), or force it. Forcing hurts, and after
        // three tries your hands and shoulders need a rest (S.sore, cleared by H.rest).
        { t: 'Pick the lock of the rusted chest', show: S => !S.flags.spire_chest, repeat: true, need: S => has(S, 'lockpicks'), needTxt: 'Needs Iron Lockpicks', check: ['stealth', 3], bonus: S => S.bg === 'thief' ? 1 : 0,
          ok: { txt: 'The lock is old and full of salt, but it remembers how to open. Click. ' + CHEST, fx: chestFx, go: 'w_spire_in' },
          fail: { txt: 'Salt and rust. Something snaps inside the lock, and it is your pick. <b>−1 Iron Lockpicks.</b>', fx: S => { H.take(S, 'lockpicks'); }, go: 'w_spire_in' } },
        { id: 'guardchest', t: S => `Let ${H.crewName(S, 'guard')} force the chest`, crew: 'guard', show: S => !S.flags.spire_chest, repeat: true, check: ['arms', 4],
          need: S => sore(S) < SORE, needTxt: 'Your hands and shoulders need a rest first',
          ok: { txt: S => `${H.crewName(S, 'guard')} grunts once and the lid gives. ` + CHEST, fx: chestFx, go: 'w_spire_in' },
          fail: { txt: S => `Not even a creak. You both lean on it, and something in your shoulder says no. <b>−2 health.</b>`, fx: S => { S.hp -= 2; strain(S); }, go: 'w_spire_in' } },
        { t: 'Force open the rusted chest under the stairs', show: S => !S.flags.spire_chest, repeat: true, check: ['arms', 4],
          need: S => sore(S) < SORE, needTxt: 'Your hands and shoulders need a rest first',
          ok: { txt: CHEST, fx: chestFx, go: 'w_spire_in' },
          fail: { txt: S => `The lid will not move, and your fingers will not forget it. <b>−2 health.</b>${sore(S) + 1 >= SORE ? ' Your hands are shaking. You need to rest before you try again.' : ''}`, fx: S => { S.hp -= 2; strain(S); }, go: 'w_spire_in' } },
        { id: 'read-the-runes', t: 'Read the runes', check: ['lore', 3], bonus: S => S.flags.saw_charts || has(S, 'sea_chart') ? 1 : 0,
          ok: { txt: '<i>Two fires keep the dark: one on the land, one on the sea.</i> The words are old, but you are sure of them.', fx: S => { S.flags.spire_runes = true; }, xp: 2, go: 'w_spire_top' },
          fail: { txt: 'The runes make no sense to you. You climb on.', go: 'w_spire_top' } },
        { t: 'Climb straight to the top', go: 'w_spire_top' }
      ] },
    w_spire_top: { art: 'scene_spire_top', title: 'The First Fire',
      text: () => '<p>At the top stands a cold stone bowl. Beside it, a pale figure turns towards you: one of the Hollowed, frost on its clothes, guarding a small brass lantern.</p>',
      choices: [
        { t: 'Fight the Hollowed', fight: 'spire_hollow' },
        { id: 'slip-past-to-lantern', t: 'Slip past and take the lantern', check: ['stealth', 4],
          ok: { txt: 'You lift the lantern from under its nose. For a moment it flares gold in your hand, and the Hollowed crumbles into mist.', fx: S => { H.give(S, 'keepers_lantern'); S.flags.spire_done = true; }, xp: 4, go: 'w_spire_end' },
          fail: { txt: 'Its head snaps round. Cold fingers reach for you.', fight: 'spire_hollow' } }
      ] },
    w_spire_won: { art: 'scene_spire_top', title: 'The First Fire',
      enter: S => { S.flags.spire_done = true; H.give(S, 'keepers_lantern'); },
      text: () => '<p>The Hollowed falls apart into mist. The brass lantern lies in the stone bowl. When you pick it up, it glows gold all the way through.</p>',
      choices: [{ t: 'Climb down', go: 'w_spire_end' }] },
    w_spire_end: { art: 'scene_drowned_spire', title: 'Back to Shore',
      text: S => `<p>You cross back before the tide turns.${active(S, 'q_ruin') ? ' Edda, the beacon keeper, will want to hear about this. She works at night.' : ''}</p>`,
      choices: [{ t: 'Back to the cliff', go: 'w_ruin' }] }
  };

  // ---------------- EVENTS ----------------
  const city = (_place, id, title, art, text, choices) => { scenes[id] = { art, title: 'City Event: ' + title, text: () => `<p>${text}</p>`, choices }; return id; };
  const road = (id, title, art, text, choices) => { scenes[id] = { art, title: 'Road Event: ' + title, text: () => `<p>${text}</p>`, choices }; return id; };
  // Locks. On an ordinary lock picks always work; on these it is a test, and a failed one breaks them.
  const PICKS = 'lockpicks', hasPicks = S => has(S, PICKS);
  const pick = (dc, ok, fail) => ({ id: 'pick-lock', t: 'Pick the lock (Iron Lockpicks)', need: hasPicks, needTxt: 'Needs Iron Lockpicks', check: ['stealth', dc], bonus: S => S.bg === 'thief' ? 1 : 0, ok,
    fail: { txt: fail + ' <b>−1 Iron Lockpicks.</b>', fx: S => { H.take(S, PICKS); }, go: A } });
  city('any', 'wv_ct_strongbox', 'The Lost Key', S => scenes[window.WORLD.places[S.place || 'ysmund'].hub].art, 'A cloth merchant sits on an iron strongbox in the middle of the street, close to tears. "The key is at the bottom of the harbour, my husband says. My whole season is in here. The smith wants a day and ten crowns to cut it open."', [
    pick(4, { txt: 'You kneel, listen, and turn. Click. She throws her arms round your neck, and then counts out a fair share. <b>+16 crowns.</b>', fx: S => { S.gold += 16; }, xp: 2, go: A }, 'Something snaps, and it is not the lock. She pats your shoulder and sends for the smith.'),
    { id: 'hit-it', t: 'Hit it with something heavy', check: ['arms', 4], ok: { txt: 'The hinges give before you do. Half the bottles inside gave too. <b>+6 crowns.</b>', fx: S => { S.gold += 6; }, xp: 1, go: A }, fail: { txt: 'The box has a dent. So has your pride. <b>−1 health.</b>', fx: S => { S.hp -= 1; }, go: A } },
    { id: 'wish-her-luck', t: 'Wish her luck', txt: 'Behind you, somebody starts to look for a very long hook.', go: A }]);
  const decks = {
    city_ysmund: ['wv_ct_strongbox',
      city('ysmund', 'wv_ys_song', 'A New Song', 'scene_ysmund_square', 'Children in the square are singing a song about the night the beacon nearly went out. One verse is about you. It is not accurate.', [
        { id: 'correct-them', t: 'Correct them', txt: 'They listen carefully, then sing the old verse louder. You give up.', go: A },
        { id: 'teach-a-verse', t: 'Teach them a better verse', check: ['persuasion', 2], ok: { txt: 'By evening the whole square is singing your version. You feel <b>Inspired</b>.', fx: S => { S.conditions.inspired = true; }, go: A }, fail: { txt: 'They tell you your verse does not rhyme. It does not.', go: A } }]),
      city('ysmund', 'wv_ys_ice', 'Thin Ice', 'scene_harbour', 'A dog has wandered out onto the harbour ice. The ice is groaning.', [
        { id: 'go-after-it', t: 'Go out after it', check: ['survival', 3], ok: { txt: 'You crawl out flat on your belly and drag the dog back. Its owner, a fisherman, presses coins into your hand. <b>+4 crowns.</b>', fx: S => { S.gold += 4; }, go: A }, fail: { txt: 'The ice cracks under you. You get the dog, and a soaking. You are <b>Frostbitten</b>.', fx: S => { H.addCondition(S, 'frostbitten'); }, go: A } },
        { id: 'call-it-back', t: 'Call it back', txt: 'It ignores you, then trots back on its own when it gets bored. Dogs.', go: A }]),
      city('ysmund', 'wv_ys_debt', 'An Old Friend', 'scene_sunken_quay', 'A smuggler from the Sunken Quay falls into step beside you. "Mira says hello. Mira also says the roads are dangerous for people without friends."', [
        { id: 'buy-her-a-drink', t: 'Buy her a drink (3 crowns)', need: S => S.gold >= 3, needTxt: 'Needs 3 crowns', txt: '"Smart," she says, and tells you which inns on the pass are safe. <b>+1 Quay.</b>', fx: S => { S.gold -= 3; S.rep.quay += 1; }, go: A },
        { id: 'you-have-friends', t: 'Tell her you have friends', txt: 'She looks you up and down, laughs and disappears into the crowd.', go: A }])
    ],
    city_camp: [
      city('camp', 'wv_cp_race', 'The Sled Race', 'scene_hvitmark', 'The young hunters are racing dog sleds across the plain. One of them offers you a sled and a grin.', [
        { id: 'race-them', t: 'Race them', check: ['survival', 3], ok: { txt: 'You win by a nose and fall off at the finish. The camp roars. <b>+1 Rimeborn.</b>', fx: S => { S.rep.rimeborn += 1; }, xp: 2, go: A }, fail: { txt: 'The dogs take you in a large circle and bring you back to where you started.', go: A } },
        { id: 'watch-and-cheer', t: 'Watch and cheer', txt: 'You cheer for the smallest sled. It wins. Everyone looks at you like you knew.', go: A }]),
      city('camp', 'wv_cp_aurora', 'Lights in the Sky', 'scene_hvitmark', 'An old woman points at the northern lights. "They are dancing for the dead tonight. Will you dance with them?"', [
        { id: 'dance', t: 'Dance', txt: 'You dance badly and happily. The old woman says your dead are proud of you. You feel <b>Inspired</b>.', fx: S => { S.conditions.inspired = true; }, go: A },
        { id: 'decline', t: 'Politely decline', txt: 'She shrugs. "Your loss. They dance better than you."', go: A }]),
      city('camp', 'wv_cp_spear', 'A Challenge', 'scene_hvitmark', 'A young Rimeborn warrior plants his spear in the snow in front of you. "Outsider. Wrestle me."', [
        { id: 'wrestle-him', t: 'Wrestle him', check: ['arms', 3], ok: { txt: 'You throw him into a snowdrift. He climbs out laughing and offers you his hand. <b>+1 Rimeborn.</b>', fx: S => { S.rep.rimeborn += 1; }, xp: 2, go: A }, fail: { txt: 'You end up face down in the snow. He helps you up, very pleased with himself.', go: A } },
        { id: 'stare-down', t: 'Stare him down', check: ['intimidation', 3], ok: { txt: 'He blinks first. His friends never let him forget it.', go: A }, fail: { txt: 'He keeps staring. You leave. He keeps staring.', go: A } }])
    ],
    city_greyhold: ['wv_ct_strongbox',
      city('greyhold', 'wv_gh_cart', 'Runaway Cart', 'scene_greyhold', 'A loaded ore cart breaks loose at the top of the street and comes rattling down, straight at a group of children.', [
        { id: 'stop-the-cart', t: 'Throw your weight against it', check: ['arms', 3], ok: { txt: 'The cart slams into you and stops. You will feel that tomorrow. The parents will not forget it. <b>+5 crowns.</b>', fx: S => { S.gold += 5; S.hp -= 1; }, xp: 2, go: A }, fail: { txt: 'You knock it off course, and yourself into a wall. <b>−3 health.</b> The children are safe.', fx: S => { S.hp -= 3; }, go: A } },
        { id: 'shout-warning', t: 'Shout a warning', txt: 'The children scatter. The cart crashes into a fence, which nobody liked anyway.', go: A }]),
      city('greyhold', 'wv_gh_toll', 'The Toll Keeper', 'scene_road_pass', 'A Drakkin toll keeper holds out a scaly hand. "Road tax. Two crowns. Or a good reason."', [
        { id: 'pay-toll', t: 'Pay (2 crowns)', need: S => S.gold >= 2, needTxt: 'Needs 2 crowns', txt: 'He bites the coins, nods and waves you on.', fx: S => { S.gold -= 2; }, go: A },
        { id: 'show-badge', t: 'Show him your Watch badge', show: S => has(S, 'watch_badge'), txt: 'He reads the iron crest with one finger. "Holm," he says. "She once made me pay my own toll." He steps aside, and he almost salutes.', go: A },
        { id: 'give-a-reason', t: 'Give him a good reason', check: ['persuasion', 3], ok: { txt: 'He laughs so hard he forgets the tax.', go: A }, fail: { txt: '"Not good enough." <b>−4 crowns.</b>', fx: S => { S.gold = Math.max(0, S.gold - 4); }, go: A } }]),
      city('greyhold', 'wv_gh_crystal', 'Blue Light', 'scene_greyhold_mine', 'A miner shows you a sliver of blue crystal, glowing softly in her palm. "Found it deep. Want it? Five crowns."', [
        { id: 'buy-crystal', t: 'Buy it (5 crowns)', need: S => S.gold >= 5, needTxt: 'Needs 5 crowns', txt: 'It is warm, which crystal should not be. <b>+1 Spark Shard.</b>', fx: S => { S.gold -= 5; H.give(S, 'spark_shard'); }, go: A },
        { id: 'ask-where-found', t: 'Ask where she found it', check: ['lore', 3], ok: { txt: '"In the old shaft," she whispers. "Where the knocking is."', fx: S => { S.flags.heard_knocking = true; }, go: A }, fail: { txt: '"Deep," she says, and nothing else.', go: A } }])
    ],
    city_saltmere: ['wv_ct_strongbox',
      city('saltmere', 'wv_sm_cat', 'A Lost Kitten', 'scene_saltmere', 'A Felari boy is crying on the quay. His kitten has climbed the mast of a moored ship and will not come down.', [
        { id: 'climb-after-cat', t: 'Climb up after it', check: ['stealth', 2], ok: { txt: 'You bring it down in your hood. The boy\'s mother gives you a bag of oranges and three coins. <b>+3 crowns.</b>', fx: S => { S.gold += 3; }, go: A }, fail: { txt: 'The kitten comes down by itself, using your face as a ladder.', fx: S => { S.hp -= 1; }, go: A } },
        { id: 'hold-out-fish', t: 'Hold out a piece of fish', txt: 'The kitten is down in three seconds. The boy looks at you as if you are a wizard.', go: A }]),
      city('saltmere', 'wv_sm_preacher', 'The Preacher', 'scene_saltmere', 'A preacher on a barrel shouts that the Pale Silence is coming south. "Ysmund\'s beacon failed once! It will fail again!" People are listening.', [
        { id: 'tell-what-happened', t: 'Tell them what really happened', check: ['persuasion', 3], ok: { txt: 'You tell them about the night the beacon was lit again. The crowd drifts away from the barrel. The preacher glares at you.', xp: 2, go: A }, fail: { txt: 'Nobody believes a stranger from the north.', go: A } },
        { id: 'walk-on', t: 'Walk on', txt: 'His voice follows you down the street.', go: A }]),
      city('saltmere', 'wv_sm_cutpurse', 'Quick Fingers', 'scene_saltmere', 'In the crowd you feel a hand slide into your coat.', [
        { id: 'grab-wrist', t: 'Grab the wrist', check: ['stealth', 3], bonus: S => S.bg === 'thief' ? 2 : 0, ok: { txt: 'A Felari girl yelps and drops your purse. You let her go with a warning and two crowns. She stares at you, then grins.', fx: S => { S.gold -= 2; }, go: A }, fail: { txt: 'Gone. <b>−6 crowns.</b>', fx: S => { S.gold = Math.max(0, S.gold - 6); }, go: A } }])
    ],
    road: [
      road('wv_rd_sledge', 'The Sledge in the Ditch', 'scene_road_pass', 'A freight sledge lies on its side below the road, half under the snow. No tracks lead away from it. Chained to the frame is a chest with a Guild lock.', [
        pick(4, { txt: 'It takes a while with cold fingers, but the lock opens. Whoever packed this knew what winter is. <b>+8 crowns, +1 Silver, +1 Healing Draught.</b>', fx: S => { S.gold += 8; H.giveMat(S, 'silver', 1); H.give(S, 'healing_draught'); }, xp: 2, go: A }, 'The pick bends, then breaks off in the lock. The chest is staying where it is.'),
        { id: 'search-the-snow', t: 'Search the snow around it', check: ['survival', 3], ok: { txt: 'A crate has burst open further down. Most of it is spoiled, not all. <b>+2 Iron ore.</b>', fx: S => { H.giveMat(S, 'iron_ore', 2); }, go: A }, fail: { txt: 'Snow, splinters, and one very cold boot.', go: A } },
        { t: 'Leave it to the snow', go: A }]),
      road('wv_rd_rovers', 'Rovers', 'scene_road_pass', 'Three figures with scarves over their faces step out from behind the rocks. "Your purse, or your teeth."', [
        { t: 'Fight', fight: 'rovers' },
        { id: 'pay-rovers', t: 'Hand over 8 crowns', need: S => S.gold >= 8, needTxt: 'Needs 8 crowns', txt: 'They count it twice and let you pass, laughing.', fx: S => { S.gold -= 8; }, go: A },
        { id: 'talk-your-way-out', t: 'Talk your way out', check: ['deceit', 3], ok: { txt: 'You tell them the Watch is right behind you. Somehow, they believe it.', go: A }, fail: { txt: 'They do not believe a word.', fight: 'rovers' } }]),
      road('wv_rd_traveller', 'A Fellow Traveller', 'scene_road_coast', 'An old peddler with a mule asks if he can walk with you for a while. "Safer in twos."', [
        { id: 'walk-together', t: 'Walk together', txt: 'He talks the whole way, mostly about his knees. At the crossroads he gives you a draught "for luck". <b>+1 Healing Draught.</b>', fx: S => { H.give(S, 'healing_draught'); }, go: A },
        { id: 'travel-alone', t: 'Travel alone', txt: 'He waves you off without hard feelings.', go: A }]),
      road('wv_rd_storm', 'Whiteout', 'scene_road_pass', 'The wind rises and the world turns white. You cannot see your own hands.', [
        { id: 'dig-in', t: 'Dig in and wait', txt: 'You wait it out in a snow hollow. It costs you half a day.', fx: S => { H.passTime(S, 2); }, go: A },
        { id: 'push-on', t: 'Push on', check: ['survival', 3], ok: { txt: 'You keep the road by feel and come out the other side.', go: A }, fail: { txt: 'You wander for hours and arrive <b>Exhausted</b>.', fx: S => { S.conditions.exhausted = true; }, go: A } }]),
      road('wv_rd_shrine', 'A Wayside Shrine', 'scene_ice_shrine', 'A small shrine to the Hearth stands by the road, its candle long gone out.', [
        { id: 'light-candle', t: 'Light the candle', txt: 'The flame catches at once, though the wind is strong. You feel watched over. <b>+1 Blessing card.</b>', fx: S => { H.addCard(S, 'blessing'); }, go: A },
        { t: 'Walk on', go: A }]),
      road('wv_rd_axle', 'A Cracked Axle', 'scene_road_coast', 'Halfway up a hill your cart lurches, and something cracks underneath. The crates shift.', [
        { id: 'splint-axle', t: 'Splint the axle', check: ['craft', 2], ok: { txt: 'A branch, some rope and a lot of patience. It holds.', go: A }, fail: { txt: S => `It holds, just. But one crate tumbles into the ditch and splits open, and the axle is not what it was. <b>Lost: ${S.flags.lost_cargo}. Your cart is damaged and carries only half${S.flags.lost_more ? `: you have to leave ${S.flags.lost_more} by the road` : ''}.</b>`, fx: S => { S.flags.lost_cargo = H.loseCargo(S, 1); S.flags.lost_more = H.damageCart(S); }, go: A } },
        { id: 'lighten-load', t: 'Lighten the load and push on', txt: S => `You leave a crate by the road for whoever finds it. <b>Lost: ${S.flags.lost_cargo}.</b>`, fx: S => { S.flags.lost_cargo = H.loseCargo(S, 1); }, go: A }]),
      road('wv_rd_rain', 'Freezing Rain', 'scene_road_coast', 'Rain turns to ice as it falls. It drips through every gap in your load.', [
        { id: 'push-on', t: 'Push on and hope', txt: S => H.covered(S) ? 'Your wagon\'s canvas holds. Underneath, everything stays dry.' : `Water gets into one crate and ruins it. <b>Lost: ${S.flags.lost_cargo}.</b>`, fx: S => { if (!H.covered(S)) S.flags.lost_cargo = H.loseCargo(S, 1); }, go: A },
        { id: 'shelter-under-trees', t: 'Shelter under the trees for a day', txt: 'You lose a day, but not a crate.', fx: S => { H.passTime(S, 4); }, go: A }]),
      road('wv_rd_scrap', 'A Burnt-out Camp', 'scene_road_coast', 'The remains of a camp by the road: a cold fire, a torn pack, and a tin box half buried in the ash.', [
        { id: 'open-tin', t: 'Open the tin box', txt: S => S.lastFind, fx: S => { const r = H.unknownRecipe(S, ['fish_stew', 'healing_draught', 'firepot', 'hunters_snare', 'mulled_wine']); if (r) { H.learn(S, r); S.lastFind = `A recipe, written in a careful hand. <b>New recipe: ${H.recipeName(r)}.</b>`; } else { H.giveMat(S, 'salt', 2); S.lastFind = 'Only salt. Someone was saving it. <b>+2 Salt.</b>'; } }, go: A },
        { t: 'Leave it alone', go: A }]),
      road('wv_rd_cart', 'A Broken Wheel', 'scene_road_coast', 'A merchant\'s cart lies tilted in the ditch. The merchant is sitting on it, looking at the sky.', [
        { id: 'fix-wheel', t: 'Help fix the wheel', check: ['craft', 2], ok: { txt: 'With a rope and some swearing, the cart rolls again. <b>+6 crowns.</b>', fx: S => { S.gold += 6; }, xp: 2, go: A }, fail: { txt: 'The wheel falls off again. You both laugh about it, eventually.', go: A } },
        { t: 'Wish him luck', go: A }]),
      road('wv_rd_wolves', 'Hungry Wolves', 'scene_icewood', 'Grey shapes trot along beside the road, keeping pace. Waiting for you to slip.', [
        { t: 'Fight', fight: 'road_wolves_w' },
        { id: 'keep-fire-burning', t: 'Keep a fire burning and walk on', check: ['survival', 3], ok: { txt: 'The wolves follow you to the edge of their land, then let you go.', go: A }, fail: { txt: 'They do not care about your fire.', fight: 'road_wolves_w' } }])
    ],
    snow: [
      road('wv_sn_tracks', 'Strange Tracks', 'scene_icewood', 'Huge paw prints cross the road, each one as wide as a shield.', [
        { id: 'follow-tracks', t: 'Follow them', check: ['survival', 3], ok: { txt: 'They lead to a cave, and a sleeping white bear. You back away very, very quietly. At least now you know where it lives.', xp: 2, go: A }, fail: { txt: 'You lose them in fresh snow.', go: A } },
        { id: 'take-the-long-way', t: 'Take the long way round', fx: S => { H.passTime(S, 1); }, txt: 'You lose a few hours, and keep all your limbs.', go: A }])
    ],
    pass: [
      road('wv_ps_rockfall', 'Rockfall', 'scene_road_pass', 'With a crack like thunder, rocks come tumbling down the slope above you.', [
        { id: 'run', t: 'Run', check: ['stealth', 2], ok: { txt: 'You dive behind a boulder as the rocks thunder past.', go: A }, fail: { txt: 'A stone clips your shoulder. <b>−3 health.</b>', fx: S => { S.hp -= 3; }, go: A } },
        { id: 'shelter-at-cliff', t: 'Shelter against the cliff', check: ['survival', 2], ok: { txt: 'The rocks bounce right over you.', go: A }, fail: { txt: 'A small rock finds you anyway. <b>−2 health.</b>', fx: S => { S.hp -= 2; }, go: A } }])
    ],
    night: [
      road('wv_nt_lights', 'Lights in the Dark', 'scene_pale_silence', 'Pale lights drift across the snow towards you. No lanterns. No people holding them.', [
        { id: 'run-for-it', t: 'Run for it', check: ['survival', 3], ok: { txt: 'You run until the lights fall behind. You do not look back.', go: A }, fail: { txt: 'They catch up. Cold touches your skin, and is gone. You are <b>Frostbitten</b>.', fx: S => { H.addCondition(S, 'frostbitten'); }, go: A } },
        { id: 'stand-still-with-light', t: 'Stand still and hold up a light', need: S => has(S, 'keepers_lantern') || S.perks.includes('firebolt') || S.race === 'drakkin', needTxt: 'Needs a light of your own', txt: 'The lights stop, flicker, and drift away from your flame.', xp: 2, go: A }]),
      road('wv_nt_hollowed', 'A Figure on the Road', 'scene_pale_silence', 'Someone stands in the middle of the road. Frost covers their clothes. They turn their head towards you very slowly.', [
        { t: 'Fight', fight: 'night_hollow' },
        { id: 'creep-past', t: 'Leave the road and creep past', check: ['stealth', 3], ok: { txt: 'You make a wide circle through the snow. It never moves.', go: A }, fail: { txt: 'It turns as you pass.', fight: 'night_hollow' } }]),
      road('wv_nt_inn', 'A Light in a Window', 'scene_frozen_kettle', 'A farmhouse with one lit window. A woman opens the door before you knock. "Nobody should be on the road at night. Come in."', [
        { id: 'accept-bed', t: 'Accept', txt: 'She gives you soup and a place by the fire, and will not take money.', fx: S => { H.rest(S); }, go: A },
        { t: 'Thank her and walk on', go: A }])
    ]
  };

  const encounters = {
    ice_bear: { enemies: ['ice_bear'], win: 'w_camp_saved', winFx: S => { S.rep.rimeborn += 1; } },
    crawlers: { enemies: ['deepcrawler', 'deepcrawler'], win: 'w_gh_ottar' },
    spire_hollow: { enemies: ['hollowed'], win: 'w_spire_won' },
    rovers: { enemies: ['road_reaver', 'road_reaver', 'road_reaver'], win: S => S.after || 'w_ysmund', winFx: S => { S.flags.rovers_beaten = true; S.gold += 6; } },
    road_wolves_w: { enemies: ['frost_wolf', 'frost_wolf'], win: S => S.after || 'w_ysmund' },
    night_hollow: { enemies: ['hollowed'], win: S => S.after || 'w_ysmund' }
  };

  const quests = {
    q_ruin: { title: 'The First Fire', type: 'Side quest', glyph: 'F', colour: '#B8752A', where: 'Ysmund · the Drowned Spire',
      text: S => done(S, 'q_ruin') ? 'Two fires kept the Silence away: one on the land and one on the sea. Edda knows now.' : S.flags.spire_done ? 'You found the first fire. Tell Edda, the beacon keeper. She works at night.' : 'Edda, the beacon keeper, sees a light on the old sea stack some nights, where the Vael built a second tower.',
      steps: [['Find out where the light on the sea is', S => !!S.known.ruin], ['Search the Drowned Spire at low tide', f('spire_done')], ['Tell Edda what you found, at night', S => done(S, 'q_ruin')]],
      choices: [[f('spire_runes'), 'Read the runes in the Spire', 'Two fires'], [S => has(S, 'keepers_lantern'), 'Took the brass lantern', 'It glows gold']],
      reward: '20 crowns · the Keeper\'s Lantern' },
    q_hunt: { title: 'The Lost Hunters', type: 'Side quest', glyph: 'H', colour: '#5E9A9B', where: 'Hvitmark Camp',
      text: S => done(S, 'q_hunt') ? 'You brought Siv\'s hunters home.' : 'Five Rimeborn hunters went after the great white bear and never came back.',
      steps: [['Follow the hunters\' trail from the fire, by day', f('hunters_found')], ['Tell Elder Siv', S => done(S, 'q_hunt')]],
      choices: [], reward: '15 crowns · +2 Rimeborn' },
    q_mine: { title: 'Three Knocks', type: 'Side quest', glyph: 'K', colour: '#B04A34', where: 'Greyhold mine',
      text: S => done(S, 'q_mine') ? 'The knocker was old Ottar, stubborn as stone.' : 'Something knocks in the old shaft every night. Foreman Brann wants to know what.',
      steps: [['Go down the old shaft at night', f('mine_done')], ['Tell Foreman Brann', S => done(S, 'q_mine')]],
      choices: [], reward: '25 crowns' },
    q_craft: { title: 'Living off the Land', type: 'Side quest', glyph: 'L', colour: '#8FB56A', where: 'Anywhere in the Rimewild',
      text: S => done(S, 'q_craft') ? 'You can feed yourself now, and more. The road feels shorter.' : 'Learn to live off the land: gather, cook, eat what you made, and learn something new.',
      steps: [['Gather something (fish, hunt, dig or forage in a town)', f('craft_gathered')], ['Cook a meal at a campfire (Cook and craft)', f('craft_cooked')], ['Eat what you cooked (Hero → Pack)', f('craft_ate')], ['Learn a new recipe', f('craft_learned')]],
      choices: [], reward: '10 crowns · a hunter\'s snare',
      done: S => { S.gold += 10; H.give(S, 'hunters_snare'); H.addXp(S, 3); }, doneText: 'Quest done: Living off the Land. +10 crowns, +1 Hunter\'s Snare.' },
    q_compass: { title: "A Brother's Compass", type: 'Side quest', glyph: 'C', colour: '#7D8C97', where: 'Ysmund harbour',
      text: S => done(S, 'q_compass') ? 'You gave Rurik his brother\'s compass. He has a boat for you, any time.' : 'You still carry the brass compass from the wreck of the Grey Tern. It belonged to Rurik\'s brother.',
      steps: [['Give the compass to Rurik in Ysmund harbour', S => done(S, 'q_compass')]],
      choices: [], reward: '+1 Sunken Quay · a friend with a boat' },
    q_letter: { title: 'A Letter for the Keeper', type: 'Side quest', glyph: 'L', colour: '#8C7BB8', where: 'Saltmere Abbey · Ysmund',
      text: S => done(S, 'q_letter') ? 'The sisters and the keeper know about the two fires now.' : 'Sister Ada asked you to bring a sealed letter to the beacon keeper in Ysmund.',
      steps: [['Bring the letter to the beacon keeper in Ysmund, at night', S => !has(S, 'sealed_letter')], ['Bring the reply back to Sister Ada', S => done(S, 'q_letter')]],
      choices: [], reward: '15 crowns · the Sea Chart' }
  };

  window.CHAPTERS.world = {
    id: 'world', title: 'The Rimewild', place: 'the Rimewild', start: 'w_ysmund',
    hub: S => window.WORLD.places[S.place || 'ysmund'].hub,
    scenes, encounters, quests, decks,
    // The main quest card in the journal. Between two chapters it points the way to the next one (each chapter
    // file adds a stage to mainStages: when it applies, and the card, or null while the chapter's own quest runs).
    // When no stage applies, this card shows: you have played all there is, and the Rimewild is yours.
    main: { title: 'The Rimewild', type: 'Between the chapters', glyph: 'R', colour: '#5E9A9B', where: 'The Rimewild coast',
      text: () => 'The roads are open. Trade, explore and finish what you started, until the next chapter calls you.',
      steps: [], reward: 'The next chapter is still being written' },
    mainStages: [],
    clues: ['spire_runes', 'two_fires', 'saw_charts'],
    // Which quest a clue belongs to in the journal (the rest go with the main quest).
    clueQuest: { spire_runes: 'q_ruin', two_fires: 'q_ruin', saw_charts: 'q_letter' },
    echoes: [],
    init: S => { S.decks = S.decks || {}; for (const k in decks) S.decks[k] = shuffle(decks[k].slice()); S.visited = { ysmund: 1 }; }
  };
  // Where you learn the recipes of phase C (data/crafting.js). Each goes just before the scene's way back.
  const learnAt = (id, ...ch) => scenes[id].choices.splice(scenes[id].choices.length - 1, 0, ...ch);
  // Choosing your skills again: one place on the coast, the Still Pool under Saltmere Abbey. First the story, then
  // a page that names every skill you would lose, and only then does it happen.
  const mine = S => H.classTalentsOf(S).map(id => (window.LANG.en.perks[id] || [id])[0]);
  learnAt('w_sm_abbey', { t: 'Ask about the pool under the abbey', show: S => H.canRethink(S), go: 'w_pool' });
  scenes.w_pool = { art: 'scene_saltmere_abbey', title: 'The Still Pool',
    text: S => `<p>Sister Ada takes a lamp and leads you down, further than you thought the abbey went. At the bottom of the stairs lies a round pool, so still that the lamp seems to burn twice.</p><p>"Sailors come here," she says. "Widows. Once, a king. The water shows you the road you did not take. Step in, and you may take it after all. But it keeps the one you walked." She holds up the lamp and looks at you. "Most people look, and go home. That is allowed."</p><p><i>The pool gives back the points of all your class skills, to choose again. The abbey asks ${H.rethinkPrice(S)} crowns for the lamp oil.</i></p>`,
    choices: [{ t: 'Look into the water', show: S => H.canRethink(S), go: 'w_pool_sure' }, { t: 'Climb back up', go: 'w_sm_abbey' }] };
  scenes.w_pool_sure = { art: 'scene_saltmere_abbey', title: 'The Road You Did Not Take',
    text: S => { const m = mine(S); return `<p>Your own face looks up at you, and behind it somebody who chose differently at every turn. One step, and it is done.</p><p><b>You will forget ${m.length === 1 ? 'this skill' : `these ${m.length} skills`}: ${m.join(', ')}.</b> You get the points back to spend again. The skills of your folk and your origin stay.</p>`; },
    choices: [
      { t: S => `Yes, step in and forget them all (${H.rethinkPrice(S)} crowns)`, show: S => H.canRethink(S), repeat: true, need: S => S.gold >= H.rethinkPrice(S), needTxt: S => `Needs ${H.rethinkPrice(S)} crowns`,
        txt: 'The water is not cold. It is not anything. When you climb out, your hands feel new, as if they are waiting to hear what they are good at. <b>Your skill points are back. Spend them on the Skills page.</b>',
        fx: S => { S.gold -= H.rethinkPrice(S); H.rethink(S); }, go: 'w_sm_abbey' },
      { t: 'No, step back from the edge', go: 'w_sm_abbey' }] };
  learnAt('w_gh_inn', { t: "Eat a miner's pie (4 crowns)", show: S => !H.knows(S, 'miners_pie'), repeat: true, need: S => S.gold >= 4, needTxt: 'Needs 4 crowns', check: ['survival', 3],
    ok: { txt: "Cod, whale fat and something earthy under a crust as thick as a boot. Frostcap, you realise: it keeps for days. <b>+4 health. New recipe: Miner's Pie.</b>", fx: S => { S.gold -= 4; S.hp = Math.min(H.maxhp(S), S.hp + 4); H.learn(S, 'miners_pie'); }, go: 'w_gh_inn' },
    fail: { txt: 'It is good, and it is gone, and you have no idea how they made it. <b>+4 health.</b>', fx: S => { S.gold -= 4; S.hp = Math.min(H.maxhp(S), S.hp + 4); }, go: 'w_gh_inn' } });
  learnAt('w_ys_harbour', { id: 'salt-the-catch', t: 'Help salt the catch on the quay', show: S => open_(S) && !H.knows(S, 'salted_crate'), day: true, time: 2, txt: 'Barrels, brine, and kelp packed between the layers so the fish do not touch. By evening you smell like the sea and know how it is done. <b>+4 crowns. New recipe: a crate of salted fish.</b>', fx: S => { S.gold += 4; H.learn(S, 'salted_crate'); }, xp: 1, go: 'w_ys_harbour' },
    { id: 'learn-smoke-trick', t: 'Buy a smoke trick from a smuggler (10 crowns)', show: S => night(S) && !H.knows(S, 'smokebomb'), need: S => S.gold >= 10 && (S.rep.quay || 0) >= 0, needTxt: S => (S.rep.quay || 0) < 0 ? 'The Quay does not trust you' : 'Needs 10 crowns', txt: 'A hooded woman shows you behind a crate: coal dust, resin, a pinch of salt, and a quick twist of cloth. "You did not learn this from me." <b>New recipe: Smokebomb.</b>', fx: S => { S.gold -= 10; H.learn(S, 'smokebomb'); }, go: 'w_ys_harbour' });
  learnAt('w_ys_watch', { id: 'ask-patrol-salve', t: 'Ask Hedda about the salve her patrols carry', show: S => !H.knows(S, 'frost_salve') && (S.rep.watch || 0) >= 1, txt: '"Whale fat and frostcap. Rub it in before the cold gets in, not after." She tosses you a tin. "Keep it." <b>+1 Frostbite Salve. New recipe: Frostbite Salve.</b>', fx: S => { H.give(S, 'frost_salve'); H.learn(S, 'frost_salve'); }, xp: 1, go: 'w_ys_watch' });
  learnAt('w_sm_market', { id: 'help-pack-crates', t: 'Help the fur dealer pack crates for a ship', show: S => open_(S) && !H.knows(S, 'fur_bundle'), day: true, time: 1, txt: 'Three hides to a crate, folded fur-in, tied tight, for the ships going south. She pays you in coin and know-how. <b>+3 crowns. New recipe: a crate of furs.</b>', fx: S => { S.gold += 3; H.learn(S, 'fur_bundle'); }, xp: 1, go: 'w_sm_market' });
  learnAt('w_gh_forge', { id: 'learn-silver-blade', t: 'Ask the smith to teach you a silver blade (25 crowns)', show: S => !H.knows(S, 'silver_blade'), need: S => S.gold >= 25 && (S.rep.guild || 0) >= 1, needTxt: S => (S.rep.guild || 0) < 1 ? 'Only for friends of the Guild' : 'Needs 25 crowns', txt: '"Silver on the edge, iron in the heart," the smith says. "The hollowed hate it. Do not ask me how I know." <b>New recipe: Silver Blade.</b>', fx: S => { S.gold -= 25; H.learn(S, 'silver_blade'); }, go: 'w_gh_forge' });
  learnAt('w_gh_forge', { id: 'work-guild-shift', t: 'Work a shift at the Guild anvil', show: S => open_(S) && !H.knows(S, 'tools_crate'), day: true, time: 2, txt: 'Two pigs of ore, a shovel of coal, resin to glue the grips, and the foreman counting every blow. By evening there is a crate of picks and chisels, and you know how it is done. <b>+3 crowns. New recipe: a crate of tools.</b>', fx: S => { S.gold += 3; H.learn(S, 'tools_crate'); }, xp: 1, go: 'w_gh_forge' });
  learnAt('w_camp_fire', { id: 'ask-binding-wounds', t: 'Ask the hunters how they bind their wounds', show: S => !H.knows(S, 'resin_bandage'), time: 1, txt: 'An old hunter cuts a strip of hide, warms a lump of pine resin in the fire, chews a frostcap leaf and paints it all on. "Sticks, keeps the cold out, and the wound closes." She binds your hand with it to show you. <b>New recipe: Resin Bandage.</b>', fx: S => { H.learn(S, 'resin_bandage'); }, xp: 1, go: 'w_camp_fire' });
  learnAt('w_camp_elder', { id: 'ask-about-cloaks', t: 'Ask how the clans make their cloaks', show: S => !H.knows(S, 'fur_cloak') && (S.rep.rimeborn || 0) >= 2, txt: 'Siv has one brought from the hunters\' tent and shows you: two hides, worked supple with fat, sealed with resin against the wet. "Now the cold has to ask before it comes in." <b>New recipe: Rimeborn Fur Cloak.</b>', fx: S => { H.learn(S, 'fur_cloak'); }, xp: 2, go: 'w_camp_elder' });
  learnAt('w_sm_abbey', { id: 'ask-tide-amulet', t: 'Ask Sister Ada about the tide amulet in the old book', show: S => done(S, 'q_letter') && !H.knows(S, 'tide_amulet'), day: true, txt: 'Ada turns to a page with a drawing of a pearl set in silver. "The Vael wore these at sea. It made the sailors listen, and remember." <b>New recipe: Tide Amulet.</b> Carve it at a runestone.', fx: S => { H.learn(S, 'tide_amulet'); }, xp: 2, go: 'w_sm_abbey' });
  // Mark places as visited when you arrive.
  // Only a loaded cart can lose a crate.
  scenes.wv_rd_axle.req = S => H.cargo(S) > 0;
  scenes.wv_rd_rain.req = S => H.cargo(S) > 0;
  for (const id in window.WORLD.places) { const h = scenes[window.WORLD.places[id].hub]; const r = h.redirect; h.enter = S => { S.visited = S.visited || {}; S.visited[id] = 1; if (has(S, 'brass_compass') && !done(S, 'q_compass')) H.quest(S, 'q_compass', 'active'); }; h.redirect = r;
    h.open = h.enter; }   // also when you open your journal here (resume in js/engine.js), so an update can bring a town something new. Never gives anything twice.
})();
