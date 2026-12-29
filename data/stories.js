// Small stories: side quests in the open world about people you already know. Each one has a few scenes, one real
// decision, and something in the town that stays different afterwards. They are also where a good part of your
// experience between chapters comes from (15 to 25 a story).
//
//   q_chair     The Empty Chair       Greta, Ysmund and Saltmere        from the start of the open world
//   q_leak      Honest Smugglers      Mira, the night quay in Ysmund    from the start of the open world
//   q_supper    Supper's Cold         Doran and Pell, Greyhold          after chapter 2 (differs if Pell came home)
//   q_business  A Matter of Business  Lady Ismay Corvane, Saltmere      after chapter 3 (a trap if you accused her)
(function () {
  const C = window.CHAPTERS.world; if (!C) return;
  const has = (S, item) => (S.items[item] || 0) > 0;
  const f = k => S => !!S.flags[k];
  const q = (S, id) => (S.quests || {})[id];
  const active = (S, id) => q(S, id) === 'active', done = (S, id) => q(S, id) === 'done';
  const rep = (S, k, n) => { S.rep[k] = (S.rep[k] || 0) + n; };
  const clan = (S, n) => { S.flags.clan = (S.flags.clan || 0) + n; };
  const add = (id, ch) => { const L = C.scenes[id].choices; L.splice(L.length - 1, 0, ...ch); };   // before the way out
  const sc = {};
  C.quests = C.quests || {};

  // ================ THE EMPTY CHAIR (Greta) ================
  // Greta's daughter Signe left eleven winters ago after a quarrel. She is the cook of the Striped Sail in Saltmere.
  // Greta wrote to her every winter, and never sent one letter.
  sc.st_chair = { art: 'scene_empty_chair', title: 'The Empty Chair',
    text: S => `<p>There is a chair by the hearth of the Frozen Kettle that nobody uses. Not on market day, not on Lantern Night, not when men are drinking standing up. You are about to find out why, because you have just sat down in it.</p>
      <p>The room goes quiet. Greta comes round the bar with a cloth in her hand. "Not that one," she says. No shouting. That is the worrying part.</p>`,
    choices: [
      { id: 'ask-whose-chair', t: 'Get up and ask whose chair it is', starts: 'q_chair', txt: '"My daughter\'s," Greta says, and wipes the seat although it is clean. "Signe. We had words, eleven winters ago. About soup, if you must know. She said I would never let anyone else near the pot. I said that was right." She folds the cloth. "Went south on the salt boat. I keep the chair. That is all there is to it. Do you want to eat or not?" <b>New task.</b>', fx: S => { H.quest(S, 'q_chair', 'active'); }, xp: 2, go: 'w_ys_kettle' },
      { id: 'stay-seated', t: 'Stay where you are and look at the fire', starts: 'q_chair', txt: 'Greta looks at you for a long time. Then she sits down on the floor next to the chair, which nobody in Ysmund has ever seen. "Signe used to put her feet right there," she says. "On the warm stone. My girl. Eleven winters ago she went south on the salt boat, after a quarrel about soup. <i>Soup</i>." She gets up again. "Now get out of her chair." <b>New task.</b>', fx: S => { H.quest(S, 'q_chair', 'active'); S.flags.chair_soft = true; }, xp: 3, go: 'w_ys_kettle' }
    ] };

  sc.st_signe = { art: 'scene_signe_kitchen', title: 'The Cook of the Striped Sail',
    text: S => `<p>The kitchen of the Striped Sail is hot, loud and very clean. The cook is a broad woman of about thirty with rolled-up sleeves. She polishes a ladle that has been clean for an hour.</p>
      <p>${S.flags.chair_found ? 'Signe does not look at you. She stirs. "Well?" she says to the pot. "Say it, whatever it is. My chowder does not wait."' : '"No guests in the kitchen," she says. "Mud on my floor, sand in my soup, and now you."'}</p>`,
    choices: [
      { id: 'taste-the-chowder', t: 'Taste the chowder', show: S => !S.flags.chair_found, check: ['survival', 3], bonus: S => H.knows(S, 'fish_stew') || H.knows(S, 'spiced_chowder') ? 2 : 0,
        ok: { txt: 'Cod, kelp, a warmth from the south. And under it, a breath of smoke that you have tasted before, in a harbour three days north of here. "Who taught you to smoke the salt?" you ask. The ladle stops. "Nobody," says <b>Signe</b>, much too quickly.', fx: S => { S.flags.chair_found = true; }, go: 'st_signe' },
        fail: { txt: 'It is delicious. You say so. "I know," the cook says, in exactly the voice of a woman you know in Ysmund. You both hear it. <b>Signe</b> puts down the ladle.', fx: S => { S.flags.chair_found = true; }, go: 'st_signe' } },
      { id: 'say-it-plainly', t: 'Say it plainly: "You are Greta\'s daughter"', show: S => !S.flags.chair_found, txt: 'The ladle hits the floor. Two kitchen boys disappear without being told to. "Who wants to know?" says <b>Signe</b>.', fx: S => { S.flags.chair_found = true; }, go: 'st_signe' },
      { id: 'chair-kept-free', t: '"Your mother keeps your chair free"', show: S => S.flags.chair_found && !S.flags.chair_asked, txt: '"She keeps a <i>chair</i>," Signe says. "Eleven winters, and not one letter. Not one! I asked every ship. I stood on that quay like a dog." She turns round so you cannot see her face. "Tell her the chair can go on the fire." <b>Signe never got a letter. Ask Greta about it.</b>', fx: S => { S.flags.chair_asked = true; }, xp: 3, go: 'st_signe' },
      { id: 'tell-about-letters', t: 'Tell her the truth: Greta wrote every winter and was too proud to send them', show: S => S.flags.chair_letters && !S.flags.chair_end, check: ['persuasion', 3], bonus: S => (S.flags.chair_carry ? 2 : 0) + (S.flags.chair_soft ? 1 : 0),
        ok: { txt: S => `${S.flags.chair_carry ? 'You put the eleven letters on the table. Signe reads the first one standing up. She reads the second one sitting down.' : 'You tell her about the drawer, and the eleven letters in it.'} It takes a long time. "She spelled <i>sorry</i> wrong," Signe says at last, and wipes her nose on her sleeve. "Every single year." She takes off her apron. "The boat goes at noon. If she says one word about my chowder, I am coming straight back." <b>See how it goes, at the Frozen Kettle in Ysmund.</b>`, fx: S => { S.flags.chair_end = 'home'; }, go: 'w_sm_tavern' },
        fail: { txt: '"Too proud," Signe repeats. "Yes. That sounds like her." She laughs, but it is not a happy sound. She ladles chowder into a pot and ties a cloth over it. "Take her this. Let her taste what she missed. I am not coming. Not yet." She thinks. "You can say <i>not yet</i>."', fx: S => { S.flags.chair_end = 'pot'; }, go: 'st_chair_pot' } },
      { id: 'lie-letters-lost', t: 'Lie: say the letters were lost at sea', show: S => S.flags.chair_letters && !S.flags.chair_end, check: ['deceit', 3],
        ok: { txt: '"Lost," Signe says. "All of them?" "The Grey Tern," you say. "And other ships." It is a good lie, because half of it is true. Something in her shoulders lets go that has been tight for eleven years. "Then she did write," she says. "She did write." She is already looking for her boots. <b>See how it goes, at the Frozen Kettle in Ysmund.</b>', fx: S => { S.flags.chair_end = 'home'; S.flags.chair_lie = true; }, go: 'w_sm_tavern' },
        fail: { txt: '"Eleven winters," Signe says slowly, "and every letter on a ship that sank." She has worked in a harbour inn for a long time. She knows what a lie smells like. "Take her this pot. And tell her that if she has something to say, she can say it herself."', fx: S => { S.flags.chair_end = 'pot'; }, go: 'st_chair_pot' } },
      { t: 'Back to the taproom', go: 'w_sm_tavern' }
    ] };

  sc.st_drawer = { art: 'scene_empty_chair', title: 'The Drawer',
    text: S => `<p>You tell Greta that you found her daughter, that she cooks, that she is good at it, and that she never got one letter.</p><p>Greta polishes a mug. Then she puts it down, opens the drawer under the bar, the one that sticks, and takes out a bundle tied with kitchen string. Eleven letters. Eleven winters. Not one of them has been sealed.</p><p>"I was going to," she says.</p>`,
    choices: [
      { id: 'carry-letters', t: 'Offer to carry the letters to Signe', txt: '"They are full of mistakes," Greta says. She holds on to them for a moment after you have taken hold. "Do not get them wet." <b>You carry Greta\'s letters to Saltmere.</b>', fx: S => { S.flags.chair_letters = true; S.flags.chair_carry = true; }, xp: 3, go: 'w_ys_kettle' },
      { id: 'say-it-yourself', t: 'Tell her that she has to say it herself', txt: '"I have an inn to run," Greta snaps. Then she sits down. "What would I even say?" You tell her that <i>sorry</i> is quite short. She puts the letters back in the drawer, but she leaves the drawer open. <b>Tell Signe about the letters, in Saltmere.</b>', fx: S => { S.flags.chair_letters = true; }, xp: 3, go: 'w_ys_kettle' },
      { id: 'let-chair-go', t: 'Tell her to let the chair go', show: S => !S.flags.chair_end, txt: 'It is quiet for so long that you hear the snow sliding off the roof. "Eleven winters," Greta says. "You may be right." She picks up the chair, looks at the fire, and then puts the chair down again. On your side of the table. "It is only a chair," she says. "Sit. But wipe your boots."', fx: S => { S.flags.chair_letters = true; S.flags.chair_end = 'yours'; }, go: 'st_chair_yours' }
    ] };

  sc.st_chair_home = { art: 'scene_frozen_kettle', title: 'Two Cooks',
    enter: S => { if (done(S, 'q_chair')) return; H.quest(S, 'q_chair', 'done'); H.addXp(S, 10); H.give(S, 'fish_stew', 2); S.gold += 15; },
    text: S => `<p>You hear them before you see them. The shouting in the kitchen of the Frozen Kettle is about how much salt goes in, and both of them are crying, and neither of them has noticed.</p>
      <p>${S.flags.chair_lie ? 'Later, Greta puts a bowl in front of you. "Lost at sea," she says, very quietly. "All eleven." She looks at the drawer, and then at you, for a long time. "I will tell her myself. When I am ready. Eat your soup."' : 'Signe has her feet on the warm stone. The seat of the chair is worn on one side only, and she fits it exactly.'}</p><p><b>+15 crowns, +2 Hearty Fish Stew. There is a place for you at the family table now.</b></p>`,
    choices: [{ t: 'Leave them to it', go: 'w_ys_kettle' }] };
  sc.st_chair_pot = { art: 'scene_saltmere_tavern', title: 'Not Yet',
    enter: S => { if (S.flags.chair_pot) return; S.flags.chair_pot = true; H.addXp(S, 3); },
    text: () => '<p>The pot is heavy, and warm for longer than you would think. On the cloth, somebody has stitched a small kettle. The stitches are old. She has had it for years. <b>Bring the pot to Greta in Ysmund.</b></p>',
    choices: [{ t: 'Back to the taproom', go: 'w_sm_tavern' }] };
  sc.st_chair_taste = { art: 'scene_frozen_kettle', title: 'Eleven Winters of Soup',
    enter: S => { if (done(S, 'q_chair')) return; H.quest(S, 'q_chair', 'done'); H.addXp(S, 8); H.give(S, 'fish_stew', 2); S.gold += 10; },
    text: () => '<p>Greta takes one spoonful. She stands with the spoon in her mouth for a while.</p><p>"Too much pepper," she says, and her voice breaks in the middle. She eats all of it. She does not offer you any.</p><p>"<i>Not yet</i>," she repeats, when you tell her. She takes a pen from behind the bar. This time she walks to the harbour with the letter herself, in her apron, in the snow. <b>+10 crowns, +2 Hearty Fish Stew.</b></p>',
    choices: [{ t: 'Back to the bar', go: 'w_ys_kettle' }] };
  sc.st_chair_yours = { art: 'scene_frozen_kettle', title: 'It Is Only a Chair',
    enter: S => { if (done(S, 'q_chair')) return; H.quest(S, 'q_chair', 'done'); H.addXp(S, 6); H.give(S, 'fish_stew', 2); },
    text: () => '<p>The whole inn watches you sit down. Nobody says anything. After a while somebody starts talking about the price of rope, and the evening goes on.</p><p>It is a good chair. It is warm there. You notice that Greta does not look at it any more, and that she has stopped humming. In Saltmere, a cook goes on asking every ship. <b>+2 Hearty Fish Stew. The chair by the fire is yours.</b></p>',
    choices: [{ t: 'Back to the bar', go: 'w_ys_kettle' }] };

  add('w_ys_kettle', [
    { t: 'Sit down in the empty chair by the fire', starts: 'q_chair', badge: '@talk', show: S => !q(S, 'q_chair'), repeat: true, go: 'st_chair' },
    { t: 'Tell Greta that you found Signe', show: S => active(S, 'q_chair') && S.flags.chair_asked && !S.flags.chair_letters, repeat: true, go: 'st_drawer' },
    { t: 'Follow the shouting into the kitchen', show: S => active(S, 'q_chair') && S.flags.chair_end === 'home', repeat: true, go: 'st_chair_home' },
    { t: 'Give Greta the pot from Saltmere', show: S => active(S, 'q_chair') && S.flags.chair_pot, repeat: true, go: 'st_chair_taste' },
    { t: S => S.flags.chair_end === 'home' ? 'Eat at the family table' : 'Eat in your chair by the fire', id: 'st_table', cooldown: 7, show: S => done(S, 'q_chair') && S.flags.chair_end !== 'pot', time: 1,
      txt: S => S.flags.chair_end === 'home' ? 'Greta says it needs salt. Signe says it does not. You have learned to eat fast and agree with both. <b>Full health, and Well fed for 3 days.</b>' : 'Your feet on the warm stone, a bowl on your knees. <b>Full health, and Well fed for 3 days.</b>', fx: S => { S.hp = H.maxhp(S); H.addTimed(S, 'well_fed', 3); S.hp = H.maxhp(S); }, go: 'w_ys_kettle' }
  ]);
  add('w_sm_tavern', [{ t: 'Look into the kitchen', show: S => active(S, 'q_chair') && !S.flags.chair_end, repeat: true, go: 'st_signe' }]);
  const kettle = C.scenes.w_ys_kettle, kettleText = kettle.text;
  kettle.text = S => kettleText(S) + (S.flags.chair_end === 'home' && done(S, 'q_chair') ? '<p>Signe waves a ladle at you from the kitchen door. The chair by the hearth has a shawl over it.</p>' : S.flags.chair_end === 'pot' && done(S, 'q_chair') ? '<p>The chair by the hearth is still empty. There is a letter from Saltmere on the seat, opened and read many times.</p>' : '');

  C.quests.q_chair = { title: 'The Empty Chair', type: 'Side quest', glyph: 'E', colour: '#3F7778', where: 'The Frozen Kettle · Saltmere',
    text: S => done(S, 'q_chair') ? ({ home: 'Signe came home. They fight about salt every day, and nobody has ever been happier.', pot: 'Signe is not coming home. Not yet. But this winter, Greta\'s letter went on the boat.', yours: 'Greta let the chair go. It is yours now. In Saltmere, a cook still asks every ship.' })[S.flags.chair_end]
      : 'Greta keeps a chair free for her daughter Signe, who went south on the salt boat eleven winters ago after a quarrel about soup.',
    steps: [['Find Signe in Saltmere, where people know about soup', f('chair_found')], ['Hear her side', f('chair_asked')], ['Ask Greta about the letters', f('chair_letters')], ['Set it right, or let it go', S => done(S, 'q_chair')]],
    choices: [[S => S.flags.chair_end === 'home' && !S.flags.chair_lie, 'Told Signe the truth', 'She came home'], [f('chair_lie'), 'Said the letters were lost at sea', 'Greta knows'], [S => S.flags.chair_end === 'pot', 'Signe sent a pot of chowder', 'Not yet'], [S => S.flags.chair_end === 'yours', 'Told Greta to let it go', 'You got the chair']],
    reward: 'Fish stew · a place by the fire' };

  // ================ HONEST SMUGGLERS (Mira) ================
  // Somebody tells the Watch when Mira's boats go out. It is Harke, her oldest hand: his grandson has the winter
  // cough, and the Watch's doctor treats the boy in return for names. The clue is a tin of Watch salve.
  const clues = S => ['leak_tobbe', 'leak_siska', 'leak_harke'].filter(k => S.flags[k]).length;
  const onLeak = S => active(S, 'q_leak') && !S.flags.leak_end;
  const leakEnd = (how, fx) => S => { S.flags.leak_end = how; H.quest(S, 'q_leak', 'done'); fx(S); };
  sc.st_mira = { art: 'scene_sunken_quay', title: 'Honest Smugglers',
    text: S => active(S, 'q_leak') ? `<p>Mira cuts an apple into very thin slices and does not eat any of them. "Well, love? Who is it?"</p>${clues(S) < 2 ? '<p><i>You do not know enough yet. Talk to her people first.</i></p>' : ''}`
      : `<p>${(S.rep.quay || 0) < 0 ? '"You have a nerve," Mira Saltfinger says from her barrel. "Lucky for you, I need somebody my own people do not like."' : '"There you are, love," Mira Saltfinger says from her barrel. "I need somebody who is not one of mine."'}</p><p>Three boats in one month, she tells you. Three times the Watch was waiting on the beach with lanterns and a cart. "Once is bad luck. Three times is somebody with a mouth." She points her knife at three people round the lamp. "Tobbe. Siska. Harke. Only they know the nights. I would trust each of them with my life, and one of them is selling it."</p>`,
    choices: [
      { id: 'promise-find-leak', t: 'Promise to find the leak', show: S => !q(S, 'q_leak'), txt: '"Forty crowns," Mira says. "And do be gentle. If I start asking questions myself, there will be nobody left to row." <b>New task.</b>', fx: S => { H.quest(S, 'q_leak', 'active'); }, xp: 2, go: 'st_mira_crew' },
      { t: 'Talk to her people', show: onLeak, repeat: true, go: 'st_mira_crew' },
      { id: 'tell-it-is-harke', t: 'Tell Mira: it is Harke, and tell her why', show: S => onLeak(S) && S.flags.leak_truth, txt: 'You put the salve tin on the barrel and tell her about the boy. Mira turns it over in her fingers for a long time. "Twenty years," she says. "He taught me to row." You wait for the knife. It does not come. "He goes ashore," she says at last. "With a pension. And I pay the doctor, a better one, and Hedda can go and whistle." She looks up. "If you tell <i>anybody</i> that I did that, I will have you drowned."', fx: leakEnd('truth', S => { S.gold += 40; rep(S, 'quay', 2); H.addXp(S, 10); }), go: 'st_mira_after' },
      { id: 'tell-it-is-tobbe', t: 'Tell Mira: it is young Tobbe', show: S => onLeak(S) && clues(S) >= 2 && !S.flags.leak_truth, txt: 'New boots, no good answer. It fits. Mira nods once. Tobbe shouts that it is not true, all the way down the quay, until you cannot hear him any more. In the corner, old Harke has put down his net. He looks at you, and you see that he knows that you do not know. <b>A week later, the Watch takes a fourth boat.</b>', fx: leakEnd('tobbe', S => { S.gold += 40; rep(S, 'quay', -1); H.addXp(S, 4); }), go: 'st_mira_after' },
      { id: 'lie-new-lookout', t: 'Lie: say the Watch has a new lookout on the cliff', show: S => onLeak(S) && S.flags.leak_promise, check: ['deceit', 3],
        ok: { txt: '"On the cliff," Mira says. "With a glass." You nod. It is the sort of thing Hedda would do. Mira spits into the water and moves the landing place one bay north. Harke goes on mending his net, and he does not look at you, and there are no more lanterns on the beach.', fx: leakEnd('kept', S => { S.gold += 40; rep(S, 'quay', 2); H.addXp(S, 10); }), go: 'st_mira_after' },
        fail: { txt: 'Mira listens with her head on one side. "There is no path up that cliff, love," she says kindly. She looks past you at the lamp, at three faces, and stops at one. She is not stupid. She was only hoping. "Harke," she says. "Walk with me." <b>He goes ashore the same night. She pays you half.</b>', fx: leakEnd('caught', S => { S.gold += 20; H.addXp(S, 6); }), go: 'st_mira_after' } },
      { t: 'Back to the harbour', go: 'w_ys_harbour' }
    ] };

  sc.st_mira_crew = { art: 'scene_sunken_quay', title: 'Three Honest Faces',
    text: S => `<p>They are mending a sail by the light of one lamp. <b>Tobbe</b>, seventeen, with very new boots. <b>Siska</b>, a Felari who keeps the books and does not blink much. And <b>Harke</b>, who was rowing for smugglers before Mira could walk.</p>${S.flags.leak_truth ? '<p>Harke\'s hands are not quite steady.</p>' : ''}`,
    choices: [
      { id: 'ask-tobbe-boots', t: 'Ask Tobbe where he got the boots', once: 'leak_tobbe', check: ['persuasion', 2],
        ok: { txt: 'He goes red to the ears. "I won them. At dice. In the Watchtower kitchen." He hears himself say it. "With the <i>cook!</i> She is... we are... Mira must not know I go there." You believe him. Nobody could make up a face like that. "Old Harke goes there too," he adds. "For the doctor."', fx: S => { S.flags.leak_doctor = true; }, xp: 2, go: 'st_mira_crew' },
        fail: { txt: '"Bought them," says Tobbe, far too fast, and looks at the Watchtower when he says it. He will not say another word.', go: 'st_mira_crew' } },
      { id: 'ask-siska-books', t: 'Ask Siska to show you the books', once: 'leak_siska', check: ['lore', 3],
        ok: { txt: 'Every coin is there, in tiny neat writing. You find what she wanted you to find: "Harke has not taken his share for three months," Siska says softly. "He says he does not need it. Everybody needs it." She blinks, once. "I did not like to say."', fx: S => { S.flags.leak_share = true; }, xp: 2, go: 'st_mira_crew' },
        fail: { txt: 'Every coin is there, in tiny neat writing, and it makes your eyes water. "Are you finished?" Siska asks. You are.', go: 'st_mira_crew' } },
      { id: 'trader-reads-books', t: S => `Let ${H.crewName(S, 'trader')} go through Siska's books`, crew: 'trader', show: S => !S.flags.leak_share, txt: S => `${H.crewName(S, 'trader')} runs one finger down the page and stops. "This one, Harke. Three months without his share. Either he is a saint, or somebody else is paying him."`, fx: S => { S.flags.leak_siska = true; S.flags.leak_share = true; }, xp: 2, go: 'st_mira_crew' },
      { id: 'help-with-net', t: 'Help Harke with the net', once: 'leak_harke', check: ['survival', 3], bonus: S => S.bg === 'sailor' || S.flags.leak_doctor || S.flags.leak_share ? 1 : 0,
        ok: { txt: 'You work side by side without talking. When he bends down, something falls out of his coat: a flat round tin of frost salve, with the mark of the Watch on the lid. Only their patrols carry those. Harke covers it with his hand. Too late.', fx: S => { S.flags.leak_tin = true; }, xp: 2, go: 'st_mira_crew' },
        fail: { txt: 'He is faster than you, and he talks about the weather. But his coat smells of something. Camphor, and pine. A sickroom.', go: 'st_mira_crew' } },
      { id: 'take-harke-aside', t: 'Take Harke aside', show: S => !S.flags.leak_truth && (S.flags.leak_tin || (S.flags.leak_doctor && S.flags.leak_share) || clues(S) === 3), txt: '"My grandson," Harke says, before you have asked anything. "Six years old. The winter cough. There is one doctor in this town, and she wears a Watch coat." He looks at his hands. "They never asked for money. They only asked which night." <b>Now you know.</b>', fx: S => { S.flags.leak_truth = true; }, xp: 3, go: 'st_mira_crew' },
      { id: 'give-draught-for-boy', t: 'Give Harke a healing draught for the boy', show: S => S.flags.leak_truth && !S.flags.leak_promise && has(S, 'healing_draught'), txt: 'He holds the little bottle as if it could break the world. "I will not tell them another night," he says. "Not one. On the boy." He means it. <b>−1 Healing Draught. You could keep his secret.</b>', fx: S => { H.take(S, 'healing_draught'); S.flags.leak_promise = true; }, xp: 2, go: 'st_mira_crew' },
      { id: 'make-him-swear', t: 'Make him swear to stop', show: S => S.flags.leak_truth && !S.flags.leak_promise, check: ['intimidation', 3],
        ok: { txt: '"Three boats," you say. "Eleven people in the Watch\'s cells. They have children too." Harke shuts his eyes. "No more," he says. "I swear it." <b>You could keep his secret.</b>', fx: S => { S.flags.leak_promise = true; }, xp: 2, go: 'st_mira_crew' },
        fail: { txt: '"What would <i>you</i> do?" Harke asks. You do not have an answer that you like.', go: 'st_mira_crew' } },
      { t: 'Back to Mira', repeat: true, go: 'st_mira' }
    ] };

  sc.st_mira_after = { art: 'scene_sunken_quay', title: 'The Price of a Mouth',
    text: S => ({ truth: '<p>Harke leaves in the morning with a bag over his shoulder and a small boy by the hand. The boy coughs once, and waves at the boats. Mira is standing where nobody can see her. You can see her. <b>+40 crowns, +2 Sunken Quay.</b></p>',
      kept: '<p>Weeks later a small boy you have never met runs up to you on the harbour, puts a carved wooden boat in your hand and runs away again without a word. He is not coughing. <b>+40 crowns, +2 Sunken Quay.</b></p>',
      caught: '<p>You do not hear what they say to each other at the end of the quay. When Mira comes back she is alone, and she eats her apple, all of it, with the core. "Next time," she says, "just tell me." <b>+20 crowns.</b></p>',
      tobbe: '<p>The purse is heavy. Nobody round the lamp looks at you when you leave. Siska closes her book without a sound. <b>+40 crowns, −1 Sunken Quay.</b></p>',
      watch: '<p>There are lanterns on the beach that night, many of them. In the morning Hedda pays you in front of everybody, and says your name clearly, and you understand that she did that on purpose. <b>+50 crowns, +2 Watch, −3 Sunken Quay.</b></p>' })[S.flags.leak_end] || '',
    choices: [{ t: 'Back to the harbour', show: S => S.flags.leak_end !== 'watch', go: 'w_ys_harbour' }, { t: 'Back to the square', show: S => S.flags.leak_end === 'watch', go: 'w_ysmund' }] };

  add('w_ys_harbour', [{ t: S => active(S, 'q_leak') ? 'Go down to the Sunken Quay' : 'Somebody whistles from under the old pier', badge: '@talk', show: S => H.isNight(S) && (!q(S, 'q_leak') || onLeak(S)), repeat: true, go: 'st_mira' }]);
  add('w_ys_watch', [{ id: 'betray-mira', t: "Tell Hedda the night of Mira's next run", show: onLeak, txt: 'Hedda writes it down. "I know about it already," she says. "But it is useful to know who else will tell me." You think about that for longer than you want to.', fx: leakEnd('watch', S => { S.gold += 50; rep(S, 'watch', 2); rep(S, 'quay', -3); H.addXp(S, 6); }), go: 'st_mira_after' }]);

  C.quests.q_leak = { title: 'Honest Smugglers', type: 'Side quest', glyph: 'M', colour: '#5E4C8E', where: 'Ysmund harbour, at night',
    text: S => done(S, 'q_leak') ? ({ truth: 'Harke went ashore with a pension, and Mira pays the doctor. You promised not to tell anybody.', kept: 'Harke stopped talking to the Watch, and only you know why.', caught: 'Mira saw through you, and then through Harke.', tobbe: 'You blamed Tobbe. The Watch took another boat a week later.', watch: 'You sold Mira\'s next run to the Watch.' })[S.flags.leak_end]
      : 'Somebody tells the Watch when Mira Saltfinger\'s boats go out. Three people know the nights: Tobbe, Siska and old Harke.',
    steps: [['Talk to Mira\'s people under the pier, at night', S => clues(S) >= 2], ['Find out who it is, and why', S => !!S.flags.leak_truth || done(S, 'q_leak')], ['Decide what Mira hears', S => done(S, 'q_leak')]],
    choices: [[S => S.flags.leak_end === 'truth', 'Told Mira the whole truth', 'She was kinder than she wants people to know'], [S => S.flags.leak_end === 'kept', "Kept Harke's secret", 'A wooden boat'], [S => S.flags.leak_end === 'tobbe', 'Blamed Tobbe', 'It was not Tobbe'], [S => S.flags.leak_end === 'watch', 'Went to Hedda', '+ Watch · − Quay']],
    reward: '40 crowns · what the Quay thinks of you' };

  // ================ SUPPER'S COLD (Doran and Pell) ================
  // If Pell came home, something under the mountain still talks through him in his sleep. If he did not, somebody
  // goes down every night with a pot of supper to call him: Doran, or Pell's mother Runa if Doran is gone too.
  const home = S => !!S.flags.pell_saved, seeker = S => S.flags.doran_left && !S.flags.doran_up ? 'Runa' : 'Doran';
  const closed = S => S.flags.outcome2 === 'The Sealed Deep', light = S => S.flags.outcome2 === 'The Light Returned';
  const HOT = ['fish_stew', 'miners_pie', 'spiced_chowder', 'smoked_whale'], hot = S => HOT.find(k => has(S, k));
  const supperEnd = (how, fx) => S => { S.flags.supper_end = how; H.quest(S, 'q_supper', 'done'); fx(S); if (H.isNight(S)) H.untilMorning(S); };
  sc.st_runa = { art: 'scene_greyhold_inn', title: "Supper's Cold",
    text: S => home(S)
      ? `<p><b>Runa</b>, Pell's mother, has a miner's hands and the eyes of somebody who does not sleep. She sits down opposite you without asking.</p><p>"You brought my boy up," she says. "So I am asking you. He eats. He laughs. And every night he sits up in bed and talks, and it is not him." She pushes her mug round in a circle. "It uses my words. It says <i>supper's cold</i>."</p>`
      : `<p>${seeker(S) === 'Doran' ? '<b>Doran</b> is sitting alone, with frost still in his scales that no fire seems to melt. There is a pot on the table with a cloth tied over it.</p><p>"Pell\'s supper," he says. "His mum cooks it, and I take it down. Every night. I call him, the way she does." He looks at you. "Twice now, something put the empty bowl back."' : '<b>Runa</b>, Pell\'s mother, is tying a cloth over a pot of stew. Nobody at the bar looks at her.</p><p>"I take it to the mine," she says. "Every night. I call him in, the way I always did. They think I am mad." She pulls the knot tight. "Doran\'s father thought so too. Then I showed him the bowl. It comes back <i>empty</i>."'}</p>`,
    choices: [
      { id: 'promise-runa', t: S => home(S) ? 'Promise to sit with Pell tonight' : `Promise to go down with ${seeker(S)} tonight`, starts: 'q_supper', txt: S => home(S) ? '"He does not remember it in the morning," Runa says. "I do." <b>New task. Come back at night.</b>' : '"Bring something warm," is all you hear. "It is cold where he is." <b>New task. Come back at night. A hot meal in your Pack may help.</b>', fx: S => { H.quest(S, 'q_supper', 'active'); }, xp: 2, go: 'w_gh_inn' },
      { t: 'Not now', go: 'w_gh_inn' }
    ] };

  sc.st_pell_night = { art: 'scene_pell_attic', title: 'The Voice in the Attic',
    text: S => `<p>A small room under the roof. Pell is asleep with his mouth open, like any boy. Then, a little after midnight, he sits up. His eyes are open. There is frost on the inside of the window that was not there before.</p>
      <p>"Supper's cold," says something with Pell's mouth. "${light(S) ? 'It came home. All of it came home. I wanted to say... what do you say? What is the word?' : closed(S) ? 'It is dark. Who shut the door? I was only asking.' : 'You are digging. It hurts. Put it back, put it back.'}"</p>${S.flags.supper_heard ? '<p>It is not angry. You are sure of that now. It is lonely, and Pell is the only one who ever answered.</p>' : ''}`,
    choices: [
      { id: 'listen-to-meaning', t: 'Listen to what it means, not to what it says', show: S => !S.flags.supper_heard, check: ['lore', 3], bonus: S => S.flags.c2_lore || S.flags.two_fires ? 1 : 0,
        ok: { txt: 'It has no words of its own. It has borrowed a boy\'s, and the first ones it found were the ones his mother calls up the stairs. It is not hunting him. It is <i>visiting</i>.', fx: S => { S.flags.supper_heard = true; }, xp: 3, go: 'st_pell_night' },
        fail: { txt: 'You ask it what it wants. It looks at you with great interest. "What do <i>you</i> want?" it asks, and you find that hard to answer. You sit together until morning. It does not hurt him. That is something.', fx: S => { S.flags.supper_heard = true; }, go: 'st_pell_night' } },
      { id: 'say-thank-you', t: 'Give it the word: "Thank you"', show: S => light(S) && S.flags.supper_heard && !S.flags.supper_word, txt: '"Thank you," it repeats. It tries the word three or four times, like a child with a new coat. The frost on the window grows into flowers. "<i>Thank you</i>," says the Silence, with Pell\'s mouth, to you. And nobody in Greyhold will ever believe you.', fx: S => { S.flags.supper_word = true; }, xp: 3, go: 'st_pell_night' },
      { t: 'Wake Pell, and ask him what he wants', show: S => S.flags.supper_heard, repeat: true, go: 'st_pell_choice' },
      { t: 'Go back downstairs', show: S => !S.flags.supper_heard, repeat: true, go: 'w_gh_inn' }
    ] };

  sc.st_pell_choice = { art: 'scene_pell_attic', title: 'What Pell Wants',
    text: () => '<p>Pell listens to all of it with his knees pulled up under his chin. He is not even very surprised.</p><p>"It is not bad," he says. "It knows when the rock is going to move. It told me about the fourth shaft, before." He picks at his blanket. "Mum wants it gone. Hesk says the clan can sing it out. But then I will not remember any of it, she says. Not the singing. Not you, coming down." He looks at you. "What do you think?"</p>',
    choices: [
      { id: 'let-hesk-sing', t: 'Let Hesk sing it out of him', txt: 'It takes one night and nine old voices. In the morning Pell comes down the stairs and asks his mother who you are. Runa holds on to your sleeve for a moment, where he cannot see it. That night, for the first time since the Hollow, she sleeps.', fx: supperEnd('sung', S => { S.gold += 20; clan(S, 2); H.addXp(S, 10); }), go: 'st_supper_after' },
      { id: 'let-him-keep-it', t: 'Let him keep it', txt: '"Then it stays," says Pell, very seriously, as if you have both signed something. Runa is quiet for a long time. Then she puts an extra bowl on the table. "If it is going to use my words," she says, "it can come when I call."', fx: supperEnd('kept', S => { clan(S, 1); rep(S, 'guild', 1); H.addXp(S, 10); }), go: 'st_supper_after' },
      { id: 'tell-orsa', t: 'Tell Orsa Vane what the boy can do', txt: '"He can <i>hear the rock</i>?" says Orsa. She has already picked up her pen. It is a good contract. A house with real glass, meat every day, and a guard on the door. For his safety, she says. Runa reads it twice and signs it, because what else can she do. She does not say goodbye to you.', fx: supperEnd('guild', S => { S.gold += 60; rep(S, 'guild', 2); clan(S, -2); H.addXp(S, 6); }), go: 'st_supper_after' }
    ] };

  sc.st_pell_down = { art: 'scene_crystal_gallery', title: 'The Bowl Comes Back Empty',
    text: S => `<p>${closed(S) ? 'The clan closed the gallery, but above it runs an old air shaft, just wide enough for a thin miner and a pot of stew.' : light(S) ? 'The gallery is dark now. The crystal is only glass, and it rings softly when you touch it.' : 'You go down past the picks and the carts, to a side gallery where the diggers do not like to work.'} ${seeker(S)} puts the bowl down on a flat stone and calls. "Pelle. Pelle, supper's cold."</p>
      <p>Nothing. Then, at the edge of your lantern, bare feet. <b>Pell.</b> White as salt, frost on his eyelashes, a spoon in his hand. He eats without tasting. He does not see you.</p>`,
    choices: [
      { id: 'give-something-hot', t: S => `Give him something hot from your own Pack (${H.iname(hot(S) || 'fish_stew')})`, show: S => !!hot(S), txt: 'You hold the bowl so that the steam goes into his face. He stops. He <i>smells</i> it. "That\'s not hers," Pell says, in a voice like a rusty hinge. "Hers has turnip." And then he starts to shake, which is the best thing you have seen all week.', fx: S => { H.take(S, hot(S)); S.flags.pell_home = true; }, xp: 4, go: 'st_pell_others' },
      { id: 'hold-up-rune-light', t: 'Hold up a rune of light', show: S => has(S, 'rune_of_light'), txt: 'The rune burns white and is gone. When you can see again, a boy is standing there with a spoon, blinking. "Why is it so <i>cold</i>?" says Pell.', fx: S => { H.take(S, 'rune_of_light'); S.flags.pell_home = true; }, xp: 4, go: 'st_pell_others' },
      { id: 'call-together', t: S => `Call him together with ${seeker(S)}`, check: ['persuasion', 4], bonus: S => S.flags.doran_told || seeker(S) === 'Runa' ? 1 : 0,
        ok: { txt: '"Pelle!" You sound ridiculous. You sound like a whole street calling a child in from the snow. The spoon stops halfway. "All <i>right</i>," says Pell crossly. "I\'m coming." And then he looks round, and sees where he is.', fx: S => { S.flags.pell_home = true; }, xp: 4, go: 'st_pell_others' },
        fail: { txt: S => `He finishes the bowl, puts it down carefully where it stood, and turns to go back into the dark. ${seeker(S)} catches his hand and will not let go. So that is how you bring him up: asleep on his feet, cold as a stone, holding a spoon.`, fx: S => { S.flags.pell_asleep = true; }, xp: 2, go: 'st_pell_others' } }
    ] };

  sc.st_pell_others = { art: 'scene_crystal_gallery', title: 'Six More',
    text: S => `<p>${S.flags.pell_home ? '"There are others," Pell says, with his teeth chattering. "Six. They stand further in. They do not come when you call, because nobody calls them."' : 'Behind him in the dark, further in, you see them: six more, pale and still, standing with their faces to the wall. Nobody has brought them any supper.'}</p><p>The way out is behind you. The lantern has perhaps an hour left.</p>`,
    choices: [
      { id: 'bring-them-out', t: 'Go in and bring them out, one by one', check: ['survival', 4], bonus: S => has(S, 'keepers_lantern') ? 1 : 0,
        ok: { txt: 'You tie them together with a rope, like children on a walk. It takes the whole hour and a little more. At the top, Foreman Brann counts them, and counts them again, and then he has to go and stand behind the shed for a while.', fx: supperEnd('all', S => { S.gold += 30; rep(S, 'guild', 2); clan(S, 1); H.addXp(S, 12); }), go: 'st_supper_after' },
        fail: { txt: 'You get four of them onto the rope before the lantern dies. You walk the last stretch blind, with one hand on the wall, counting. Four. Four. When Brann goes back with twenty lamps, the other two are gone. <b>−3 health.</b>', fx: S => { S.hp = Math.max(1, S.hp - 3); supperEnd('four', S => { S.gold += 20; rep(S, 'guild', 1); H.addXp(S, 9); })(S); }, go: 'st_supper_after' } },
      { id: 'take-pell-up', t: 'Take Pell up now, while you still have light', txt: S => `${seeker(S)} looks back once. You do not. In the morning you tell Brann where the others are. He writes down six names. By then the gallery is empty, and there are six bowls standing on the flat stone, all of them clean.`, fx: supperEnd('one', S => { S.gold += 15; H.addXp(S, 7); }), go: 'st_supper_after' }
    ] };

  sc.st_supper_after = { art: 'scene_greyhold_inn', title: 'Supper',
    text: S => ({ sung: '<p>You pass the house a week later. A boy is throwing snowballs at a wall. He is a bad shot. From the window somebody calls: "Pelle! Supper\'s cold!" and he runs. <b>+20 crowns. The old clan trusts you more.</b></p>',
      kept: '<p>"Do not dig on the left today," Pell tells the morning shift, with his mouth full. They laugh at him. They do not dig on the left. Nobody laughs the next day. <b>+1 Greyhold Guild. The clan trusts you more. Pell will tell you where to dig: +1 at the spoil heaps.</b></p>',
      guild: '<p>The Guild\'s new house has real glass in the windows. At night there is a light on behind it, and a boy sitting very straight, listening, while a man with a ledger writes down what he says. <b>+60 crowns, +2 Greyhold Guild. The clan trusts you less.</b></p>',
      all: S => `<p>There is not a free chair in the Lamp and Pick. Seven miners eat as if they are paid for it. ${S.flags.pell_home ? 'Pell talks the whole time.' : 'Pell wakes up on the third day, in the middle of the soup, and asks why everybody is staring.'} Runa has put your bowl next to hers. <b>+30 crowns, +2 Greyhold Guild.</b></p>`,
      four: S => `<p>Five came home. In the Lamp and Pick they drink to the five, and then, more quietly, to the two. ${S.flags.pell_home ? 'Pell sits between Runa and the fire and holds on to both.' : 'Pell wakes up on the third day, and asks for turnip.'} <b>+20 crowns, +1 Greyhold Guild.</b></p>`,
      one: S => `<p>${S.flags.pell_home ? 'Pell is home.' : 'Pell wakes up on the third day, and asks for turnip.'} Runa thanks you, and means it. But every night, six women from the lower street now tie a cloth over a pot and walk to the mine. <b>+15 crowns.</b></p>` })[S.flags.supper_end] || '',
    choices: [{ t: 'Back to the inn', go: 'w_gh_inn' }] };
  { const raw = sc.st_supper_after.text; sc.st_supper_after.text = S => { const t = raw(S); return typeof t === 'function' ? t(S) : t; }; }

  add('w_gh_inn', [
    { t: S => home(S) || seeker(S) === 'Runa' ? "Pell's mother wants to talk to you" : 'Sit down with Doran', starts: 'q_supper', badge: '@talk', show: S => !!S.flags.ch2_done && !q(S, 'q_supper'), repeat: true, go: 'st_runa' },
    { t: 'Sit with Pell through the night', show: S => active(S, 'q_supper') && home(S), need: S => H.isNight(S), needTxt: 'Only at night', repeat: true, go: 'st_pell_night' },
    { t: S => `Go down into the mine with ${seeker(S)}`, show: S => active(S, 'q_supper') && !home(S), need: S => H.isNight(S), needTxt: 'Only at night', repeat: true, go: 'st_pell_down' },
    { t: 'Wait for nightfall', badge: '@wait', show: S => active(S, 'q_supper') && !H.isNight(S), repeat: true, txt: 'You find a corner by the stove and let the afternoon go past.', fx: S => { S.time.phase = 3; }, go: 'w_gh_inn' }
  ]);
  const dig = C.scenes.w_gh_mine.choices.find(c => c.id === 'gather_greyhold');
  if (dig) dig.bonus = S => S.flags.supper_end === 'kept' ? 1 : 0;

  C.quests.q_supper = { title: "Supper's Cold", type: 'Side quest', glyph: 'P', colour: '#3F6E8C', where: 'Greyhold · the Lamp and Pick',
    text: S => done(S, 'q_supper') ? ({ sung: 'The clan sang the voice out of Pell. He does not remember you, and he sleeps.', kept: 'Pell kept the voice. The morning shift listens to him now.', guild: 'Pell hears the rock for the Guild, behind a window of real glass.', all: 'You brought Pell and six others up out of the dark.', four: 'You brought Pell and four others up. Two stayed behind.', one: 'You brought Pell home. The others are still down there.' })[S.flags.supper_end]
      : home(S) ? 'Pell came home from the Hollow, but every night something talks with his voice.' : 'Pell never came up from the Hollow. But every night somebody takes him his supper, and the bowl comes back empty.',
    steps: [[S => home(S) ? 'Sit with Pell at night' : 'Go down with the supper, at night', S => !!(S.flags.supper_heard || S.flags.pell_home || S.flags.pell_asleep)], ['Decide', S => done(S, 'q_supper')]],
    choices: [[S => S.flags.supper_end === 'kept', 'Let Pell keep the voice', 'He tells you where to dig'], [S => S.flags.supper_end === 'sung', 'Let the clan sing it out', 'He forgot you'], [S => S.flags.supper_end === 'guild', 'Told the Guild', 'Real glass in the windows'], [S => S.flags.supper_end === 'all', 'Went in for the others', 'Seven came home'], [f('supper_word'), 'Taught the Silence to say thank you', 'Nobody believes you']],
    reward: 'Crowns · what Greyhold tells its children about you' };

  // ================ A MATTER OF BUSINESS (Lady Ismay Corvane) ================
  // The abbey keeps a letter by Ismay's grandmother Ysolde, who kept the false light. Ismay believes it proves her
  // guilt and wants it gone. It says the opposite: Ysolde put the lamp out once, for a ship with children on board,
  // and the House locked her in the tower for it. If you accused Ismay in chapter 3, the errand is a trap.
  const trap = S => !!S.flags.c3_accused;
  const onBiz = S => active(S, 'q_business') && !S.flags.biz_end;
  const bizEnd = (how, fx) => S => { S.flags.biz_end = how; H.quest(S, 'q_business', 'done'); fx(S); };
  const partner = S => S.flags.outcome3 === "The Crown's Bargain";
  sc.st_ismay = { art: 'scene_corvane_house', title: 'A Matter of Business',
    text: S => S.flags.biz_letter
      ? `<p>Lady Ismay Corvane holds out her hand for the letter. The ring on her finger is turned inwards. "Did you read it?" she asks, as if it is not important.</p>`
      : `<p>${partner(S) ? 'Lady Ismay Corvane pours the wine herself. Partners get the good glasses.' : S.flags.outcome3 === "The Watch's Light" ? 'There are two Watchmen at the bottom of the marble stair. Hedda has let Lady Ismay Corvane go home to wait for her trial, and not one step further. She pours the wine as if they are her own servants.' : 'The maps are gone from the walls, and half the furniture. Lady Ismay Corvane pours the wine herself. There is nobody left to do it for her.'}</p>
        <p>"I will not pretend that we are friends," she says. "This is business. My grandmother, Ysolde, kept the lamp on Skerry Point. She wrote a letter before she died, and the sisters at the abbey have it. A confession, I am told. Twelve ships." She turns her ring. "My family has lost enough. Sixty crowns, and nobody reads it."</p>${trap(S) ? '<p>She smiles. You have seen that smile slip once. It does not slip now, and that is what is wrong with it.</p>' : ''}`,
    choices: [
      { id: 'take-job', t: 'Take the job', starts: 'q_business', show: S => !q(S, 'q_business'), txt: '"The sisters lock the reading room at night," Ismay says. "I mention it only because you strike me as somebody who likes to know such things." <b>New task.</b>', fx: S => { H.quest(S, 'q_business', 'active'); }, xp: 2, go: 'w_saltmere' },
      { id: 'watch-her-face', t: 'Watch her face while she talks', show: S => trap(S) && !q(S, 'q_business') && !S.flags.biz_warned, check: ['deceit', 3],
        ok: { txt: 'She has told you when the room is empty, which window is bad, and what you will be paid. She has not asked you to be careful. People who want a thing stolen always ask you to be careful. <b>You will be expected.</b>', fx: S => { S.flags.biz_warned = true; }, xp: 2, go: 'st_ismay' },
        fail: { txt: 'She has closed a hundred deals with that face. You learn that the wine is excellent.', go: 'st_ismay' } },
      { id: 'give-sealed-letter', t: 'Give her the letter, sealed. "Sixty crowns"', show: S => onBiz(S) && S.flags.biz_letter && !S.flags.biz_read, txt: 'She pays in old Vael silver, holds the letter over the candle and watches it burn to the very end. "There," she says. "Now she can rest." She does not look like somebody who is going to rest. You will never know what it said. Perhaps that is what the sixty crowns are for.', fx: bizEnd('burned', S => { S.gold += 60; rep(S, 'merchants', 2); H.addXp(S, 6); }), go: 'st_ismay_after' },
      { id: 'read-it-to-her', t: 'Read it to her, all of it', show: S => onBiz(S) && S.flags.biz_read, check: ['persuasion', 4], bonus: S => (partner(S) ? 1 : 0) + (S.flags.biz_ada ? 1 : 0) + (S.flags.c3_wenna ? 1 : 0),
        ok: { txt: 'You read. Halfway through she tells you to stop. You do not stop. When you get to the name at the bottom of the order, the one that locked the tower door, Ismay Corvane makes a very small sound. "That is my father\'s hand," she says. It is dark before she speaks again. "Twelve ships. There will be widows. Find out their names." She takes off the ring. "This is not kindness. This is a <i>debt</i>."', fx: bizEnd('read', S => { S.gold += 60; rep(S, 'merchants', 2); rep(S, 'quay', 1); H.addXp(S, 14); }), go: 'st_ismay_after' },
        fail: { txt: 'You get as far as the children. "Enough," says Ismay. She takes the letter out of your hand, not roughly, and holds it over the candle. Her hand is shaking so much that it takes three tries. "You read very badly," she says. She pays you every crown.', fx: bizEnd('refused', S => { S.gold += 60; H.addXp(S, 8); }), go: 'st_ismay_after' } },
      { t: 'Back to the harbour', go: 'w_saltmere' }
    ] };

  sc.st_reading = { art: 'scene_reading_room', title: 'The Reading Room',
    text: S => S.flags.biz_letter ? '<p>The box is empty now. A star-chart rolls itself up on the table, very slowly.</p>' : `<p>Long tables, star-charts, dust in the light. In a box with the Corvane seal lies one letter, folded small. ${H.isNight(S) ? 'The abbey sleeps. Somewhere a door that should be closed is not.' : 'Sister Ada is copying a chart by the window. She has seen you. She sees everything.'}</p>`,
    choices: [
      { id: 'tell-ada-the-truth', t: 'Tell Sister Ada who sent you, and why', show: S => !S.flags.biz_letter && !H.isNight(S), check: ['persuasion', 3], bonus: S => done(S, 'q_letter') ? 2 : 0,
        ok: { txt: '"Finally," says Ada, and puts down her pen. "For thirty years I have waited for a Corvane to <i>ask</i>." She gives you the letter with both hands. "Everybody believes that they know what is in it. Read it. Then decide who it belongs to."', fx: S => { S.flags.biz_letter = true; S.flags.biz_ada = true; }, xp: 3, go: 'st_letter' },
        fail: { txt: '"I do not give away the dead," Ada says gently. "But you may read it here, and the lock on that box has not worked since spring." She goes back to her chart, and turns her chair a little, so that she cannot see you.', fx: S => { S.flags.biz_letter = true; }, go: 'st_letter' } },
      { id: 'take-letter', t: 'Take the letter in the dark', show: S => !S.flags.biz_letter && H.isNight(S), check: ['stealth', 4], bonus: S => S.flags.biz_warned || S.flags.c3_jorik_ally ? 1 : 0,
        ok: { txt: S => trap(S) ? 'You hear them before they hear you: two men in Corvane grey behind the third shelf, breathing through their mouths. They are waiting for a thief to shout about. You take the letter from under their noses, and lock them in when you leave.' : 'The box, the seal, the letter. A moth watches you. Nobody else does.', fx: S => { S.flags.biz_letter = true; }, xp: 3, go: 'st_letter' },
        fail: { txt: S => trap(S) ? '"Thief!" shouts a man in Corvane grey, before you have even touched the box. He sounds as if he has practised it. There are two of them, and they are between you and the door. <b>It was a trap.</b>' : 'A stool falls over. The night porters are not monks, whatever they are wearing.', fight: 'st_porters' } },
      { t: 'Leave the reading room', repeat: true, go: 'w_sm_abbey' }
    ] };

  sc.st_letter = { art: 'scene_reading_room', title: "Ysolde's Letter",
    text: S => S.flags.biz_read
      ? '<p><i>There were children on that one. I could hear them singing. So I put the lamp out. One night, one ship, and it went past the point as safe as a bird. In the morning my son came up the stair. He was not angry. He said that a lamp needs a keeper, and that a keeper needs a lock. He signed the order himself. I have kept the light burning for nine years since then, because he told me what would happen to the child if I did not. She is called Ismay. She likes ships.</i></p><p>It is not a confession. It is the opposite.</p>'
      : '<p>One sheet, folded small, sealed with grey wax. On the outside, in an old woman\'s writing: <i>For whoever comes after me.</i></p>',
    choices: [
      { id: 'break-seal', t: 'Break the seal and read it', show: S => !S.flags.biz_read, txt: 'The wax is old, and it breaks almost without a sound. You read it standing up. Then you read it again, sitting down.', fx: S => { S.flags.biz_read = true; }, xp: 3, go: 'st_letter' },
      { id: 'leave-letter-with-ada', t: 'Leave the letter with Sister Ada', badge: '@talk', show: S => S.flags.biz_read && !H.isNight(S), txt: 'Ada puts it back in its box, and then she takes it out again and puts it on the open shelf, between the star-charts, where anybody can find it. "It has waited this long," she says. "She knows where we are." You go without your sixty crowns. Some weeks later the novices talk about a lady in a veil, who sat in the reading room until it was dark.', fx: bizEnd('shelf', S => { S.gold += 10; H.addXp(S, 10); H.give(S, 'antidote'); }), go: 'st_ismay_after' },
      { t: 'Keep it with you', repeat: true, txt: 'You put the letter inside your coat. <b>Bring it to Ismay in Saltmere, or to Commander Hedda in Ysmund.</b>', go: S => H.isNight(S) ? 'w_saltmere' : 'w_sm_abbey' }
    ] };

  sc.st_ismay_after = { art: S => S.flags.biz_end === 'hedda' ? 'scene_watchtower' : 'scene_corvane_house', title: 'Paid in Full',
    text: S => ({ burned: '<p>There is a little ash on the silver. You wipe it off, and it leaves a grey mark on your thumb that takes days to go away. <b>+60 crowns, +2 Saltmere Merchants.</b></p>',
      read: '<p>Within a month, twelve families along the coast get a purse of old silver and a letter with no name on it. An old net-mender in the harbour shows you hers. She has not opened the purse. She has read the letter so often that the folds are breaking. "It says <i>sorry</i>," she says. "Who writes a thing like that?" <b>+60 crowns, +2 Saltmere Merchants, +1 Sunken Quay.</b></p>',
      refused: '<p>On the stair you look back. She is still standing by the candle, with her back very straight, and she is looking at her father\'s portrait. The next time you come to Saltmere, the portrait is gone. <b>+60 crowns.</b></p>',
      shelf: '<p>Sister Ada never tells you who the lady was. She only says that she came back the next day, and that she had brought a chair. <b>+10 crowns from the abbey, +1 Antidote.</b></p>',
      hedda: '<p>Hedda reads it out on the quay, in front of everybody, in her flat Watch voice. It helps, in a way. People finally know whose hand it was. But you think about a woman in a high room who heard it from the street. <b>+30 crowns, +2 Watch, −2 Saltmere Merchants.</b></p>' })[S.flags.biz_end] || '',
    choices: [{ t: 'Back to the harbour', show: S => S.flags.biz_end !== 'hedda', go: 'w_saltmere' }, { t: 'Back to the square', show: S => S.flags.biz_end === 'hedda', go: 'w_ysmund' }] };

  add('w_saltmere', [{ t: S => active(S, 'q_business') ? 'Go up to House Corvane' : 'A clerk in Corvane grey is waiting for you', starts: 'q_business', badge: '@talk', day: true, show: S => !!S.flags.ch3_done && (!q(S, 'q_business') || onBiz(S)), repeat: true, go: 'st_ismay' }]);
  add('w_sm_abbey', [{ t: 'Go to the reading room', show: S => onBiz(S) && !S.flags.biz_letter, repeat: true, go: 'st_reading' },
    { t: "Take out Ysolde's letter", show: S => onBiz(S) && S.flags.biz_letter, repeat: true, go: 'st_letter' }]);
  // The abbey is closed at night, but you can get into the reading room if you have a reason to.
  add('w_saltmere', [{ t: 'Climb in through the abbey window', show: S => onBiz(S) && !S.flags.biz_letter && H.isNight(S), repeat: true, go: 'st_reading' }]);
  add('w_sm_tavern', [{ id: 'jorik-warns-you', t: 'Jorik Flint nods at you from the back room', badge: '@talk', once: 'biz_jorik', show: S => onBiz(S) && !S.flags.biz_letter && trap(S) && S.flags.c3_jorik_ally, txt: '"I do not work for her any more," he says to his cup. "So this is free. Two men, behind the third shelf. They are paid to shout <i>thief</i>." He finishes the cup. "Now we are even. I hate being even." <b>You will be expected.</b>', fx: S => { S.flags.biz_warned = true; }, xp: 1, go: 'w_sm_tavern' }]);
  add('w_ys_watch', [{ id: 'give-ysolde-letter', t: "Give Hedda Ysolde Corvane's letter", show: S => onBiz(S) && S.flags.biz_read, txt: 'Hedda reads it, and then she takes off her helmet, which she never does indoors. "My uncle was on the ninth ship," she says. "I have hated the wrong Corvane for twenty years." She folds the letter along the old folds. "People should hear this."', fx: bizEnd('hedda', S => { S.gold += 30; rep(S, 'watch', 2); rep(S, 'merchants', -2); H.addXp(S, 10); }), go: 'st_ismay_after' }]);

  Object.assign(C.encounters, {
    st_porters: { enemies: ['lampwarden', 'lampwarden'], win: 'st_letter', winFx: S => { S.flags.biz_letter = true; } }
  });

  C.quests.q_business = { title: 'A Matter of Business', type: 'Side quest', glyph: 'C', colour: '#8C5A2E', where: 'Saltmere · House Corvane and the abbey',
    text: S => done(S, 'q_business') ? ({ burned: 'The letter is ash, and Lady Ismay believes that her grandmother was a murderer.', read: 'You read Ysolde\'s letter to her granddaughter. Twelve families got a purse and a letter.', refused: 'Lady Ismay burned the letter. But she had heard enough of it.', shelf: 'The letter lies on an open shelf in the abbey. Somebody comes to read it.', hedda: 'Hedda read the letter on the quay. Everybody knows whose hand it was.' })[S.flags.biz_end]
      : 'Lady Ismay Corvane pays sixty crowns for a letter in the abbey, written by the grandmother who kept the false light. She wants nobody to read it.',
    steps: [['Get the letter from the abbey\'s reading room', f('biz_letter')], ['Decide who it belongs to', S => done(S, 'q_business')]],
    choices: [[f('biz_read'), 'Broke the seal', 'It was not a confession'], [f('biz_ada'), 'Told Sister Ada the truth', 'She had waited for somebody to ask'], [S => S.flags.biz_end === 'read', 'Read it to Ismay', 'A debt, not a kindness']],
    reward: '60 crowns · or something better' };

  Object.assign(C.scenes, sc);
})();
