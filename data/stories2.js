// More small stories, made like those in stories.js: a few scenes, one real decision, and something that stays
// different. Each one is a kind of situation the game did not have yet:
//
//   q_double   The Second Shadow       a stranger plays you on a stage       Saltmere, after two journeys
//   q_verdict  The Stranger's Verdict  you are the judge                     Hvitmark, once the clans know you
//   q_quiet    The Quietest Night      a loud town must make no sound        Greyhold, after Three Knocks or chapter 2
//   q_coffin   The Wrong Coffin        a man attends his own funeral         from Saltmere to Ysmund
//   q_wedding  Salt and Snow           you run a wedding with two customs    Ysmund, when the Rimeborn trust you
(function () {
  const C = window.CHAPTERS.world; if (!C) return;
  const f = k => S => !!S.flags[k];
  const q = (S, id) => (S.quests || {})[id];
  const active = (S, id) => q(S, id) === 'active', done = (S, id) => q(S, id) === 'done';
  const rep = (S, k, n) => { S.rep[k] = (S.rep[k] || 0) + n; };
  const trips = S => (S.stats || {}).journeys || 0;
  const add = (id, ch) => { const L = C.scenes[id].choices; L.splice(L.length - 1, 0, ...ch); };   // before the way out
  const later = (id, fn) => { const sc_ = C.scenes[id], was = sc_.text; sc_.text = S => (typeof was === 'function' ? was(S) : was) + (fn(S) || ''); };   // a line that stays
  const finish = (id, flag, how, xp, fx) => S => { S.flags[flag] = how; H.quest(S, id, 'done'); H.addXp(S, xp); if (fx) fx(S); };
  const sc = {};
  C.quests = C.quests || {};

  // ================ THE SECOND SHADOW (Oomba) ================
  // Oomba Reed, a Frogfolk actor whose company went broke, tours the inns as you. He does not look like you at all.
  sc.st_bill = { art: 'scene_saltmere_tavern', title: 'The Second Shadow',
    text: S => `<p>The landlady of the Striped Sail puts a piece of slate in front of you. <i>Three nights. Two geese. One window.</i> "Eleven crowns," she says.</p><p>You have never eaten a goose here. "No, you have not," she agrees. "The <i>other</i> ${H.esc(S.name)} did. The one who does the show." She looks you up and down. "He is better at it, if you do not mind me saying so."</p>`,
    choices: [
      { t: 'Pay the bill and ask about the show (11 crowns)', need: S => S.gold >= 11, needTxt: 'Needs 11 crowns', txt: '"Now <i>that</i> is what a hero would do," says the landlady, and gives you a seat at the front. "He is on after dark. Bring a handkerchief." <b>New task. Come back at night.</b>', fx: S => { S.gold -= 11; S.flags.double_paid = true; H.quest(S, 'q_double', 'active'); }, xp: 3, go: 'w_sm_tavern' },
      { t: 'Explain that you are the real one', check: ['persuasion', 3], bonus: S => S.perks.includes('old_blood') ? 1 : 0, ok: { txt: '"Prove it," she says. You show her the scars. She counts them. "He has more," she says, but she wipes the slate. "After dark. See for yourself." <b>New task. Come back at night.</b>', fx: S => { H.quest(S, 'q_double', 'active'); }, xp: 3, go: 'w_sm_tavern' },
        fail: { txt: '"That is what he said you would say," says the landlady. She keeps the slate. "After dark. You can take it up with yourself." <b>New task. Come back at night.</b>', fx: S => { H.quest(S, 'q_double', 'active'); }, go: 'w_sm_tavern' } },
      { t: 'Not now', repeat: true, go: 'w_sm_tavern' }
    ] };

  sc.st_show = { art: 'scene_oomba_stage', title: 'The Hero of Ysmund',
    text: S => `<p>There is not a free seat. On two tables pushed together stands a very round Frogfolk in a cloak like yours, with a ladle for a sword. "And <i>I</i>," he croaks, "<b>${H.esc(S.name)}</b>, looked into the face of the Pale Silence. And do you know what I said?"</p><p>"WHAT?" roars the whole inn.</p><p>${S.flags.outcome === 'A Bitter Flame' ? 'You notice that there is no burning camp in his story. He goes straight from the wolves to the Beacon, a little too fast.' : 'You do not remember saying anything. You remember being cold.'}</p>`,
    choices: [
      { t: 'Stay in your seat and watch it to the end', txt: 'He is wrong about everything, and he is wonderful. When the Beacon lights up, it is one candle behind a red cloth, and a sailor next to you is crying into his beard. You find that you want to know how it ends.', xp: 3, go: 'st_oomba' },
      { t: 'Climb on the table: "I am the real one!"', check: ['persuasion', 4], ok: { txt: 'The inn goes quiet. The Frogfolk looks at you, and you see him understand. Then he bows, very low, and hands you the ladle. You finish the story together. You are not good. They love it anyway.', xp: 4, go: 'st_oomba' },
        fail: { txt: '"BOO!" roars the inn. Somebody throws an onion. "Another false hero!" cries the Frogfolk, delighted. "They follow me everywhere!" It is the best night he has had all winter. <b>−1 health.</b>', fx: S => { S.hp = Math.max(1, S.hp - 1); }, xp: 2, go: 'st_oomba' } },
      { t: 'Slip his script out of his bag', check: ['stealth', 3], bonus: S => S.perks.includes('light_fingers') ? 2 : 0, ok: { txt: 'Forty pages, in a careful round hand. In the margin he has written: <i>Were they afraid here? Ask somebody. ASK SOMEBODY.</i> It is underlined twice. You put it back.', fx: S => { S.flags.double_script = true; }, xp: 3, go: 'st_oomba' },
        fail: { txt: 'The bag croaks. There is a small frog in it, a real one, and it has a lot to say. Half the inn turns round. "Backstage is <i>after</i> the show," says the actor, without missing a line.', xp: 1, go: 'st_oomba' } }
    ] };

  sc.st_oomba = { art: 'scene_oomba_stage', title: 'Behind the Curtain',
    text: S => `<p>Without the cloak he is small and tired, and there is paint in the folds of his neck. "<b>Oomba Reed</b>," he says. "Formerly of the Reed Company. Formerly eleven actors and a donkey." He does not run. "Nobody pays to hear Oomba. They pay to hear <i>you</i>."</p><p>He counts the evening's coins into two heaps, looks at you, and makes one of them bigger.</p>${S.flags.double_script ? '<p>"May I ask you something?" he adds. "The last night. Were you afraid?"</p>' : ''}`,
    choices: [
      { t: 'Take the bigger heap, and let him go on', txt: '"Partners!" says Oomba. By spring you have slain a whale, two dragons and the King of the South. People buy you drinks for things you would have been too sensible to do.', fx: finish('q_double', 'double_end', 'share', 7, S => { S.gold += 30; rep(S, 'merchants', 1); }), go: 'st_double_after' },
      { t: 'Tell him how it really was', txt: S => `You tell him about the cold. ${S.flags.outcome === 'A Bitter Flame' ? 'You tell him about the camp, too. He stops writing for that part.' : 'You tell him how long the stairs were, and how you nearly turned back.'} It takes until the candles are gone. "But that is not a hero," Oomba says slowly. "That is only a person." And then: "Oh. <i>Oh.</i> That is much better."`, fx: finish('q_double', 'double_end', 'truth', 11), go: 'st_double_after' },
      { t: 'Take your name back', txt: 'He folds the cloak, gives it to you, and puts the ladle on top. "It was a good part," he says. He does not make a joke. The next week he is gutting herring on the quay, and he does all the voices, but only for the gulls.', fx: finish('q_double', 'double_end', 'stop', 6, S => { S.gold += 15; }), go: 'st_double_after' }
    ] };
  sc.st_double_after = { art: 'scene_saltmere_tavern', title: 'Applause',
    text: S => ({ share: '<p>A child stops you on the quay. "You are not him," she says, after a long look. "He is much braver." You give her a coin. It seems only fair. <b>+30 crowns, +1 Saltmere Merchants.</b></p>',
      truth: '<p>The new play has no dragons. At the end, somebody stands alone at the foot of a stair, and is afraid, and goes up. It is so quiet in the inn that you can hear the candle. Nobody throws anything. Afterwards they stay in their seats for a while, as if they are waiting to be told that they can go.</p>',
      stop: '<p>There is only one of you again. The landlady charges you full price, and nobody asks what you said to the Pale Silence. <b>+15 crowns.</b></p>' })[S.flags.double_end] || '',
    choices: [{ t: 'Back to the taproom', go: 'w_sm_tavern' }] };
  add('w_sm_tavern', [
    { t: 'The landlady wants a word about your bill', badge: '@talk', show: S => trips(S) >= 2 && !q(S, 'q_double'), repeat: true, go: 'st_bill' },
    { t: 'Take your seat for the show', show: S => active(S, 'q_double'), need: S => H.isNight(S), needTxt: 'Only at night', repeat: true, go: 'st_show' }
  ]);
  later('w_sm_tavern', S => S.flags.double_end === 'truth' ? '<p>Oomba Reed raises his ladle to you from the corner stage. The landlady has stopped charging for the window.</p>' : S.flags.double_end === 'share' ? '<p>A poster by the door shows you with a sword in each hand, on a whale.</p>' : '');
  C.quests.q_double = { title: 'The Second Shadow', type: 'Side quest', glyph: 'O', colour: '#8C5A2E', where: 'Saltmere · the Striped Sail, at night',
    text: S => done(S, 'q_double') ? ({ share: 'Oomba Reed goes on being you, with dragons, and you get your share.', truth: 'Oomba Reed plays you as you were: afraid, and going up the stairs anyway.', stop: 'Oomba Reed gave you your name back. He guts herring now.' })[S.flags.double_end] : 'Somebody in Saltmere is telling your story on a stage, as if he is you. He eats a lot of goose.',
    steps: [['See the show at the Striped Sail, at night', S => done(S, 'q_double')], ['Decide who may be you', S => done(S, 'q_double')]],
    choices: [[S => S.flags.double_end === 'share', 'Let Oomba go on', 'You have slain a whale'], [S => S.flags.double_end === 'truth', 'Told him how it really was', 'A better play'], [S => S.flags.double_end === 'stop', 'Took your name back', 'One of you is enough']],
    reward: 'Crowns · what they tell about you in Saltmere' };

  // ================ THE STRANGER'S VERDICT (Vinna and Eivin) ================
  // Vinna and Eivin part after nine winters and have halved everything, the tent too. One thing is left: their old lead
  // dog, who is deaf. By custom a stranger judges, because a stranger has no cousins in the camp.
  const heard = S => ['verdict_vinna', 'verdict_eivin', 'verdict_dog'].filter(k => S.flags[k]).length;
  sc.st_verdict = { art: 'scene_half_tent', title: "The Stranger's Verdict",
    text: S => active(S, 'q_verdict') ? '<p>The two halves of the tent stand ten paces apart, each with one side open to the wind. Exactly between them, on the line where the knife went through, lies a big grey dog.</p>'
      : '<p>Somebody has cut a tent in half. Not torn it: <i>cut</i> it, along a line drawn with string.</p><p>"<b>Vinna</b> and <b>Eivin</b>," says Elder Siv. "Nine winters. Now they part, and they part fairly. Six spears, three each. One pot, sawn through." She closes her eyes for a moment. "One dog is left. Our law says that a stranger must judge, because a stranger has no cousins here. The whole camp is somebody\'s cousin." She looks at you. "You have no cousins here."</p>',
    choices: [
      { t: 'Agree to judge', show: S => !q(S, 'q_verdict'), txt: '"Hear them both," says Siv. "Then speak once. What a stranger says cannot be taken back. Also not by the stranger." <b>New task.</b>', fx: S => { H.quest(S, 'q_verdict', 'active'); }, xp: 2, go: 'st_verdict' },
      { t: 'Sit with Vinna in her half', show: f0('q_verdict'), once: 'verdict_vinna', txt: 'She gives you half a bowl of soup. It is half a bowl because the bowl is half. "I raised him from a pup," she says. "I chewed his meat for him. Eivin only taught him to <i>pull</i>." She looks at the open side of the tent. "He snores. Eivin, I mean. The dog too. It is very quiet now."', xp: 2, go: 'st_verdict' },
      { t: 'Sit with Eivin in his half', show: f0('q_verdict'), once: 'verdict_eivin', txt: 'He gives you the other half of the same bowl. "He pulled me out of the river," he says. "Twice. He goes where I point." He points. The dog does not move. "He is deaf now," Eivin says. "So I stamp, and he feels it in the ice. She never learned the stamping." He does not say it as if he is proud.', xp: 2, go: 'st_verdict' },
      { t: 'Sit down with the dog', show: f0('q_verdict'), once: 'verdict_dog', check: ['survival', 3], bonus: S => S.bg === 'hunter' || S.perks.includes('animal_companion') || S.perks.includes('calm_the_wild') ? 2 : 0,
        ok: { txt: 'You wait until it is dark. Vinna\'s lamp goes out, and Eivin\'s lamp goes out. The dog gets up, walks to the one side, and sniffs. He walks to the other side, and sniffs. Then he lies down on the line again, with his nose to one half and his tail to the other, and sighs. <b>He is not choosing. He is <i>guarding</i>.</b>', fx: S => { S.flags.verdict_guard = true; }, xp: 3, go: 'st_verdict' },
        fail: { txt: 'He puts his head on your boot, and it weighs as much as an anvil. After an hour you cannot feel your foot. You have learned that he is a good dog. You knew that.', xp: 1, go: 'st_verdict' } },
      { t: 'Give your verdict', show: S => active(S, 'q_verdict'), need: S => heard(S) >= 2, needTxt: 'Hear more first', repeat: true, go: 'st_judge' },
      { t: 'Back to the camp', repeat: true, go: 'w_camp' }
    ] };
  function f0(id) { return S => active(S, id); }

  sc.st_judge = { art: 'scene_half_tent', title: 'Speak Once',
    text: () => '<p>The whole camp has come to listen. They stand in a circle in the snow, and nobody coughs. Vinna is on your left and Eivin is on your right. They look at you and not at each other, and they are standing in exactly the same way.</p><p>The dog yawns.</p>',
    choices: [
      { t: 'Cut the dog in half', once: 'verdict_joke', txt: 'There is a silence. Then an old woman at the back begins to laugh, and it goes round the whole circle. "That is a very old story," Siv tells you, wiping her eyes. "My grandmother told it better. Try again, stranger."', xp: 1, go: 'st_judge' },
      { t: 'The dog goes with Vinna', txt: 'Vinna kneels down and puts her face in his neck. Eivin nods. He nods for a bit too long. That night you hear him stamping on the ice, softly, twice. In the morning he is gone to the northern hunt, with three spears and half a pot.', fx: finish('q_verdict', 'verdict_end', 'vinna', 8, S => { rep(S, 'rimeborn', 1); }), go: 'st_verdict_after' },
      { t: 'The dog goes with Eivin', txt: 'Eivin stamps, once. The dog gets up and goes to him, because that is what the stamp means. Vinna says that it is a fair verdict. She says it in a very clear voice. Then she goes into her half of the tent, and you see that there is no side left that she can close.', fx: finish('q_verdict', 'verdict_end', 'eivin', 8, S => { rep(S, 'rimeborn', 1); }), go: 'st_verdict_after' },
      { t: 'Nobody moves away: the dog stays on the line', show: f('verdict_guard'), txt: '"He has work," you say. "He guards one camp, and somebody has cut it in two. So nobody moves away. Both halves stay where they are, ten paces apart, and both of you feed him." It is quiet for a long time. "That is not a verdict," says Eivin. "That is a <i>sentence</i>." Vinna snorts. It is the first sound she has made at him since autumn.', fx: finish('q_verdict', 'verdict_end', 'line', 12, S => { rep(S, 'rimeborn', 2); }), go: 'st_verdict_after' },
      { t: 'If you cannot share him, nobody keeps him', check: ['intimidation', 3], ok: { txt: '"Then he belongs to the camp," you say, "and you two can visit." You say it hard enough that nobody argues. Vinna and Eivin look at each other at last. They look like people who have broken something while they were fighting over it.', fx: finish('q_verdict', 'verdict_end', 'camp', 9, S => { rep(S, 'rimeborn', 1); }), go: 'st_verdict_after' },
        fail: { txt: 'You mean it to sound wise. It sounds like somebody who is cold and wants to go inside. Still, a stranger speaks once. The dog looks round the circle, gets up, and lies down on your feet. "Hm," says Siv. "<i>He</i> has judged." He sleeps by the camp fire from now on, on whoever is warmest.', fx: finish('q_verdict', 'verdict_end', 'camp', 7), go: 'st_verdict_after' } }
    ] };
  sc.st_verdict_after = { art: 'scene_hvitmark', title: 'What a Stranger Says',
    enter: S => { if (S.flags.verdict_gift) return; S.flags.verdict_gift = true; H.give(S, S.flags.verdict_end === 'line' ? 'fur_hat' : 'smoked_whale'); },
    text: S => ({ vinna: '<p>"It was just," says Siv. "Just is not the same as good. But we asked for just." She gives you smoked whale for the road. <b>+1 Rimeborn Clans, +1 Smoked Whale.</b></p>',
      eivin: '<p>"It was just," says Siv. "Just is not the same as good. But we asked for just." She gives you smoked whale for the road. <b>+1 Rimeborn Clans, +1 Smoked Whale.</b></p>',
      line: '<p>The next morning, somebody has hung a skin between the two halves, to keep the wind off the dog. By evening there is a second skin. Nobody in the camp says a word about it. They are all looking at it.</p><p>Siv puts a fur hat on your head herself. "Come and judge again," she says. "When we have cut something else." <b>+2 Rimeborn Clans, +1 Fur Hat.</b></p>',
      camp: '<p>Every evening, two people come to the big fire at different times to scratch the same ears. Last night, Siv tells you, they came at the same time. They blamed the weather. <b>+1 Smoked Whale.</b></p>' })[S.flags.verdict_end] || '',
    choices: [{ t: 'Back to the camp', go: 'w_camp' }] };
  add('w_camp', [{ t: S => active(S, 'q_verdict') ? 'Go to the tent that was cut in half' : 'Somebody is sawing a pot in two', badge: '@talk', show: S => active(S, 'q_verdict') || (!q(S, 'q_verdict') && (done(S, 'q_hunt') || (S.rep.rimeborn || 0) >= 1)), repeat: true, go: 'st_verdict' }]);
  later('w_camp', S => S.flags.verdict_end === 'line' ? '<p>Where two half tents stood, there is one tent now, with a crooked seam. A big grey dog lies in the doorway.</p>' : S.flags.verdict_end === 'camp' ? '<p>A big grey dog is asleep on somebody\'s feet by the fire.</p>' : '');
  C.quests.q_verdict = { title: "The Stranger's Verdict", type: 'Side quest', glyph: 'V', colour: '#5E9A9B', where: 'Hvitmark Camp',
    text: S => done(S, 'q_verdict') ? ({ vinna: 'You gave the dog to Vinna. Eivin went north.', eivin: 'You gave the dog to Eivin. He comes when he feels the stamp.', line: 'You let the dog guard the line. There is no line any more.', camp: 'The dog belongs to the camp, and to whoever is warmest.' })[S.flags.verdict_end] : 'Vinna and Eivin have halved everything they own. Only their old dog is left, and a stranger must judge.',
    steps: [['Hear at least two sides. The dog has one too', S => heard(S) >= 2], ['Speak once', S => done(S, 'q_verdict')]],
    choices: [[S => S.flags.verdict_end === 'vinna', 'The dog went with Vinna', 'Eivin went north'], [S => S.flags.verdict_end === 'eivin', 'The dog went with Eivin', 'One stamp'], [S => S.flags.verdict_end === 'line', 'The dog stayed on the line', 'A crooked seam'], [S => S.flags.verdict_end === 'camp', 'The dog went to the camp', 'They blame the weather'], [f('verdict_joke'), 'Proposed to halve the dog', 'An old story']],
    reward: 'The trust of the clans' };

  // ================ THE QUIETEST NIGHT (Dagna) ================
  // The wind has built a lip of snow above Greyhold. Until the frost sets it at dawn, one loud noise can bring it down.
  // You have time for three of four noises. Then: bring it down yourself on the empty Upper Street, or wait.
  const jobs = S => S.flags.quiet_n || 0, hush = S => S.flags.quiet_ok || 0;
  const good = S => { S.flags.quiet_n = jobs(S) + 1; S.flags.quiet_ok = hush(S) + 1; }, poor = S => { S.flags.quiet_n = jobs(S) + 1; };
  const busy = S => jobs(S) < 3;
  sc.st_snow = { art: 'scene_greyhold', title: 'The Quietest Night',
    text: () => '<p>A Drakkin with a rope round her waist puts her hand over your mouth. She points up. Above the roofs of Greyhold hangs a wave of snow as big as the town itself, curled over like a finger.</p><p>"<b>Dagna</b>," she whispers. "Roofs and chimneys. At dawn the frost sets it hard, and then we can cut it down in pieces. Until dawn, one loud noise..." She lets her hand fall, flat, on her other hand. You look round at Greyhold: at the forges, the bells and the miners. The loudest town on the coast.</p>',
    choices: [
      { t: 'Whisper: "What do you need?"', txt: '"Somebody who can be in three places," Dagna whispers. She has already cleared the Upper Street, right under the snow. Everybody from there is in the cellar of the Lamp and Pick, on straw. <b>New task. There are four noises in this town tonight, and you have time for three.</b>', fx: S => { S.time.phase = 3; H.quest(S, 'q_quiet', 'active'); }, xp: 2, go: 'st_hush' },
      { t: 'Nod, and tiptoe away', repeat: true, go: 'w_greyhold' }
    ] };
  sc.st_hush = { art: 'scene_greyhold_snow', title: 'Sssh',
    text: S => busy(S) ? `<p>${['Greyhold on tiptoe. Miners carry their boots in their hands. A cart goes by on wheels wrapped in blankets.', 'Somewhere a door creaks, and a whole street holds its breath. Nothing. A little snow comes down, as fine as flour.', 'Four o\'clock. You can hear your own heart, and you wish that it would keep it down.'][jobs(S)]}</p>`
      : `<p>The darkest hour. You stand with Dagna on the roof of the mine office. Over your heads the snow makes a sound like a very old bed.</p><p>${hush(S) >= 3 ? 'The town below is so quiet that you could be the last two people alive.' : hush(S) === 2 ? 'The town is almost quiet. Almost.' : 'The town is trying. You can hear it trying from here.'}</p><p>"I have powder on the ridge," Dagna whispers. "I can bring it down now, on the Upper Street. Eleven houses, all empty. Or we wait for the frost, and lose nothing. Or <i>everything</i>."</p>`,
    choices: [
      { t: 'The forge: get the smith to stop', show: busy, once: 'quiet_forge', check: ['persuasion', 3],
        ok: { txt: 'The smith has not let her fire go out in nineteen years. You do not talk about the fire. You ask if she has ever seen her own hands clean. She looks at them. She puts down the hammer on a folded apron, as if it is a child.', fx: good, xp: 3, go: 'st_hush' }, fail: { txt: '"In a minute," says the smith, and hits it twice more. You both look up. It holds. She turns as grey as ash and puts the hammer down. But everybody heard it, and so did the snow.', fx: poor, xp: 1, go: 'st_hush' } },
      { t: 'The mine: tie up the shift bell', show: busy, once: 'quiet_bell', check: ['stealth', 3],
        ok: { txt: 'It rings by itself, with a water wheel, at midnight. You climb the frame in the dark and pull your own sock over the clapper. At midnight the bell of Greyhold says <i>fup</i>. Twelve times.', fx: good, xp: 3, go: 'st_hush' }, fail: { txt: 'You get there at one second to twelve and stop the clapper with your hand. All twelve times. You do not make a sound. You think of several. <b>−2 health.</b>', fx: S => { poor(S); S.hp = Math.max(1, S.hp - 2); }, xp: 1, go: 'st_hush' } },
      { t: 'The cellar: a baby is about to cry', show: busy, once: 'quiet_baby', check: ['craft', 2], bonus: S => S.perks.includes('minor_mending') ? 1 : 0,
        ok: { txt: 'Forty people on straw are watching one very small, very red face. You twist a bit of clean cloth, dip it in honey, and offer it. The face thinks about this. It closes its mouth on the cloth. Forty people breathe out through their noses.', fx: good, xp: 3, go: 'st_hush' }, fail: { txt: 'It looks at you, and its lip begins to shake. A huge miner with a broken nose takes it out of your arms, puts it inside his shirt, and hums so low that you feel it in the floor. It works, mostly.', fx: poor, xp: 1, go: 'st_hush' } },
      { t: 'The inn: the night shift is going to sing', show: busy, once: 'quiet_choir', check: ['deceit', 3],
        ok: { txt: 'They always sing when the shift ends. You tell them there is a new game from the south: the first man to make a sound pays for the whole table. They sit there until dawn with their arms crossed, purple in the face, hating you. Not one of them pays.', fx: good, xp: 3, go: 'st_hush' }, fail: { txt: '"Sssh!" you say. "SSSH!" thirty miners tell each other, all at once. It is the loudest whisper you have ever heard. Something shifts, high up in the dark.', fx: poor, xp: 1, go: 'st_hush' } },
      { t: 'Bring it down now, on the empty street', show: S => !busy(S), txt: 'Dagna lights the fuse and takes your hand. She has a grip like a vice. The ridge coughs once, and then the whole winter comes down past you, slowly, like a curtain. When it is over, there is no Upper Street. In the cellar, forty people have not made a sound.', fx: finish('q_quiet', 'quiet_end', 'powder', 8, S => { S.gold += 20; rep(S, 'guild', 1); H.untilMorning(S); }), go: 'st_quiet_after' },
      { t: 'Wait for the frost', show: S => !busy(S) && hush(S) >= 2, txt: 'You wait. You do not talk. Once, a cat jumps off a wall, and you both nearly die. And then the edge of the snow turns pink, and gold, and something goes <i>tick</i> all along the ridge, like a key in a lock. "Frost," says Dagna out loud. It is the first word you have heard all night, and it sounds enormous.', fx: finish('q_quiet', 'quiet_end', 'held', 11, S => { S.gold += 30; rep(S, 'guild', 2); H.untilMorning(S); }), go: 'st_quiet_after' },
      { t: 'Wait for the frost. It has not been quiet enough', show: S => !busy(S) && hush(S) < 2, txt: 'You wait. An hour before dawn a dropped spoon rings on a stone floor somewhere below. It is a very small sound. Dagna looks at you, and there is time for her to look sorry. Then the whole winter comes down: the Upper Street, and the forge roof, and you. They dig you out by your boots. <b>−4 health. Everybody else was in the cellar.</b>', fx: finish('q_quiet', 'quiet_end', 'fell', 7, S => { S.hp = Math.max(1, S.hp - 4); H.untilMorning(S); }), go: 'st_quiet_after' }
    ] };
  sc.st_quiet_after = { art: 'scene_greyhold', title: 'The Loudest Morning',
    text: S => ({ held: '<p>At noon they cut the snow down in blocks, and Greyhold makes up for lost time. Every hammer, every bell, every miner. Somebody is beating a pan with a spoon only because it is allowed.</p><p>Dagna shouts something in your ear. You think it is <i>thank you</i>. <b>+30 crowns, +2 Greyhold Guild.</b></p>',
      powder: '<p>Eleven families stand in front of a white field. An old man points out where his door was. Then they get shovels. "Nobody is under it," says Dagna. "I have done this for thirty years, and I have never before been able to say that." <b>+20 crowns, +1 Greyhold Guild.</b></p>',
      fell: '<p>You drink something hot that tastes of soot. Round you, people are counting. They count twice. Everybody is there. "Then it is only roofs," says Dagna. "I <i>like</i> roofs." She has lost her voice completely, and she says it anyway.</p>' })[S.flags.quiet_end] || '',
    choices: [{ t: 'Back to the street', go: 'w_greyhold' }] };
  add('w_greyhold', [
    { t: 'Everybody is whispering. Ask why', badge: '@talk', show: S => !q(S, 'q_quiet') && !active(S, 'q_hollow') && (done(S, 'q_mine') || !!S.flags.ch2_done), repeat: true, go: 'st_snow' },
    { t: 'Go on keeping Greyhold quiet', show: S => active(S, 'q_quiet'), repeat: true, go: 'st_hush' }
  ]);
  later('w_greyhold', S => S.flags.quiet_end === 'held' ? '<p>A sock hangs from the shift bell. Nobody wants to be the one who takes it down.</p>'.replace('A sock', S.flags.quiet_bell ? 'Your sock' : 'A sock') : S.flags.quiet_end ? '<p>On the Upper Street, new beams stand yellow against the snow.</p>' : '');
  C.quests.q_quiet = { title: 'The Quietest Night', type: 'Side quest', glyph: 'Q', colour: '#B04A34', where: 'Greyhold, one night',
    text: S => done(S, 'q_quiet') ? ({ held: 'Greyhold kept quiet until dawn, and lost nothing.', powder: 'Dagna brought the snow down on the Upper Street. Eleven houses, and nobody in them.', fell: 'The snow came down. Everybody was in the cellar, except you.' })[S.flags.quiet_end] : 'A wave of snow hangs over Greyhold. Until dawn, one loud noise can bring it down.',
    steps: [['Silence three of the four noises', S => jobs(S) >= 3], ['Bring it down, or wait', S => done(S, 'q_quiet')]],
    choices: [[S => S.flags.quiet_end === 'held', 'Waited for the frost', 'Nothing was lost'], [S => S.flags.quiet_end === 'powder', 'Brought the snow down', 'Eleven empty houses'], [S => S.flags.quiet_end === 'fell', 'Waited too long', 'Dug out by your boots']],
    reward: 'Crowns · a town that sleeps' };

  // ================ THE WRONG COFFIN (Captain Brask) ================
  // Osvald Brask, a rich and unpleasant shipowner, is not dead. He has paid for his own funeral in Ysmund, where he was
  // born, because he wants to hear what people say. Nobody is planning to come.
  sc.st_undertaker = { art: 'scene_saltmere', title: 'The Wrong Coffin',
    text: () => '<p>A Felari in very clean black gloves is standing next to your cart, measuring it with her eyes. "<b>Mirren</b>," she says. "Funerals. You go to Ysmund, I believe? I have a gentleman who has to be there."</p><p>The gentleman is in an oak box with brass handles. <i>Captain Osvald Brask</i>, says the lid. "He passed away on Tuesday," says Mirren. "He was very <i>organised</i> about it. He even chose the pillow."</p>',
    choices: [
      { t: 'Take the coffin to Ysmund (20 crowns)', txt: '"Half now, half when he is under," says Mirren. "Keep him flat, and keep him out of the rain." She hesitates. "And if he seems <i>restless</i>, that is only the road." <b>+10 crowns. New task: bring the coffin to Ysmund.</b>', fx: S => { S.gold += 10; H.quest(S, 'q_coffin', 'active'); }, xp: 2, go: 'w_saltmere' },
      { t: 'You do not carry the dead', repeat: true, go: 'w_saltmere' }
    ] };
  sc.st_brask = { art: 'scene_coffin_cart', title: 'A Restless Gentleman',
    text: S => S.flags.coffin_open ? '<p>Brask has moved the lid just far enough to see you with one eye. "Well?" he hisses. "Who is coming? Is it many?" There are crumbs in his moustache.</p>'
      : '<p>You stop in the square of Ysmund, and in the silence you hear it. A long, wet, comfortable sound. The coffin is snoring.</p><p>You lift the lid. A man of seventy with a red nose lies on a very good pillow, with half a cheese in his arms. He opens one eye. "Are we there?" he says. "Do not stand there with your mouth open. I have <i>paid</i> for this funeral, and I mean to attend it."</p>',
    choices: [
      { t: 'Ask him why, in the name of the Hearth', show: S => !S.flags.coffin_open, txt: '"I was ill in the autumn," says <b>Brask</b>. "Three weeks. Do you know who came to see me? The man who wanted the bed." He looks at the cheese. "I own nine ships. I was born in that street there. I want to know who comes. That is all. Tonight, at dusk, by the harbour wall. Go and see who is coming." <b>Ask round in Ysmund, then go to the funeral in the evening.</b>', fx: S => { S.flags.coffin_open = true; }, xp: 3, go: 'st_brask' },
      { t: 'Tell him the truth: nobody', show: S => S.flags.coffin_open && S.flags.coffin_asked && !S.flags.coffin_told, txt: '"Nobody," Brask repeats. You tell him about the good evenings, and the boots. He listens to all of it. "I remember the boots," he says after a long time. "They were good boots. I thought: it is a waste." He pulls the lid shut himself, very softly.', fx: S => { S.flags.coffin_told = true; }, xp: 3, go: 'st_brask' },
      { t: 'Tell him that half the town is coming', show: S => S.flags.coffin_open && S.flags.coffin_asked && !S.flags.coffin_told, check: ['deceit', 2], ok: { txt: '"Half the town!" whispers Brask. He is so happy that it is hard to look at. He combs his moustache with his fingers and lies down very straight, like a boy who is waiting for his birthday.', fx: S => { S.flags.coffin_told = true; S.flags.coffin_lied = true; }, xp: 2, go: 'st_brask' }, fail: { txt: '"I have bought fish from better liars than you," says Brask. He does not sound angry. He offers you some of the cheese.', fx: S => { S.flags.coffin_told = true; }, xp: 1, go: 'st_brask' } },
      { t: 'Put the lid back on', repeat: true, go: 'w_ysmund' }
    ] };
  sc.st_mourners = { art: 'scene_ysmund_square', title: 'Who Comes?',
    text: S => `<p>You go from door to door. <i>Brask? Dead? Oh.</i> People are polite about it. They have roofs to mend, and nets, and a pot on the fire.</p>${S.flags.coffin_asked ? '' : '<p>Greta puts it best. "Every night for thirty years he sat at that table there," she says, "and he never once said good evening. I would come. But I would only stand there and be glad about the table."</p>'}`,
    choices: [
      { t: 'Ask Rurik, who sailed for him', once: 'coffin_rurik', check: ['persuasion', 3], bonus: S => S.flags.rurik_friend || done(S, 'q_compass') ? 1 : 0,
        ok: { txt: '"BRASK?" Rurik stops mending. "A man drowned on my watch, and Brask took the price of his boots off the widow\'s money. The <i>boots!</i>" You wait. He pulls the net tight. "I will come," he says at last. "Somebody should say it to him. Even if he cannot hear it."', fx: S => { S.flags.coffin_asked = true; S.flags.coffin_honest = true; }, xp: 3, go: 'st_mourners' },
        fail: { txt: 'Rurik tells you about a drowned man, and about the price of his boots, which Brask took off the widow\'s money. "So no," he says. He says it quietly, and you did not know that he could.', fx: S => { S.flags.coffin_asked = true; }, xp: 1, go: 'st_mourners' } },
      { t: S => `Pay three fishermen to cry (${S.perks.includes('velvet_purse') ? 6 : 10} crowns)`, id: 'coffin_pay', once: 'coffin_pay', need: S => S.gold >= (S.perks.includes('velvet_purse') ? 6 : 10), needTxt: 'Not enough crowns', txt: '"Loud, or with dignity?" asks the oldest. You say: with dignity. They look disappointed. They ask what he was like. "Generous," you hear yourself say.', fx: S => { S.gold -= S.perks.includes('velvet_purse') ? 6 : 10; S.flags.coffin_asked = true; S.flags.coffin_paid = true; }, xp: 1, go: 'st_mourners' },
      { t: 'That will have to do', repeat: true, fx: S => { S.flags.coffin_asked = true; }, go: 'w_ysmund' }
    ] };
  sc.st_funeral = { art: 'scene_funeral', title: 'Captain Osvald Brask',
    text: S => `<p>Dusk, and a thin snow. The priest of the Hearth has a cold. The coffin stands next to the hole, and you know that there is an ear against the inside of it.</p>
      <p>${S.flags.coffin_honest ? 'Rurik takes off his cap. "You were a hard man, and you were a <i>small</i> one," he tells the lid. "His name was Anders. They were his father\'s boots." And then, more quietly: "You did pay on time. Always. I will say that." ' : ''}${S.flags.coffin_paid ? 'Three fishermen weep beautifully. "So generous," sobs the oldest. Inside the coffin, somebody snorts. ' : ''}${!S.flags.coffin_honest && !S.flags.coffin_paid ? 'There is you, and there is the priest, and there is a gull. The gull leaves first.' : ''}</p>
      <p>The priest looks at you. The ropes are ready.</p>`,
    choices: [
      { t: 'Say a few words yourself', once: 'coffin_words', check: ['persuasion', 3], ok: { txt: '"I did not know him for long," you say. "He snored. He shared his cheese. He wanted to know if anybody would come." You look at the box. "I think it is a thing that everybody wants to know. I think that you have to ask it a bit earlier." The lid is very quiet.', fx: S => { S.flags.coffin_said = true; }, xp: 3, go: 'st_funeral' }, fail: { txt: '"He was," you begin, "a man." You think about how to go on. "With a moustache." The priest pats your arm.', xp: 1, go: 'st_funeral' } },
      { t: 'Knock on the lid: "It is time to get up"', txt: S => `For a moment nothing happens. Then the lid slides off, and Captain Brask sits up in the snow with a cheese in his arms. The priest screams. The gull comes back. ${S.flags.coffin_honest ? '"Anders," says Brask to Rurik. He is crying, and it does not look as if he is used to it. "Where does she live? The widow. Show me. <i>Now</i>, man, before I think about it."' : 'He looks at the empty street, all of it, for a long time. "Good evening," he says to the priest. His voice cracks. He says it again, to you. He is practising.'}`, fx: finish('q_coffin', 'coffin_end', 'up', 10, S => { S.gold += 10 + (S.flags.coffin_honest ? 20 : 10); }), go: 'st_coffin_after' },
      { t: 'Bury the box, and dig him up tonight', txt: 'They let him down. You come back in the dark with a spade. He climbs out by himself and stands there with earth in his moustache, looking at his own name on the stone. "Nine ships," he says. "Let them fight about it." He asks which road goes south, and what you think a man could be called, if he had not been anybody yet.', fx: finish('q_coffin', 'coffin_end', 'gone', 9, S => { S.gold += 25; H.untilMorning(S); }), go: 'st_coffin_after' }
    ] };
  sc.st_coffin_after = { art: 'scene_ysmund_square', title: 'Under, or Not',
    text: S => S.flags.coffin_end === 'gone' ? '<p>There is a grave by the harbour wall with a very good pillow in it. Months later, a peddler tells you about a cook on a salt boat, a terrible one, with a red nose. He says good evening to everybody, all day long. <b>+25 crowns.</b></p>'
      : S.flags.coffin_honest ? '<p>Nobody knows what was said in the widow\'s kitchen. But in the morning there is a new pair of boots on her step, and a man of seventy is chopping her wood, badly. <b>+30 crowns.</b></p>' : '<p>That night he sits at his old table in the Frozen Kettle. The door opens and closes, and every time, a red-nosed man half gets up and says good evening. Greta gives him soup. She says it is because of the shock. <b>+20 crowns.</b></p>',
    choices: [{ t: 'Back to the square', go: 'w_ysmund' }] };
  add('w_saltmere', [{ t: 'Somebody is measuring your cart', badge: '@talk', day: true, show: S => trips(S) >= 3 && !q(S, 'q_coffin'), repeat: true, go: 'st_undertaker' }]);
  add('w_ysmund', [
    { t: S => S.flags.coffin_open ? 'Lift the lid of the coffin' : 'Your coffin is snoring', show: S => active(S, 'q_coffin'), repeat: true, go: 'st_brask' },
    { t: 'Ask who is coming to the funeral', show: S => active(S, 'q_coffin') && S.flags.coffin_open, repeat: true, go: 'st_mourners' },
    { t: 'Go to the funeral of Captain Brask', show: S => active(S, 'q_coffin') && S.flags.coffin_asked, need: S => S.time.phase >= 2, needTxt: 'In the evening', repeat: true, go: 'st_funeral' }
  ]);
  C.quests.q_coffin = { title: 'The Wrong Coffin', type: 'Side quest', glyph: 'B', colour: '#7D8C97', where: 'From Saltmere to Ysmund',
    text: S => done(S, 'q_coffin') ? (S.flags.coffin_end === 'up' ? 'Captain Brask got up at his own funeral. He says good evening now.' : 'Captain Brask is buried by the harbour wall. The cook on the salt boat has a red nose.') : S.flags.coffin_open ? 'Captain Brask is not dead. He wants to know who comes to his funeral.' : 'A coffin has to go from Saltmere to Ysmund. Keep it flat, and out of the rain.',
    steps: [['Bring the coffin to Ysmund', f('coffin_open')], ['Find out who is coming', f('coffin_asked')], ['Go to the funeral, in the evening', S => done(S, 'q_coffin')]],
    choices: [[f('coffin_honest'), 'Asked Rurik to come', 'He said it to his face'], [f('coffin_paid'), 'Paid three men to cry', 'With dignity'], [S => S.flags.coffin_end === 'up', 'Told Brask to get up', 'Good evening'], [S => S.flags.coffin_end === 'gone', 'Let Brask stay dead', 'Nobody yet']],
    reward: '20 crowns, or a little more' };

  // ================ SALT AND SNOW (Nils and Ivri) ================
  // Everybody is in favour of this wedding. But a fisherman's wedding and a Rimeborn wedding are two different things, and
  // each side quietly believes that the other one does not count. You choose the place, the food and the vow.
  const lean = (salt, snow) => S => { S.flags.wed_salt = (S.flags.wed_salt || 0) + salt; S.flags.wed_snow = (S.flags.wed_snow || 0) + snow; S.flags.wed_step = (S.flags.wed_step || 0) + 1; if (S.flags.wed_step === 3) S.flags.wed_day = S.time.day + 2; };
  const step = n => S => active(S, 'q_wedding') && (S.flags.wed_step || 0) === n;
  const both = S => { const a = S.flags.wed_salt || 0, b = S.flags.wed_snow || 0; return a > 0 && b > 0 && Math.abs(a - b) <= 1; };
  sc.st_wedding = { art: 'scene_harbour', title: 'Salt and Snow',
    text: S => !q(S, 'q_wedding') ? `<p>A young fisherman is standing on the quay with a Rimeborn hunter, and they are holding hands inside one mitten. "<b>Nils</b>," he says. "And <b>Ivri</b>. We are getting married!" ${S.flags.war ? 'He says it a little too loudly. After what happened to the camp, people turn their heads.' : 'Behind them two families are smiling at each other very hard.'}</p><p>"Everybody is happy about it," says Ivri. "That is the problem. In Ysmund you are married when the bread is broken. With us, you are married when you have been silent together until the sun comes up. His aunts say that ours is only a walk. My uncles say that his is only <i>lunch</i>." She looks at you. "You know both. Please."</p>`
      : (S.flags.wed_step || 0) < 3 ? `<p>${['First: the place. Eleven aunts and seven uncles wait for your answer. One of the aunts is writing everything down.', 'Next: the food. This is where it can really go wrong. The aunts put down their knitting. The uncles put down their spears.', 'Last: the vow. The moment when it counts. Nobody is smiling now, and Nils and Ivri have stopped breathing.'][S.flags.wed_step || 0]}</p>`
      : '<p>It is all decided. Nils is trying on his father\'s coat, and Ivri is sewing the sleeves back on. "Two days," they say. "You will be there? You <i>have</i> to be there. If it goes wrong, we want to be able to look at somebody."</p>',
    choices: [
      { t: 'Promise to run the wedding', show: S => !q(S, 'q_wedding'), txt: 'Ivri lets out a long breath, and it freezes in the air like a small cloud. "The place, the food and the vow," she says. "Whatever you say, they will do. We made them swear. Separately." <b>New task.</b>', fx: S => { H.quest(S, 'q_wedding', 'active'); }, xp: 2, go: 'st_wedding' },
      { t: 'In the Frozen Kettle, where it is warm', show: step(0), txt: 'The aunts look at the uncles. They do not say anything. They only sit up a little.', fx: lean(1, 0), xp: 1, go: 'st_wedding' },
      { t: 'Under the open sky at Hvitmark', show: step(0), txt: '"<i>Outside</i>?" says an aunt. "In <i>this</i>?" says another. An uncle offers them his second-best furs, and he is very gracious about it.', fx: lean(0, 1), xp: 1, go: 'st_wedding' },
      { t: 'On the harbour ice, half salt and half snow', show: step(0), txt: 'Both families frown. Then they notice that the others are frowning too, and that seems to cheer them up.', fx: S => { S.flags.wed_ice = true; lean(0, 0)(S); }, xp: 2, go: 'st_wedding' },
      { t: "Greta's fish stew and white bread", show: step(1), txt: '"With <i>pepper</i>?" asks an uncle, in the voice of a man who has faced bears.', fx: lean(1, 0), xp: 1, go: 'st_wedding' },
      { t: 'Frozen seal, cut thin, and ice berries', show: step(1), txt: '"And when does it get cooked?" asks an aunt. Nobody wants to be the one to tell her.', fx: lean(0, 1), xp: 1, go: 'st_wedding' },
      { t: 'Each family cooks for the other', show: step(1), check: ['persuasion', 3], bonus: S => S.perks.includes('common_tongue') ? 1 : 0, ok: { txt: 'There is a terrible silence. Then the smallest aunt walks up to the biggest uncle. "What do you <i>like</i>?" she asks him. Nobody has ever asked him that before. He has to think. "Butter," he says.', fx: lean(1, 1), xp: 3, go: 'st_wedding' }, fail: { txt: 'It sounded better in your head. Each side is now cooking to <i>win</i>. There will be enough food for a siege.', fx: lean(1, 1), xp: 1, go: 'st_wedding' } },
      { t: 'They break the bread', show: step(2), txt: 'The aunts nod at each other. The uncles look at the sky, politely, and you know that in a year from now they will still ask Ivri when she is going to get married.', fx: lean(1, 0), xp: 1, go: 'st_wedding' },
      { t: 'They walk in silence until the sun comes up', show: step(2), txt: 'The uncles put their hands on their hearts. "And <i>we</i>?" says an aunt. "What do we do all night?" You had not thought about that.', fx: lean(0, 1), xp: 1, go: 'st_wedding' },
      { t: 'They walk until sunrise, and carry one loaf', show: step(2), txt: '"They go out with it whole," you say, "and they say nothing. And when the sun comes up, they break it." It is quiet for a while. "It will be frozen," says an aunt. "Good," says an uncle. "Then it is <i>work</i>." They look at each other with something like respect.', fx: lean(1, 1), xp: 2, go: 'st_wedding' },
      { t: 'Back to the harbour', repeat: true, go: 'w_ys_harbour' }
    ] };
  sc.st_wed_day = { art: 'scene_ice_wedding', title: 'The Day Itself',
    text: S => `<p>${S.flags.wed_ice ? 'Lanterns stand in a ring on the harbour ice. Eleven aunts have put down carpets.' : 'Lanterns everywhere. Eleven aunts, seven uncles, and a great many knives and forks.'} Nils has lost a glove. Ivri has not said a word since yesterday, to be on the safe side.</p><p>And then ${S.flags.wed_ice ? 'the ice speaks: one long, low groan, from one side of the harbour to the other. Everybody stands still and looks at you.' : 'somebody\'s uncle sits down on somebody\'s aunt\'s hat. It was her mother\'s hat. Everybody stops talking and looks at you.'}</p>`,
    choices: [
      { t: 'Spread them out, calmly, two by two', show: f('wed_ice'), check: ['survival', 3], ok: { txt: '"Two by two," you say, "and not with your own family. The weight has to be <i>mixed</i>." It is even true. They walk off over the ice in pairs, aunt and uncle, aunt and uncle, holding on to each other for dear life. The ice sighs, and holds.', fx: S => { S.flags.wed_saved = true; }, xp: 3, go: 'st_wed_end' }, fail: { txt: 'You are two steps too late. An uncle goes in up to his waist, and four aunts pull him out by his beard. He says that it is a lucky sign. Everybody agrees, with chattering teeth.', xp: 1, go: 'st_wed_end' } },
      { t: 'Put the flat hat on your own head and bow', show: S => !S.flags.wed_ice, check: ['deceit', 3], ok: { txt: '"In the south," you announce, "this is how you know that a wedding has started." Nobody here has been to the south. The aunt looks at the uncle. "Well," she says, "sit on the <i>other</i> one too, then." He does. They are inseparable for the rest of the evening.', fx: S => { S.flags.wed_saved = true; }, xp: 3, go: 'st_wed_end' }, fail: { txt: 'It does not help. The hat looks like a dead gull, and now you look like somebody who is wearing one. But Nils starts to laugh, and then Ivri does, without a sound, with tears running down her face.', xp: 1, go: 'st_wed_end' } }
    ] };
  sc.st_wed_end = { art: 'scene_ice_wedding', title: 'Until the Sun Comes Up',
    enter: S => { if (done(S, 'q_wedding')) return; const b = both(S), salt = (S.flags.wed_salt || 0) > (S.flags.wed_snow || 0); finish('q_wedding', 'wed_end', b ? 'both' : salt ? 'salt' : 'snow', b ? 10 : 7, S => { S.gold += 15; if (b) { rep(S, 'rimeborn', 1); rep(S, 'watch', 1); } else if (!salt) rep(S, 'rimeborn', 1); else rep(S, 'watch', 1); H.give(S, b ? 'smoked_whale' : 'fish_stew'); H.untilMorning(S); })(S); },
    text: S => ({ both: '<p>In the first light, two people come back over the ice. They stop. You hear a crack like a branch in winter, and a cheer goes up from both sides at once, because this time everybody saw it, and everybody agrees what it was.</p><p>An aunt is asleep on an uncle\'s shoulder. He is sitting very straight, so as not to wake her. <b>+15 crowns, +1 Rimeborn Clans, +1 Ysmund Watch, +1 Smoked Whale.</b></p>',
      salt: '<p>It is a good party. There is singing, and there is pepper. The uncles clap in the right places. But before dawn you see them standing outside in a row, in the cold, with Ivri, saying nothing. Nils sees it too. He puts down his mug, and goes out, and stands next to her. <b>+15 crowns, +1 Ysmund Watch, +1 Hearty Fish Stew.</b></p>',
      snow: '<p>It is very beautiful, and very cold, and nobody says a word for nine hours. When the sun comes up, the smallest aunt takes something out of her sleeve. It is a bread roll. She has kept it warm all night. She breaks it, and gives them each a half, and looks round as if she would like to see somebody object. <b>+15 crowns, +1 Rimeborn Clans, +1 Hearty Fish Stew.</b></p>' })[S.flags.wed_end] || '',
    choices: [{ t: 'Go and find your bed', go: 'w_ys_harbour' }] };
  add('w_ys_harbour', [
    { t: S => active(S, 'q_wedding') ? 'Talk to Nils and Ivri about the wedding' : 'Two families are smiling very hard', badge: '@talk', day: true, show: S => (active(S, 'q_wedding') || (!q(S, 'q_wedding') && trips(S) >= 4 && (S.rep.rimeborn || 0) >= 1)), repeat: true, go: 'st_wedding' },
    { t: 'Go to the wedding', show: S => active(S, 'q_wedding') && !!S.flags.wed_day, need: S => S.time.day >= S.flags.wed_day, needTxt: S => `On day ${S.flags.wed_day}`, repeat: true, go: 'st_wed_day' }
  ]);
  later('w_ys_harbour', S => S.flags.wed_end ? '<p>One of the boats has a new name on it: <i>Salt and Snow</i>. There is a hunting spear where the boathook should be.</p>' : '');
  C.quests.q_wedding = { title: 'Salt and Snow', type: 'Side quest', glyph: 'N', colour: '#3F7778', where: 'Ysmund harbour',
    text: S => done(S, 'q_wedding') ? ({ both: 'Nils and Ivri are married. Everybody agrees on it.', salt: 'Nils and Ivri are married, according to eleven aunts.', snow: 'Nils and Ivri are married, according to seven uncles.' })[S.flags.wed_end] : 'Nils, a fisherman, and Ivri, a Rimeborn hunter, are getting married. Each family thinks that the other wedding does not count.',
    steps: [['Choose the place, the food and the vow', S => (S.flags.wed_step || 0) >= 3], [S => S.flags.wed_day ? `Go to the wedding, on day ${S.flags.wed_day}` : 'Go to the wedding', S => done(S, 'q_wedding')]],
    choices: [[S => S.flags.wed_end === 'both', 'Made one wedding out of two', 'A frozen loaf'], [S => S.flags.wed_end === 'salt', 'A wedding from Ysmund', 'With pepper'], [S => S.flags.wed_end === 'snow', 'A wedding from Hvitmark', 'Nine hours'], [f('wed_saved'), 'Kept your head on the day', 'Mixed company']],
    reward: 'A place at the table, on both sides' };

  Object.assign(C.scenes, sc);
})();
