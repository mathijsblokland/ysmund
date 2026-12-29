// Chapter 1 events. City events are drawn when a new day begins in town; road events when you travel.
// Each event: art, title, req(S) (optional), text, choices. Choices end with go: '@after' (back to where you were going).
(function () {
  const C = window.CHAPTERS[1];
  const A = '@after';
  const has = (S, item) => (S.items[item] || 0) > 0;
  const ev = {
    // ---------------- CITY ----------------
    ev_drunk_guard: { art: 'scene_ysmund_square', title: 'City Event: A Loose Tongue',
      text: () => '<p>A young Watch guard is propped against a wall, singing to a lamppost. He waves at you. "Friend! Have a drink! Everyone\'s rich tonight!"</p>',
      choices: [
        { id: 'buy-a-drink', t: 'Buy him another and listen (3 crowns)', need: S => S.gold >= 3, needTxt: 'Needs 3 crowns', txt: S => S.act === 1 ? '"The quartermaster, see, he says soon he\'ll never see snow again. Ha! Never see snow! In Ysmund!" He laughs until he falls over.' : '"Old Flint\'s been buying rounds all week. Paid in good southern silver. Where\'s a quartermaster get southern silver, eh?"', fx: S => { S.gold -= 3; if (S.act === 1) S.flags.jorik_dream = true; else S.flags.suspect_jorik = true; }, xp: 1, go: A },
        { id: 'help-home', t: 'Help him home before Hedda sees him', txt: 'You haul him to the barracks and tuck him into a bunk. Tomorrow he will be very grateful, and very quiet about it.', fx: S => { S.rep.watch += 1; }, xp: 1, go: A }
      ] },
    ev_snowball: { art: 'scene_ysmund_square', title: 'City Event: Ambush',
      text: () => '<p>A snowball hits the back of your head. Then another. A gang of children shrieks with delight behind a sled.</p>',
      choices: [
        { id: 'declare-war', t: 'Declare war', check: ['arms', 2], ok: { txt: 'You fight valiantly, lose gloriously, and walk away soaked and grinning. You feel <b>Inspired</b>.', fx: S => { S.conditions.inspired = true; }, go: A }, fail: { txt: 'You are utterly defeated by a girl of six with a terrifying arm. Still, it was fun.', go: A } },
        { id: 'ignore-them', t: 'Ignore them with great dignity', txt: 'You walk on with great dignity. A third snowball hits you with even greater accuracy.', go: A }
      ] },
    ev_pickpocket: { art: 'scene_ysmund_square', title: 'City Event: A Light Touch',
      text: () => '<p>Someone bumps into you in the crowd. "Sorry, sorry!" A small figure hurries away. Your purse feels lighter.</p>',
      choices: [
        { id: 'grab-thief', t: 'Grab them', check: ['stealth', 3], bonus: S => S.bg === 'thief' ? 2 : 0,
          ok: { txt: 'You catch a skinny boy by the collar. He hands back your coins, and a bit extra by mistake. You let him go. <b>+3 crowns.</b>', fx: S => { S.gold += 3; }, go: A },
          fail: { txt: 'Gone, like smoke. <b>−6 crowns.</b>', fx: S => { S.gold = Math.max(0, S.gold - 6); }, go: A } },
        { id: 'shout-for-watch', t: 'Shout for the Watch', txt: 'A guard catches the boy at the corner. Your coins come back, minus a "finder\'s fee".', fx: S => { S.gold = Math.max(0, S.gold - 2); S.rep.watch += 1; }, go: A }
      ] },
    ev_peddler: { art: 'scene_ysmund_square', title: 'City Event: The Felari Peddler',
      text: () => '<p>A Felari peddler with a tray of curiosities purrs at you. "Charms, cures, and a cure for charms. All honest. Mostly."</p>',
      choices: [
        { id: 'buy-healing-draught', t: 'Buy a healing draught (6 crowns)', need: S => S.gold >= 6, needTxt: 'Needs 6 crowns', txt: '"Cheaper than the quartermaster, and twice as red." <b>+1 Healing Draught.</b>', fx: S => { S.gold -= 6; H.give(S, 'healing_draught'); }, go: A },
        { id: 'buy-lucky-charm', t: 'Buy a lucky charm (10 crowns)', need: S => S.gold >= 10 && H.blessings(S) < window.RULES.maxBlessings, needTxt: S => S.gold < 10 ? 'Needs 10 crowns' : 'Your deck holds no more Blessings', txt: 'A tiny copper cat on a string. Silly. But when you hold it, you feel lucky. A <b>Blessing</b> card joins your deck.', fx: S => { S.gold -= 10; H.addCard(S, 'blessing'); }, go: A },
        { id: 'haggle-for-fun', t: 'Haggle just for fun', check: ['persuasion', 3], ok: { txt: 'After a delightful battle of wits, she gives you a draught for nothing, "for the entertainment".', fx: S => { H.give(S, 'healing_draught'); }, go: A }, fail: { txt: 'She out-haggles you so thoroughly you end up buying a spoon. <b>−2 crowns.</b>', fx: S => { S.gold = Math.max(0, S.gold - 2); }, go: A } }
      ] },
    ev_bell: { art: 'scene_ysmund_square', title: 'City Event: The Bell',
      text: () => '<p>In the middle of the night, the old harbour bell rings. Once. Twice. There is nobody in the bell tower.</p>',
      choices: [
        { id: 'investigate-tower', t: 'Investigate the tower', check: ['arcana', 3], bonus: S => S.race === 'rimeborn' ? 1 : 0, ok: { txt: 'Frost on the bell rope, in a spiral. A rune. The same shapes you saw in the ice. Something out on the water rang it, from very far away. <b>The Silence is reaching.</b>', fx: S => { S.flags.stilte_kennis = true; }, xp: 2, go: A }, fail: { txt: 'Just a bell and a draught, you tell yourself. You do not sleep well.', fx: S => { S.conditions.exhausted = true; }, go: A } },
        { id: 'back-to-sleep', t: 'Pull the blanket over your head', txt: 'The bell stops after the ninth ring. In the morning, nobody wants to talk about it.', go: A }
      ] },
    ev_frozen_well: { art: 'scene_ysmund_square', title: 'City Event: The Frozen Well',
      text: () => '<p>A queue of grumbling townsfolk with buckets stands at the well. It has frozen solid overnight.</p>',
      choices: [
        { id: 'break-the-ice', t: 'Break the ice', check: ['arms', 3], ok: { txt: 'Four blows with a borrowed pick. A cheer goes up. Someone gives you a hot bun.', fx: S => { S.rep.watch += 1; }, xp: 1, go: A }, fail: { txt: 'The pick bounces back and nearly takes your eye out. The queue groans.', go: A } },
        { id: 'melt-the-ice', t: 'Melt it with fire or a rune', need: S => S.skills.arcana >= 1 || has(S, 'firepot'), needTxt: 'Needs Arcana or a firepot', txt: 'Steam hisses up. The well gurgles back to life. The baker\'s wife kisses you on both cheeks.', fx: S => { S.rep.watch += 1; if (S.skills.arcana < 1) H.take(S, 'firepot'); }, xp: 2, go: A },
        { t: 'Not your problem', go: A }
      ] },
    ev_hearth_priest: { art: 'scene_frozen_kettle', title: 'City Event: The Hearth Priest',
      text: () => '<p>A priest of the Hearthmother rattles a tin cup. "For the eternal flame, friend. Even a copper keeps it burning."</p>',
      choices: [
        { id: 'give-crowns', t: 'Give 5 crowns', need: S => S.gold >= 5, needTxt: 'Needs 5 crowns', txt: 'He blesses you with a warm thumb on the forehead. It smells of soot and honey. A <b>Blessing</b> card joins your deck.', fx: S => { S.gold -= 5; H.addCard(S, 'blessing'); }, go: A },
        { id: 'ask-hearthmother', t: 'Ask about the Hearthmother', check: ['lore', 2], ok: { txt: '"She keeps the fire in every home. And the Beacon? That fire is older than her, they say. Older than us."', fx: S => { S.flags.stilte_kennis = true; }, xp: 1, go: A }, fail: { txt: 'He talks about the Hearthmother for a very long time.', go: A } },
        { t: 'Walk on', go: A }
      ] },
    ev_brawl: { art: 'scene_frozen_kettle', title: 'City Event: Fists Outside the Kettle',
      text: () => '<p>Two sailors are trying to knock each other\'s teeth out in the snow. A crowd is already taking bets.</p>',
      choices: [
        { id: 'break-it-up', t: 'Break it up', check: ['intimidation', 3], bonus: S => S.race === 'drakkin' ? 1 : 0, ok: { txt: 'One bellow and they freeze. Both of them apologise. To you, oddly.', fx: S => { S.rep.watch += 1; }, xp: 1, go: A }, fail: { txt: 'Somebody\'s elbow finds your nose. <b>−2 health.</b>', fx: S => { S.hp -= 2; }, go: A } },
        { id: 'bet-on-smaller', t: 'Bet on the smaller one (5 crowns)', need: S => S.gold >= 5, needTxt: 'Needs 5 crowns', check: ['lore', 3], ok: { txt: 'You noticed the big one favours his left leg. The small one wins. <b>+10 crowns.</b>', fx: S => { S.gold += 5; }, go: A }, fail: { txt: 'The big one sits on the small one. Match over. <b>−5 crowns.</b>', fx: S => { S.gold -= 5; }, go: A } }
      ] },
    ev_oskar: { art: 'scene_harbour', title: 'City Event: A Father Asks', starts: true,
      req: S => !(S.quests || {}).q_ilvi,
      text: () => '<p>A fisherman grabs your sleeve, eyes red. "Please. My girl, Ilvi. Ten years old. She walked off towards the Icewood two days ago, talking about candles in the ice. The Watch says she\'ll turn up. She hasn\'t."</p>',
      choices: [
        { id: 'promise-to-look', t: 'Promise to look for her', txt: 'Oskar grips your hand with both of his. <b>New task.</b> Candles in the ice... the Seer\'s shrine, perhaps?', fx: S => { H.quest(S, 'q_ilvi', 'active'); }, go: A },
        { id: 'cannot-help', t: 'Tell him you cannot help right now', txt: 'He nods, and lets go. You feel his eyes on your back all the way down the street.', fx: S => { H.deckAdd(S, 'city', 'ev_oskar'); }, go: A }
      ] },
    ev_fishwife: { art: 'scene_harbour', title: 'City Event: "Thief!"',
      text: () => '<p>A fishwife has a Rimeborn boy by the ear. "Stole a herring! I saw him!" It is a long ear, and a good handle. The boy says nothing. The frost on his cheeks has gone dull with fright, and his hands are empty.</p>',
      choices: [
        { id: 'speak-up-for-boy', t: 'Speak up for the boy', check: ['persuasion', 3], bonus: S => S.race === 'rimeborn' ? 2 : 0, ok: { txt: 'You point out the herring is still in her own basket, under the others. She lets go, red-faced. The boy vanishes, but you saw him nod.', fx: S => { S.rep.rimeborn += 1; }, xp: 1, go: A }, fail: { txt: '"Mind your own business!" A guard drags the boy off. Nobody looks happy.', go: A } },
        { id: 'pay-for-herring', t: 'Pay for the herring (1 crown)', need: S => S.gold >= 1, needTxt: 'Needs 1 crown', txt: 'She takes the coin and lets go. The boy stares at you, then runs. Later, a carved bone seal is left on your windowsill.', fx: S => { S.gold -= 1; S.rep.rimeborn += 1; }, go: A },
        { t: 'Stay out of it', go: A }
      ] },
    ev_lantern_maker: { art: 'scene_ysmund_square', title: 'City Event: The Lantern Maker',
      text: S => S.act === 1 ? '<p>An old man is folding paper lanterns for Lantern Night, hundreds of them, with hands that shake. "Help an old fool? My eyes aren\'t what they were."</p>' : '<p>The old lantern maker sits among unlit paper lanterns. "Nobody wants them now. Not with the mist coming." He holds one up to you. "Take one. For luck."</p>',
      choices: [
        { id: 'fold-lanterns', t: S => S.act === 1 ? 'Help him fold lanterns' : 'Take the lantern', txt: S => S.act === 1 ? 'You fold until your fingers ache. He gives you the last one, painted with a little gull. You feel <b>Inspired</b>.' : 'You carry the paper lantern through the grey streets. People look up when they see it. You feel <b>Inspired</b>.', fx: S => { S.conditions.inspired = true; }, xp: 1, go: A },
        { t: 'Walk on', go: A }
      ] },
    ev_storm: { art: 'scene_pale_silence', title: 'City Event: Blizzard',
      text: () => '<p>A blizzard roars in off the sea. Shutters bang. Someone\'s roof is coming loose with a horrible groan.</p>',
      choices: [
        { id: 'nail-roofs', t: 'Help nail the roofs down', check: ['survival', 3], ok: { txt: 'You work all night beside the townsfolk. By dawn, every roof still stands. People remember that.', fx: S => { S.rep.watch += 2; }, xp: 2, go: A }, fail: { txt: 'A slate cracks against your shoulder. <b>Wounded.</b>', fx: S => { H.addCondition(S, 'wounded'); }, go: A } },
        { id: 'stay-inside', t: 'Stay inside by the fire', txt: 'You sit it out with a mug of something hot. Not every night needs a hero.', fx: S => { S.hp = Math.min(H.maxhp(S), S.hp + 3); }, go: A }
      ] },
    ev_hollowed_edge: { art: 'scene_pale_silence', title: 'City Event: A Pale Figure',
      req: S => S.act === 2,
      text: () => '<p>At the edge of town, where the mist has crept up the road, a figure stands very still. A man, once. Frost on his eyelashes. He is humming, without breath.</p>',
      choices: [
        { t: 'Face him', fight: 'hollowed_one' },
        { id: 'warn-watch', t: 'Warn the Watch', txt: 'Hedda sends three guards with torches. The figure is gone when they arrive. "Good," she says. "Good that you came to me."', fx: S => { S.rep.watch += 1; }, go: A }
      ] },
    ev_whispers: { art: 'scene_frozen_kettle', title: 'City Event: Whispers at the Kettle',
      text: () => '<p>Two old fishermen at the next table are arguing in low voices. "My grandmother said the Beacons were built to keep something <i>in</i>, not out."</p>',
      choices: [
        { id: 'join-in', t: 'Join the conversation', check: ['persuasion', 2], ok: { txt: '"Aye. Something under the sea. Something that sleeps." The other one snorts. "Your grandmother also said fish could sing." But nobody laughs.', fx: S => { S.flags.ysa_hint = true; }, xp: 1, go: A }, fail: { txt: 'They clam up the moment you sit down.', go: A } },
        { t: 'Mind your own business', go: A }
      ] },

    // ---------------- ROAD ----------------
    ev_tracks: { art: 'scene_icewood', title: 'Road Event: Strange Tracks',
      text: () => '<p>Tracks cross your path: three-toed, as big as a dinner plate, leading off towards a frozen stream.</p>',
      choices: [
        { id: 'follow-tracks', t: 'Follow them', check: ['survival', 3], bonus: S => S.perks.includes('tracker') ? 1 : 0, ok: { txt: 'They lead to an old den, long empty. Among the bones lie pale crystals that glitter like frost. A trader would pay for these. <b>+12 crowns</b> worth.', fx: S => { S.gold += 12; }, xp: 2, go: A }, fail: { txt: 'The tracks vanish under fresh snow, and so does your afternoon.', go: A } },
        { t: 'Keep to the road', go: A }
      ] },
    ev_snared_hunter: { art: 'scene_icewood', title: 'Road Event: The Snare',
      text: () => '<p>A Rimeborn hunter hangs upside down from a tree, one ankle caught in a poacher\'s snare. A sack of fresh catch lies in the snow below him.</p>',
      choices: [
        { id: 'cut-him-down', t: 'Cut him down', txt: 'He lands in the snow, dusts himself off, and bows formally. "Hvitmark will hear of this." He leaves you a hare.', fx: S => { S.rep.rimeborn += 2; S.hp = Math.min(H.maxhp(S), S.hp + 2); }, xp: 2, go: A },
        { id: 'take-the-sack', t: 'Take the sack and walk on', txt: 'He shouts after you in a language that sounds like breaking ice. <b>+8 crowns</b> of catch. A <b>Curse</b> card joins your deck.', fx: S => { S.gold += 8; S.rep.rimeborn -= 2; H.addCard(S, 'curse'); }, go: A }
      ] },
    ev_cold_snap: { art: 'scene_icewood', title: 'Road Event: Cold Snap',
      text: () => '<p>The wind turns. Within minutes the cold is so sharp it hurts to breathe. Your fingers stop listening.</p>',
      choices: [
        { id: 'build-shelter', t: 'Build a shelter and wait it out', check: ['survival', 3], ok: { txt: 'A snow wall, a small fire, a long wait. You come out stiff, but whole.', xp: 1, go: A }, fail: { txt: 'Your shelter collapses. <b>Frostbitten.</b>', fx: S => { H.addCondition(S, 'frostbitten'); }, go: A } },
        { id: 'push-on', t: 'Push on through', txt: 'You grit your teeth and walk. You arrive, but your hands are white. <b>Frostbitten.</b>', fx: S => { H.addCondition(S, 'frostbitten'); }, go: A }
      ] },
    ev_shadowing_wolves: { art: 'scene_icewood', title: 'Road Event: Followed',
      req: S => !S.flags.calm_wolves_road,
      text: () => '<p>Grey shapes keep pace with you between the trees. Two frost wolves, patient as death.</p>',
      choices: [
        { id: 'throw-food', t: 'Throw them food from your pack', need: S => S.gold >= 3, needTxt: 'Needs 3 crowns of food', txt: 'You toss dried fish into the snow. They take it and fall back. Cheap at the price.', fx: S => { S.gold -= 3; }, go: A },
        { id: 'calm-wolves', t: 'Calm them', need: S => S.perks.includes('calm_the_wild') || S.cls === 'ranger', needTxt: 'Rangers only', txt: 'You crouch, slow your breath, and look away. They sniff the air, then trot off into the forest.', xp: 2, go: A },
        { t: 'Turn and fight', fight: 'road_wolves' }
      ] },
    ev_roadside_shrine: { art: 'scene_icewood', title: 'Road Event: A Roadside Shrine',
      text: () => '<p>A little Hearth shrine stands by the road: a stone niche, a candle stub, a bowl of offered coins frozen to the bottom.</p>',
      choices: [
        { id: 'light-candle', t: 'Light the candle and pray', txt: 'The flame takes on the first try, which feels like an answer. A <b>Blessing</b> card joins your deck.', fx: S => { H.addCard(S, 'blessing'); }, go: A },
        { id: 'pry-coins', t: 'Pry the coins loose', check: ['craft', 2], ok: { txt: '<b>+6 crowns.</b> It feels like someone is watching. A <b>Curse</b> card joins your deck.', fx: S => { S.gold += 6; H.addCard(S, 'curse'); }, go: A }, fail: { txt: 'The coins will not budge. Perhaps that is for the best.', go: A } },
        { t: 'Walk on', go: A }
      ] },
    ev_lost_merchant: { art: 'scene_icewood', title: 'Road Event: The Lost Merchant',
      text: () => '<p>A Felari merchant sits on her trunk in the snow, tail wrapped round her feet. "I have walked in a circle three times. Please tell me you know the way."</p>',
      choices: [
        { id: 'guide-to-road', t: 'Guide her to the road', check: ['lore', 2], ok: { txt: 'You get her back on the road. She presses a coin purse into your hand. "From one wanderer to another." <b>+10 crowns.</b>', fx: S => { S.gold += 10; }, xp: 2, go: A }, fail: { txt: 'You get you both lost, then found again. She thanks you anyway, a little stiffly.', go: A } },
        { id: 'demand-payment', t: 'Demand payment first', check: ['intimidation', 3], ok: { txt: 'She pays, ears flat. <b>+15 crowns.</b> Merchants talk. Word will spread.', fx: S => { S.gold += 15; S.rep.quay += 1; S.rep.watch -= 1; }, go: A }, fail: { txt: 'She hisses and walks off. In the right direction, annoyingly.', go: A } }
      ] },
    ev_cracking_ice: { art: 'scene_pale_silence', title: 'Road Event: Thin Ice',
      text: () => '<p>The path crosses a frozen stream. Halfway over, the ice begins to sing: a high, thin crackle spreading out from your feet.</p>',
      choices: [
        { id: 'run-for-it', t: 'Run for it', check: ['arms', 3], ok: { txt: 'You make the far bank as the ice gives way behind you.', go: A }, fail: { txt: 'One leg goes through. Freezing water to the thigh. <b>Frostbitten.</b>', fx: S => { H.addCondition(S, 'frostbitten'); }, go: A } },
        { id: 'lie-flat', t: 'Lie flat and crawl', check: ['survival', 2], ok: { txt: 'Slow, wet, undignified, safe.', go: A }, fail: { txt: 'Slow, wet, undignified, and you still go through. <b>−2 health.</b>', fx: S => { S.hp -= 2; }, go: A } }
      ] },
    ev_aurora: { art: 'scene_hvitmark', title: 'Road Event: Northern Lights',
      text: () => '<p>Night falls early, and the sky begins to burn green and violet. The whole world goes quiet to watch.</p>',
      choices: [
        { id: 'read-the-lights', t: 'Read the lights like the Rimeborn do', check: ['lore', 3], bonus: S => S.race === 'rimeborn' ? 2 : 0, ok: { txt: 'The lights move like breath. Like something asleep, far below the sea, dreaming of warmth. You feel <b>Inspired</b>, and uneasy.', fx: S => { S.conditions.inspired = true; S.flags.ysa_hint = true; }, xp: 2, go: A }, fail: { txt: 'Pretty. Very pretty. That is all.', go: A } },
        { id: 'just-watch', t: 'Just watch', txt: 'For a while, nothing else matters. You walk on lighter. <b>+3 health.</b>', fx: S => { S.hp = Math.min(H.maxhp(S), S.hp + 3); }, go: A }
      ] },
    ev_hollowed_road: { art: 'scene_pale_silence', title: 'Road Event: In the Mist',
      req: S => S.act === 2,
      text: () => '<p>Mist rolls across the road. Out of it walks a woman in a fisherman\'s coat, frost on her face, eyes like milk. She does not see you yet.</p>',
      choices: [
        { id: 'let-her-pass', t: 'Let her pass', check: ['stealth', 3], ok: { txt: 'She walks by, humming, close enough to touch. Then she is gone into the white.', xp: 1, go: A }, fail: { txt: 'She stops humming. Her head turns.', fight: 'hollowed_one' } },
        { t: 'Attack first', fight: 'hollowed_one' }
      ] },
    ev_raven: { art: 'scene_icewood', title: 'Road Event: The Raven',
      text: () => '<p>A raven lands on a branch beside you and says, quite clearly, "Shiny." It is staring at your coin purse.</p>',
      choices: [
        { id: 'give-coin', t: 'Give it a coin', need: S => S.gold >= 1, needTxt: 'Needs 1 crown', txt: 'It takes the coin, considers you, and drops something in return: a smooth black stone with a hole through it. Lucky, surely. A <b>Blessing</b> card joins your deck.', fx: S => { S.gold -= 1; H.addCard(S, 'blessing'); }, go: A },
        { id: 'shoo-away', t: 'Shoo it away', txt: '"Rude," says the raven, and leaves.', go: A }
      ] }
  };
  Object.assign(C.scenes, ev);
})();
