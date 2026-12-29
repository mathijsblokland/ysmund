// Chapter 1: The Dark Beacon. Text in British English (see the World Bible style guide).
// Scene fields: art (image id), title, text(S), enter(S), redirect(S), choices[].
// Choice fields: t, show(S), need(S)+needTxt, check:[skill,dc], bonus(S), cost (nights), once, txt, fx(S), xp, go, fight, ok/fail (outcomes).
window.CHAPTERS = window.CHAPTERS || {};
(function () {
  const armStake = S => 10 * Math.pow(2, H.tries(S, 'kettle', 'armwrestle') % 3);   // 10, 20, 40; after the third try it starts again next week
  const MAXN = 6;
  const f = k => S => !!S.flags[k];
  const has = (S, item) => (S.items[item] || 0) > 0;
  const nightsTxt = n => n === 1 ? '1 night' : n + ' nights';
  const hub = S => S.act === 1 ? 'town' : S.act === 3 ? 'aftermath' : 'square';

  // Jorik confessed: hand him over to Hedda. Before she marches, that stops the attack on Hvitmark.
  const jorikFree = S => S.flags.confession && !S.flags.jorik_jailed;
  const jail = S => {
    S.flags.jorik_when = !S.flags.raid_done ? 'before' : S.flags.war ? 'war' : 'after';
    S.flags.jorik_jailed = true; S.flags.jorik_gate = !!S.flags.watch_closed; S.flags.watch_closed = false; S.rep.watch++;
    if (!S.flags.raid_done) { S.flags.raid_done = true; S.flags.hedda_peace = true; S.rep.rimeborn += 2; }
  };
  const handOver = () => ({ id: 'take-jorik-to-hedda', t: 'Take Jorik to Commander Hedda', show: jorikFree, fx: jail, xp: 3, go: 'watch',
    txt: S => `You march Jorik up to the Watchtower by the collar.${S.flags.jorik_gate ? ' The guards cross their spears, see who you have brought, and uncross them.' : ''} In front of Hedda's map he says it all again: the stone, the sack, the ship south. ` + ({
      before: '"I was going to burn their tents," Hedda says at last. She turns to her sergeant. "Lock him up. And tell the others to put their swords away." <b>The attack on the Rimeborn camp is called off.</b>',
      war: 'Hedda looks past him, to the north. "Then we burned the wrong camp," she says. Nobody in the room says anything. "Lock him up. And leave me alone."',
      after: '"One of mine," Hedda says. "All this time, one of mine." She unhooks the keys from her belt herself. <b>Jorik Flint is locked up.</b>'
    })[S.flags.jorik_when] });

  const encounters = {
    doorman: { enemies: ['quay_thug'], win: S => S.act === 1 ? 'mira_a1' : 'mira', winFx: S => { S.rep.quay -= 1; S.flags.quay_entry = 'fight'; } },
    crew: { enemies: ['mira_crew', 'mira_crew'], win: 'mira_loot', winFx: S => { S.rep.quay -= 3; H.give(S, 'sparkstone'); S.flags.quay_done = true; } },
    wolves: { enemies: ['frost_wolf', 'frost_wolf', 'frost_wolf'], win: S => S.act === 1 ? 'shrine_a1' : 'shrine', winFx: S => { S.flags.fought_wolves = true; S.flags.wolves_cleared = true; } },
    spears: { enemies: ['rimeborn_spear', 'rimeborn_spear'], win: 'camp_after', winFx: S => { S.rep.rimeborn -= 4; S.flags.camp_done = true; } },
    raid: { enemies: ['rimeborn_spear', 'rimeborn_spear'], win: 'raid_after', winFx: S => { S.rep.rimeborn -= 6; S.rep.watch += 2; S.flags.war = true; S.flags.raid_done = true; S.flags.camp_done = true; } },
    jorik: { enemies: ['jorik'], win: 'jorik_after', winFx: S => { S.flags.confession = true; S.flags.jorik_done = true; S.flags.jorik_fought = true; } },
    silence: {
      enemies: ['pale_silence'], win: 'finale', lose: S => S.flags.beacon_fell ? 'end_silence' : 'beacon_fall', boss: true,   // you may stand up once, and pay for it afterwards
      winFx: S => { if (S.flags.beacon_fell) H.addTimed(S, 'near_death', window.RULES.death.days); },
      start: S => {
        const l = []; let d = 0;
        if (S.flags.rime_ally) { d += 4; l.push('The Rimeborn sing from the ice. The Silence falters (−4).'); }
        if (S.rep.watch >= 2) { d += 3; l.push('Watch archers loose burning arrows into the mist (−3).'); }
        if (S.flags.rurik_friend) { d += 3; l.push('Rurik roars up the cliff with a harpoon and drives it into the mist (−3).'); }
        if (S.rep.quay >= 2 || S.flags.lies_friend) { d += 2; l.push("Mira's smugglers roll burning oil barrels into the fog (−2)."); }
        return { dmg: d, log: l };
      }
    }
  };

  const scenes = {
    intro: { art: 'scene_arrival', title: 'The Late Gull',
      text: S => `<p>The ship groans through the pack ice. Behind you lies the south, warm and far away. Ahead lies <b>Ysmund</b>, the last harbour on the Frostsea.</p><p>High on the cliff stands the <b>Beacon</b>, the light that keeps the <i>Pale Silence</i> at sea. Tonight it flickers, weak as a candle in a draught. Far out on the water, a white mist waits.</p><p>The bosun spits over the rail. "Lantern Night in a few days. They'll light every lamp in town for it." He squints at the cliff. "Hope that one holds till then."</p>`,
      choices: [
        { id: 'help-with-anchor', t: 'Help the crew break the frozen anchor free', check: ['arms', 2], bonus: S => S.bg === 'sailor' ? 1 : 0,
          ok: { txt: 'Three hard blows and the ice cracks. The bosun claps your shoulder hard enough to bruise. "Tell the Watch Rurik sent you!"', fx: S => { S.rep.watch++; S.flags.rurik = true; }, xp: 2, go: 'town' },
          fail: { txt: 'Your boots slip and you crack your shoulder on the rail. The sailors are kind enough to laugh only a little.', fx: S => { S.hp -= 2; }, go: 'town' } },
        { id: 'chat-with-passenger', t: 'Chat with the hooded passenger', check: ['persuasion', 2],
          ok: { txt: 'Her name is Lies, and she laughs at your joke. As you dock, she presses a <b>black shell</b> into your hand. "Show that at the door of the Sunken Quay."', fx: S => { H.give(S, 'black_shell'); S.rep.quay++; }, xp: 2, go: 'town' },
          fail: { txt: 'She pulls her hood lower and moves away.', go: 'town' } },
        { id: 'study-ice-patterns', t: 'Study the strange patterns in the ice', check: ['arcana', 2], bonus: S => S.race === 'rimeborn' ? 1 : 0,
          ok: { txt: 'The patterns are runes, shaped by a cold that thinks. The Silence is not weather. <b>It is looking for something.</b>', fx: S => { S.flags.stilte_kennis = true; }, xp: 2, go: 'town' },
          fail: { txt: 'You stare too long. A sharp headache settles behind your eyes.', fx: S => { S.hp -= 1; }, go: 'town' } }
      ] },

    square: { art: 'scene_ysmund_square', title: 'The Square of Ysmund',
      redirect: S => { if (S.pendingCity) { S.pendingCity = false; const e = H.drawEvent(S, 'city', 'square'); if (e) return e; } if (S.nights >= MAXN) return 'silence_comes'; if (S.nights >= 3 && S.flags.watch_visited && !S.flags.raid_done) return 'raid_without'; },
      text: S => { const left = MAXN - S.nights;
        let t = `<p>Snow drifts between crooked houses. People hurry past with their collars up, glancing at the dark Beacon on the cliff.</p><p class="warn"><b>${nightsTxt(left)}</b> until the Silence reaches the harbour.</p>`;
        if (S.flags.watch_visited && !S.flags.raid_done) t += `<p class="warn">Hedda's attack on the camp: in <b>${nightsTxt(Math.max(0, 3 - S.nights))}</b>.</p>`;
        if (jorikFree(S)) t += `<p>Jorik Flint sits locked in his own storeroom. Commander Hedda should hear what he did${S.flags.raid_done ? '' : ', before she marches on the wrong people'}.</p>`;
        if (has(S, 'sparkstone') || S.flags.sparkrune_learned) t += '<p>You can feel it: you could light the Beacon now.</p>';
        return t; },
      choices: [
        handOver(),
        { t: 'Go to the Watchtower', go: 'watch' },
        { t: 'Go to the Frozen Kettle', go: 'kettle' },
        { t: 'Go to the harbour', go: 'harbour' },
        { t: 'Go to the Sunken Quay', cost: 1, show: S => !S.flags.quay_done, go: 'quay' },
        { t: 'Cross the Icewood to the shrine', cost: 1, show: S => !S.flags.shrine_done, event: 'road', go: 'icewood' },
        { t: 'Visit the Rimeborn camp', cost: 1, show: S => S.flags.camp_known && !S.flags.camp_done, event: 'road', go: 'camp' },
        { t: S => S.flags.hedda_ally ? 'March with the Watch to the camp' : "Join Hedda's attack and try to stop it", cost: 1, show: S => S.flags.watch_visited && !S.flags.raid_done, go: 'raid' },
        { t: "Go to the Quartermaster's Store", show: S => S.flags.suspect_jorik && !S.flags.jorik_done, go: 'store' },
        { t: 'Climb to the Beacon', need: S => has(S, 'sparkstone') || S.flags.sparkrune_learned, needTxt: 'Needs the Sparkstone or the Sparkrune', go: 'beacon' }
      ] },

    watch: { art: 'scene_watchtower', title: 'The Watchtower',
      enter: S => { S.flags.watch_visited = true; S.flags.camp_known = true; },
      text: S => S.flags.watch_closed ? '<p>The guards at the door cross their spears. "Not you. Not again."</p>' :
        `<p>A woman with a tight grey braid looks up from a map. <b>Commander Hedda Holm.</b>${S.flags.rurik ? ' "Rurik says you can work. Good."' : ''}${S.race === 'rimeborn' ? ' Her eyes linger on your pointed ears, and the frost on your cheekbones, a moment too long.' : ''}</p>${S.flags.raid_done ? (S.flags.jorik_jailed ? `<p>"Flint is in the cells," she says. ${S.flags.war ? 'She does not say anything about the camp.' : '"And the Rimeborn are in their tents, where they belong."'} "Now find me that stone."</p>` : S.flags.war ? '<p>"The camp is gone," she says. "And we still have no stone."</p>' : S.flags.hedda_peace ? '<p>"No attack," she says. "But somebody took that stone, and I want to know who."</p>' : '<p>"Empty tents," she says. "They are gone, and we still have no stone."</p>') : '<p>"The Rimeborn stole the <b>Sparkstone</b>, the heart of the Beacon. They left a claw mark in the ice. In three nights, when the moon is full, we take their camp."</p>'}`,
      choices: [
        handOver(),
        { id: 'join-attack', t: 'Join the attack', show: S => !S.flags.watch_closed && !S.flags.hedda_ally && !S.flags.raid_done, txt: 'She hands you a grey Watch cloak. "Full moon. The gate. Don\'t be late."', fx: S => { S.flags.hedda_ally = true; S.rep.watch += 2; }, xp: 1, go: 'watch' },
        { id: 'ask-claw-mark', t: 'Ask to see the claw mark', once: 'w_proof', show: S => !S.flags.watch_closed && !S.flags.confession, check: ['lore', 3], bonus: S => S.cls === 'ranger' || S.bg === 'hunter' ? 1 : 0,
          ok: { txt: 'She shows you a plaster cast. The claw mark is too even, too clean. <b>Someone stamped it into the ice with iron.</b>', fx: S => { S.flags.fake_claw = true; }, xp: 2, go: 'watch' },
          fail: { txt: '"I have no time for scholars." Hedda is already back at her map.', fx: S => { S.rep.watch--; }, go: 'watch' } },
        { id: 'read-the-frost', t: 'Read the frost around the claw mark', once: 'w_rune', show: S => !S.flags.watch_closed && !S.flags.confession && (S.cls === 'mage' || S.perks.includes('rune_sight')), check: ['arcana', 3],
          ok: { txt: 'No Rimeborn rune-song clings to the ice. Only iron, and the sour smell of spilled wine. <b>The claw mark is fake.</b>', fx: S => { S.flags.fake_claw = true; }, xp: 2, go: 'watch' },
          fail: { txt: 'The frost tells you nothing you can understand.', go: 'watch' } },
        { id: 'pose-as-inspector', t: 'Pose as an inspector of the Crown', once: 'w_lie', show: S => !S.flags.watch_closed && !S.flags.confession, check: ['deceit', 4], bonus: S => (S.flags.rurik ? 1 : 0) + (S.bg === 'noble' ? 1 : 0),
          ok: { txt: 'Hedda sighs and slides the supply ledger across. Three nights ago, quartermaster <b>Jorik Flint</b> signed for "oil for the Beacon". The Beacon does not burn oil.', fx: S => { S.flags.suspect_jorik = true; }, xp: 3, go: 'watch' },
          fail: { txt: 'Hedda laughs once. "An inspector? Here? Out."', fx: S => { S.rep.watch -= 2; S.flags.watch_closed = true; }, go: 'square' } },
        { t: 'Back to the square', go: 'square' }
      ] },

    kettle: { art: 'scene_frozen_kettle', title: 'The Frozen Kettle',
      text: () => '<p>It smells of wet wool and spiced ale. <b>Greta</b>, the innkeeper, polishes a mug that has been clean for an hour. "Mud on my floor, snow in my soup, and now you. Sit."</p>',
      choices: [
        { id: 'listen-to-gossip', t: 'Listen to the gossip', once: 'k_gossip', txt: 'An old fisherman leans close. "Jorik Flint, the quartermaster, is suddenly buying rounds. And nobody\'s seen a Rimeborn in the harbour for weeks."', fx: S => { S.flags.suspect_jorik = true; }, xp: 1, go: 'kettle' },
        { id: 'bless-hearth', t: "Bless Greta's hearth flame", once: 'k_bless', show: S => S.bg === 'acolyte', txt: 'You speak the old Hearth words over the fire. Greta pretends not to care, then gives you soup for free. A <b>Blessing</b> card joins your deck.', fx: S => { H.addCard(S, 'blessing'); }, xp: 1, go: 'kettle' },
        { id: 'brew-draught', t: "Brew a draught on Greta's stove", once: 'k_brew', show: S => S.cls === 'alchemist' || S.skills.craft >= 2, check: ['craft', 3],
          ok: { txt: 'Bog herbs, snowberries and a splash of Greta\'s worst ale. It works. <b>+1 Healing Draught.</b>', fx: S => { H.give(S, 'healing_draught'); }, go: 'kettle' },
          fail: { txt: 'The pot boils over. Greta has opinions about this, loudly.', go: 'kettle' } },
        // Three tries a week; the stake doubles every try (10, 20, 40). Then the smith has had enough.
        { id: 'armwrestle', t: S => `Arm-wrestle the smith (${armStake(S)} crowns)`, cooldown: 7, limit: 3, need: S => S.gold >= armStake(S), needTxt: S => `Needs ${armStake(S)} crowns`, check: ['arms', 3], bonus: S => S.race === 'drakkin' ? 1 : 0,
          ok: { txt: S => `His arm slams onto the table. The inn roars. <b>+${S.flags.stake} crowns.</b>${H.tries(S, 'kettle', 'armwrestle') < 3 ? ' "Again," he growls. "Double."' : ' He rubs his arm. "Next week."'}`, fx: S => { S.flags.stake = armStake(S); S.gold += S.flags.stake; }, go: 'kettle' },
          fail: { txt: S => `The smith grins and sweeps up your coins. <b>−${S.flags.stake} crowns.</b>${H.tries(S, 'kettle', 'armwrestle') < 3 ? ' "Double or nothing?"' : ' "Come back next week, if your arm still works."'}`, fx: S => { S.flags.stake = armStake(S); S.gold -= S.flags.stake; }, go: 'kettle' } },
        { id: 'play-knucklebones', t: 'Play knucklebones with a smuggler and bluff', once: 'k_bones', check: ['deceit', 3],
          ok: { txt: S => has(S, 'black_shell') ? 'You bluff him bare. <b>+15 crowns.</b>' : 'He cannot pay, so he gives you a <b>black shell</b>. "That gets you into the Quay."', fx: S => { if (has(S, 'black_shell')) S.gold += 15; else H.give(S, 'black_shell'); }, go: 'kettle' },
          fail: { txt: 'He sees straight through you. <b>−5 crowns.</b>', fx: S => { S.gold = Math.max(0, S.gold - 5); }, go: 'kettle' } },
        { t: 'Rent a bed and rest (5 crowns)', repeat: true, cost: 1, need: S => S.gold >= 5, needTxt: 'Needs 5 crowns', txt: S => 'You sleep deeply and dream of warm light. You are fully rested' + (S.flags.slept_blessed ? ', and a <b>Blessing</b> card joins your deck.' : '.'), fx: S => { S.flags.slept_blessed = !H.blessings(S); S.gold -= 5; H.rest(S); if (S.flags.slept_blessed) H.addCard(S, 'blessing'); }, go: 'kettle' },
        { t: 'Scrub pots for a bed', repeat: true, cost: 1, show: S => S.gold < 5 && !S.flags.free_rooms, txt: 'Greta hands you a brush and a tower of pans. "Bed is upstairs when I can see my face in them." You sleep like the dead, and wake up fully rested.', fx: S => { H.rest(S); }, go: 'kettle' },
        { t: 'Buy a healing draught (8 crowns)', repeat: true, need: S => S.gold >= 8, needTxt: 'Needs 8 crowns', txt: 'Greta puts a small bottle of red herb-brew on the bar. "Don\'t drink it all at once. Actually, do."', fx: S => { S.gold -= 8; H.give(S, 'healing_draught'); }, go: 'kettle' },
        { t: 'Leave the inn', go: hub }
      ] },

    // The doorman remembers how you got in (flags.quay_entry): once in, the way stays open.
    quay: { art: 'scene_sunken_quay', title: 'The Sunken Quay',
      text: S => {
        const e = S.flags.quay_entry;
        const base = '<p>Beneath the old pier, half swallowed by ice, lies the <b>Sunken Quay</b>: the smugglers\' den. Green lanterns sway.';
        if (!e) return base + ' A doorman the size of a wardrobe blocks the way.</p>';
        return base + ' ' + ({
          shell: 'The doorman sees you coming, glances at your pocket where the black shell sits, and steps aside.',
          talk: 'The doorman grins and hums the first line of your rude song. "In you go, shipmate."',
          charm: 'The doorman pretends not to smile when he sees you, and opens the door.',
          fear: 'The doorman spots you, goes a shade paler and suddenly has somewhere else to look.',
          fight: 'The doorman, still nursing his bruises, gives you a wide and sullen berth.',
          sneak: 'The doorman has never seen you. The melt-hole round the back is still there.'
        }[e] || 'The doorman lets you pass.') + '</p>';
      },
      choices: [
        { t: 'Go inside', show: S => S.flags.quay_entry && S.flags.quay_entry !== 'sneak', go: S => S.act === 1 ? 'mira_a1' : 'mira' },
        { t: 'Slip in through the melt-hole again', show: S => S.flags.quay_entry === 'sneak', go: S => S.act === 1 ? 'mira_a1' : 'mira' },
        { id: 'show-shell', t: 'Show the black shell', again: 'Go inside', show: S => !S.flags.quay_entry, need: S => has(S, 'black_shell'), needTxt: 'Needs a black shell', txt: 'The doorman grunts and steps aside.', fx: S => { S.flags.quay_entry = 'shell'; }, go: S => S.act === 1 ? 'mira_a1' : 'mira' },
        { id: 'swap-stories', t: 'Swap sea stories with the doorman', show: S => !S.flags.quay_entry && !has(S, 'black_shell') && S.bg === 'sailor', txt: 'Turns out he sailed the Late Gull too, years ago. After two stories and a rude song, he waves you in.', fx: S => { S.flags.quay_entry = 'talk'; }, go: S => S.act === 1 ? 'mira_a1' : 'mira' },
        { id: 'charm-doorman', t: 'Charm the doorman', show: S => !S.flags.quay_entry && !has(S, 'black_shell'), check: ['persuasion', 3], ok: { txt: 'He laughs despite himself and lets you through.', fx: S => { S.flags.quay_entry = 'charm'; }, go: S => S.act === 1 ? 'mira_a1' : 'mira' }, fail: { txt: '"Nice try." He cracks his knuckles.', fight: 'doorman' } },
        { id: 'intimidate-doorman', t: 'Intimidate the doorman', show: S => !S.flags.quay_entry && !has(S, 'black_shell'), check: ['intimidation', 3], bonus: S => S.race === 'drakkin' ? 1 : 0, ok: { txt: 'He swallows and suddenly finds his boots very interesting.', fx: S => { S.flags.quay_entry = 'fear'; }, go: S => S.act === 1 ? 'mira_a1' : 'mira' }, fail: { txt: 'He does not care for that at all.', fight: 'doorman' } },
        { id: 'sneak-in', t: 'Sneak in round the back', show: S => !S.flags.quay_entry && !has(S, 'black_shell'), check: ['stealth', 3], ok: { txt: 'You slip in through a melt-hole. Inside, you hear Mira say she wears "the blue stone" at her throat.', fx: S => { S.flags.mira_overheard = true; S.flags.quay_entry = 'sneak'; }, go: S => S.act === 1 ? 'mira_a1' : 'mira' }, fail: { txt: 'You knock over an empty barrel. It booms through the whole quay.', fight: 'doorman' } },
        { t: 'Fight your way in', show: S => !S.flags.quay_entry && !has(S, 'black_shell'), fight: 'doorman' },
        { t: 'Leave', go: hub }
      ] },

    mira: { art: 'scene_sunken_quay', title: 'Mira Saltfinger',
      text: S => `<p>Mira sits on a throne of barrels, smiling like a knife. A small pouch at her throat <b>glows blue</b>.</p><p>"A new face. What are you after, love?"</p>${S.flags.mira_no ? '<p><i>She has already turned down your offer.</i></p>' : ''}`,
      choices: [
        { id: 'ask-glowing-stone', t: 'Ask about the glowing stone', once: 'm_ask', txt: '"Bought it from a man in Watch boots with a wine nose. Called himself <b>J.</b> Didn\'t know what it was. Now I do. And now, love, it is <i>expensive</i>."', fx: S => { S.flags.mira_told = true; S.flags.suspect_jorik = true; }, xp: 1, go: 'mira' },
        { id: 'buy-stone', t: S => `Buy the stone (${S.perks.includes('velvet_purse') || S.bg === 'merchant' ? 50 : 60} crowns)`, need: S => S.gold >= (S.perks.includes('velvet_purse') || S.bg === 'merchant' ? 50 : 60), needTxt: 'Not enough crowns',
          txt: 'She counts the coins twice and tosses you the pouch. <b>You have the Sparkstone.</b>', fx: S => { S.gold -= (S.perks.includes('velvet_purse') || S.bg === 'merchant' ? 50 : 60); H.give(S, 'sparkstone'); S.flags.quay_done = true; S.rep.quay++; }, xp: 2, go: 'square' },
        { id: 'persuade', t: 'Persuade her: without the Beacon, her trade freezes too', show: S => !S.flags.mira_no, check: ['persuasion', 4], bonus: S => (S.flags.stilte_kennis ? 1 : 0) + (S.race === 'felari' ? 1 : 0),
          ok: { txt: 'She looks at the fog beyond the window for a long time. "...Take it. But you owe me." <b>You have the Sparkstone.</b>', fx: S => { H.give(S, 'sparkstone'); S.flags.quay_done = true; S.rep.quay += 2; }, xp: 3, go: 'square' },
          fail: { txt: '"Lovely story. No."', fx: S => { S.flags.mira_no = true; }, go: 'mira' } },
        { id: 'lie-about-raid', t: 'Lie: "The Watch raids this place within the hour"', check: ['deceit', 4],
          ok: { txt: 'Panic! Barrels roll and smugglers scatter. In the chaos you snatch the pouch. <b>You have the Sparkstone.</b>', fx: S => { H.give(S, 'sparkstone'); S.flags.quay_done = true; S.rep.quay -= 2; }, xp: 3, go: 'square' },
          fail: { txt: '"Liar." She nods to her crew.', fight: 'crew' } },
        { id: 'steal-pouch', t: 'Lift the pouch from her neck', check: ['stealth', 4], bonus: S => (S.flags.mira_overheard || S.flags.lies_friend ? 1 : 0) + (S.perks.includes('light_fingers') ? 1 : 0),
          ok: { txt: 'A pat on the shoulder, a joke, and the pouch is gone. Only outside do you hear her swear. <b>You have the Sparkstone.</b>', fx: S => { H.give(S, 'sparkstone'); S.flags.quay_done = true; S.rep.quay -= 3; }, xp: 3, go: 'square' },
          fail: { txt: 'Her hand clamps around your wrist. "Wrong."', fight: 'crew' } },
        { t: 'Take it by force', fight: 'crew' },
        { t: 'Leave', go: 'square' }
      ] },
    mira_loot: { art: 'scene_sunken_quay', title: 'Quiet in the Quay', text: () => "<p>Mira's crew groan among the barrels. Mira herself has fled, but the pouch lies on the floor. <b>You have the Sparkstone.</b> The smugglers will not forget this.</p>", choices: [{ t: 'Back to the square', go: 'square' }] },

    icewood: { art: 'scene_icewood', title: 'The Icewood',
      redirect: S => S.flags.wolves_cleared ? (S.act === 1 ? 'shrine_a1' : 'shrine') : null,
      text: () => '<p>Between frozen pines hangs a silence that is too silent. Eyes gleam between the trunks: <b>frost wolves</b>, three of them, thin with hunger.</p>',
      choices: [
        { id: 'circle-round', t: 'Circle round them, downwind', check: ['stealth', 3], bonus: S => S.perks.includes('tracker') ? 1 : 0, ok: { txt: 'You keep the wind in your face. They never catch your scent. <i>The wolves are still out there.</i>', go: S => S.act === 1 ? 'shrine_a1' : 'shrine' }, fail: { txt: 'A branch snaps. They charge!', fight: 'wolves' } },
        { id: 'calm-with-rune', t: 'Calm them with a warming rune', stay: true, need: S => S.skills.arcana >= 1, needTxt: 'Needs Arcana 1', check: ['arcana', 3], ok: { fx: S => { S.flags.wolves_cleared = true; }, txt: 'A glow of warmth. The wolves lie down and let you pass.', xp: 1, go: S => S.act === 1 ? 'shrine_a1' : 'shrine' }, fail: { txt: 'The rune sputters. That only makes them angrier.', fight: 'wolves' } },
        { id: 'soothe-wolves', t: 'Soothe them like a hunter would', stay: true, need: S => S.skills.survival >= 2, needTxt: 'Needs Survival 2', check: ['survival', 3], ok: { fx: S => { S.flags.wolves_cleared = true; }, txt: 'You toss them dried fish and keep your eyes low. They take the gift and melt into the trees.', xp: 1, go: S => S.act === 1 ? 'shrine_a1' : 'shrine' }, fail: { txt: 'They want more than fish.', fight: 'wolves' } },
        { id: 'drive-off-with-fire', t: 'Drive them off with a burning branch', stay: true, check: ['intimidation', 3], ok: { fx: S => { S.flags.wolves_cleared = true; }, txt: 'They flinch back and vanish among the trees.', go: S => S.act === 1 ? 'shrine_a1' : 'shrine' }, fail: { txt: 'They are too hungry to be afraid.', fight: 'wolves' } },
        { id: 'swim-under-ice', t: 'Slip into the stream and swim beneath the ice', show: S => S.race === 'frogfolk', txt: 'The water is cold enough to stop a heart. Not yours. You surface beyond the wolves, grinning.', xp: 1, go: S => S.act === 1 ? 'shrine_a1' : 'shrine' },
        { t: 'Draw your weapon', stay: true, fight: 'wolves' }
      ] },

    shrine: { art: 'scene_ice_shrine', title: 'The Ice Shrine',
      enter: S => { S.flags.shrine_done = true; S.flags.camp_known = true; },
      text: () => '<p>In a cave of blue ice burns a single candle. <b>Seer Ottelien</b> looks older than the ice itself.</p><p>"You seek light. I can see it on you."</p>',
      choices: [
        { id: 'ask-pale-silence', t: 'Ask about the Pale Silence', once: 's_silence', txt: '"The Silence is hunger without a body. The Beacon is a promise: while there is light, she stays at sea. The Rimeborn fear her too. They were the first to lose someone to her." She pauses. "<i>She.</i> Yes. I said she."', fx: S => { S.flags.stilte_kennis = true; }, xp: 1, go: S => S.act === 1 ? 'shrine_a1' : 'shrine' },
        { id: 'learn-sparkrune', t: 'Ask her to teach you the Sparkrune', once: 's_rune', need: S => S.skills.arcana >= 2, needTxt: 'Needs Arcana 2', check: ['arcana', 4], bonus: S => (S.flags.stilte_kennis ? 1 : 0) + (S.bg === 'acolyte' ? 1 : 0),
          ok: { txt: 'She draws a rune on your palm. It burns, and keeps burning. <b>You know the Sparkrune.</b> With it you could light the Beacon, even without the stone.', fx: S => { S.flags.sparkrune_learned = true; }, xp: 4, go: S => S.act === 1 ? 'shrine_a1' : 'shrine' },
          fail: { txt: 'The rune gutters out, leaving a burn. "Not yet," she says softly.', fx: S => { S.hp -= 2; }, xp: 1, go: S => S.act === 1 ? 'shrine_a1' : 'shrine' } },
        { id: 'ask-peace-token', t: 'Ask for a token of peace for the Rimeborn', once: 's_feather', txt: 'She gives you a <b>feather of ice</b> that does not melt. "Show them this before they raise their spears."', fx: S => { H.give(S, 'ice_feather'); }, go: S => S.act === 1 ? 'shrine_a1' : 'shrine' },
        { t: 'Return to Ysmund', go: 'square' }
      ] },

    camp: { art: 'scene_hvitmark', title: 'Hvitmark',
      text: S => `<p>Beneath the northern lights stand tents of whalebone and hide. The <b>Rimeborn</b> stand among them, tall and still, with skin like blue ice and long, pointed ears. Frost glitters along their cheekbones. They reach for their spears when they see you.</p>${S.race === 'rimeborn' ? '<p>Then one of them sees your face, and lowers her spear a little.</p>' : ''}`,
      choices: [
        { id: 'greet-in-old-tongue', t: 'Greet them in the old tongue of the clans', show: S => S.race === 'rimeborn' || S.perks.includes('song_of_clans'), txt: 'The words come from somewhere deep in you. The spears drop. An old woman steps forward.', go: 'camp_peace' },
        { id: 'show-feather', t: 'Show the ice feather', need: S => has(S, 'ice_feather'), needTxt: 'Needs a token of peace', txt: 'The spears lower. An old woman steps forward.', go: 'camp_peace' },
        { id: 'speak-openly', t: 'Speak with open hands', check: ['persuasion', 4], bonus: S => S.flags.stilte_kennis ? 1 : 0, ok: { txt: 'Your words are slow and honest. The spears lower.', go: 'camp_peace' }, fail: { txt: 'A spear whistles past your ear. Too late for talking.', fight: 'spears' } },
        { t: 'Attack', fight: 'spears' },
        { t: 'Withdraw', go: 'square' }
      ] },
    camp_peace: { art: 'scene_hvitmark', title: 'Elder Siv',
      enter: S => { S.flags.witness = true; S.flags.suspect_jorik = true; S.flags.rime_ally = true; S.flags.camp_done = true; S.rep.rimeborn += 3; H.addXp(S, 3); },
      text: S => `<p><b>Elder Siv</b> listens without blinking. "We took nothing. We need the light as much as you do."</p><p>"That night, our hunter saw a man on the cliff, with a lantern and heavy boots. He put the stone in a sack. <b>He smelled of wine.</b>"</p><p>"The ice remembers what your people forgot," she adds, and says nothing more about it.</p>${S.flags.hedda_ally ? '<p class="warn">You remember that you swore to fight these people alongside the Watch.</p>' : ''}`,
      choices: [{ t: 'Return to Ysmund', go: 'square' }] },
    camp_after: { art: 'scene_hvitmark', title: 'After the Fight', text: () => '<p>The Rimeborn fall back into the snow. In their tents you find fishing nets, bone needles and a child\'s carved seal. <b>No Sparkstone.</b></p>', choices: [{ t: 'Return to Ysmund', go: 'square' }] },

    raid: { art: 'scene_battle', title: 'Full Moon',
      text: S => `<p>At first light the Watch marches across the snow. Hedda raises her sword towards the camp in the distance.</p>${S.flags.rime_ally ? '<p class="warn">You know these people. They are innocent.</p>' : ''}`,
      choices: [
        { t: 'Charge with the Watch', show: f('hedda_ally'), fight: 'raid' },
        { id: 'push-jorik-forward', t: 'Push Jorik forward and make him say it again', show: jorikFree, txt: 'You dragged Jorik all the way through the snow for this. He says it in front of everyone: the stone, the sack, the ship south. The Watch stands very still. Hedda lowers her sword. "Take him back to the tower," she says. "And the rest of you, go home." <b>The attack is called off.</b>', fx: jail, xp: 3, go: 'square' },
        { id: 'halt-attack', t: 'Halt the attack and show your proof', show: S => !S.flags.confession, need: S => S.flags.fake_claw || S.flags.witness || S.flags.mira_told, needTxt: 'Needs proof the Rimeborn are innocent', check: ['persuasion', 3], bonus: S => (S.flags.fake_claw ? 1 : 0) + (S.perks.includes('old_blood') ? 1 : 0),
          ok: { txt: 'Hedda reads, swears, and lowers her sword. "Back to the tower. All of you." The attack is called off.', fx: S => { S.flags.raid_done = true; S.flags.hedda_peace = true; S.rep.watch++; S.rep.rimeborn += 2; }, xp: 3, go: 'square' },
          fail: { txt: '"Later!" Hedda shoves you aside. There is no turning back now.', fight: 'raid' } },
        { id: 'lie-camp-empty', t: 'Lie that the camp is already empty', check: ['deceit', 4],
          ok: { txt: '"Empty? They ran?" Hedda swears and turns her troops around. The Rimeborn are safe, for now.', fx: S => { S.flags.raid_done = true; S.flags.camp_spared = true; S.rep.watch--; }, xp: 2, go: 'square' },
          fail: { txt: 'A scout shouts that there is smoke from the tents. Hedda gives you a filthy look and charges.', fx: S => { S.rep.watch -= 2; }, fight: 'raid' } },
        { id: 'stay-behind', t: 'Stay behind (the attack goes on)', txt: 'You watch the Watch disappear into the snow.', fx: S => { S.flags.raid_done = true; if (S.flags.rime_ally) S.flags.fled = true; else S.flags.war = true; S.rep.rimeborn -= 2; }, go: 'square' }
      ] },
    raid_after: { art: 'scene_battle', title: 'Smoke over the Snow', text: () => '<p>The camp burns. The Watch cheers. But when the smoke clears, there is no Sparkstone anywhere.</p><p>Hedda stares at the empty tents for a long time, and says nothing.</p>', choices: [{ t: 'Return to Ysmund', go: 'square' }] },
    raid_without: { art: 'scene_battle', title: 'Horns in the Night',
      enter: S => { S.flags.raid_done = true; if (S.flags.rime_ally) S.flags.fled = true; else { S.flags.war = true; S.rep.rimeborn -= 3; } },
      text: S => S.flags.fled ? '<p>In the night you hear horns. The Watch has marched on the camp. But the Rimeborn had come to know you, and trusted their instincts. <b>They were already gone.</b> The Watch found only empty tents.</p>' : '<p>In the night you hear horns. The Watch has marched. At dawn, black smoke rises in the north. <b>The Rimeborn camp is no more.</b></p>',
      choices: [{ t: 'Continue', go: 'square' }] },

    store: { art: 'scene_quartermaster', title: "The Quartermaster's Store",
      text: () => '<p><b>Jorik Flint</b> is counting barrels in a cold storeroom. His nose is red with wine. His boots carry the crest of the Watch. When he sees you, he freezes.</p>',
      choices: [
        { id: 'confront-jorik', t: 'Confront him with what you know', check: ['intimidation', 3], bonus: S => ['fake_claw', 'mira_told', 'witness', 'jorik_ticket'].filter(k => S.flags[k]).length,
          ok: { txt: S => `He crumples. "They promised me a ship south! I only wanted out of this cold!" ${has(S, 'sparkstone') ? '' : '"Mira Saltfinger has the stone, in the Sunken Quay."'} <b>Jorik has confessed.</b>`, fx: S => { S.flags.confession = true; S.flags.jorik_done = true; }, xp: 3, go: 'square' },
          fail: { txt: 'He pulls a knife. "Nobody needs to know!"', fight: 'jorik' } },
        { id: 'pick-pocket', t: "Pick Jorik's pocket", once: 'st_pick', show: S => S.bg === 'thief' || S.perks.includes('light_fingers'), check: ['stealth', 3],
          ok: { txt: 'A crumpled receipt, signed with a little salt-crusted fingerprint: <i>"One blue stone. Paid in full. M."</i> That is Mira\'s mark.', fx: S => { S.flags.mira_told = true; }, xp: 2, go: 'store' },
          fail: { txt: 'He slaps your hand away. "Oi!"', go: 'store' } },
        { t: 'Look for the cellar beneath the store', show: S => !S.flags.cellar_done, go: 'cellar1' },
        { id: 'pretend-to-help', t: 'Pretend you want to help him escape', check: ['deceit', 3],
          ok: { txt: '"Really? A ship?" Relieved, he tells you everything: the fake claw, the sale to Mira, the promised ship. "It wasn\'t stealing," he adds. "It was... early inheritance." <b>Jorik has confessed.</b>', fx: S => { S.flags.confession = true; S.flags.jorik_done = true; S.flags.fake_claw = true; S.flags.mira_told = true; }, xp: 3, go: 'square' },
          fail: { txt: 'He narrows his eyes and reaches for his belt.', fight: 'jorik' } },
        { t: 'Leave', go: 'square' }
      ] },
    jorik_after: { art: 'scene_quartermaster', title: 'Jorik on the Floor', text: S => `<p>Jorik lies gasping among the barrels. "All right! All right! I did it! For a ship south!" ${has(S, 'sparkstone') ? '' : '"Mira has the stone!"'}</p>`, choices: [handOver(), { t: 'Lock him in and go back to the square', go: 'square' }] },

    ko: { art: 'scene_frozen_kettle', title: 'Awake in the Kettle',
      enter: S => { if (S.act === 2) S.nights++; S.day++; H.knockedOut(S); H.addCard(S, 'curse'); },
      text: () => '<p>You wake by the hearth of the Frozen Kettle. Greta found you face-down in the snow, and half the Watch helped carry you in. By morning your wounds are bound. You have lost a night. <b>Full health, and what the fight did to you is gone, but the Watch thinks less of you (−2 Watch).</b> A <b>Brush with Death</b> stays with you for 3 days (−4 maximum health, −1 on every check; nothing cures it), and a <b>Curse</b> card joins your deck.</p>',
      choices: [{ t: 'Continue', go: hub }] },

    silence_comes: { art: 'scene_pale_silence', title: 'The Mist Comes',
      text: S => (has(S, 'sparkstone') || S.flags.sparkrune_learned) ? '<p>The last night. Mist rolls over the quay and the houses turn grey. Only one thing matters now: <b>the Beacon.</b></p>' : '<p>The last night. Mist rolls over the quay. You have no stone and no rune. There is nothing left that you can do...</p>',
      choices: [
        { t: 'Run for the Beacon', show: S => has(S, 'sparkstone') || S.flags.sparkrune_learned, go: 'beacon' },
        { t: 'Watch the silence fall', show: S => !(has(S, 'sparkstone') || S.flags.sparkrune_learned), go: 'end_silence' }
      ] },

    beacon: { art: 'scene_beacon_dark', title: 'The Beacon', fatal: true,   // see c2_heart
      enter: S => { S.hp = Math.max(S.hp, Math.ceil(H.maxhp(S) * 0.75)); },
      text: () => '<p>On the cliff stands the Beacon: a tower of black stone with an empty bowl at the top. The old stones still hold a little warmth, and you take a breath of it. A white mist is climbing the cliff. A face is forming in it. <b>The Pale Silence has seen you.</b></p>',
      choices: [
        { t: 'Set the Sparkstone back in the bowl', need: S => has(S, 'sparkstone'), needTxt: 'Needs the Sparkstone', txt: 'You climb. The Silence does not want the light to return. It attacks!', fight: 'silence' },
        { id: 'light-with-sparkrune', t: 'Light the Beacon with the Sparkrune', need: f('sparkrune_learned'), needTxt: 'Needs the Sparkrune', check: ['arcana', 5], bonus: S => (has(S, 'sparkstone') ? 2 : 0) + (has(S, 'spark_shard') ? 1 : 0) + (S.flags.ilvi_seer ? 1 : 0),
          ok: { txt: 'You slam your burning hand against the bowl. A pillar of light bursts upwards. The Silence shrieks and recoils...', xp: 3, go: 'finale' },
          fail: { txt: 'The light flickers and dies. It costs you dearly. The Silence seizes its chance!', fx: S => { S.hp -= 4; }, fight: 'silence' } },
        { t: 'Keep the Sparkstone for yourself', repeat: true, need: S => has(S, 'sparkstone') && S.skills.arcana >= 3, needTxt: 'Needs the Sparkstone and Arcana 3', go: 'beacon_keep' }
      ] },

    // The end of this hero is never one tap away: first you feel what it costs (tests/fatal-choices.test.js).
    beacon_keep: { art: 'scene_beacon_dark', title: 'The Stone in Your Hand',
      text: S => `<p>The Sparkstone beats against your palm like a second heart. If you close your fist now, you will never be cold again. In the mist, the face stops moving. It is waiting to see what you do.</p><p>Below you there is a light in one window, then in another. People are looking up at a dark tower, and at you.</p><p><b>If you keep the stone, the story of ${H.esc(S.name)} ends here.</b> This cannot be undone.</p>`,
      choices: [
        { t: 'Yes. Close your fist around the light', repeat: true, go: 'end_frostlord' },
        { t: 'No. Open your hand', repeat: true, go: 'beacon' }
      ] },

    // Lost the last fight: one second chance, at a price. Lose again and the story ends (end_silence).
    beacon_fall: { art: 'scene_beacon_dark', title: 'The Last Warmth',
      enter: S => { S.flags.beacon_fell = true; window.RULES.death.cures.forEach(k => { delete S.conditions[k]; }); S.hp = H.maxhp(S); S.stats = S.stats || {}; S.stats.deaths = (S.stats.deaths || 0) + 1; },
      text: () => '<p>You fall. The mist closes over you, and for a moment there is no cold, no sound, and nothing left to be afraid of.</p><p>Then something warm touches your back. The old stones of the Beacon give you the last of three hundred years of fire. It is enough to stand up. <b>It will not be enough twice.</b></p><p><b>You are back at full health, but what you used in the fight is gone. If you win, you pay for it afterwards with a Brush with Death: −4 maximum health and −1 on every check, for three days. If you fall again, your story ends here.</b></p>',
      choices: [
        { t: 'Stand up and face the Silence again', fight: 'silence' },
        { t: 'Stay down, and let the light go out', go: 'end_silence' }
      ] },

    finale: { art: 'ending_true_light', title: 'The Light Returns',
      redirect: S => S.flags.war ? 'end_bitter' : (S.flags.confession && (S.flags.rime_ally || S.flags.hedda_peace || S.flags.camp_spared || S.flags.fled)) ? 'end_light' : 'end_half', text: () => '', choices: [] },

    end_light: { art: 'ending_true_light', title: 'The True Light', enter: S => { S.flags.outcome = 'The True Light'; }, choices: [{ t: 'Continue', fx: S => { S.act = 3; S.day++; S.pendingCity = true; }, go: 'aftermath' }],
      text: S => `<p>The Beacon flares and a golden pillar climbs into the sky. The Pale Silence draws back across the Frostsea, like a tide that has changed its mind.</p><p>${S.flags.jorik_jailed ? '' : 'By the light of the Beacon, you bring Jorik to Hedda at last. '}Jorik Flint is put in irons on the first ship south. He gets his voyage after all. A week later, Hedda Holm shares bread with Elder Siv at a single fire.</p><p>Ysmund knows who saved it. <b>${H.esc(S.name)}</b> is no longer a stranger here.</p>` },
    end_half: { art: 'ending_true_light', title: 'Light Without Answers', enter: S => { S.flags.outcome = 'Light Without Answers'; }, choices: [{ t: 'Continue', fx: S => { S.act = 3; S.day++; S.pendingCity = true; }, go: 'aftermath' }],
      text: S => `<p>The Beacon burns again and the Silence retreats. Ysmund cheers.</p><p>But who truly stole the stone remains a question that drifts through the harbour. ${S.flags.confession ? 'You know, but the truth has not reached everyone.' : 'Somewhere in Ysmund, someone pours a relieved glass of wine.'} ${S.flags.rime_ally ? 'The Rimeborn nod to you when you pass.' : 'The Rimeborn stay far away, and wary.'}</p>` },
    end_bitter: { art: 'ending_bitter_flame', title: 'A Bitter Flame', enter: S => { S.flags.outcome = 'A Bitter Flame'; }, choices: [{ t: 'Continue', fx: S => { S.act = 3; S.day++; S.pendingCity = true; }, go: 'aftermath' }],
      text: S => `<p>The Beacon burns and the Silence falls back. But for days the snow to the north was stained red. The Rimeborn camp is gone.</p><p>${S.flags.confession ? 'And you know it was all for nothing. Jorik Flint stole the stone, not them. The thought will not leave you.' : 'Hedda is hailed as a hero. You wonder whether you ever had the right enemy.'}</p>` },
    end_frostlord: { art: 'ending_frost_lord', title: 'Ending: The Frost Lord', end: true, passed: { how: 'Lost to the light', why: 'Kept the light of the Sparkstone, and became the ruler of a town that is afraid.' }, enter: S => { S.flags.outcome = 'The Frost Lord'; },
      text: S => `<p>You close your fist around the Sparkstone. The light does not flow into the Beacon, but into <b>your veins</b>. The Pale Silence stops at the edge of the cliff... and bows.</p><p>Not to the light. To you. Ysmund is saved, but the Beacon stays dark. Only you hold back the mist now, and everyone knows it. ${H.esc(S.name)} is no longer a hero. ${H.esc(S.name)} is a ruler.</p>` },
    end_silence: { art: 'ending_silence', title: 'Ending: The Pale Silence', end: true, passed: { how: 'Passed away', why: 'The Beacon stayed dark, and the Pale Silence rolled over Ysmund.' }, enter: S => { S.flags.outcome = 'The Pale Silence'; },
      text: () => '<p>The mist rolls over Ysmund. Sounds vanish one by one: first the gulls, then the bells, then the voices.</p><p>Somewhere beneath the white silence, a harbour sleeps. Perhaps someone will find a new Sparkstone one day. Not you.</p>' }
  };

  window.CHAPTERS[1] = { id: 1, title: 'The Dark Beacon', place: 'Ysmund', start: 'intro', maxNights: MAXN, hub,
    echoes: [
      { when: S => S.flags.jorik_jailed, text: 'You handed Jorik Flint over to the Watch.' },
      { when: S => S.flags.confession && !S.flags.jorik_jailed, text: 'You made Jorik Flint confess.' },
      { when: S => S.flags.rime_ally, text: 'You stood with the Rimeborn when others would not.' },
      { when: S => S.flags.war, text: 'You marched with the Watch, and the camp burned.' },
      { when: S => S.flags.rurik_friend, text: "You brought Rurik his brother's compass." },
      { when: S => S.flags.lies_friend, text: 'You set Lies free of her debt.' },
      { when: S => S.flags.ilvi_home, text: 'You brought Ilvi home to her father.' },
      { when: S => S.flags.ilvi_seer, text: 'You let Ilvi stay and learn the old runes.' },
      { when: S => S.flags.beacon_fell, text: 'You fell at the Beacon, and stood up again.' },
      { when: S => S.flags.mira_partner, text: 'Mira Saltfinger wants to do business with you.' }
    ], scenes, encounters, clues: ['rurik', 'stilte_kennis', 'fake_claw', 'suspect_jorik', 'mira_told', 'witness', 'confession', 'sparkrune_learned', 'hedda_ally', 'rime_ally'] };
})();
