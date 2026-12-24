// Games at the inns: a little money on the side, played with your Fate Deck.
// The drinking contest at the Frozen Kettle (Ysmund), Goblin's Eye (Greyhold), Dragon's Dice (Saltmere) and arm
// wrestling (Hvitmark). The drinking contest: one Survival test a round, each round 1 harder. The first
// one who fails loses. Every drink blurs the edge of your screen a little more; lose after many drinks and you
// black out, and wake up in the morning with a hangover. No xp (like any repeat choice), at most `perDay` games
// in one inn on one day, so it never takes the place of trade.
(function () {
  const C = window.CHAPTERS.world; if (!C) return;
  const TAV = window.TAVERN = {
    perDay: 3,
    drink: {
      inn: 'w_ys_kettle', art: 'scene_drinking_contest',
      stakes: [5, 10, 20],                       // what you put in; the winner takes both
      rival: { 5: 1, 10: 2, 20: 3 },             // the Survival of the one who takes you on, by stake
      rivals: ['Big Sigrun', 'Old Harald', 'Tor the Cooper', 'Ragna Two-Mugs', 'Einar the Net-Mender'],
      start: 1,                                   // the first round's difficulty; every round is 1 harder
      blackout: 4,                                // lose after this many drinks: you black out
      hangover: 3,                                // this many drinks or more: a hangover for a day
      bonus: { rimeborn: 1 }                      // the Rimeborn are raised on cloudberry spirit
    }
  };
  const D = TAV.drink;
  const day = S => S.time ? S.time.day : 1;
  const played = S => { const t = S.tavern = S.tavern || {}; if (t.day !== day(S)) { t.day = day(S); t.n = {}; } return t.n[S.place] || 0; };
  const count = S => { played(S); S.tavern.n[S.place] = (S.tavern.n[S.place] || 0) + 1; };
  const stat = (S, k) => { S.stats = S.stats || {}; S.stats[k] = (S.stats[k] || 0) + 1; };
  TAV.played = played;

  // The rival drinks too: a card from a plain deck, with the same rule as yours (never above their skill +2).
  TAV.rivalDrinks = (S, dc) => {
    const deck = window.RULES.deck, card = deck[Math.floor(Math.random() * deck.length)], sk = S.drink.rivalSk;
    const total = card === 'miss' ? null : card === 'x2' ? Math.max(sk * 2, sk + 2) : sk + parseInt(card, 10);
    return total !== null && total >= Math.min(dc, sk + window.RULES.combat.reach);
  };
  const dcNow = S => D.start + S.drink.round;
  const drunkWords = n => ['sober', 'warm in the face', 'tipsy', 'drunk', 'seeing two of everything'][Math.min(n, 4)];

  // The end of a game. won: true / false; out: you blacked out.
  const finish = (S, won, out) => {
    const d = S.drink, n = d.round;
    if (won) { S.gold += d.stake * 2; stat(S, 'drinkWins'); }
    stat(S, 'tavernGames');
    S.drinkEnd = { won, out, n, stake: d.stake, rival: d.rival, sick: n >= D.hangover };
    if (out && S.time) { if (S.time.phase > 0) H.untilMorning(S); else S.time.day += 1; }   // you sleep it off until the next morning
    if (n >= D.hangover) H.addTimed(S, 'hungover', 1);
    delete S.drink;   // the blur stays until you get up from the table (S.drinks)
  };

  const sc = C.scenes;
  sc.w_drink = { art: D.art, title: 'A Drinking Contest',
    text: S => `<p>Greta bangs a jug of cloudberry ale on the long table. "House rules. A mug each, round after round, and the first one who cannot finish pays." Somebody has already started a tally on the wall.</p>
      <p><i>Each round is a Survival test, and each round is harder than the last. Win and you take both stakes. Drink too much and you will not see the end of the evening.</i></p>
      <p><i>Games here today: ${played(S)} of ${TAV.perDay}.</i></p>`,
    choices: [
      ...D.stakes.map(st => ({ t: `Put down ${st} crowns`, repeat: true, need: S => S.gold >= st && played(S) < TAV.perDay,
        needTxt: S => played(S) >= TAV.perDay ? 'Greta has seen enough of you for today' : `Needs ${st} crowns`,
        fx: S => { S.gold -= st; count(S); const r = D.rivals[Math.floor(Math.random() * D.rivals.length)];
          S.drink = { stake: st, rival: r, rivalSk: D.rival[st], round: 0 }; S.drinks = 0; }, go: 'w_drink_round' })),
      { t: 'Not tonight', go: D.inn }
    ] };

  sc.w_drink_round = { art: D.art, title: 'The Contest',
    text: S => { const d = S.drink; if (!d) return '';
      const you = d.round ? `You are ${drunkWords(S.drinks)}.` : 'The first mugs come foaming across the table.';
      const them = d.round ? ` ${d.rival} wipes their mouth and grins at you.` : ` Across from you sits ${d.rival}, who has done this before.`;
      return `<p>${you}${them}</p><p><i>At stake: ${d.stake * 2} crowns.</i></p>`; },
    // The test grows every round: a getter, read when the choice is shown and when it is played (the game's state, through window.__ysmund).
    choices: [
        { t: 'Drink', show: S => !!S.drink, repeat: true, get check() { const S = window.__ysmund && window.__ysmund.S; return ['survival', S && S.drink ? dcNow(S) : D.start]; }, bonus: S => D.bonus[S.race] || 0,
          ok: { txt: S => S.drinkLine, fx: S => { S.drinks = (S.drinks || 0) + 1; const dc = dcNow(S); S.drink.round++;
              if (TAV.rivalDrinks(S, dc)) { S.drinkLine = `Down in one. ${S.drink.rival} drinks theirs too, and slams the mug down.`; S.drinkNext = 'w_drink_round'; }
              else { S.drinkLine = `Down in one. ${S.drink.rival} lifts the mug, stops halfway, and pushes it away. The room roars.`; finish(S, true, false); S.drinkNext = 'w_drink_end'; } },
            go: S => S.drinkNext },
          fail: { txt: S => S.drinkLine, fx: S => { S.drinks = (S.drinks || 0) + 1; const out = S.drinks >= D.blackout;
              S.drinkLine = out ? 'The mug is very heavy. The table tilts. The floor comes up to meet you, quite gently.' : 'Halfway down the mug, your stomach says no. You put it down. The room roars, but not for you.';
              S.drink.round++; finish(S, false, out); S.drinkNext = out ? 'w_drink_out' : 'w_drink_end'; },
            go: S => S.drinkNext } },
        { t: 'Give up while you can still stand', show: S => !!S.drink && S.drink.round > 0, fx: S => finish(S, false, false), go: 'w_drink_end' },
        { t: 'Back to the bar', show: S => !S.drink, go: D.inn }
      ] };

  // You blacked out: the screen goes black, and you wake up in the morning.
  sc.w_drink_out = { art: D.art, title: 'Darkness', dark: true,
    text: () => `<p>…</p>`,
    choices: [{ t: 'Wake up', go: 'w_drink_morning' }] };
  sc.w_drink_morning = { art: 'scene_frozen_kettle', title: 'The Morning After', enter: S => { S.drinks = 0; },
    text: S => `<p>You wake up on a bench by the cold hearth with somebody's coat over you. Greta puts a cup of something black and bitter in front of you. "You lasted ${S.drinkEnd.n} rounds," she says. "People will talk about it. Not kindly." <b>−${S.drinkEnd.stake} crowns. Hangover for a day: −1 on every check.</b></p>`,
    choices: [{ t: 'Get up, slowly', go: D.inn }] };

  sc.w_drink_end = { art: D.art, title: 'The Tally',
    text: S => { const e = S.drinkEnd; if (!e) return '';
      const head = e.won ? `${e.rival} raises a shaky hand in defeat. The table cheers and the coins slide your way. <b>+${e.stake * 2} crowns.</b>`
        : `${e.rival} collects the coins and buys the next round with them. <b>−${e.stake} crowns.</b>`;
      return `<p>${head}</p>${e.sick ? '<p>Tomorrow is going to hurt. <b>Hangover for a day: −1 on every check.</b></p>' : ''}`; },
    choices: [
      { t: 'Another game', badge: '@game', show: S => played(S) < TAV.perDay, fx: S => { S.drinks = 0; }, go: 'w_drink' },
      { t: 'Back to the bar', fx: S => { S.drinks = 0; }, go: D.inn }
    ] };

  // At the Frozen Kettle, before "leave".
  const inn = sc[D.inn];
  inn.choices.splice(inn.choices.length - 1, 0, { t: 'Join the drinking contest', go: 'w_drink' });

  // ---------------- the other games ----------------
  // Shared: the game's state lives in S.game ({ id, stake, ... }); the result in S.gameEnd.
  const now = () => window.__ysmund && window.__ysmund.S;
  const stakeChoices = (G, next, setup) => G.stakes.map(st => ({ t: `Put down ${st} crowns`, repeat: true,
    need: S => S.gold >= st && played(S) < TAV.perDay,
    needTxt: S => played(S) >= TAV.perDay ? G.enough : `Needs ${st} crowns`,
    fx: S => { S.gold -= st; count(S); S.game = Object.assign({ id: G.id, stake: st, rival: G.rivals[Math.floor(Math.random() * G.rivals.length)], rivalSk: G.rival[st] }, setup ? setup(S, st) : {}); },
    go: next }));
  // won: true, false or 'draw'; pay: what you get back in all (default: both stakes)
  const settle = (S, won, line, pay) => { const g = S.game;
    const back = won === 'draw' ? g.stake : won ? (pay != null ? pay : g.stake * 2) : 0;
    S.gold += back; stat(S, 'tavernGames'); if (won === true) stat(S, 'tavernWins');
    S.gameEnd = { id: g.id, won, line, back, stake: g.stake }; delete S.game; return 'w_game_end'; };
  // A card for a rival from a plain deck; true if it reaches dc.
  const rivalCard = (sk, dc) => { const deck = window.RULES.deck, card = deck[Math.floor(Math.random() * deck.length)];
    const total = card === 'miss' ? null : card === 'x2' ? Math.max(sk * 2, sk + 2) : sk + parseInt(card, 10);
    return total !== null && total >= dc; };
  TAV.rivalCard = rivalCard;

  // Goblin's Eye (the Lamp and Pick, Greyhold): three throws at a painted stump. You choose how high to aim:
  // the outer ring is easy and worth 1, the inner ring 2, the red eye 4, and the eye is never made easier.
  // The rival throws three times at the inner ring. Most points wins; hit the eye twice for the jackpot.
  const E = TAV.eye = { id: 'eye', inn: 'w_gh_inn', art: 'scene_goblins_eye', stakes: [5, 10, 20], rival: { 5: 2, 10: 3, 20: 4 },   // the rival's skill; they aim at the inner ring
    rivals: ['Hagga Stonehand', 'Brakk the Lamp-Boy', 'Old Mother Coal', 'Torvi Two-Knives'], enough: 'The board is busy with miners now',
    rings: [['outer ring', 3, 1], ['inner ring', 5, 2], ["goblin's eye", 7, 4]], throws: 3, jackpot: 4, bonus: { ranger: 1 } };
  const eyeSkill = S => H.skill(S, 'stealth') > H.skill(S, 'arms') ? 'stealth' : 'arms';
  const throwAt = (ring, hit) => S => { const g = S.game; g.thrown++; if (hit) { g.pts += ring[2]; if (ring[2] === 4) g.eyes++; }
    if (TAV.rivalCard(g.rivalSk, 5)) g.rivalPts += 2;
    S.gameLine = (hit ? `Thunk. Your blade sits in the ${ring[0]}. <b>+${ring[2]}.</b>` : 'Your blade bounces off the stump and clatters across the floor.') + ` ${g.rival} has ${g.rivalPts}, you have ${g.pts}.`;
    if (g.thrown < E.throws) { S.gameNext = 'w_eye_throw'; return; }
    const won = g.pts > g.rivalPts ? true : g.pts === g.rivalPts ? 'draw' : false, jack = won === true && g.eyes >= 2;
    S.gameNext = settle(S, won, won === true ? (jack ? `Two in the eye! The room goes quiet, then wild. The jackpot is yours.` : `${g.rival} shrugs and pushes the coins your way.`)
      : won === 'draw' ? 'A draw. You both take your stake back.' : `${g.rival} pulls the knives out of the stump and pockets your coins.`, jack ? g.stake * E.jackpot : null); };
  sc.w_eye = { art: E.art, title: "Goblin's Eye",
    text: S => `<p>In the back room a stump hangs on the rock wall, painted with three rings and a small red eye. "Three throws each," says the miner who keeps score. "Knives or axes, your choice. Aim where you dare."</p>
      <p><i>Each throw is a test with your best of Arms and Stealth. The outer ring is worth 1, the inner ring 2, the eye 4. Most points wins both stakes; hit the eye twice and win four times your stake.</i></p><p><i>Games here today: ${played(S)} of ${TAV.perDay}.</i></p>`,
    choices: [...stakeChoices(E, 'w_eye_throw', () => ({ thrown: 0, pts: 0, rivalPts: 0, eyes: 0 })), { t: 'Not tonight', go: E.inn }] };
  sc.w_eye_throw = { art: E.art, title: "Goblin's Eye",
    text: S => { const g = S.game; if (!g) return ''; return `<p>Throw ${g.thrown + 1} of ${E.throws}. ${g.thrown ? `You have ${g.pts}, ${g.rival} has ${g.rivalPts}.` : `${g.rival} spits on their hands and nods at you.`}</p><p><i>At stake: ${g.stake * 2} crowns.</i></p>`; },
    choices: [
      ...E.rings.map(ring => ({ t: `Aim for the ${ring[0]} (worth ${ring[2]})`, show: S => !!S.game, repeat: true, noReach: ring[2] === 4,
        get check() { const S = now(); return [S ? eyeSkill(S) : 'arms', ring[1]]; }, bonus: S => E.bonus[S.cls] || 0,
        ok: { txt: S => S.gameLine, fx: throwAt(ring, true), go: S => S.gameNext }, fail: { txt: S => S.gameLine, fx: throwAt(ring, false), go: S => S.gameNext } })),
      { t: 'Back to the bar', show: S => !S.game, go: E.inn }] };

  // Dragon's Dice (the Striped Sail, Saltmere): two dice. Bet on low (2-6), high (8-12), seven or doubles. After the
  // first die lands, a Lore test lets you change your bet. Or use loaded dice: a Deceit test that wins outright,
  // but if they catch you, you lose your stake, the Merchants think less of you and the table is closed for the day.
  const DD = TAV.dice = { id: 'dice', inn: 'w_sm_tavern', art: 'scene_dragons_dice', stakes: [5, 10, 20], rival: {}, rivals: ['the Felari dealer'],
    enough: 'The dealer has closed the table for you today',
    bets: { low: ['Low (2 to 6)', 2, (a, b) => a + b <= 6], high: ['High (8 to 12)', 2, (a, b) => a + b >= 8], seven: ['Exactly seven', 4, (a, b) => a + b === 7], doubles: ['Doubles', 5, (a, b) => a === b] },
    lore: 3, cheat: 4, caughtRep: -1 };
  const d6 = () => 1 + Math.floor(Math.random() * 6);
  const rollEnd = S => { const g = S.game, b = DD.bets[g.bet]; g.b = d6(); const win = b[2](g.a, g.b);
    return settle(S, win, `The dice show <b>${g.a} and ${g.b}</b>. ${win ? `${b[0]}: you win! The dealer pays ${b[1]} to 1.` : 'The dealer sweeps your coins away with a smile.'}`, win ? g.stake * b[1] : null); };
  sc.w_dice = { art: DD.art, title: "Dragon's Dice",
    text: S => `<p>A Felari dealer rolls two bone dice across a table worn smooth by elbows. "Low, high, seven or doubles," she purrs. "Low and high pay double. Seven pays four times. Doubles, five."</p>
      <p><i>After the first die lands you may try to read the second (Lore) and change your bet. Loaded dice (Deceit) win for sure, if nobody sees.</i></p><p><i>Games here today: ${played(S)} of ${TAV.perDay}.</i></p>`,
    choices: [...stakeChoices(DD, 'w_dice_bet'), { t: 'Not tonight', go: DD.inn }] };
  sc.w_dice_bet = { art: DD.art, title: "Dragon's Dice",
    text: S => S.game ? `<p>Your ${S.game.stake} crowns lie on the table. "Your bet?"</p>` : '',
    choices: [
      ...Object.keys(DD.bets).map(k => ({ t: `Bet on ${DD.bets[k][0].toLowerCase()}`, show: S => !!S.game, fx: S => { S.game.bet = k; S.game.a = d6(); }, go: 'w_dice_first' })),
      { t: 'Swap in a loaded die', show: S => !!S.game, repeat: true, check: ['deceit', DD.cheat],
        ok: { txt: 'Your hand passes over the table. Nobody blinks. The dice come up seven, of course.', fx: S => { S.game.bet = 'seven'; S.game.a = 3; S.gameNext = settle(S, true, 'A seven, as promised. The dealer pays four to 1 and looks at you for a long moment.', S.game.stake * 4); }, go: S => S.gameNext },
        fail: { txt: 'The dealer catches your wrist. "Not at my table." <b>Your stake is gone, and Saltmere will hear of it.</b>', fx: S => { const f = 'merchants'; S.rep[f] = (S.rep[f] || 0) + DD.caughtRep; S.tavern.n[S.place] = TAV.perDay; S.gameNext = settle(S, false, 'Thrown out of the game for today.'); }, go: S => S.gameNext } },
      { t: 'Back to the bar', show: S => !S.game, go: DD.inn }] };
  sc.w_dice_first = { art: DD.art, title: "Dragon's Dice",
    text: S => S.game ? `<p>The first die stops on <b>${S.game.a}</b>. The second is still spinning. Your bet: ${DD.bets[S.game.bet][0].toLowerCase()}.</p>` : '',
    choices: [
      { t: 'Let it roll', show: S => !!S.game, fx: S => { S.gameNext = rollEnd(S); }, go: S => S.gameNext },
      { t: 'Read the spin and change your bet', show: S => !!S.game && !S.game.read, repeat: true, check: ['lore', DD.lore],
        ok: { txt: 'You see how it wobbles. There is still time.', fx: S => { S.game.read = 'ok'; }, go: 'w_dice_change' },
        fail: { txt: 'It is just a spinning die.', fx: S => { S.game.read = 'no'; S.gameNext = rollEnd(S); }, go: S => S.gameNext } },
      { t: 'Back to the bar', show: S => !S.game, go: DD.inn }] };
  sc.w_dice_change = { art: DD.art, title: "Dragon's Dice",
    text: S => S.game ? `<p>The first die shows <b>${S.game.a}</b>. Quick: what now?</p>` : '',
    choices: [...Object.keys(DD.bets).map(k => ({ t: `Change to ${DD.bets[k][0].toLowerCase()}`, show: S => !!S.game, fx: S => { S.game.bet = k; S.gameNext = rollEnd(S); }, go: S => S.gameNext })),
      { t: 'Back to the bar', show: S => !S.game, go: DD.inn }] };

  // Arm wrestling (the hunters' fire, Hvitmark): best of three. Each round is an Arms test against the rival's grip.
  // Once a match you can stare them down (Intimidation): their grip loosens, or tightens if it fails.
  const AW = TAV.arm = { id: 'arm', inn: 'w_camp_fire', art: 'scene_arm_wrestling', stakes: [5, 10, 20], rival: { 5: 3, 10: 4, 20: 5 },
    rivals: ['Hrafn of the Long Spear', 'Ylva Bear-Arm', 'Snorri the Quiet', 'Kettil Frostbeard'], enough: 'Nobody here will wrestle you again today',
    stare: 3, bonus: { drakkin: 1 } };
  const armRound = win => S => { const g = S.game; if (win) g.you++; else g.them++;
    S.gameLine = win ? `With a grunt you bend ${g.rival}'s arm to the log. <b>${g.you}–${g.them}.</b>` : `${g.rival}'s arm is like a tree root. Your knuckles hit the log. <b>${g.you}–${g.them}.</b>`;
    S.gameNext = g.you >= 2 ? settle(S, true, `${g.rival} laughs and rubs their wrist. "Again some time." The hunters cheer and pay up.`)
      : g.them >= 2 ? settle(S, false, `${g.rival} raises both fists to the fire. The coins go round the circle to them.`) : 'w_arm_round'; };
  sc.w_arm = { art: AW.art, title: 'Arm Wrestling',
    text: S => `<p>A sawn log by the fire serves as a table. The hunters make room, and somebody is already taking bets.</p>
      <p><i>Best of three rounds, each an Arms test against your rival's grip. The higher the stake, the stronger the arm across from you.</i></p><p><i>Games here today: ${played(S)} of ${TAV.perDay}.</i></p>`,
    choices: [...stakeChoices(AW, 'w_arm_round', () => ({ you: 0, them: 0, grip: 0 })), { t: 'Not tonight', go: AW.inn }] };
  sc.w_arm_round = { art: AW.art, title: 'Arm Wrestling',
    text: S => { const g = S.game; if (!g) return ''; return `<p>${g.you + g.them ? `Round ${g.you + g.them + 1}. It is ${g.you}–${g.them}.` : `${g.rival} sits down across the log and holds out a hand.`}${g.grip < 0 ? ' Their grip feels unsure.' : g.grip > 0 ? ' They are angry now, and it shows in their grip.' : ''}</p><p><i>At stake: ${g.stake * 2} crowns.</i></p>`; },
    choices: [
      { t: 'Wrestle', show: S => !!S.game, repeat: true, get check() { const S = now(); return ['arms', S && S.game ? S.game.rivalSk + S.game.grip : 3]; }, bonus: S => AW.bonus[S.race] || 0,
        ok: { txt: S => S.gameLine, fx: armRound(true), go: S => S.gameNext }, fail: { txt: S => S.gameLine, fx: armRound(false), go: S => S.gameNext } },
      { t: 'Stare them down first', show: S => !!S.game && !S.game.stared, repeat: true, check: ['intimidation', AW.stare],
        ok: { txt: S => `${S.game.rival} looks away first. <b>Their grip is weaker for the rest of the match.</b>`, fx: S => { S.game.stared = 1; S.game.grip = -1; }, go: 'w_arm_round' },
        fail: { txt: S => `${S.game.rival} grins. "Is that all?" <b>Their grip is stronger for the rest of the match.</b>`, fx: S => { S.game.stared = 1; S.game.grip = 1; }, go: 'w_arm_round' } },
      { t: 'Back to the fire', show: S => !S.game, go: AW.inn }] };

  // The end of any of these games.
  const back = { eye: E, dice: DD, arm: AW };
  sc.w_game_end = { art: S => (back[(S.gameEnd || {}).id] || E).art, title: 'The Tally',
    text: S => { const e = S.gameEnd; if (!e) return '';
      return `<p>${e.line} <b>${e.back > e.stake ? `+${e.back - e.stake}` : e.back === e.stake ? '±0' : `−${e.stake}`} crowns.</b></p>`; },
    choices: [
      { t: 'Another game', badge: '@game', show: S => played(S) < TAV.perDay, go: S => 'w_' + (S.gameEnd || { id: 'eye' }).id },
      { t: 'Back to the bar', go: S => (back[(S.gameEnd || {}).id] || E).inn }] };

  const add = (id, choice) => { const s = sc[id]; s.choices.splice(s.choices.length - 1, 0, choice); };
  add(E.inn, { t: "Play Goblin's Eye at the back", go: 'w_eye' });
  add(DD.inn, { t: "Sit down at the Dragon's Dice table", go: 'w_dice' });
  add(AW.inn, { t: 'Arm-wrestle a hunter', go: 'w_arm' });
})();
