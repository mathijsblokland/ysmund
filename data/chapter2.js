// Chapter 2: The Hollow Below (phase C3). It plays in the open world, in and under Greyhold,
// with your crew and your caravan. It starts at "Ask Brann about the new seam" (w_gh_seam).
// What you did in chapter 1 (the ending, what Ottelien told you, the Rimeborn) and in the Rimewild
// (the two fires, the blue shard, the Keeper's Lantern, what you crafted) opens and closes the ways through.
// Endings: The Light Returned, The Sealed Deep, The Blue Rush (or The Hollow Wakes), and The Cold Heart.
// The Cold Heart ends the game (like The Frost Lord in chapter 1); the others play on in the open world.
(function () {
  const C = window.CHAPTERS.world;
  const has = (S, item) => (S.items[item] || 0) > 0;
  const f = k => S => !!S.flags[k];
  const here = (S, id) => (S.crew || []).some(m => m.id === id && !m.away);
  const present = S => (S.crew || []).filter(m => !m.away);
  const clan = S => (S.flags.clan || 0) + (S.perks.includes('clan_oath') ? 1 : 0);   // Clan Oath: one of their own
  const addClan = (S, n) => { S.flags.clan = (S.flags.clan || 0) + n; };
  const outcome = S => S.flags.outcome || 'The True Light';
  // Who would hold the bridge for you: a guard if you have one, otherwise whoever is with you.
  const holder = S => present(S).find(m => m.role === 'guard') || present(S)[0] || null;
  // You know what the Silence is: from Ottelien (chapter 1), Hesk, or the two fires.
  const knowsTruth = S => !!(S.flags.ysa_hint || S.flags.c2_lore || S.flags.two_fires);
  const remark = S => [here(S, 'rurik') ? ' Rurik grips his axe. "I don\'t like a place that breathes."' : '', here(S, 'lies') ? ' Lies is already working out what a crate of that blue would fetch in Saltmere, and hating herself for it.' : '', here(S, 'aslak') ? ' Aslak has gone very quiet. "My grandmother sang about this," he whispers. "I thought it was a story."' : ''].join('');
  const toGreyhold = { t: 'Climb back up to Greyhold', go: 'w_greyhold' };

  // The last mission of the newest chapter is never quite done while the next chapter is still being written:
  // the Hollow ends, you roam the Rimewild again, and the last step (Brann's hint about what comes next) stays open.
  const closeHollow = S => { if (H.written(3)) H.quest(S, 'q_hollow', 'done'); };
  const scenes = {
    c2_brief: { art: 'scene_greyhold_mine', title: 'Two Sides',
      enter: S => { if (!(S.quests || {}).q_hollow) H.quest(S, 'q_hollow', 'active'); },
      text: S => `<p>Brann's office is a shed full of maps and coal dust, and it is too small for the two people in it.</p><p><b>Orsa Vane</b>, master of the Greyhold Guild, taps the table with one ringed finger. "Blue crystal. A whole seam of it. Do you know what Saltmere pays for one ounce? We dig, we find the lads on the way, and this town eats meat all winter."</p><p><b>Hesk</b>, mother of the old Drakkin clan, has scales gone grey with age. She does not raise her voice. "My grandmother's grandmother closed that place. It is not a seam. It is a <i>door</i>. You do not dig through a door. You leave it shut."</p><p>They both look at you.${S.flags.outcome === 'A Bitter Flame' ? ' Hesk looks a moment longer. Word of what happened on the plain has come this far.' : ''}</p>`,
      choices: [
        { id: 'side-with-guild', t: 'Side with the Guild: dig, and find the lads on the way', txt: 'Orsa smiles and counts out thirty crowns. "Half now. A Guild friend never goes hungry." Hesk walks out without a word. <b>+30 crowns, +1 Greyhold Guild.</b>', fx: S => { S.flags.c2_side = 'guild'; S.gold += 30; S.rep.guild = (S.rep.guild || 0) + 1; }, xp: 2, go: 'c2_mouth' },
        { id: 'side-with-clan', t: 'Side with the clan: find the lads, and leave the door shut', txt: 'Hesk inclines her head, slowly. "Then you will need to know what is down there. Come to me first." Orsa sighs like a ledger that will not balance. <b>The clan trusts you. −1 Greyhold Guild.</b>', fx: S => { S.flags.c2_side = 'clan'; addClan(S, 2); S.rep.guild = (S.rep.guild || 0) - 1; }, xp: 2, go: 'c2_mouth' },
        { id: 'lads-first', t: '"First the lads. We argue about the crystal when they are home."', check: ['persuasion', 3], bonus: S => (S.flags.outcome === 'The True Light' ? 1 : 0),
          ok: { txt: 'For a moment neither of them speaks. Then Hesk nods, and Orsa shrugs. "Fine. Bring them up." <b>Both sides will hear you out.</b>', fx: S => { S.flags.c2_side = 'none'; addClan(S, 1); }, xp: 3, go: 'c2_mouth' },
          fail: { txt: '"Easy to say," Orsa snaps. "Easy to say," Hesk agrees, which is worse. Still, nobody stops you going down. <b>Nobody owes you anything.</b>', fx: S => { S.flags.c2_side = 'none'; }, go: 'c2_mouth' } }
      ] },

    c2_mouth: { art: 'scene_greyhold_mine', title: 'The Mouth of the Hollow',
      text: S => `<p>Past the last lamp of the new seam, the tunnel stops being a tunnel. The walls are smooth and curve away into the dark, and from below comes the sound Brann talked about: a slow breath in, a long breath out.${remark(S)}</p>`,
      choices: [
        { id: 'ask-what-hollow-is', t: 'Ask Hesk what the Hollow really is', once: 'c2_ask_hesk', show: S => !S.flags.c2_lore && (S.flags.c2_side !== 'guild' || clan(S) > 0), txt: '"The Vael did not build it for treasure," Hesk says. "They built it as a jar. When they took the light from the Silence, long ago, the biggest piece would not burn in any tower. So they put it down here and closed the lid." She looks at the dark. "A hungry thing always knows where its food is."', fx: S => { S.flags.c2_lore = true; }, xp: 2, go: 'c2_mouth' },
        { id: 'ask-what-hollow-is', t: 'Ask Hesk what the Hollow really is', once: 'c2_ask_hesk2', show: S => !S.flags.c2_lore && S.flags.c2_side === 'guild' && clan(S) <= 0, check: ['persuasion', 4], ok: { txt: 'Hesk looks at the Guild coin on your belt for a long time. Then she tells you anyway: a Vael jar, the biggest piece of the Silence\'s stolen light, a lid that was never meant to be opened. <b>She trusts you a little.</b>', fx: S => { S.flags.c2_lore = true; addClan(S, 1); }, xp: 2, go: 'c2_mouth' }, fail: { txt: '"Ask your Guild," she says, and turns her back.', go: 'c2_mouth' } },
        { id: 'ask-crystal-buyer', t: 'Ask Orsa who buys the blue crystal', once: 'c2_ask_orsa', txt: '"Already sold a crate," Orsa says. "To a buyer from the south who paid in <i>old Vael silver</i>. Odd coins. Good weight." She shrugs. "Silver is silver."', fx: S => { S.flags.c2_buyer = true; }, xp: 1, go: 'c2_mouth' },
        { id: 'show-blue-shard', t: 'Show Hesk the blue shard from the Seventh Shaft', show: S => has(S, 'blue_shard'), once: 'c2_hesk_shard', txt: '"From the seventh shaft," Hesk breathes. "So it has been calling for forty years, and nobody listened." She puts her old hand on yours. <b>The clan trusts you.</b>', fx: S => { addClan(S, 1); }, xp: 2, go: 'c2_mouth' },
        { id: 'light-keepers-lantern', t: "Light the Keeper's Lantern at the edge of the dark", show: S => has(S, 'keepers_lantern'), once: 'c2_lamp_lit', txt: 'The little brass lantern flares gold. Its light does not fall on the walls. It falls on the floor, in a line, going down. <b>The Vael lamp shows you the way.</b>', fx: S => { S.flags.c2_lamp = true; }, xp: 2, go: 'c2_mouth' },
        { t: 'Go down into the Hollow', time: 1, fx: S => { S.flags.c2_down = true; }, go: 'c2_descent' },
        { t: 'Back to Greyhold for now', go: 'w_greyhold' }
      ] },

    c2_descent: { art: 'scene_hollow_stair', title: 'The Breathing Dark',
      text: S => `<p>The miners' rope ladder hangs over a drop you cannot see the bottom of. The air coming up is cold, then warm, then cold again, in time with the breathing.${S.flags.c2_lamp ? ' The lantern\'s golden line runs off to the side, along the wall.' : ''}</p>`,
      choices: [
        { id: 'follow-golden-line', t: "Follow the lantern's golden line", show: f('c2_lamp'), txt: 'The line leads to a stair cut into the wall, so worn that it looks like part of the rock. You walk down it as if you had always known it was there.', go: 'c2_gallery' },
        { id: 'scout-times-climb', t: S => `Let ${H.crewName(S, 'scout')} time the climb to the breathing`, crew: 'scout', check: ['survival', 4],
          ok: { txt: S => `${H.crewName(S, 'scout')} listens for a while, then nods. "When it breathes in, the air pulls you to the wall. Climb then. Hold still when it breathes out." It works.`, go: 'c2_gallery' },
          fail: { txt: 'You get the rhythm wrong once, and the breath of the Hollow tries to pull you off the rock. <b>−2 health.</b>', fx: S => { S.hp -= 2; }, go: 'c2_gallery' } },
        { id: 'follow-chalk-marks', t: 'Follow the chalk marks the miners left', check: ['lore', 3],
          ok: { txt: 'Arrows, numbers, a joke about Brann\'s beard. The miners knew what they were doing, until they didn\'t. The marks bring you safely down.', go: 'c2_gallery' },
          fail: { txt: 'You lose the marks in the dark, and something with too many legs finds you first.', fight: 'c2_crawlers' } },
        { id: 'climb-broken-ladder', t: 'Climb down the broken ladder', check: ['survival', 4],
          ok: { txt: 'Rung by rung, and where the rungs are missing, by your fingertips.', go: 'c2_gallery' },
          fail: { txt: 'A rung snaps. You fall the last stretch and land hard. <b>−3 health</b>, and you are <b>Wounded</b>.', fx: S => { S.hp -= 3; H.addCondition(S, 'wounded'); }, go: 'c2_gallery' } },
        toGreyhold
      ] },

    c2_gallery: { art: 'scene_crystal_gallery', title: 'The Crystal Gallery',
      enter: S => { S.flags.c2_doran = true; },
      text: S => `<p>The rock opens into a long gallery, and the walls are blue. Not painted: <i>grown</i>. The crystal gives off a light like moonlight through ice.</p><p>Against the wall sits a young Drakkin miner, frost in his scales, hugging his knees. <b>Doran.</b> "Pell went on," he says through chattering teeth. "He said he could hear singing. He said it was his mother."</p>${S.flags.doran_up ? '<p>Doran is safe now. The gallery is quiet, apart from the breathing.</p>' : ''}`,
      choices: [
        { id: 'warm-doran', t: 'Give Doran something warm', show: S => !S.flags.doran_up && ['mulled_wine', 'fish_stew', 'smoked_whale', 'healing_draught'].some(k => has(S, k)), txt: 'He drinks, and the colour comes back into his scales. "The singing," he says. "It isn\'t a song. It\'s someone <i>asking</i>." He climbs the ladder on his own, and calls back down: "His mum calls him <i>Pelle</i>. Like a little bell." <b>Doran is safe.</b>', fx: S => { const k = ['mulled_wine', 'fish_stew', 'smoked_whale', 'healing_draught'].find(i => has(S, i)); H.take(S, k); S.flags.doran_up = true; S.flags.doran_told = true; }, xp: 3, go: 'c2_gallery' },
        { id: 'send-doran-up', t: S => `Send Doran up with ${(present(S)[0] || {}).name}`, show: S => !S.flags.doran_up && present(S).length > 0, txt: S => `${present(S)[0].name} gets Doran onto their back and starts to climb. "Go on," they call down. "I'll be back before you miss me." <b>Doran is safe.</b>`, fx: S => { S.flags.doran_up = true; }, xp: 2, go: 'c2_gallery' },
        { id: 'carry-doran-up', t: 'Carry Doran up yourself, then come back', show: S => !S.flags.doran_up, time: 2, txt: 'It takes hours. At the top, Brann takes the boy in his arms without a word, and Orsa, for once, has nothing to say. You go back down. <b>+1 Greyhold Guild.</b>', fx: S => { S.flags.doran_up = true; S.rep.guild = (S.rep.guild || 0) + 1; }, xp: 3, go: 'c2_gallery' },
        { t: 'Follow the singing', fx: S => { if (!S.flags.doran_up) S.flags.doran_left = true; }, go: 'c2_deep' },
        toGreyhold
      ] },

    c2_deep: { art: 'scene_singing_deep', title: 'The Singing Deep',
      text: S => `<p>The singing is clear now: one long note, rising and falling with the breath. Between the crystals stand miners. Pale, still, frost on their eyelashes. <b>Hollowed</b>, like the people the Silence took in Ysmund.</p><p>One of them is barely more than a boy. <b>Pell.</b> His lips move with the song.</p>`,
      choices: [
        { id: 'show-rune-light', t: 'Hold up a rune of light to Pell', show: S => !S.flags.pell_saved && has(S, 'rune_of_light'), txt: 'The rune blazes and crumbles to dust in your hand. Pell blinks. The frost runs off his face like water. "Where\'s my mum?" he asks, and starts to cry. The other hollowed turn their heads, slowly, and step back from the light. <b>Pell wakes. The way is open.</b>', fx: S => { H.take(S, 'rune_of_light'); S.flags.pell_saved = true; }, xp: 4, go: 'c2_vault' },
        { id: 'call-pell', t: 'Call Pell the way his mother does', show: S => !S.flags.pell_saved && S.flags.doran_told, check: ['persuasion', 3],
          ok: { txt: '"Pelle. Pelle, supper\'s cold." Doran told you how she calls him. The boy\'s lips stop moving. Then he blinks, and the frost runs off his face like water. "That\'s not her," he says. "But thanks." <b>Pell wakes. The other hollowed step back.</b>', fx: S => { S.flags.pell_saved = true; }, xp: 4, go: 'c2_vault' },
          fail: { txt: 'The name echoes off the crystal. Every pale head turns towards you.', fight: 'c2_shades' } },
        { id: 'cook-draws-them-off', t: S => `Let ${H.crewName(S, 'cook')} draw them off with the smell of a hot meal`, crew: 'cook', check: ['survival', 3],
          ok: { txt: S => `${H.crewName(S, 'cook')} lights a little stove in a side gallery and stirs. One by one, the hollowed turn their pale faces towards the smell of home, and shuffle after it. You walk through.`, go: 'c2_vault' },
          fail: { txt: 'The pot tips over. The hollowed turn towards the noise, and towards you.', fight: 'c2_shades' } },
        { id: 'slip-past', t: 'Slip past them in the dark between the crystals', check: ['stealth', 4],
          ok: { txt: 'You move when the breath goes out, and stand still when it comes in. They never turn their heads.', go: 'c2_vault' },
          fail: { txt: 'Your boot cracks a crystal. Every head turns.', fight: 'c2_shades' } },
        { t: 'Fight your way through', fight: 'c2_shades' },
        toGreyhold
      ] },

    c2_vault: { art: 'scene_heartstone', title: 'The Hollow',
      enter: S => { S.flags.c2_heart = true; },
      text: S => `<p>The cave is round, and bigger than the harbour of Ysmund. Every wall is carved with Vael runes. In the middle, across a chasm, hangs a crystal the size of a house, and inside it a light moves, slowly, like something asleep. <b>The Heartstone.</b></p><p>A single stone bridge leads to it, and it is already cracking.${remark(S)}</p>`,
      choices: [
        { id: 'throw-firepot', t: 'Throw a firepot onto the bridge to see which stones still hold', show: S => has(S, 'firepot'), txt: 'The fire runs across the bridge and the cracks glow red in it. You cross on the dark stones only, and the bridge falls away behind you. <b>−1 Firepot.</b>', fx: S => { H.take(S, 'firepot'); }, go: 'c2_heart' },
        { id: 'swing-on-snare', t: "Throw your hunter's snare across and swing over", show: S => has(S, 'hunters_snare'), txt: 'The loop catches on a Vael carving. You swing across as the bridge falls away beneath you. <b>−1 Hunter\'s Snare.</b>', fx: S => { H.take(S, 'hunters_snare'); }, go: 'c2_heart' },
        { t: S => `Let ${(holder(S) || {}).name} hold the bridge`, show: S => !!holder(S), go: 'c2_sacrifice' },
        { id: 'run-across', t: 'Run across before it falls', check: ['survival', 5],
          ok: { txt: 'You run. Behind you, the bridge drops into the dark stone by stone. You make it.', go: 'c2_heart' },
          fail: { txt: 'The last stretch goes from under your feet. You catch the edge and pull yourself up, bleeding. <b>−4 health</b>, and you are <b>Exhausted</b>.', fx: S => { S.hp = Math.max(1, S.hp - 4); H.addCondition(S, 'exhausted'); }, go: 'c2_heart' } }
      ] },

    c2_sacrifice: { art: 'scene_heartstone', title: 'Hold the Bridge',
      text: S => { const m = holder(S); return `<p>${m.name} looks at the bridge, then at you, and understands before you say it. "Someone has to hold it while you cross. And someone has to stay on this side."</p><p><b>${m.name} will not come back.</b> This cannot be undone.</p>`; },
      choices: [
        { t: S => `Yes. Let ${(holder(S) || {}).name} hold it`, repeat: true, txt: S => `${S.lastFell} braces their back against the cracking stone and holds it up with both arms. You cross. When you turn round, the bridge is gone, and so are they. You will tell the story right, one day.`, fx: S => { const m = holder(S); S.lastFell = m.name; S.crew = S.crew.filter(x => x.id !== m.id); S.flags.parted = S.flags.parted || {}; S.flags.parted[m.id] = 'fell'; S.flags.c2_fell = m.name; }, go: 'c2_heart' },
        { t: 'No. Find another way', repeat: true, go: 'c2_vault' }
      ] },

    c2_heart: { art: 'scene_heartstone', title: 'The Heartstone', fatal: true,   // fatal: a line under the text warns you, without saying which choice
      text: S => `<p>Up close, the light inside the crystal is not asleep. It is <i>listening</i>. And then a voice fills the cave, not loud, not cruel. Tired.</p><p>"${outcome(S) === 'A Bitter Flame' ? 'You smell of smoke. You burned the ones who sang to me. Why should I listen to you?' : outcome(S) === 'The True Light' ? 'You lit my sister-fire in Ysmund and did not keep it for yourself. Strange creature. Why are you here?' : 'You lit the fire in Ysmund. You did not ask why it was stolen. Ask now.'}"</p><p>${knowsTruth(S) ? 'You know what this is. The light of the Silence, taken by the Vael, locked in a jar of stone. Everything the mist does, it does to get this back.' : 'You do not know what this voice is. Only that the mist that came for Ysmund came for <i>this</i>.'}</p>${S.flags.c2_buyer ? '<p>And somewhere in the south, someone paying in Vael silver wants it too.</p>' : ''}`,
      choices: [
        { t: 'Give the light back to the Silence', show: knowsTruth, need: S => outcome(S) !== 'A Bitter Flame' || clan(S) >= 3, needTxt: 'The Silence does not trust you', go: 'c2_end_light' },
        { t: "Seal the Hollow again with the clan's runes", need: S => clan(S) >= 2 || (S.rep.rimeborn || 0) >= 2, needTxt: 'You need the trust of the old clan, or the Rimeborn\'s rune-songs', go: 'c2_end_sealed' },
        { t: 'Let the Guild dig it out', go: 'c2_end_rush' },
        { t: "Put your hands on the Heartstone and take its light", repeat: true, go: 'c2_take' }
      ] },

    // The end of this hero is never one tap away: first you feel what it costs (tests/fatal-choices.test.js).
    c2_take: { art: 'scene_heartstone', title: 'The Light Under Your Hands',
      text: S => `<p>The crystal is warm. Then it is not warm, and neither are your hands. The light leans towards you, the way a flame leans towards an open door, and for one breath you know what it would be like to never be tired, or afraid, or cold again.</p><p>"Put it down," says the voice, very quietly. "The last one who carried it is the reason I have no name."</p><p><b>If you take the light, the story of ${H.esc(S.name)} ends here.</b> This cannot be undone.</p>`,
      choices: [
        { t: 'Yes. Take the light, and pay for it', repeat: true, go: 'c2_end_cold' },
        { t: 'No. Pull your hands back', repeat: true, go: 'c2_heart' }
      ] },

    c2_end_light: { art: 'ending_light_returned', title: 'The Light Returned',
      enter: S => { if (S.flags.outcome2) return; S.flags.outcome2 = 'The Light Returned'; closeHollow(S); S.gold += 40; S.rep.guild = (S.rep.guild || 0) - 1; S.rep.rimeborn = (S.rep.rimeborn || 0) + 1; addClan(S, 2); H.addXp(S, 10); },
      text: S => `<p>You put your hand on the crystal and say it: <i>take it back</i>. The light pours out of the stone like a tide going home, up through the rock, up through the mine, out into the sky over Greyhold. For one moment the whole mountain glows.</p><p>Then the Heartstone is only glass. The breathing stops. Far out over the Frostsea, a white mist that has hung there for a hundred years thins, and parts, and for the first time anyone remembers, the sailors of Ysmund see stars on the northern horizon.</p><p>${S.flags.pell_saved ? 'Pell walks out of the mine holding Brann\'s hand.' : S.flags.doran_left ? 'They do not find Pell. Doran, left alone in the gallery, does not come up either. It is the price nobody will mention to you.' : 'Doran tells everyone who will listen. Pell is not found.'} The Guild has nothing left to dig. Orsa will not forgive you soon. Hesk, they say, laughed for the first time in years. <b>+40 crowns, +2 trust with the clan, +1 Rimeborn, −1 Greyhold Guild.</b></p>`,
      choices: [{ t: 'Climb back up into the light', go: 'c2_after' }] },

    c2_end_sealed: { art: 'ending_sealed_deep', title: 'The Sealed Deep',
      enter: S => { if (S.flags.outcome2) return; S.flags.outcome2 = 'The Sealed Deep'; closeHollow(S); S.gold += 30; S.rep.guild = (S.rep.guild || 0) - 2; addClan(S, 2); H.addXp(S, 8); },
      text: S => `<p>${clan(S) >= 2 ? 'Hesk taught you the words.' : 'The Rimeborn rune-song comes back to you, the one Siv\'s people sang at the fire.'} You sing them into the stone, and the Vael carvings on the walls wake one by one, blue, then white. The crystal goes still. The breathing slows, and slows, and stops.</p><p>The clan brings down rock and mortar and closes the gallery for good. ${S.flags.pell_saved ? 'Pell is home.' : S.flags.doran_left ? 'Doran is not found in time.' : 'Pell is not found.'} Greyhold is safe, and poorer. The light is still down there, still waiting. Some day, someone will open the jar again. <b>+30 crowns, +2 trust with the clan, −2 Greyhold Guild.</b></p>`,
      choices: [{ t: 'Climb back up', go: 'c2_after' }] },

    c2_end_rush: { art: S => S.flags.outcome2 === 'The Hollow Wakes' ? 'ending_hollow_wakes' : 'ending_blue_rush', title: 'The Blue Rush',
      enter: S => { if (S.flags.outcome2) return; const wakes = outcome(S) === 'A Bitter Flame' && !S.flags.pell_saved; S.flags.outcome2 = wakes ? 'The Hollow Wakes' : 'The Blue Rush'; closeHollow(S); S.gold += wakes ? 20 : 80; S.rep.guild = (S.rep.guild || 0) + 2; addClan(S, -3); S.flags.silence_stirs = true; H.addXp(S, 8); },
      text: S => S.flags.outcome2 === 'The Hollow Wakes'
        ? '<p>The Guild comes down with picks and carts. The first blow on the Heartstone rings like a bell, and the light inside it <i>wakes</i>. The breath of the Hollow becomes a wind. The miners run. Mist comes up out of the mine, thick and white, and settles over Greyhold like snow that will not melt.</p><p>The town is not lost. Not yet. But every night now, the lamps burn lower, and people talk less. The Silence has found a door, and someone left it open. <b>+20 crowns, +2 Greyhold Guild, −3 trust with the clan.</b></p>'
        : `<p>The Guild comes down with picks and carts, and Greyhold gets rich. Blue crystal goes south by the wagonload. Orsa buys a new ring for every finger. ${S.flags.pell_saved ? 'Pell is home, at least.' : 'Pell is not found.'}</p><p>But the miners say the crystal is warm when it comes out of the rock, and cold by the time it reaches the cart. And out on the Frostsea, the fishermen of Ysmund say the mist is a little closer every week. <b>+80 crowns, +2 Greyhold Guild, −3 trust with the clan.</b></p>`,
      choices: [{ t: 'Climb back up', go: 'c2_after' }] },

    // The one ending of this chapter that ends the game, as The Frost Lord does in chapter 1.
    c2_end_cold: { art: 'ending_cold_heart', title: 'Ending: The Cold Heart', end: true, chapterNo: 2, chapterTitle: 'The Hollow Below', passed: { how: 'Lost to the light', why: 'Took the light of the Hollow, and the Silence will never stop coming for it.' },
      next: S => H.written(3) ? null : 'c2_after',   // until chapter 3 exists, even this ending leaves you your hero
      enter: S => { S.flags.outcome1 = S.flags.outcome1 || S.flags.outcome; S.flags.outcome2 = 'The Cold Heart'; S.flags.outcome = 'The Cold Heart'; closeHollow(S); },
      text: S => `<p>The light comes into you like winter into a lake. You feel the breath of the Hollow become your breath. The voice in the cave says one more word, very softly: <i>thief</i>.</p><p>You walk out of the mine and the mist walks with you. In Greyhold they lower their eyes. In Ysmund the beacon flickers when you pass. ${H.esc(S.name)} has the light of the Silence now, and the Silence will never stop coming for it.</p>` },

    c2_after: { art: 'scene_greyhold_mine', title: 'Back in the Light',
      enter: S => { S.flags.ch2_done = true; if (S.flags.outcome1) S.flags.outcome = S.flags.outcome1; H.snapChapter(S, 2, 'The Hollow Below', S.flags.outcome2, { 'The Light Returned': 4, 'The Sealed Deep': 3, 'The Blue Rush': 2, 'The Hollow Wakes': 1 }[S.flags.outcome2] || 2); },
      text: S => `<p>Greyhold is loud with the news. ${S.flags.c2_fell ? `In the inn, somebody raises a mug to ${S.flags.c2_fell}, and the whole room stands up.` : 'In the inn, everybody wants to buy you a drink.'} Brann shakes your hand for a long time.</p><p class="ch2note"><b>Chapter 2, The Hollow Below, is done.</b> The Rimewild is yours again. ${H.written(3) ? 'When you are ready for Chapter 3, ask Foreman Brann at the mine what comes next.' : 'Chapter 3 is still being written.'}</p>`,
      choices: [{ t: 'Go to Brann at the mine and ask what comes next', show: () => H.written(3), badge: '@chapter', go: 'w_gh_mine' }, { t: 'Out into Greyhold', go: 'w_greyhold' }] }
  };
  Object.assign(C.scenes, scenes);

  // The seam: the start of chapter 2.
  const seam = C.scenes.w_gh_seam;
  seam.text = () => '<p>Brann wipes his hands on his apron and lowers his voice. "You have been all over the coast, so you will hear it soon enough. Three days ago the night shift broke into a new seam. Blue crystal, the same as that stone of yours in Ysmund."</p><p>He looks at the dark mouth of the mine. "Since then there is a sound down there. Not knocking. Breathing. The Guild wants to dig on. The old clan wants it sealed. And two of my lads did not come up this morning: Doran and young Pell."</p>';
  seam.choices = [
    { t: 'Promise Brann you will find his lads', show: S => !(S.quests || {}).q_hollow, go: 'c2_brief' },
    { t: 'Go to the mouth of the Hollow', show: S => (S.quests || {}).q_hollow === 'active', go: 'c2_mouth' },
    { t: 'Back to the mine', go: 'w_gh_mine' }
  ];
  // Brann about the new seam. Until you know the whole coast he tells you to come back, and the step in the
  // Rimewild quest stays open: it only ticks once you have promised him, and the chapter has begun.
  // Chapter 2 starts as soon as you are in Greyhold: the way to Brann is green until you have promised him.
  const mine = C.scenes.w_gh_mine.choices;
  const ask = mine.findIndex(c => c.t === 'Ask Brann about the new seam');
  mine.splice(ask, 1, { t: 'Ask Brann about the new seam', show: S => !(S.quests || {}).q_hollow, badge: '@chapter', repeat: true, go: 'w_gh_seam' });
  const street = C.scenes.w_greyhold.choices;
  street.splice(0, 0, { t: 'Foreman Brann is asking for you at the mine', show: S => !(S.quests || {}).q_hollow && !S.flags.outcome2, badge: '@chapter', repeat: true, go: 'w_gh_seam' });
  mine.splice(mine.length - 1, 0, { t: 'Ask Brann what comes next', show: S => !!S.flags.outcome2 && !(S.quests || {}).q_crown, badge: '@chapter', repeat: true,
    txt: S => `Brann looks south, towards the coast. "That buyer of Orsa's paid in old Vael silver, and he came up from Saltmere. And the fishermen talk of a false light on Skerry Point again." He spits. "Whatever is moving, it is not down there any more." <i>Chapter 3 is still being written. Until then, the Rimewild is yours.</i>`,
    fx: S => { S.flags.c2_next = true; } });
  seam.choices[0].badge = '@chapter';

  // From the mine, the way back in while the chapter is running.
  C.scenes.w_gh_mine.choices.splice(-1, 0, { t: 'Go down to the new seam', show: S => (S.quests || {}).q_hollow === 'active', go: 'c2_mouth' });

  Object.assign(C.encounters, {
    c2_crawlers: { enemies: ['deepcrawler', 'deepcrawler', 'deepcrawler'], win: 'c2_gallery' },
    c2_shades: { enemies: ['hollow_miner', 'hollow_miner'], win: 'c2_vault', winFx: S => { if (!S.flags.pell_saved) S.flags.pell_lost = true; } }
  });

  C.quests.q_hollow = { title: 'The Hollow Below', type: 'Main quest · Chapter 2', glyph: 'II', colour: '#3F6E8C', where: 'Greyhold · the new seam',
    text: S => S.flags.outcome2 ? `It ended as ${S.flags.outcome2}.` : 'A new seam of blue crystal under Greyhold, a sound like breathing, and two miners who did not come up: Doran and Pell. The Guild wants to dig. The old clan wants it sealed.',
    steps: [['Hear out the Guild and the clan, in Brann\'s office', S => !!S.flags.c2_side], ['Go down into the Hollow', f('c2_down')], ['Find the missing miners', f('c2_doran')], ['Reach the heart of the Hollow', f('c2_heart')], ['Decide what happens to the Heartstone', S => !!S.flags.outcome2], ['Ask Brann in Greyhold what comes next', S => H.written(3) && !!S.flags.c2_next]],
    choices: [[f('c2_lamp'), "The Keeper's Lantern showed the way", 'A Vael light'], [f('doran_up'), 'Brought Doran out alive', 'Brann owes you'], [f('pell_saved'), 'Woke Pell with a light', 'He went home'], [f('c2_fell'), 'Someone held the bridge', 'Not forgotten']],
    reward: 'Crowns, and how Greyhold remembers you' };
  C.clues.push('c2_lore', 'c2_buyer', 'false_light', 'shaft_clue');
  Object.assign(C.clueQuest = C.clueQuest || {}, { c2_lore: 'q_hollow', c2_buyer: 'q_hollow', shaft_clue: 'q_hollow' });

  // The main quest before chapter 2: go to Greyhold and promise Brann. While The Hollow Below runs, its own card shows.
  C.mainStages.push(
    { when: S => !(S.quests || {}).q_hollow, quest: { title: 'The Hollow Below', type: 'Main quest · Chapter 2', glyph: 'II', colour: '#3F6E8C', where: 'Greyhold · the mine',
      text: S => S.flags.ch2_hook ? 'Something breathes in the new seam at Greyhold, and two miners are missing. Promise Foreman Brann to find them, and Chapter 2 begins.' : 'The beacon burns and the roads are open. In Greyhold, Foreman Brann has been asking for you: something has turned up in the mine.',
      steps: [['Travel to Greyhold', S => !!(S.visited || {}).greyhold], ['Ask Foreman Brann about the new seam', f('ch2_hook')], ['Promise Brann you will find his lads', S => !!(S.quests || {}).q_hollow]],
      choices: [[f('two_fires'), 'Learned about the two fires', 'Lore for Chapter 2']], reward: 'Chapter 2: The Hollow Below' } },
    { when: S => (S.quests || {}).q_hollow === 'active' && !S.flags.ch2_done, quest: null });
})();
