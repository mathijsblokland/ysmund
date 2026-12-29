// Chapter 1, extra content: Act I (Arrival), side quests, scenarios and Act III (Aftermath).
(function () {
  const C = window.CHAPTERS[1];
  const has = (S, item) => (S.items[item] || 0) > 0;
  const hub = C.hub;
  const q = (S, id) => (S.quests || {})[id];
  const active = (S, id) => q(S, id) === 'active';
  const done = (S, id) => q(S, id) === 'done';

  C.quests = {
    q_wolves: { title: 'Wolves on the Road', text: S => done(S, 'q_wolves') ? 'You cleared the Icewood road. Hedda paid you.' : S.flags.wolves_cleared ? 'The wolves are gone. Tell Commander Hedda.' : 'Hedda wants the frost wolves in the Icewood driven off before Lantern Night.' },
    q_cask: { title: "Greta's Lost Sled", text: S => done(S, 'q_cask') ? 'You brought Greta her cloudberry wine. She almost smiled.' : has(S, 'cloudberry_cask') ? 'You have the cask. Bring it back to Greta at the Frozen Kettle.' : "Greta's supply sled never arrived. Search the Icewood road." },
    q_compass: { title: "A Brother's Compass", text: S => done(S, 'q_compass') ? 'You gave Rurik his brother\'s compass. He will not forget it.' : has(S, 'brass_compass') ? 'You have the compass. Bring it to Rurik at the harbour.' : "Rurik's brother died on the Grey Tern, wrecked on the ice. His compass is still in the captain's cabin." },
    q_lies: { title: "Lies's Debt", text: S => done(S, 'q_lies') ? 'Lies is free of her debt, thanks to you.' : 'Lies owes Mira Saltfinger 30 crowns. Help her get free of it.' },
    q_ilvi: { title: 'The Fisherman\'s Daughter', text: S => done(S, 'q_ilvi') ? (S.flags.ilvi_home ? 'Ilvi is home with her father.' : 'Ilvi stays with the Seer, learning the old runes.') : S.flags.ilvi_found ? 'You found Ilvi at the Ice Shrine.' : 'Oskar the fisherman\'s daughter Ilvi is missing. She was last seen walking towards the Icewood.' }
  };

  // ---------- tasks that stay possible for the whole chapter ----------
  // Before Lantern Night, while the beacon is dark and after it: the same way to finish, wherever that person is.
  const wolvesDone = here => ({ id: 'report-wolves', t: 'Report: the Icewood road is clear', show: S => active(S, 'q_wolves') && S.flags.wolves_cleared && !S.flags.watch_closed, txt: 'Hedda nods once, which from her is practically a hug. She counts out <b>20 crowns</b>. "The Watch remembers people who are useful."', fx: S => { H.quest(S, 'q_wolves', 'done'); S.gold += 20; S.rep.watch += 2; }, xp: 4, go: here });
  const wolvesOut = () => ({ t: 'Go after the wolves on the Icewood road', cost: 1, show: S => active(S, 'q_wolves') && !S.flags.wolves_cleared, go: 'wolf_hunt' });
  const ilviOut = () => ({ t: 'Look for Ilvi at the Ice Shrine', cost: 1, show: S => active(S, 'q_ilvi') && (S.act === 3 || S.flags.shrine_done), event: 'road', go: S => S.act === 3 ? 'shrine_a3' : 'icewood' });
  // What you would leave behind. (The compass travels with you: Rurik still wants it later.)
  const unfinished = S => Object.keys(C.quests).filter(id => active(S, id) && !(id === 'q_compass' && has(S, 'brass_compass'))).map(id => C.quests[id].title);
  const ilviThere = S => active(S, 'q_ilvi') ? '<p>Beside her, a girl of ten sits cross-legged, drawing runes in the frost with one finger. <b>Ilvi.</b></p>' : '';
  const ilviTalk = here => [
    { id: 'persuade-ilvi', t: 'Persuade Ilvi to come home', show: S => active(S, 'q_ilvi'), check: ['persuasion', 3],
      ok: { txt: 'Ilvi sighs the enormous sigh of a ten-year-old. "Fine. But I\'m coming back." Ottelien almost smiles. You walk her home, and Oskar weeps into his beard.', fx: S => { H.quest(S, 'q_ilvi', 'done'); S.flags.ilvi_home = true; S.rep.watch += 1; S.gold += 10; H.addCard(S, 'blessing'); }, xp: 4, go: hub },
      fail: { txt: '"No!" Ilvi hides behind the Seer. Maybe someone else could talk to her father instead.', go: here } },
    { id: 'let-ilvi-stay', t: 'Let Ilvi stay, and tell her father yourself', show: S => active(S, 'q_ilvi'), txt: 'Oskar is quiet for a long time. Then: "Her mother saw things too." He gives you a dried fish and goes back to his nets. Ilvi will learn runes. One day that may matter.', fx: S => { H.quest(S, 'q_ilvi', 'done'); S.flags.ilvi_seer = true; }, xp: 4, go: hub }
  ];
  const liesTalk = here => [
    { id: 'pay-lies-debt', t: "Pay Lies's debt (30 crowns)", show: S => active(S, 'q_lies'), need: S => S.gold >= 30, needTxt: 'Needs 30 crowns', txt: 'Mira counts the coins. "Generous. Suspicious, but generous." Lies hugs you so hard your ribs creak.', fx: S => { S.gold -= 30; H.quest(S, 'q_lies', 'done'); S.flags.lies_friend = true; S.rep.quay += 1; }, xp: 4, go: 'lies_free' },
    { id: 'win-lies-freedom', t: 'Win her freedom at knucklebones', show: S => active(S, 'q_lies'), once: 'ma_bones', check: ['deceit', 4],
      ok: { txt: 'Mira loses three times in a row and laughs like a gull. "Fine! Take her. You cheat beautifully, love."', fx: S => { H.quest(S, 'q_lies', 'done'); S.flags.lies_friend = true; S.rep.quay += 2; }, xp: 4, go: 'lies_free' },
      fail: { txt: 'Mira wins, and adds your stake to Lies\'s debt "for the trouble". <b>−5 crowns.</b>', fx: S => { S.gold = Math.max(0, S.gold - 5); }, go: here } },
    { id: 'steal-iou', t: 'Steal the IOU from her ledger', show: S => active(S, 'q_lies'), once: 'ma_iou', check: ['stealth', 4], bonus: S => S.perks.includes('light_fingers') ? 1 : 0,
      ok: { txt: 'One page torn out, folded, gone. Lies burns it in a lantern with shaking hands. Mira will notice eventually. Eventually is later.', fx: S => { H.quest(S, 'q_lies', 'done'); S.flags.lies_friend = true; S.rep.quay -= 1; }, xp: 4, go: 'lies_free' },
      fail: { txt: '"Looking for something, love?" Mira\'s smile does not reach her eyes.', fx: S => { S.rep.quay -= 1; }, go: here } }
  ];
  // Slipping past the wolves used to count as driving them off. Saves where that is all that happened: they are still there.
  C.migrate = [S => { if (S.wolvesV) return; S.wolvesV = 1; const m = k => (S.mem || {})['icewood#' + k];
    if (active(S, 'q_wolves') && S.flags.wolves_cleared && !S.flags.fought_wolves && m('Circle round them, downwind') && !['Calm them with a warming rune', 'Soothe them like a hunter would', 'Drive them off with a burning branch'].some(m)) S.flags.wolves_cleared = false; }];

  C.init = S => {
    S.wolvesV = 1;
    const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    S.decks = {
      city: sh(['ev_drunk_guard', 'ev_snowball', 'ev_pickpocket', 'ev_peddler', 'ev_bell', 'ev_frozen_well', 'ev_hearth_priest', 'ev_brawl', 'ev_oskar', 'ev_fishwife', 'ev_lantern_maker', 'ev_storm', 'ev_hollowed_edge', 'ev_whispers']),
      road: sh(['ev_tracks', 'ev_snared_hunter', 'ev_cold_snap', 'ev_shadowing_wolves', 'ev_roadside_shrine', 'ev_lost_merchant', 'ev_cracking_ice', 'ev_aurora', 'ev_hollowed_road', 'ev_raven'])
    };
  };

  Object.assign(C.encounters, {
    reavers: { enemies: ['road_reaver', 'road_reaver'], win: 'sled_camp_won', winFx: S => { H.give(S, 'cloudberry_cask'); S.gold += 12; } },
    wreck_hold: { enemies: ['hollowed'], win: 'wreck_cabin' },
    tunnel: { enemies: ['drowned_thug', 'drowned_thug'], win: 'cellar_end', winFx: S => { S.rep.quay -= 1; } },
    wolf_hunt: { enemies: ['frost_wolf', 'frost_wolf', 'frost_wolf'], win: hub, winFx: S => { S.flags.fought_wolves = true; S.flags.wolves_cleared = true; } },
    hollowed_one: { enemies: ['hollowed'], win: '@after' },
    road_wolves: { enemies: ['frost_wolf', 'frost_wolf'], win: '@after' }
  });
  // encounters that return to where the event came from
  C.encounters.hollowed_one.win = S => S.after || hub(S);
  C.encounters.road_wolves.win = S => S.after || hub(S);

  const add = {
    // ---------------- ACT I: ARRIVAL ----------------
    town: { art: 'scene_ysmund_square', title: 'Ysmund',
      redirect: S => { if (S.pendingCity) { S.pendingCity = false; const e = H.drawEvent(S, 'city', 'town'); if (e) return e; } },
      text: S => `<p>Snow drifts between crooked houses. Children string paper lanterns across the street for <b>Lantern Night</b>. Up on the cliff, the Beacon flickers: bright, dim, bright again.</p><p class="small">Nobody is counting the days yet. Explore, help people, and go to Lantern Night when you are ready.</p>`,
      choices: [
        { t: 'Go to the Watchtower', go: 'watch_a1' },
        { t: 'Go to the Frozen Kettle', go: 'kettle' },
        { t: 'Go to the harbour', go: 'harbour' },
        { t: "Visit the Quartermaster's Store", go: 'store_a1' },
        { t: 'Find the Sunken Quay', go: 'quay' },
        { t: 'Walk the Icewood road to the shrine', cost: 1, event: 'road', go: 'icewood' },
        wolvesOut(), ilviOut(),
        { t: "Search the Icewood road for Greta's sled", cost: 1, show: S => active(S, 'q_cask') && !has(S, 'cloudberry_cask'), event: 'road', go: 'sled' },
        { t: 'Walk out to the Grey Tern on the ice', cost: 1, show: S => active(S, 'q_compass') && !has(S, 'brass_compass'), event: 'road', go: 'wreck1' },
        { t: 'Go to Lantern Night on the cliff', main: true, need: S => S.day >= 3, needTxt: 'Lantern Night begins on day 3', go: 'lantern1' }
      ] },

    watch_a1: { art: 'scene_watchtower', title: 'The Watchtower',
      text: S => `<p><b>Commander Hedda Holm</b> is shouting at a clerk about lamp oil. She stops when she sees you.${S.flags.rurik ? ' "Rurik\'s friend. Good. I need hands."' : ' "If you\'re lost, the inn is down the hill."'}</p><p>"The Beacon is failing and nobody can tell me why. Lantern Night is in days, and I have wolves on the Icewood road eating my supply sleds."</p>`,
      choices: [
        { id: 'offer-wolves', t: 'Offer to deal with the wolves', starts: 'q_wolves', show: S => !q(S, 'q_wolves'), txt: '"Drive them off or put them down, I don\'t care which. Come back when it\'s done."', fx: S => { H.quest(S, 'q_wolves', 'active'); }, go: 'watch_a1' },
        wolvesDone('watch_a1'),
        { id: 'ask-beacon-failing', t: 'Ask why the Beacon is failing', once: 'wa_beacon', check: ['lore', 3], bonus: S => S.cls === 'mage' ? 1 : 0,
          ok: { txt: 'You climb with her to the lamp-room. The Sparkstone still glows, but faintly, as if something were drinking its light from far away. "Forty years ago it did this too," Hedda says quietly. "The Year of No Bells."', fx: S => { S.flags.stilte_kennis = true; }, xp: 2, go: 'watch_a1' },
          fail: { txt: '"If I knew, I wouldn\'t be shouting about lamp oil."', go: 'watch_a1' } },
        { t: 'Back into town', go: 'town' }
      ] },

    harbour: { art: 'scene_harbour', title: 'The Harbour',
      text: S => `<p>Fishing boats lie frozen into the harbour like flies in amber. Nets hang stiff with ice. <b>Rurik</b> sits on an upturned barrel, mending a net with fingers the size of sausages.</p>${done(S, 'q_compass') ? '<p>He raises a hand when he sees you, and taps the brass compass on his belt.</p>' : ''}`,
      choices: [
        { id: 'ask-rurik-trouble', t: 'Ask Rurik what troubles him', starts: 'q_compass', show: S => !q(S, 'q_compass'), txt: '"See that dark shape out on the ice? The Grey Tern. My brother\'s ship. Went down three winters past." He stares at it. "His compass is still in the cabin. I can\'t go. Not out there. Not with the mist." <b>New task.</b>', fx: S => { H.quest(S, 'q_compass', 'active'); }, go: 'harbour' },
        { id: 'give-compass', t: "Give Rurik his brother's compass", show: S => active(S, 'q_compass') && has(S, 'brass_compass'), txt: 'Rurik turns the compass over and over. The needle still points north. He doesn\'t speak for a long time. Then: "If you ever need a harpoon at your back, you shout for Rurik. You hear me? <b>You shout.</b>"', fx: S => { H.take(S, 'brass_compass'); H.quest(S, 'q_compass', 'done'); S.flags.rurik_friend = true; S.rep.watch += 1; }, xp: 5, go: 'harbour' },
        { id: 'unload-catch', t: 'Help unload a frozen catch', once: 'h_unload_' + 'x', check: ['arms', 2], ok: { txt: 'Hard work, cold hands, and a few coins for it. <b>+6 crowns.</b>', fx: S => { S.gold += 6; }, go: 'harbour' }, fail: { txt: 'A frozen cod slips and hits you squarely in the face. The fishermen will be telling this story for years.', go: 'harbour' } },
        { t: 'Walk out to the Grey Tern on the ice', cost: 1, show: S => active(S, 'q_compass') && !has(S, 'brass_compass'), event: 'road', go: 'wreck1' },
        { t: 'Leave the harbour', go: hub }
      ] },

    store_a1: { art: 'scene_quartermaster', title: "The Quartermaster's Store",
      text: () => '<p>Barrels, sacks and lamp oil, all in neat rows. Quartermaster <b>Jorik Flint</b> counts them twice and smiles too much. His nose is red, and not only from the cold.</p>',
      choices: [
        { t: 'Buy a healing draught (8 crowns)', repeat: true, need: S => S.gold >= 8, needTxt: 'Needs 8 crowns', txt: '"Fine choice, fine choice."', fx: S => { S.gold -= 8; H.give(S, 'healing_draught'); }, go: 'store_a1' },
        { t: 'Buy a smokebomb (10 crowns)', repeat: true, need: S => S.gold >= 10, needTxt: 'Needs 10 crowns', txt: '"Not that I sell these. Officially."', fx: S => { S.gold -= 10; H.give(S, 'smokebomb'); }, go: 'store_a1' },
        { t: 'Buy a firepot (12 crowns)', repeat: true, need: S => S.gold >= 12, needTxt: 'Needs 12 crowns', txt: '"Careful. Very careful."', fx: S => { S.gold -= 12; H.give(S, 'firepot'); }, go: 'store_a1' },
        { id: 'chat-jorik', t: 'Chat with Jorik', once: 'sa_chat', check: ['persuasion', 2],
          ok: { txt: 'After his third "between you and me", he admits he dreams of the south. "Saltmere. Sun on the water. A man could be someone there." He laughs nervously. "Someday."', fx: S => { S.flags.jorik_dream = true; }, xp: 1, go: 'store_a1' },
          fail: { txt: 'He talks a great deal and says absolutely nothing.', go: 'store_a1' } },
        { t: 'Back into town', go: 'town' }
      ] },

    mira_a1: { art: 'scene_sunken_quay', title: 'Mira Saltfinger',
      text: S => `<p>Mira sits on a throne of barrels, smiling like a knife. ${S.flags.met_mira ? '"Back again, love? Careful, people will think we\'re friends."' : '"A new face. Lovely. What are you after, love?"'}</p><p>In the corner, ${S.flags.met_lies || has(S, 'black_shell') ? 'Lies, the woman from the ship,' : 'a young hooded woman'} is scrubbing tankards with the face of someone who very much does not want to be scrubbing tankards.</p>`,
      choices: [
        { id: 'ask-about-lies', t: 'Ask about the woman in the corner', starts: 'q_lies', show: S => !q(S, 'q_lies'), txt: '"Lies? She owes me thirty crowns, love. She works until she doesn\'t." Later, Lies whispers to you: "If you could get me out of this, I\'d owe you. Properly." <b>New task.</b>', fx: S => { H.quest(S, 'q_lies', 'active'); S.flags.met_lies = true; }, go: 'mira_a1' },
        ...liesTalk('mira_a1'),
        { t: 'Leave the Quay', fx: S => { S.flags.met_mira = true; }, go: 'town' }
      ] },
    lies_free: { art: 'scene_sunken_quay', title: 'Lies',
      text: S => `<p>Outside, Lies breathes the cold air like it's wine. "I owe you. I know things in this town, and I know people. Whatever you need, ask."</p>${has(S, 'black_shell') ? '' : '<p>She presses a <b>black shell</b> into your palm. "So the doorman lets you in. Always."</p>'}`,
      enter: S => { S.flags.met_mira = true; if (!has(S, 'black_shell')) H.give(S, 'black_shell'); },
      choices: [{ t: 'Continue', go: hub }] },

    shrine_a1: { art: 'scene_ice_shrine', title: 'The Ice Shrine',
      text: S => `<p>In a cave of blue ice burns a single candle. <b>Seer Ottelien</b> does not look up. "You came early," she says. "Good. Most come late."</p>${ilviThere(S)}`,
      enter: S => { if (active(S, 'q_ilvi')) S.flags.ilvi_found = true; },
      choices: [
        { id: 'ask-beacon-failing', t: 'Ask her about the failing Beacon', once: 'sa_beacon', txt: '"Something is pulling on its light. Something old." She closes her eyes. "When the light fails, come back. Not before. I cannot teach a hand that has not yet been burned."', fx: S => { S.flags.stilte_kennis = true; }, xp: 1, go: 'shrine_a1' },
        ...ilviTalk('shrine_a1'),
        { t: 'Return to Ysmund', go: 'town' }
      ] },

    // --- Greta's sled ---
    sled: { art: 'scene_icewood', title: 'The Overturned Sled',
      text: () => "<p>Half a mile into the Icewood you find it: Greta's supply sled, tipped on its side. Sacks slashed open. No horse. Boot prints lead off between the pines, and they are not Rimeborn boots.</p>",
      choices: [
        { id: 'follow-quietly', t: 'Follow the tracks quietly', check: ['stealth', 3], bonus: S => S.perks.includes('tracker') ? 1 : 0, ok: { txt: 'You find their camp at dusk: two road reavers arguing over a cask of cloudberry wine. Neither sees you coming.', go: 'sled_camp' }, fail: { txt: 'A crow shrieks. Two figures with axes come crashing through the trees.', fight: 'reavers' } },
        { id: 'follow-as-hunter', t: 'Follow the tracks like a hunter', need: S => S.skills.survival >= 2, needTxt: 'Needs Survival 2', check: ['survival', 3], ok: { txt: 'The tracks lead to a camp in a hollow. You circle round and wait for the right moment.', go: 'sled_camp' }, fail: { txt: 'You lose the tracks, then find them again, right in front of two very surprised reavers.', fight: 'reavers' } },
        { t: 'Follow the boot prints, weapon in hand', repeat: true, fight: 'reavers' },
        { t: 'Go back to town', go: hub }
      ] },
    sled_camp: { art: 'scene_icewood', title: "The Reavers' Camp",
      text: () => '<p>Two road reavers sit by a smoky fire, the stolen cask between them. One of them is singing, badly.</p>',
      choices: [
        { id: 'snatch-cask', t: 'Snatch the cask while they argue', check: ['stealth', 3], ok: { txt: 'You roll the cask into the snow and away. The singing continues behind you, unbothered. <b>You have the cloudberry cask.</b>', fx: S => { H.give(S, 'cloudberry_cask'); }, xp: 3, go: hub }, fail: { txt: 'The cask is heavier than it looks. It clonks. The singing stops.', fight: 'reavers' } },
        { id: 'scare-off', t: 'Scare them off', check: ['intimidation', 3], ok: { txt: 'They run, leaving the cask and their dinner. <b>You have the cloudberry cask.</b>', fx: S => { H.give(S, 'cloudberry_cask'); }, xp: 3, go: hub }, fail: { txt: '"Oh yeah?" says the larger one, standing up. And up. And up.', fight: 'reavers' } },
        { t: 'Attack', fight: 'reavers' }
      ] },
    sled_camp_won: { art: 'scene_icewood', title: 'The Cask', text: () => '<p>The reavers flee into the trees. You find the cask, a purse of stolen coins and a very bad song written on birch bark. <b>You have the cloudberry cask.</b></p>', choices: [{ t: 'Back to town', go: hub }] },

    // --- Scenario: the wreck on the ice ---
    wreck1: { art: 'scene_wreck', title: 'The Grey Tern',
      text: () => '<p>The wreck lies tilted in the ice a mile from shore, masts snapped, hull black with frost. The ice around it groans. Between you and the ship, a long crack runs, thin and dark.</p>',
      choices: [
        { id: 'test-ice', t: 'Test the ice and find a safe way', check: ['survival', 3], ok: { txt: 'You read the colour of the ice, the sound of it. White is strong, grey is weak. You cross without a single crack.', xp: 1, go: 'wreck2' }, fail: { txt: 'The ice gives way under one boot. You haul yourself out, soaked and shaking. <b>Frostbitten.</b>', fx: S => { H.addCondition(S, 'frostbitten'); }, go: 'wreck2' } },
        { id: 'leap-the-crack', t: 'Leap the crack', check: ['arms', 3], ok: { txt: 'A run, a jump, a landing that nearly takes out your knees. You are across.', go: 'wreck2' }, fail: { txt: 'You land short and slam into the ice. <b>−3 health.</b>', fx: S => { S.hp -= 3; }, go: 'wreck2' } },
        { t: 'Turn back', go: hub }
      ] },
    wreck2: { art: 'scene_wreck', title: 'The Frozen Deck',
      text: () => '<p>The deck is a slope of ice and rope. A hatch leads down into the hold. Another door, swollen shut, leads aft to the captain\'s cabin. From the hold comes a sound, very faint, like someone humming without breath.</p>',
      choices: [
        { id: 'search-deck', t: 'Search the deck for anything useful', once: 'wr_deck', check: ['lore', 3], ok: { txt: 'In a frozen chest: a ship\'s log. The last entry: <i>"Mist at dusk. The bosun says it is singing. Men are walking into it."</i> And a small bag of coins. <b>+8 crowns.</b>', fx: S => { S.gold += 8; S.flags.stilte_kennis = true; }, xp: 2, go: 'wreck2' }, fail: { txt: 'Rope, ice and more ice.', go: 'wreck2' } },
        { id: 'force-door', t: "Force the cabin door", check: ['arms', 4], ok: { txt: 'The door gives with a crack like a gunshot.', go: 'wreck_cabin' }, fail: { txt: 'The door will not move. The only way aft is through the hold.', go: 'wreck2' } },
        { t: 'Climb down into the hold', go: 'wreck_hold' }
      ] },
    wreck_hold: { art: 'scene_wreck', title: 'The Hold',
      text: () => '<p>It is dark and very cold. In the middle of the hold stands a sailor, frost on his eyelashes, eyes pale and empty. He turns towards you, slowly. <b>Hollowed.</b> Something the mist took, and kept.</p>',
      choices: [
        { id: 'slip-to-cabin', t: 'Slip past him to the cabin', check: ['stealth', 4], ok: { txt: 'You move when he hums and freeze when he stops. Then you are past.', xp: 2, go: 'wreck_cabin' }, fail: { txt: 'A board creaks. His empty eyes find you.', fight: 'wreck_hold' } },
        { t: 'Fight', fight: 'wreck_hold' },
        { t: 'Climb back out and leave', go: hub }
      ] },
    wreck_cabin: { art: 'scene_wreck', title: "The Captain's Cabin",
      text: () => '<p>A small room glazed with ice. On the desk, under a frozen hand you try not to look at, lies a <b>brass compass</b>. Next to it, a shard of blue crystal that is still, impossibly, warm.</p>',
      enter: S => { if (!has(S, 'brass_compass')) H.give(S, 'brass_compass'); },
      choices: [
        { id: 'take-shard', t: 'Take the warm shard as well', once: 'wr_shard', txt: 'It glows faintly in your palm. A splinter of Sparkstone, out here? <b>You have a Sparkstone shard.</b> It might make magic stronger, one day.', fx: S => { H.give(S, 'spark_shard'); S.flags.stilte_kennis = true; }, xp: 2, go: 'wreck_cabin' },
        { id: 'back-to-ysmund', t: 'Head back to Ysmund', txt: 'You walk back across the ice with the compass in your pocket. The wreck hums behind you, very softly.', xp: 3, go: hub }
      ] },

    // --- Lantern Night: the turn into Act II ---
    lantern1: { art: 'scene_lantern_night', title: 'Lantern Night',
      text: () => '<p>The whole town climbs the cliff path with paper lanterns: red, gold, blue. Children run between the legs of the grown-ups. Greta sells mulled wine from a barrel. Hedda stands by the Beacon door, arms crossed, scanning the crowd.</p><p>Above it all, the Beacon flickers.</p>',
      choices: [
        { id: 'watch-the-crowd', t: 'Watch the crowd', check: ['lore', 3], bonus: S => S.flags.jorik_dream ? 1 : 0, ok: { txt: 'Everyone is looking up at the lanterns. Everyone except one man, slipping round the back of the Beacon with a dark lantern and a sack. Red nose. Watch boots. <b>Jorik Flint.</b>', fx: S => { S.flags.saw_jorik = true; S.flags.suspect_jorik = true; }, xp: 2, go: 'lantern2' }, fail: { txt: 'So many faces, so many lanterns. You lose yourself in the light.', go: 'lantern2' } },
        { id: 'join-the-dancing', t: 'Join the dancing', txt: 'For one hour, nobody thinks about the mist. You dance with a fisherman, a guard and, briefly, a very determined goat. You feel <b>Inspired</b>.', fx: S => { S.conditions.inspired = true; }, go: 'lantern2' },
        { id: 'drink-with-greta', t: 'Drink mulled wine with Greta', txt: '"Don\'t get used to it," she says, and pours you a second cup.', fx: S => { S.hp = H.maxhp(S); }, go: 'lantern2' }
      ] },
    lantern2: { art: 'scene_beacon_dark', title: 'The Light Goes Out',
      enter: S => { S.act = 2; S.nights = 0; S.pendingCity = false; },
      text: S => `<p>At midnight the bells ring and every lantern is raised at once. And at that very moment, the Beacon <b>goes dark</b>.</p><p>Silence. Then screaming. Far out on the Frostsea, a white wall of mist begins, slowly, to move towards the shore.</p><p>Hedda bursts out of the Beacon door. "The Sparkstone is <b>gone</b>! Somebody took it!"${S.flags.saw_jorik ? ' You think of Jorik, and his sack.' : ''}</p><p class="warn">From now on, the nights are counted. You have <b>6 nights</b> before the Pale Silence reaches the harbour.</p>`,
      choices: [{ t: 'Continue', go: 'square' }] },

    // --- Scenario: the drowned cellar (Act II) ---
    cellar1: { art: 'scene_cellar', title: 'The Drowned Cellar',
      text: () => "<p>Behind a stack of sacks you find a trapdoor, and below it, steps leading down into black water. The cellar has flooded and frozen, then flooded again. Somewhere below, a lantern was left burning.</p>",
      choices: [
        { id: 'wade-down', t: 'Wade down carefully', check: ['survival', 3], ok: { txt: 'Ankle-deep, then knee-deep, then mercifully shallow again. You keep your feet and your warmth.', go: 'cellar2' }, fail: { txt: 'You slip and go under. The cold is like a fist. <b>Frostbitten.</b>', fx: S => { H.addCondition(S, 'frostbitten'); }, go: 'cellar2' } },
        { t: 'Not now', go: 'square' }
      ] },
    cellar2: { art: 'scene_cellar', title: 'Wine Racks',
      text: () => "<p>Racks of wine, far too many for a quartermaster's pay. A desk, a ledger, and a smell of lamp oil. Beyond the racks, a tunnel leads on into the dark, towards the harbour.</p>",
      choices: [
        { id: 'study-ledger', t: 'Study the ledger', once: 'ce_ledger', check: ['lore', 3], ok: { txt: 'Page after page of small thefts. And then, three days ago: <i>"Iron claw-stamp, from the smith. 2 crowns."</i> And: <i>"M. pays on delivery."</i> <b>Proof.</b>', fx: S => { S.flags.fake_claw = true; S.flags.mira_told = true; }, xp: 3, go: 'cellar2' }, fail: { txt: 'Jorik\'s handwriting is a crime in itself. You cannot read a word.', go: 'cellar2' } },
        { t: 'Follow the tunnel', go: 'cellar3' },
        { t: 'Climb back up', go: 'square' }
      ] },
    cellar3: { art: 'scene_cellar', title: 'The Tunnel',
      text: () => '<p>The tunnel runs towards the Sunken Quay. Halfway along, two smugglers are loading crates by lantern light. "Jorik said nobody comes down here," one grumbles.</p>',
      choices: [
        { id: 'sneak-past', t: 'Sneak past them', check: ['stealth', 4], ok: { txt: 'You flatten yourself into the shadows until they turn their backs.', xp: 2, go: 'cellar_end' }, fail: { txt: '"Oi! Who\'s that?"', fight: 'tunnel' } },
        { id: 'bluff', t: 'Bluff: "Jorik sent me to check the crates"', check: ['deceit', 3], ok: { txt: '"About time he sent someone." They wave you through and even hold the lantern for you.', xp: 2, go: 'cellar_end' }, fail: { txt: '"Jorik doesn\'t send anyone. Jorik doesn\'t have friends."', fight: 'tunnel' } },
        { t: 'Attack', fight: 'tunnel' }
      ] },
    cellar_end: { art: 'scene_cellar', title: "Jorik's Bag",
      enter: S => { S.flags.cellar_done = true; S.flags.jorik_ticket = true; S.flags.suspect_jorik = true; S.gold += 15; },
      text: () => "<p>At the end of the tunnel, hidden behind a crate, you find a travel bag: spare boots, a bottle of good wine, 15 crowns and a ticket for passage on the first ship to <b>Saltmere</b>, in the name of J. Flint.</p><p>That should loosen his tongue.</p>",
      choices: [{ t: 'Back to the square', xp: 2, go: 'square' }] },

    // ---------------- ACT III: AFTERMATH ----------------
    aftermath: { art: 'ending_true_light', title: 'Ysmund, After',
      redirect: S => { if (S.pendingCity) { S.pendingCity = false; const e = H.drawEvent(S, 'city', 'aftermath'); if (e) return e; } },
      text: S => `<p>The Beacon burns steady and gold. The mist has gone back to sea. Ysmund is loud again: hammers, gulls, arguments about fish prices.</p>${S.flags.war ? '<p>But the Rimeborn do not come to the harbour any more, and some of the Watch will not meet your eyes.</p>' : S.flags.rime_ally ? '<p>A Rimeborn trader is selling furs on the quay. People are buying.</p>' : ''}<p class="small">There is no hurry. Finish what you started, say your goodbyes, and set out for Greyhold when you are ready.</p>`,
      choices: [
        { t: 'Go to the Watchtower', go: 'watch_a3' },
        { t: 'Go to the Frozen Kettle', go: 'kettle' },
        { t: 'Go to the harbour', go: 'harbour' },
        { t: 'Go to the Sunken Quay', go: 'mira_a3' },
        { t: 'Visit the Seer at the Ice Shrine', cost: 1, event: 'road', go: 'shrine_a3' },
        { t: 'Visit Hvitmark', cost: 1, show: S => S.flags.rime_ally, event: 'road', go: 'siv_a3' },
        wolvesOut(), ilviOut(),
        { t: "Search the Icewood road for Greta's sled", cost: 1, show: S => active(S, 'q_cask') && !has(S, 'cloudberry_cask'), event: 'road', go: 'sled' },
        { t: 'Walk out to the Grey Tern on the ice', cost: 1, show: S => active(S, 'q_compass') && !has(S, 'brass_compass'), event: 'road', go: 'wreck1' },
        { t: 'Set out for Greyhold', badge: '@chapter', go: 'farewell' }
      ] },
    wolf_hunt: { art: 'scene_icewood', title: 'The Wolves of the Icewood',
      text: () => '<p>You wait by the road, where the snow is trampled and the sled tracks swerve. You do not wait long. Three <b>frost wolves</b> come out between the pines, thin with hunger, and this time they have come for you.</p>',
      choices: [
        { t: 'Draw your weapon', repeat: true, fight: 'wolf_hunt' },
        { t: 'Drive them off with a burning branch', repeat: true, check: ['intimidation', 3], ok: { txt: 'You walk at them, roaring, swinging fire. They break and run north, and they do not stop. <b>The road is clear.</b>', fx: S => { S.flags.wolves_cleared = true; }, go: hub }, fail: { txt: 'They are too hungry to be afraid.', fight: 'wolf_hunt' } },
        { t: 'Lead them away with dried fish', repeat: true, check: ['survival', 3], ok: { txt: 'You lay a trail far up the valley, to where the reindeer winter. They follow it, and they stay there. <b>The road is clear.</b>', fx: S => { S.flags.wolves_cleared = true; }, go: hub }, fail: { txt: 'They want more than fish.', fight: 'wolf_hunt' } },
        { t: 'Go back to town', go: hub }
      ] },
    watch_a3: { art: 'scene_watchtower', title: 'Commander Holm',
      text: S => S.flags.war ? '<p>Hedda is writing a report. She does not look up. "We were wrong about them. I was wrong." A long pause. "Go well."</p>' : `<p>Hedda actually stands up when you enter. "The town owes you." She pushes a small iron badge across the table: the crest of the Watch.</p>`,
      choices: [
        wolvesDone('watch_a3'),
        { id: 'accept-badge', t: 'Accept the badge', once: 'w3_badge', show: S => !S.flags.war, txt: '"It opens doors, all along the coast. Try not to make me regret it." <b>+20 crowns</b> and the Watch\'s respect.', fx: S => { S.gold += 20; S.rep.watch += 1; H.give(S, 'watch_badge'); }, xp: 3, go: 'watch_a3' },
        { t: 'Leave', go: 'aftermath' }
      ] },
    mira_a3: { art: 'scene_sunken_quay', title: 'Mira Saltfinger',
      text: S => `<p>Mira raises a cup to you. ${S.rep.quay >= 1 ? '"The hero of Ysmund. Good for business, heroes. Everyone wants to drink where you drink."' : '"Oh, it\'s you. Have you come to steal something else, love?"'}</p>`,
      choices: [
        ...liesTalk('mira_a3'),
        { id: 'talk-business', t: 'Talk business', once: 'm3_biz', show: S => S.rep.quay >= 1, txt: '"Greyhold, is it? They pay well for whale oil up there, and better for things the Guild doesn\'t know about." She winks. "When you\'ve got a cart, come and see me." <b>Mira will trade with you later.</b>', fx: S => { S.flags.mira_partner = true; }, xp: 2, go: 'mira_a3' },
        { t: 'Leave', go: 'aftermath' }
      ] },
    shrine_a3: { art: 'scene_ice_shrine', title: 'The Seer',
      text: S => `<p>Ottelien is sitting exactly where you left her. ${S.flags.ilvi_seer ? 'Ilvi is beside her, already drawing a rune that glows faintly. ' : ''}"The light holds," she says. "For now."</p>${ilviThere(S)}`,
      enter: S => { if (active(S, 'q_ilvi')) S.flags.ilvi_found = true; },
      choices: [
        ...ilviTalk('shrine_a3'),
        { id: 'ask-what-silence-is', t: 'Ask what the Silence really is', once: 's3_truth', txt: '"Hunger," she says. "Grief, perhaps. Something that had its light taken, a long time ago, and wants it back." She looks at you with milky eyes. "Go to Greyhold. They are digging into the dark there. They should not be."', fx: S => { S.flags.ysa_hint = true; }, xp: 3, go: 'shrine_a3' },
        { t: 'Return to Ysmund', go: 'aftermath' }
      ] },
    siv_a3: { art: 'scene_hvitmark', title: 'Hvitmark',
      text: () => '<p>Elder Siv meets you at the edge of the camp, and the clan gathers to watch. "You spoke for us when others did not."</p>',
      choices: [
        { id: 'accept-gift', t: 'Accept her gift', once: 'siv_gift', txt: 'She gives you a strip of smoked whale and a recipe carved on bone. "So you are never cold on the road." <b>You learn the Smoked Whale recipe.</b> And a hunter offers to guide you, one day.', fx: S => { S.flags.recipe_smoked_whale = true; S.rep.rimeborn += 1; }, xp: 3, go: 'siv_a3' },
        { t: 'Return to Ysmund', go: 'aftermath' }
      ] },
    farewell: { art: 'scene_arrival', title: 'The Road South',
      text: S => `<p>You stand at the edge of town with your pack on your back.${S.flags.rurik_friend ? ' Rurik shouts something rude and affectionate from the harbour.' : ''}${S.flags.lies_friend ? ' Lies waves from a rooftop, grinning.' : ''}${done(S, 'q_cask') ? ' Greta has packed you a pie. It is, she says, "nothing special". It is excellent.' : ''}</p><p>Ahead, the mountains. Greyhold. And whatever is waiting in the dark beneath it.</p>${unfinished(S).length ? `<p class="warn"><b>Not finished in Ysmund:</b> ${unfinished(S).join(', ')}. Once you leave, ${unfinished(S).length > 1 ? 'these tasks are' : 'this task is'} over.</p>` : ''}`,
      choices: [
        { t: 'Begin the journey', badge: '@chapter', go: 'chapter_end' },
        { t: 'Not yet, stay a while', go: 'aftermath' }
      ] },
    chapter_end: { art: 'scene_road_pass', title: 'End of Chapter 1', end: true, next: 'world',
      text: () => '<p>Your story continues in <b>Chapter 2: The Hollow Below</b>, in the mining town of Greyhold, where Foreman Brann is asking for you. The roads of the Rimewild are open: Hvitmark, Greyhold, Saltmere and whatever lies between. Everything you are, everything you carry and everyone you helped comes with you.</p>' }
  };
  Object.assign(C.scenes, add);

  // Kettle: Greta's quest
  const k = C.scenes.kettle;
  k.choices.unshift(
    { id: 'ask-why-cross', t: 'Ask Greta why she looks so cross', starts: 'q_cask', show: S => !q(S, 'q_cask'), txt: '"Why? My supply sled from Hvitmark never came, that\'s why. Flour, salt, and my cask of cloudberry wine. The good one." She slams down a mug. "Somebody find it and I\'ll feed them for life." <b>New task.</b>', fx: S => { H.quest(S, 'q_cask', 'active'); }, go: 'kettle' },
    { id: 'give-cask', t: 'Give Greta her cloudberry cask', show: S => active(S, 'q_cask') && has(S, 'cloudberry_cask'), txt: 'Greta stares at the cask. Then at you. Then she does something nobody in Ysmund has seen in years: she smiles. "Rooms are free for you. Forever. Don\'t tell anyone." <b>+15 crowns</b>, and resting at the Kettle now costs nothing.', fx: S => { H.take(S, 'cloudberry_cask'); H.quest(S, 'q_cask', 'done'); S.gold += 15; S.flags.free_rooms = true; S.flags.recipe_fish_stew = true; }, xp: 5, go: 'kettle' }
  );
  const bed = k.choices.find(c => typeof c.t === 'string' && c.t.startsWith('Rent a bed'));
  bed.t = S => S.flags.free_rooms ? 'Rest in your free room' : 'Rent a bed and rest (5 crowns)';
  bed.need = S => S.flags.free_rooms || S.gold >= 5;
  bed.fx = S => { S.flags.slept_blessed = !H.blessings(S); if (!S.flags.free_rooms) S.gold -= 5; H.rest(S); if (S.flags.slept_blessed) H.addCard(S, 'blessing'); };

  // Square (Act II): quests still possible
  C.scenes.square.choices.push(
    { t: "Search the Icewood road for Greta's sled", cost: 1, show: S => active(S, 'q_cask') && !has(S, 'cloudberry_cask'), event: 'road', go: 'sled' },
    { t: 'Walk out to the Grey Tern on the ice', cost: 1, show: S => active(S, 'q_compass') && !has(S, 'brass_compass'), event: 'road', go: 'wreck1' },
    wolvesOut(), ilviOut()
  );
  const before = (id, ...ch) => { const L = C.scenes[id].choices; L.splice(L.length - 1, 0, ...ch); };
  before('watch', wolvesDone('watch'));
  before('mira', ...liesTalk('mira'));
  before('shrine', ...ilviTalk('shrine'));
  const sh2 = C.scenes.shrine, sh2text = sh2.text, sh2enter = sh2.enter;
  sh2.text = S => sh2text(S) + ilviThere(S);
  sh2.enter = S => { sh2enter(S); if (active(S, 'q_ilvi')) S.flags.ilvi_found = true; };
  C.clues.push('saw_jorik', 'jorik_ticket', 'jorik_dream', 'ysa_hint');
})();
