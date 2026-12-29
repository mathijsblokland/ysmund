// Chapter 3: The Crown's Bargain. It plays in the open world, in Saltmere and at Skerry Point, after chapter 2.
// Someone in the south buys the blue crystal (Sparkstone) and pays in old Vael silver. In Saltmere you find out who:
// House Corvane, the richest trading house on the coast, buying for the southern Crown. Their fixer is Jorik Flint,
// the quartermaster who stole Ysmund's Sparkstone in chapter 1 ("they promised me a ship south": this is who).
// The House kept the false light on Skerry Point for thirty years. Now it burns again: a black lamp fed with blue
// crystal, guiding the House's longboats to a hidden cove where the crystal is loaded for the Crown's ship.
// So much stolen light in one place calls the mist.
//
// Leads (two of the four are enough to go to Skerry Point): the cargo papers at the Salt Exchange, Jorik in the back
// room of the Striped Sail, old Wenna who kept the lamp once, and the signals or the letters you may find on the road.
// Allies at the end: the Watch (if Hedda knows), Mira's smugglers (if you made a deal), Rurik (if he is with you).
// Endings: The Dark Tower, The Watch's Light, The Crown's Bargain (or The Mist Follows South), The Quay's Cut.
// None ends the game. While chapter 4 is not written, the last step (Hedda's hint) stays open.
(function () {
  const C = window.CHAPTERS.world;
  C.written = Object.assign(C.written || {}, { 2: true, 3: true });   // H.written(3): this chapter exists
  const has = (S, item) => (S.items[item] || 0) > 0;
  const f = k => S => !!S.flags[k];
  const here = (S, id) => (S.crew || []).some(m => m.id === id && !m.away);
  const on = S => (S.quests || {}).q_crown === 'active' && !S.flags.outcome3;
  // Rurik's ledger put a Watch post on Skerry Point (world.js). Chapter 3 tells what became of it.
  const posted = S => !!(S.flags.rurik_harbourmaster || S.flags.hedda_ledger);
  const leads = S => ['c3_manifest', 'c3_jorik', 'c3_wenna', 'c3_signal', 'c3_ledger'].filter(k => S.flags[k]).length;
  const stirs = S => !!S.flags.silence_stirs || ['The Blue Rush', 'The Hollow Wakes'].includes(S.flags.outcome2);
  // How much blue crystal the House has gathered depends on what happened under Greyhold.
  const hoard = S => S.flags.outcome2 === 'The Blue Rush' || S.flags.outcome2 === 'The Hollow Wakes' ? 'forty crates' : S.flags.outcome2 === 'The Light Returned' ? 'a handful of crates, most of them gone dull and grey' : 'a dozen crates';
  const closeCrown = S => { if (H.written(4)) H.quest(S, 'q_crown', 'done'); };
  const end = (name, fx) => S => { if (S.flags.outcome3) return; S.flags.outcome3 = name; closeCrown(S); fx(S); };
  const rep = (S, k, n) => { S.rep[k] = (S.rep[k] || 0) + n; };
  const back = { t: 'Back to the harbour', go: 'w_saltmere' };

  const scenes = {
    // ---------------- SALTMERE ----------------
    c3_exchange: { art: 'scene_corvane_house', title: 'House Corvane',
      enter: S => { if (!(S.quests || {}).q_crown) { H.quest(S, 'q_crown', 'active'); S.flags.c3_flint = true; } },
      text: S => `<p>The clerk at the Salt Exchange goes pale at the words <i>Vael silver</i> and sends you up a marble stair. At the top, in a room full of maps and southern light, sits <b>Lady Ismay Corvane</b>, head of the richest house on the coast. She is a Felari with silver in her fur and a smile that has closed a hundred deals.</p><p>"Old coins pay for old things," she says. "The Crown in the south is cold, and the north has light in its rocks. I buy it. That is all." She turns a ring on her finger. "My man Flint handles the loading. Perhaps you know him."${S.flags.jorik_done ? ' You do. The last time you saw Jorik Flint, he was lying among the barrels of a storeroom in Ysmund.' : ''}</p>`,
      choices: [
        { id: 'ask-cargo-papers', t: 'Ask to see the cargo papers', once: 'c3_papers', check: ['persuasion', 4], bonus: S => (S.rep.merchants || 0) >= 1 ? 1 : 0,
          ok: { txt: 'Ismay shrugs and has the clerk bring them. She does not hide what she is proud of. <i>The Gilded Hind. The Crown\'s own ship. Cargo: "northern lamp-stone". Loaded off Skerry Point, by night.</i> <b>Now you know where.</b>', fx: S => { S.flags.c3_manifest = true; }, xp: 3, go: 'c3_exchange' },
          fail: { txt: '"Papers are for partners," Ismay says, and smiles, and the clerk takes them away.', go: 'c3_exchange' } },
        { id: 'trader-reads-ledgers', t: S => `Let ${H.crewName(S, 'trader')} read the Exchange ledgers while you talk`, crew: 'trader', show: S => !S.flags.c3_manifest, check: ['lore', 3],
          ok: { txt: S => `While Ismay talks about the weather in the south, ${H.crewName(S, 'trader')} reads three ledgers upside down. Outside, they whisper it: "The Gilded Hind. The Crown's ship. Loading off Skerry Point, at night." <b>Now you know where.</b>`, fx: S => { S.flags.c3_manifest = true; }, xp: 3, go: 'c3_exchange' },
          fail: { txt: 'The clerk closes the ledger with a bang, and with a look.', go: 'c3_exchange' } },
        { id: 'ask-why-not-ysmund', t: 'Ask why the crystal does not go through Ysmund', once: 'c3_why', txt: '"Commander Holm likes paperwork," Ismay says. "And the Watch has old rules about lamp-stone. I prefer quieter harbours." She does not say which.', xp: 1, go: 'c3_exchange' },
        { id: 'accuse-ismay', t: 'Tell her that her light at Skerry Point drowned twelve ships', show: f('false_light'), once: 'c3_accuse', txt: 'For a heartbeat the smile slips. Then it is back. "My grandmother\'s business," Ismay says. "And she paid for it, in a way. Good day." <b>−1 Saltmere Merchants.</b> But you saw her face.', fx: S => { rep(S, 'merchants', -1); S.flags.c3_accused = true; }, xp: 2, go: 'c3_exchange' },
        back
      ] },

    c3_backroom: { art: 'scene_saltmere_tavern', title: 'The Back Room',
      text: S => `<p>Behind a curtain at the back of the Striped Sail, men play dice for other people's money. At the head of the table sits a man in a southern coat that is too thin for the north: <b>Jorik Flint</b>. He has a tan now, and a gold tooth.</p><p>He sees you, and the dice stop rolling.${S.flags.jorik_jailed ? ' "You," he says, and rubs his wrists, where the irons were. "Hedda put me on a ship south in chains. The Corvanes met it with a key."' : S.flags.jorik_fought ? ' "You," he says, and touches the scar you gave him.' : S.flags.confession ? ' "You," he says. "The one who made me talk."' : ' "Do I know you? No. Good. Keep it that way."'}</p>`,
      choices: [
        { id: 'ask-promised-ship', t: '"They promised you a ship south. Was it the Corvanes?"', check: ['intimidation', 3], bonus: S => (S.flags.confession ? 1 : 0) + (S.flags.jorik_done ? 1 : 0),
          ok: { txt: 'Jorik sags. "The Corvanes keep their promises. That is the worst thing about them." He tells you all of it: the House pays for the crystal, the Crown pays the House, and on moonless nights the old light on Skerry Point burns again, to bring the longboats to a cove the Watch has never found. "Do not go there," he says. "There is a man up in that tower who feeds the lamp. He is not quite right any more." <b>A lead.</b>', fx: S => { S.flags.c3_jorik = true; S.flags.c3_jorik_talked = true; }, xp: 3, go: 'c3_backroom' },
          fail: { txt: 'Two of the dice players stand up. Jorik smiles his gold smile. "I think you were leaving."', fight: 'c3_dicers' } },
        { id: 'play-dice', t: 'Sit down and play dice with him (5 crowns)', once: 'c3_dice', need: S => S.gold >= 5, needTxt: 'Needs 5 crowns', check: ['deceit', 3],
          ok: { txt: 'You lose on purpose, twice, and laugh at his jokes. By the third round Jorik is boasting: the House, the Crown, the light on Skerry Point, the cove "that only the lamp can find". <b>−5 crowns. A lead.</b>', fx: S => { S.gold -= 5; S.flags.c3_jorik = true; S.flags.c3_jorik_talked = true; }, xp: 3, go: 'c3_backroom' },
          fail: { txt: 'You win by accident. Jorik stops talking, and pays, and watches you. <b>+5 crowns.</b>', fx: S => { S.gold += 5; }, go: 'c3_backroom' } },
        { id: 'offer-friendship', t: '"When this goes wrong, you will need a friend. Help me, and I will not tell Hedda where you are."', show: f('c3_jorik_talked'), once: 'c3_jorik_deal', check: ['persuasion', 4],
          ok: { txt: 'He looks at you for a long time. "If I am on the beach that night," he says at last, "and the ropes on the longboats happen to come loose... that is the sea\'s fault, yes?" <b>Jorik will help you at Skerry Point.</b>', fx: S => { S.flags.c3_jorik_ally = true; }, xp: 2, go: 'c3_backroom' },
          fail: { txt: '"I have had friends," Jorik says. "Friends are how I ended up here."', go: 'c3_backroom' } },
        { t: 'Back to the tavern', go: 'w_sm_tavern' }
      ] },

    c3_sheds: { art: 'scene_drying_sheds', title: 'The Drying Sheds',
      text: S => `<p>Behind the harbour, in the long sheds where fish hang to dry, an old woman mends nets in the half-dark. <b>Wenna</b>. Forty years ago she was married to the keeper of the light on Skerry Point.</p><p>"They paid us in silver," she says before you ask. "Old silver, with the Vael faces on it. My man lit the lamp on the nights they told him. Ships came onto the rocks. Then the House sent men to the wrecks with boats." Her hands do not stop. "He drank himself into the sea. I came south. I have been mending nets for forty years, and it is not enough."</p>${here(S, 'rurik') ? '<p>Rurik has gone very still beside you. His brother\'s ship is in that ledger.</p>' : ''}`,
      choices: [
        { id: 'ask-tower-unseen', t: 'Ask her how to get into the tower unseen', show: S => !S.flags.c3_wenna, txt: '"There is a cave under the point," Wenna says. "At low tide you can walk in. A stair goes up inside the rock, right under the lamp. My man used it when he was too drunk for the boat." She draws it on a scrap of sailcloth with a burnt stick. <b>A lead: the sea cave.</b>', fx: S => { S.flags.c3_wenna = true; }, xp: 3, go: 'c3_sheds' },
        { id: 'rurik-speaks', t: 'Let Rurik speak to her', show: S => here(S, 'rurik') && !S.flags.c3_rurik_wenna, txt: 'Rurik kneels down so his face is level with hers. For a long time he says nothing. Then: "My brother was on the Grey Tern." Wenna puts down the net. "I know," she says. "I know all their names." She takes his big hand in both of hers, and he lets her. <b>Rurik will fight beside you at Skerry Point.</b>', fx: S => { S.flags.c3_rurik_wenna = true; }, xp: 3, go: 'c3_sheds' },
        { id: 'ask-walk-the-flats', t: 'Ask her how the wreckers walked the flats in winter', show: S => !H.knows(S, 'oilskin_coat'), txt: 'Wenna laughs for the first time. "Oilskin. Two hides, and whale oil worked in until they shine. The cold slides off." She shows you the seams on her own coat. <b>New recipe: Oilskin Coat.</b>', fx: S => { H.learn(S, 'oilskin_coat'); }, xp: 1, go: 'c3_sheds' },
        { id: 'promise-lamp-dark', t: 'Promise her the lamp will not burn again', show: f('c3_wenna'), once: 'c3_promise', txt: 'Wenna nods once, as if you had told her the price of fish. Then she goes back to her net. But her hands are shaking now.', xp: 1, go: 'c3_sheds' },
        back
      ] },

    c3_fishwives: { art: 'scene_saltmere', title: 'Talk on the Quay',
      text: () => '<p>The fishwives of Saltmere gut herring at a long table on the quay and know everything that happens on this coast, usually before it happens.</p>',
      choices: [
        { id: 'ask-skerry-point', t: 'Ask about Skerry Point', once: 'c3_ask_skerry', txt: '"Lights on the point again," says one, not looking up. "Like the old days. Ask old Wenna in the drying sheds about the old days. Nobody else will tell you." <b>You know where to find Wenna.</b>', fx: S => { S.flags.c3_wenna_named = true; }, xp: 1, go: 'c3_fishwives' },
        { id: 'ask-house-corvane', t: 'Ask about House Corvane', once: 'c3_ask_house', txt: '"Good employers," says another, too quickly, and the table goes quiet.', go: 'c3_fishwives' },
        back
      ] },

    // ---------------- YSMUND ----------------
    c3_hedda: { art: 'scene_watchtower', title: 'The Watchtower',
      text: S => `<p>Commander Hedda Holm listens without moving. When you say <i>Skerry Point</i>, she closes her eyes.</p>${posted(S) ? '<p>"I had a post on that rock," she says. "Two men and a horn, ever since the ledger. In the autumn the harbour council took them off. Too dear, they said. The Salt Exchange pays half that council\'s wages."</p>' : ''}<p>"${S.flags.false_light ? 'So the ledger was not the end of it.' : 'The old wreckers\' tower.'} If the Crown's ship takes lamp-stone south past my harbour, the Watch has an old rule for that: we seize it." She looks out of the window at the sea. "But I need to know the night, and I need someone on that rock who can give us a sign."</p>`,
      choices: [
        { id: 'promise-a-sign', t: 'Promise her a sign from Skerry Point', show: S => !S.flags.c3_hedda, need: S => (S.rep.watch || 0) >= 0 || S.flags.false_light, needTxt: 'The Watch does not trust you', txt: '"Fire anything bright from the top of that tower," Hedda says, "and my boats will be there before it goes out." She gives you two of the Watch\'s signal flares, and shows you how they are made: whale oil and a pinch of spice. "It burns red. Nothing else on this coast does." <b>The Watch will come. +2 Signal Flares. New recipe: Signal Flare.</b>', fx: S => { S.flags.c3_hedda = true; H.give(S, 'signal_flare', 2); H.learn(S, 'signal_flare'); rep(S, 'watch', 1); }, xp: 3, go: 'c3_hedda' },
        { id: 'compare-ledger', t: "Lay the wreckers' ledger beside the Gilded Hind's manifest", show: S => has(S, 'wreckers_ledger') && S.flags.c3_manifest, once: 'c3_ledger', txt: 'Hedda puts the two side by side on her table. Thirty years apart, and the same hand wrote "for lamp oil" in both, and the same small seal sits under the sums: a corvid, wings closed. <i>Corvane.</i> "Now I can prove it," Hedda says quietly. <b>A new lead: the House paid the wreckers. +1 Watch.</b>', fx: S => { S.flags.c3_ledger = true; rep(S, 'watch', 1); }, xp: 2, go: 'c3_hedda' },
        { id: 'ask-house-corvane', t: 'Ask Hedda what she knows about House Corvane', once: 'c3_hedda_house', txt: '"Rich," Hedda says. "Polite. Every ten years one of their ships is lost, and every ten years they are a little richer." She does not smile. "I have never been able to prove anything."', xp: 1, go: 'c3_hedda' },
        { t: 'Back to the square', go: 'w_ysmund' }
      ] },

    c3_nightquay: { art: 'scene_sunken_quay', title: 'The Night Quay',
      text: () => '<p>Under the harbour, where the old quay sank, Mira Saltfinger\'s people mend boats by the light of one lamp. Mira herself sits on an upturned barrel and eats an apple with a knife.</p><p>"House Corvane," she says, "has had the south to itself for thirty years. Do you know how much that annoys me?"</p>',
      choices: [
        { id: 'offer-cargo-share', t: 'Offer her a share of the Corvane cargo', show: S => !S.flags.c3_mira, need: S => (S.rep.quay || 0) >= 1, needTxt: 'The Quay does not trust you enough', txt: '"A share," Mira repeats, tasting the word. "My boats will be off Skerry Point that night. If the cargo happens to fall into the sea, my people swim very well." <b>Mira\'s smugglers will come.</b>', fx: S => { S.flags.c3_mira = true; rep(S, 'quay', 1); }, xp: 2, go: 'c3_nightquay' },
        { id: 'ask-about-light', t: 'Ask Mira what she knows about the light', once: 'c3_mira_light', txt: '"It burns blue now," she says. "Old glass, new fire. My lads row wide of it. The mist does not."', xp: 1, go: 'c3_nightquay' },
        { t: 'Back to the harbour', go: 'w_ys_harbour' }
      ] },

    // ---------------- SKERRY POINT ----------------
    c3_crossing: { art: 'scene_skerry_night', title: 'Skerry Point',
      enter: S => { S.flags.c3_out = true; },
      text: S => `<p>No moon. ${here(S, 'rurik') || S.flags.rurik_harbourmaster ? 'Rurik rows, as quietly as a man that size can row.' : 'The fisherman you paid rows without a word.'} Ahead, on the black rocks, the old tower is alive again${posted(S) ? ', and the Watch hut below it is dark: nobody has kept it since the autumn' : ''}: at the top burns a light of a colour no honest lamp has. Blue, cold and bright.</p><p>Below it, in a cove you would never have seen in daylight, lanterns move. Longboats. Crates. And out on the sea, the mist has noticed. It is coming in, slowly, the way a cat crosses a room.</p>`,
      choices: [
        { t: "Take Wenna's way: the sea cave at low tide", show: f('c3_wenna'), repeat: true, check: ['survival', 4],
          ok: { txt: 'The cave is exactly where Wenna drew it. Water to your waist, then to your knees, then a stair in the rock, slick with weed. You climb in the dark, right up under the lamp. Nobody has seen you.', fx: S => { S.flags.c3_surprise = true; }, go: 'c3_cove' },
          fail: { txt: 'The tide turns sooner than Wenna said. You come out of the cave soaked, frozen and late. <b>You are Frostbitten.</b>', fx: S => { H.addCondition(S, 'frostbitten'); }, go: 'c3_cove' } },
        { t: 'Row in under the cliff, in the shadow of the lamp', repeat: true, check: ['stealth', 5],
          ok: { txt: 'The blue light makes the shadows darker. You slide in under them and land among the rocks below the cove.', go: 'c3_cove' },
          fail: { txt: 'An oar knocks on rock. A lantern swings towards you, and men with hooks come down to the water.', fight: 'c3_wardens' } },
        { t: 'Land on the beach and walk in as if you belong there', show: f('c3_manifest'), repeat: true, check: ['deceit', 4],
          ok: { txt: '"From the Exchange," you say, and name the Gilded Hind. A lampwarden waves you past without looking twice. Paperwork is the best disguise.', go: 'c3_cove' },
          fail: { txt: '"The Exchange sends clerks," the lampwarden says. "Not you."', fight: 'c3_wardens' } },
        { t: 'Turn back to Ysmund for tonight', go: 'w_ys_harbour' }
      ] },

    c3_cove: { art: 'scene_skerry_night', title: 'The Hidden Cove',
      text: S => `<p>From up close the cove is busy. Lampwardens in oilskins carry crates from a cart track down to the longboats: ${hoard(S)} of blue crystal, packed in straw.${S.flags.c3_jorik_ally ? ' Jorik is among them, counting crates, and he does not look at you.' : ''}</p><p>At the top of the tower stands a thin man in a long coat, feeding pieces of crystal into a lamp of black glass. <b>The Lamplighter.</b> Every time he feeds it, the blue light pulses, and out at sea the mist pulses back.</p>`,
      choices: [
        { id: 'look-through-lens', t: 'Look at the black lamp through the Clear Lens', show: S => has(S, 'clear_lens') && !S.flags.c3_lens, txt: 'Through the lens the blue light is not a light at all. It is a <i>hook</i>, reaching out over the water, pulling the mist in. And you see where the black glass is cracked. <b>You know where to strike.</b>', fx: S => { S.flags.c3_lens = true; }, xp: 2, go: 'c3_cove' },
        { t: 'Climb the tower and stop the Lamplighter', repeat: true, fight: 'c3_lamplighter' }
      ] },

    c3_washed: { art: 'scene_harbour', title: 'Washed Ashore',
      enter: S => { H.passTime(S, 3); H.knockedOut(S); },
      text: S => `<p>You wake on the shingle below the Ysmund cliffs with the taste of salt in your mouth. A fisherman found you in the water and has already told the whole harbour. The blue light still burns on Skerry Point. It will burn again tomorrow night.</p><p><b>The fishermen patch you up: full health, and what the fight did to you is gone. −${-window.RULES.death.rep} ${window.LANG.en.ui.factions[S.lastPatched]}, and a Brush with Death for ${window.RULES.death.days} days.</b></p>`,
      choices: [{ t: 'Back to the harbour', go: 'w_ys_harbour' }] },

    c3_lamp: { art: 'scene_black_lamp', title: 'The Black Lamp',
      enter: S => { S.flags.c3_won = true; },
      text: S => `<p>The Lamplighter lies on the stones, and the black lamp burns on without him. Below, the longboats wait. Out at sea the mist has stopped, as if it is waiting too.</p><p>A boat with a gilded prow comes round the point. In it, wrapped in furs, sits <b>Ismay Corvane</b>. She climbs the stair herself, and looks at you, and at the lamp, and at the dead man, and makes up her mind.</p><p>"A partner," she says, "is worth more than an enemy. The Crown pays well. One part in five of everything that sails south. Your name on the charter. Think of what this coast could be."</p>`,
      choices: [
        { t: 'Smash the black lamp and let the crates go into the sea', go: 'c3_end_dark' },
        { t: "Fire a red flare from the tower: call the Watch", need: S => S.flags.c3_hedda || has(S, 'signal_flare') || (S.rep.watch || 0) >= 2, needTxt: 'You have no way to call the Watch', go: 'c3_end_watch' },
        { t: "Whistle for Mira's boats", show: f('c3_mira'), go: 'c3_end_quay' },
        { t: "Take Ismay's hand", go: 'c3_end_bargain' }
      ] },

    // ---------------- ENDINGS (none ends the game) ----------------
    c3_end_dark: { art: 'ending_dark_tower', title: 'The Dark Tower',
      enter: end('The Dark Tower', S => { S.gold += 25; rep(S, 'merchants', -2); rep(S, 'watch', 1); H.addXp(S, 10); if (has(S, 'signal_flare')) H.take(S, 'signal_flare'); }),
      text: S => `<p>You bring the Lamplighter's iron bar down on the black glass. It does not break like glass. It breaks like ice on a river in spring, all at once, with a sound you feel in your teeth. The blue light goes out.</p><p>${S.flags.c3_jorik_ally ? 'Down in the cove, the longboat ropes come loose, all of them, and Jorik Flint is suddenly nowhere to be seen.' : 'Down in the cove the lampwardens shout and run.'} One by one the crates slide into the black water and sink, glowing, like a sky full of falling stars going the wrong way. Out at sea the mist hangs still for a long time. Then it turns, and goes back out to the deep, slowly, the way it came.</p><p>Ismay Corvane looks at the empty sea for a long time. "You have no idea what you just threw away," she says. Perhaps you do.</p>` },

    c3_end_watch: { art: 'ending_watch_light', title: "The Watch's Light",
      enter: end("The Watch's Light", S => { S.gold += 40; rep(S, 'watch', 3); rep(S, 'merchants', -3); H.addXp(S, 12); if (has(S, 'signal_flare')) H.take(S, 'signal_flare'); S.flags.skerry_watch = true; }),
      text: S => `<p>The flare goes up red, the only red light on the whole coast, and hangs over the point like a second moon. Before it has burned out, there are oars in the water: the Watch's longboats, ${S.flags.rurik_harbourmaster ? 'with Harbourmaster Rurik in the first one,' : ''} and Commander Hedda Holm standing in the bow.</p><p>Ismay Corvane does not run. She is too proud for that. Hedda reads the cargo papers by the light of the black lamp, then puts it out with her own hands. "Forty years," she says to Ismay. "I have the ledger now, and the cargo, and a witness. Sit down."</p><p>By spring there is a new lamp on Skerry Point. An honest one, yellow, kept by the Watch. ${S.flags.c3_wenna ? 'On the first night it burns, old Wenna walks out to the end of the Saltmere quay and watches it until morning.' : 'Fishermen say you can see it all the way from Saltmere.'}</p>` },

    c3_end_quay: { art: 'ending_quays_cut', title: "The Quay's Cut",
      enter: end("The Quay's Cut", S => { S.gold += 60; rep(S, 'quay', 3); rep(S, 'merchants', -3); rep(S, 'watch', -1); H.addXp(S, 10); S.flags.quay_crystal = true; }),
      text: S => `<p>You put two fingers in your mouth and whistle. Out of the dark come Mira's boats, low and fast, with no lights at all. While the lampwardens are still shouting, half the crates are gone.</p><p>Mira climbs the stair last, bows to Ismay Corvane like a duchess, and blows out the black lamp. "Thirty years," she says. "My turn." She tosses you a purse. "Your share. I always pay."</p><p>The House is broken in Saltmere by summer. The blue crystal turns up in every back room on the coast instead of on one ship to the south. Whether that is better, nobody can quite say. Out at sea, the mist does not go away. It spreads out, thin, as if it does not know where to look any more.</p>` },

    c3_end_bargain: { art: S => stirs(S) ? 'ending_mist_south' : 'ending_crowns_bargain', title: "The Crown's Bargain",
      enter: end("The Crown's Bargain", S => { S.gold += 120; rep(S, 'merchants', 3); rep(S, 'watch', -2); rep(S, 'quay', -1); H.addXp(S, 8); S.flags.silence_stirs = true; S.flags.crown_charter = true; if (stirs(S)) S.flags.mist_south = true; }),
      text: S => S.flags.mist_south
        ? `<p>You take her hand. The crates go into the longboats, the longboats go out to the Gilded Hind, and the Gilded Hind sails south with the blue light of the north in her hold.</p><p>And the mist follows her. Not fast. Not angrily. Patiently, like a dog that knows where its master went. Within a month the fishermen of Saltmere come home early because of fog. Within two, the southern ports send letters asking what the north has done.</p><p>Your name is on the Crown's charter, in gold ink. <b>The Silence has learned the way south.</b></p>`
        : `<p>You take her hand. The crates go into the longboats, the longboats go out to the Gilded Hind, and the Gilded Hind sails south with the blue light of the north in her hold.</p><p>Your name is on the Crown's charter, in gold ink, and Saltmere bows a little lower when you pass. One part in five of everything that sails south. The House is very generous.</p><p>Out at sea, the mist watches the ship go. It does not follow. Not yet. <b>But it has seen where the light went.</b></p>` },

    c3_after: { art: 'scene_harbour', title: 'Morning in Ysmund',
      enter: S => { S.flags.ch3_done = true; H.snapChapter(S, 3, "The Crown's Bargain", S.flags.outcome3, { "The Watch's Light": 4, 'The Dark Tower': 3, "The Quay's Cut": 2, "The Crown's Bargain": S.flags.mist_south ? 1 : 2 }[S.flags.outcome3] || 2); },
      text: S => `<p>You come home on the morning tide. ${S.flags.outcome3 === "The Watch's Light" ? 'The whole harbour is on the quay, and somebody has already made up a song.' : S.flags.outcome3 === "The Crown's Bargain" ? 'Nobody on the quay looks you in the eye, but everybody has heard about the charter.' : 'The harbour is quiet. Only Greta, putting out the Kettle\'s sign, nods to you as if you had been gone a day.'}</p>${H.written(4) ? '' : '<p class="ch2note"><b>Chapter 3, The Crown\'s Bargain, is done.</b> The Rimewild is yours again. Chapter 4 is still being written.</p>'}`,
      choices: [{ t: 'Into Ysmund', go: 'w_ysmund' }] }
  };
  // Every ending leads home to Ysmund.
  ['c3_end_dark', 'c3_end_watch', 'c3_end_quay', 'c3_end_bargain'].forEach(id => { scenes[id].choices = [{ t: 'Row home in the grey morning', go: 'c3_after' }]; });
  Object.assign(C.scenes, scenes);

  // ---------------- where chapter 3 hooks into the world ----------------
  const add = (id, ch, at) => { const L = C.scenes[id].choices; L.splice(at == null ? L.length - 1 : at, 0, ...ch); };
  // The start, in Saltmere, once chapter 2 is behind you.
  add('w_saltmere', [
    { t: 'Ask at the Salt Exchange who pays in Vael silver', show: S => !!S.flags.ch2_done && !(S.quests || {}).q_crown, badge: '@chapter', day: true, go: 'c3_exchange' },
    { t: 'Go up to House Corvane', show: on, day: true, go: 'c3_exchange' },
    { t: 'Talk to the fishwives on the quay', show: on, day: true, go: 'c3_fishwives' },
    { t: 'Find old Wenna in the drying sheds', show: S => on(S) && (S.flags.c3_wenna_named || S.flags.c3_jorik_talked || here(S, 'rurik')), go: 'c3_sheds' }
  ], 0);
  add('w_sm_tavern', [{ t: 'Look for Jorik Flint in the back room', show: S => on(S) && S.flags.c3_flint, go: 'c3_backroom' }]);
  add('w_ys_watch', [{ t: 'Tell Hedda about the Crown\'s ship', show: S => on(S) && leads(S) >= 1, go: 'c3_hedda' }]);
  add('w_ys_harbour', [
    { t: "Find Mira's people on the night quay", show: S => on(S) && H.isNight(S), go: 'c3_nightquay' },
    { t: 'Row out to Skerry Point', show: S => on(S) && leads(S) >= 2, badge: '@chapter', repeat: true, need: S => H.isNight(S), needTxt: 'Only on a dark night', time: 1, go: 'c3_crossing' },
    { t: 'Row out to Skerry Point', show: S => on(S) && leads(S) === 1, need: () => false, needTxt: 'Find out more first: two leads', go: 'w_ys_harbour' }
  ]);
  // Two of the new recipes are taught in Saltmere (the other two in the story: Wenna and Hedda).
  add('w_sm_tavern', [{ id: 'learn-chowder', t: 'Ask the cook for the sailors\' chowder', show: S => !H.knows(S, 'spiced_chowder'), need: S => S.gold >= 4, needTxt: 'Needs 4 crowns', txt: '"Cod, kelp, and a pinch of something from the south," the cook says, ladling. "It brings them back from the dead. Mostly." She takes your four crowns and gives you a bowl and the recipe. <b>New recipe: Spiced Chowder.</b>', fx: S => { S.gold -= 4; H.learn(S, 'spiced_chowder'); }, go: 'w_sm_tavern' }]);
  add('w_sm_abbey', [{ id: 'show-sea-glass', t: 'Show Sister Ada your sea glass', show: S => !H.knows(S, 'clear_lens') && H.mat(S, 'sea_glass') >= 1, txt: 'Ada holds the glass up to the window. "We grind these for the star-charts. Two pieces, a silver ring, and patience." She shows you how the abbey polishes a lens until it sees further than an eye. <b>New recipe: Clear Lens.</b>', fx: S => { H.learn(S, 'clear_lens'); }, xp: 1, go: 'w_sm_abbey' }]);

  // After chapter 2, Brann points the way.
  const brann = C.scenes.w_gh_mine.choices.find(c => c.t === 'Ask Brann what comes next');
  if (brann) brann.txt = S => `Brann looks south, towards the coast. "That buyer of Orsa's paid in old Vael silver, and he came up from Saltmere. Go and ask at the Salt Exchange who has that kind of money." He spits. "And the fishermen talk of a false light on Skerry Point again. Whatever is moving, it is not down there any more."`;
  // The last step of the new chapter: Hedda's hint about what comes next. It ticks only once chapter 4 exists.
  add('w_ys_watch', [{ t: 'Ask Hedda what the Watch saw at sea', show: S => !!S.flags.outcome3, repeat: true,
    txt: S => `Hedda unrolls a chart of the southern coast and taps the salt marshes past Saltmere. "My boats came home through the fog that night. Down by Murkwater, the Frogfolk were singing on the water. All of them, at once, the same song. My sergeant says it sounded like they were answering someone." She rolls the chart up again. "Nobody answers the sea."${H.written(4) ? '' : ' <i>Chapter 4 is still being written. Until then, the Rimewild is yours.</i>'}`,
    fx: S => { S.flags.c3_next = true; } }]);

  // ---------------- fights ----------------
  Object.assign(C.encounters, {
    c3_dicers: { enemies: ['lampwarden', 'lampwarden'], win: 'c3_backroom', winFx: S => { S.flags.c3_jorik = true; S.flags.c3_jorik_talked = true; } },
    c3_wardens: { enemies: ['lampwarden', 'lampwarden'], win: 'c3_cove' },
    c3_lamplighter: { enemies: ['lamplighter'], win: 'c3_lamp', lose: 'c3_washed', boss: true, title: 'The Lamplighter',
      start: S => {
        const l = []; let d = 0;
        if (S.flags.c3_surprise) { d += 3; l.push('You come up out of the rock right behind him (−3).'); }
        if (S.flags.c3_lens) { d += 3; l.push('You strike where the Clear Lens showed you the crack (−3).'); }
        if (S.flags.c3_rurik_wenna || here(S, 'rurik')) { d += 3; l.push('Rurik comes up the stair roaring a name: his brother\'s (−3).'); }
        if (S.flags.c3_jorik_ally) { d += 2; l.push('Below, the longboats drift loose. The Lamplighter looks down, one moment too long (−2).'); }
        if (S.flags.c3_mira) { d += 2; l.push("Mira's boats cut through the cove with burning oil (−2)."); }
        return { dmg: d, log: l };
      } }
  });

  // ---------------- the quest ----------------
  C.quests.q_crown = { title: "The Crown's Bargain", type: 'Main quest · Chapter 3', glyph: 'III', colour: '#8C5A2E', where: 'Saltmere · Skerry Point',
    text: S => S.flags.outcome3 ? `It ended as ${S.flags.outcome3}.` : 'Someone in the south buys the blue crystal of Greyhold and pays in old Vael silver. In Saltmere, House Corvane has the money and the ships. On Skerry Point, the false light burns again.',
    steps: [
      ['Find out who pays in Vael silver, at the Salt Exchange in Saltmere', S => !!(S.quests || {}).q_crown],
      ['Find two leads to the loading place: the cargo papers, Jorik Flint, old Wenna, or what you see on the road', S => leads(S) >= 2],
      ['Row out to Skerry Point on a dark night', f('c3_out')],
      ['Stop the Lamplighter', f('c3_won')],
      ['Decide what happens to the cargo', S => !!S.flags.outcome3],
      ['Ask Commander Hedda in Ysmund what the Watch saw at sea', S => H.written(4) && !!S.flags.c3_next]
    ],
    choices: [[f('c3_hedda'), 'Told Hedda about the ship', 'The Watch came'], [f('c3_jorik_ally'), 'Made a deal with Jorik Flint', 'He kept it'], [f('c3_rurik_wenna'), 'Rurik met Wenna', 'He forgave her'], [f('c3_mira'), "Made a deal with Mira", 'Smugglers are honest, sometimes']],
    reward: 'Crowns, and who rules the coast trade' };
  C.clues.push('c3_manifest', 'c3_jorik', 'c3_wenna', 'c3_signal', 'c3_ledger');
  Object.assign(C.clueQuest = C.clueQuest || {}, { c3_manifest: 'q_crown', c3_jorik: 'q_crown', c3_wenna: 'q_crown', c3_signal: 'q_crown' });

  // The main quest after chapter 2: go to Saltmere and answer the summons. While The Crown's Bargain runs, its own
  // card shows. After it, the Rimewild card (world.js) says the next chapter is still being written.
  C.mainStages.push(
    { when: S => !!S.flags.ch2_done && !(S.quests || {}).q_crown, quest: { title: "The Crown's Bargain", type: 'Main quest · Chapter 3', glyph: 'III', colour: '#8C5A2E', where: 'Saltmere · the Salt Exchange',
      text: 'Someone in the south pays for the blue crystal in old Vael silver. Ask at the Salt Exchange in Saltmere, and Chapter 3 begins.',
      steps: [['Travel to Saltmere', S => !!(S.visited || {}).saltmere && !!S.flags.ch2_done], ['Ask at the Salt Exchange', S => !!(S.quests || {}).q_crown]],
      reward: "Chapter 3: The Crown's Bargain" } },
    { when: S => (S.quests || {}).q_crown === 'active' && !S.flags.ch3_done, quest: null });
  C.main.text = S => S.flags.ch3_done ? 'The coast is quiet again, one way or another. Chapter 4 is still being written; until then, the Rimewild is yours.' : 'The roads are open.';

  // ---------------- new events, on the coast road and in the towns ----------------
  const A = '@after';
  const city = (id, title, art, text, choices, req) => { C.scenes[id] = { art, title: 'City Event: ' + title, text: () => `<p>${text}</p>`, choices, req }; return id; };
  const road = (id, title, art, text, choices, req) => { C.scenes[id] = { art, title: 'Road Event: ' + title, text: () => `<p>${text}</p>`, choices, req }; return id; };
  const late = {
    city_saltmere: [
      city('wv_sm_auction', 'The Wreck Auction', 'scene_saltmere', 'On the quay, an auctioneer is selling things the sea gave back: a figurehead, a ship\'s bell, and a small sea-chest of black, wet coins with a strange face on them.', [
        { id: 'look-at-coins', t: 'Look closely at the coins', check: ['lore', 3], ok: { txt: S => `Vael faces, a thousand years old. And barnacles that grew on them for a few years at most. Somebody pulled these out of a recent wreck.${on(S) ? ' North of here. Off Skerry Point. <b>A lead.</b>' : ''}`, fx: S => { if (on(S)) S.flags.c3_signal = true; }, xp: 2, go: A }, fail: { txt: 'Old coins. Wet. You do not know more than that.', go: A } },
        { id: 'bid-on-bell', t: 'Bid on the ship\'s bell (8 crowns)', need: S => S.gold >= 8, needTxt: 'Needs 8 crowns', txt: 'You win it. It rings beautifully, and nobody will tell you which ship it came from. A collector on the quay buys it from you at once. <b>+4 crowns, in the end.</b>', fx: S => { S.gold -= 4; }, go: A },
        { id: 'walk-on', t: 'Walk on', txt: 'The auctioneer sells the figurehead to a tavern for the price of a cart.', go: A }]),
      city('wv_sm_spicefire', 'Smoke in Spice Row', 'scene_saltmere', 'A warehouse in Spice Row is on fire. The smoke smells of pepper and cinnamon, and half the street is sneezing.', [
        { id: 'carry-sacks-out', t: 'Help carry sacks out before the roof goes', check: ['arms', 3], ok: { txt: 'You come out coughing, with your eyes streaming and a sack on each shoulder. The owner kisses you on both cheeks. <b>+1 Saltmere Merchants, +2 Spices.</b>', fx: S => { S.rep.merchants = (S.rep.merchants || 0) + 1; H.giveMat(S, 'spices', 2); }, xp: 2, go: A }, fail: { txt: 'The smoke drives you back. <b>−2 health.</b>', fx: S => { S.hp -= 2; }, go: A } },
        { id: 'fill-your-pockets', t: 'Fill your pockets while nobody is looking', check: ['deceit', 4], ok: { txt: 'Nobody is looking. <b>+3 Spices.</b>', fx: S => { H.giveMat(S, 'spices', 3); }, go: A }, fail: { txt: 'Everybody is looking. <b>−1 Saltmere Merchants.</b>', fx: S => { S.rep.merchants = (S.rep.merchants || 0) - 1; }, go: A } }]),
      city('wv_sm_painter', 'The Harbour Painter', 'scene_saltmere', 'A painter with paint in her whiskers has set up an easel on the quay. "You!" she says. "You have a face that has seen weather. Sit there and look out to sea."', [
        { id: 'sit-for-her', t: 'Sit for her', time: 1, txt: 'You look out to sea for an hour. The painting is of a hero, older and wiser than you, and much better-looking. You feel <b>Inspired</b>.', fx: S => { S.conditions.inspired = true; }, go: A },
        { id: 'too-busy', t: '"I am busy saving the coast."', txt: '"They all say that," she says, and paints a seagull instead.', go: A }])
    ],
    city_ysmund: [
      city('wv_ys_choir', 'The Fog Choir', 'scene_harbour', 'Fog has come into the harbour, and the boats are still out. The fishwives stand at the end of the quay and sing, loud and slow, so the boats can find their way home by the sound.', [
        { id: 'sing-along', t: 'Sing with them', check: ['persuasion', 2], ok: { txt: 'Your voice is not good, but it is loud. One by one the boats come out of the fog. <b>+1 Sunken Quay.</b>', fx: S => { S.rep.quay = (S.rep.quay || 0) + 1; }, xp: 1, go: A }, fail: { txt: 'They ask you, politely, to hold the lantern instead.', go: A } },
        { id: 'hold-up-lantern', t: 'Hold up a lantern at the end of the quay', txt: 'Your arm is numb by the time the last boat comes in. An old fisherman gives you a fish for it. <b>+1 Cod.</b>', fx: S => { H.giveMat(S, 'cod', 1); }, go: A }])
    ],
    city_greyhold: [
      city('wv_gh_letter', 'A Letter Home', 'scene_greyhold', 'A young miner stops you in the street, cap in hand. "You can write? My mother is in Saltmere. I want to tell her I am all right. I am not, but I want to tell her."', [
        { id: 'write-it-for-him', t: 'Write it for him', check: ['lore', 2], ok: { txt: 'You write it the way he says it, and leave out the part about the cave-in. He pays you in coal. <b>+1 Greyhold Guild, +2 Coal.</b>', fx: S => { S.rep.guild = (S.rep.guild || 0) + 1; H.giveMat(S, 'coal', 2); }, xp: 1, go: A }, fail: { txt: 'Your handwriting is so bad that he takes it to the Guild clerk anyway.', go: A } },
        { id: 'write-it-himself', t: 'Tell him to write it himself', txt: 'He looks at his hands. You feel worse about it than you thought you would.', go: A }])
    ],
    coast: [
      road('wv_co_pools', 'Rock Pools', 'scene_road_coast', 'At low tide the coast road runs past a field of rock pools. In the clear water lie pieces of green and blue glass, worn smooth by the sea.', [
        { id: 'wade-in', t: 'Wade in and pick out the best pieces', check: ['survival', 3], ok: { txt: 'Cold hands, full pockets. <b>+2 Sea glass.</b>', fx: S => { H.giveMat(S, 'sea_glass', 2); }, go: A }, fail: { txt: 'A crab finds your toe before you find the glass. You limp back to the road with nothing but the limp.', go: A } },
        { id: 'keep-walking', t: 'Keep walking', txt: 'The tide comes in behind you and covers the pools again.', go: A }]),
      road('wv_co_whale', 'A Stranded Whale', 'scene_road_coast', 'A young whale lies in the shallows, breathing hard. The tide is going out. Gulls are already gathering.', [
        { id: 'dig-a-channel', t: 'Dig a channel and push it back to the sea', check: ['arms', 4], ok: { txt: 'It takes all morning. Then the whale slides free, rolls once, and blows a fountain over you on its way out. You laugh like a child. You feel <b>Inspired</b>.', fx: S => { S.conditions.inspired = true; }, xp: 3, go: A }, fail: { txt: 'It is too heavy. You sit with it until the end. You do not take anything from it.', go: A } },
        { id: 'leave-it', t: 'Leave it to the gulls', txt: 'You walk on, and do not look back, and hear the gulls for a long time.', go: A }]),
      road('wv_co_signal', 'Flashes on the Headland', 'scene_road_coast', 'On a headland ahead, someone is flashing a mirror out to sea. Long, short, short. Long, long. Out on the water, something flashes back.', [
        { id: 'work-out-code', t: 'Work out the code', check: ['lore', 4], ok: { txt: S => `A merchant code, the kind the big houses use. <i>Corvane. New moon. Point.</i>${on(S) ? ' <b>A lead: the loading place is Skerry Point.</b>' : ' It means nothing to you yet.'}`, fx: S => { if (on(S)) S.flags.c3_signal = true; }, xp: 2, go: A }, fail: { txt: 'Long, short, short. You get a headache, and nothing else.', go: A } },
        { id: 'climb-up', t: 'Climb up and see who it is', check: ['stealth', 3], ok: { txt: 'A boy in House Corvane colours, bored and cold. He runs when he sees you, and leaves the mirror behind. The back says: <i>property of the Lamplighter</i>.', fx: S => { if (on(S)) S.flags.c3_signal = true; }, xp: 1, go: A }, fail: { txt: 'The flashing stops before you reach the top. Only footprints, going inland.', go: A } }])
    ],
    road: [
      road('wv_rd_post', 'The Snowed-in Post Rider', 'scene_road_coast', 'A post rider sits in a snowdrift beside a lame horse, guarding a bag of letters with his life. "If the bag does not reach the next town, I lose my job," he says.', [
        { id: 'carry-post-bag', t: 'Carry the post bag for him', txt: 'You hand the bag in at the next town. The post master pays the carrier\'s fee. <b>+6 crowns, +1 Ysmund Watch.</b>', fx: S => { S.gold += 6; S.rep.watch = (S.rep.watch || 0) + 1; }, xp: 1, go: A },
        { id: 'read-the-letters', t: 'Read the letters on the way', check: ['deceit', 3], ok: { txt: S => `Love letters, debts, a recipe for eel pie. And one in a careful hand, sealed with a lamp: <i>the Hind will wait off the Point on the dark of the moon. Keep the glass fed.</i>${on(S) ? ' <b>A lead.</b>' : ''}`, fx: S => { if (on(S)) S.flags.c3_signal = true; }, xp: 1, go: A }, fail: { txt: 'A seal breaks with a loud crack. You deliver the bag very quickly and leave very quickly.', go: A } }])
    ],
    night: [
      road('wv_nt_walkers', 'The Lantern Walkers', 'scene_road_coast', 'A line of people walks past you in the dark, silent, each with a small lantern. They are walking towards the sea.', [
        { id: 'follow-to-shore', t: 'Follow them to the shore', check: ['lore', 3], ok: { txt: 'At the water\'s edge they put their lanterns out, one by one, and say something you do not catch. An old woman explains: "We give a little light back. Every winter. Our grandmothers did." She does not know why. You think of Ysa, and of stolen light, and say nothing. <b>+1 health, and a strange peace.</b>', fx: S => { S.hp += 1; }, xp: 2, go: A }, fail: { txt: 'You lose them in the dark. Later, on the beach, you find a row of cold lanterns.', go: A } },
        { id: 'give-a-coin', t: 'Give one of them a coin', txt: 'The walker takes it, looks at it, and gives it back. "Not for money," she says.', go: A }])
    ]
  };
  C.decks.coast = (C.decks.coast || []).concat(late.coast);
  for (const k in late) if (k !== 'coast') C.decks[k] = (C.decks[k] || []).concat(late[k]);
  // The coast road between Ysmund and Saltmere gets its own deck of events.
  const coastRoute = window.WORLD.routes.find(r => (r.a === 'ysmund' && r.b === 'saltmere') || (r.a === 'saltmere' && r.b === 'ysmund'));
  if (coastRoute && !coastRoute.deck) coastRoute.deck = 'coast';

  // Old saves: the new events go into their decks once; chapter 2's quest is done now that chapter 3 exists.
  C.migrate = (C.migrate || []).concat(S => {
    S.lateIn = S.lateIn || {}; S.decks = S.decks || {};
    for (const k in late) late[k].forEach(id => { if (S.lateIn[id]) return; S.lateIn[id] = 1; S.decks[k] = S.decks[k] || []; if (!S.decks[k].includes(id)) S.decks[k].splice(Math.floor(Math.random() * (S.decks[k].length + 1)), 0, id); });
    if (S.flags && S.flags.outcome2 && (S.quests || {}).q_hollow === 'active') S.quests.q_hollow = 'done';
  });
  const init0 = C.init;
  C.init = S => { init0(S); S.lateIn = S.lateIn || {}; for (const k in late) late[k].forEach(id => { S.lateIn[id] = 1; }); };
})();
