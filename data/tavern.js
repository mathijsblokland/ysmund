// Games at the inns: a gamble now and then, played with your Fate Deck.
// The drinking contest at the Frozen Kettle (Ysmund), Goblin's Eye (Greyhold), Dragon's Dice (Saltmere) and arm
// wrestling (Hvitmark). Every inn gives you one evening a week: up to `games` games on one day, and the stake
// doubles every game (5, 10, 20), against a better rival each time. After that the table is closed to you until
// `week` days after that day. No xp, like any repeat choice. So it is a gamble, never a way to earn a living.
(function () {
  const C = window.CHAPTERS.world; if (!C) return;
  const TAV = window.TAVERN = {
    games: 3, week: 7, stake: 5,
    drink: {
      inn: 'w_ys_kettle', art: 'scene_drinking_contest',
      rival: { 5: 1, 10: 2, 20: 3 },             // the Survival of the one who takes you on, by stake
      rivals: ['Big Sigrun', 'Old Harald', 'Tor the Cooper', 'Ragna Two-Mugs', 'Einar the Net-Mender'],
      start: 1,                                   // the first round's difficulty; every round is 1 harder
      stand: 4,                                   // after the last game: a Survival test this hard to stay on your feet
      bonus: { rimeborn: 1 }                      // the Rimeborn are raised on cloudberry spirit
    }
  };
  const D = TAV.drink;
  const day = S => S.time ? S.time.day : 1;
  // The evening you play in this inn: { day, n }. It is over when the day is, and a new one can start a week later.
  const evening = S => { const w = (S.tavern = S.tavern || {}).w = S.tavern.w || {}, e = w[S.place]; return e && day(S) < e.day + TAV.week ? e : null; };
  const played = S => { const e = evening(S); return !e ? 0 : e.day === day(S) ? e.n : TAV.games; };
  const count = S => { const e = evening(S); if (e) e.n++; else S.tavern.w[S.place] = { day: day(S), n: 1 }; };
  const closeTable = S => { evening(S).n = TAV.games; };
  const open = S => played(S) < TAV.games;
  const stakeNow = S => TAV.stake * Math.pow(2, Math.min(played(S), TAV.games - 1));
  const houseRules = S => open(S) ? `Game ${played(S) + 1} of ${TAV.games} today. The stake doubles every game, and so does your rival's grin. After today the table is closed to you for a week.`
    : `The table is closed to you until day ${evening(S).day + TAV.week}.`;
  const again = go => ({ t: S => `Double the stake (${stakeNow(S)} crowns)`, badge: '@game', show: S => open(S), repeat: true, need: S => S.gold >= stakeNow(S), needTxt: S => `Needs ${stakeNow(S)} crowns`, go });
  const stat = (S, k) => { S.stats = S.stats || {}; S.stats[k] = (S.stats[k] || 0) + 1; };
  TAV.played = played; TAV.stakeNow = stakeNow;

  // The rival drinks too: a card from a plain deck, with the same rule as yours (never above their skill +2).
  TAV.rivalDrinks = (S, dc) => {
    const deck = window.RULES.deck, card = deck[Math.floor(Math.random() * deck.length)], sk = S.drink.rivalSk;
    const total = card === 'miss' ? null : card === 'x2' ? Math.max(sk * 2, sk + 2) : sk + parseInt(card, 10);
    return total !== null && total >= Math.min(dc, sk + window.RULES.combat.reach);
  };
  const dcNow = S => D.start + S.drink.round;
  const drunkWords = n => ['sober', 'warm in the face', 'tipsy', 'drunk', 'seeing two of everything'][Math.min(n, 4)];

  // The end of a game, won or lost. Every game leaves you further gone: tipsy after the first, drunk after the
  // second, and after the third you have to find out whether you can still stand (w_drink_stand).
  const finish = (S, won) => {
    const d = S.drink, n = played(S);
    if (won) { S.gold += d.stake * 2; stat(S, 'drinkWins'); }
    stat(S, 'tavernGames');
    S.drinkEnd = { won, n, stake: d.stake, rival: d.rival };
    if (n === 1) H.addTimed(S, 'tipsy', 0); else { delete S.conditions.tipsy; H.addTimed(S, 'drunk', 1); }
    delete S.drink;
  };
  // How hazy your sight is, 0 to 9 (screen in the engine): a little more with every mug, and every game starts
  // where the last one ended, closer to the middle. Away from the table: what is left of the evening.
  TAV.haze = S => {
    if (!S) return 0; const c = S.conditions || {};
    if (S.drinkPulls != null && /^w_drink/.test(S.scene || '')) return Math.min(9, Math.max(0, played(S) - 1) * 3 + Math.min(3, S.drinkPulls));
    return c.drunk ? 4 : c.hungover ? 3 : c.tipsy ? 2 : 0;
  };

  const sc = C.scenes;
  sc.w_drink = { art: D.art, title: 'A Drinking Contest',
    text: S => `<p>Greta bangs a jug of cloudberry ale on the long table. "House rules. A mug each, round after round, and the first one who cannot finish pays." Somebody has already started a tally on the wall.</p>
      <p><i>Each round is a Survival test, and each round is harder than the last. Win and you take both stakes. Every game leaves you further gone, whoever wins; nobody has ever walked away from a third one in a straight line.</i></p>
      <p><i>${houseRules(S)}</i></p>`,
    choices: [
      { t: S => `Put down ${stakeNow(S)} crowns`, repeat: true, need: S => open(S) && S.gold >= stakeNow(S),
        needTxt: S => open(S) ? `Needs ${stakeNow(S)} crowns` : 'Greta has seen enough of you for this week',
        fx: S => { const st = stakeNow(S); S.gold -= st; count(S); const r = D.rivals[Math.floor(Math.random() * D.rivals.length)];
          S.drink = { stake: st, rival: r, rivalSk: D.rival[st], round: 0 }; if (played(S) === 1) S.drinks = 0; S.drinkPulls = 0; }, go: 'w_drink_round' },
      { t: 'Not tonight', go: D.inn }
    ] };

  sc.w_drink_round = { art: D.art, title: 'The Contest',
    text: S => { const d = S.drink; if (!d) return '';
      const you = S.drinks ? `You are ${drunkWords(S.drinks)}.` : 'The first mugs come foaming across the table.';
      const them = d.round ? ` ${d.rival} wipes their mouth and grins at you.` : ` Across from you sits ${d.rival}, who has done this before.`;
      return `<p>${you}${them}</p><p><i>At stake: ${d.stake * 2} crowns.</i></p>`; },
    // The test grows every round: a getter, read when the choice is shown and when it is played (the game's state, through window.__ysmund).
    choices: [
        { t: 'Drink', show: S => !!S.drink, repeat: true, get check() { const S = window.__ysmund && window.__ysmund.S; return ['survival', S && S.drink ? dcNow(S) : D.start]; }, bonus: S => D.bonus[S.race] || 0,
          ok: { txt: S => S.drinkLine, fx: S => { S.drinks = (S.drinks || 0) + 1; S.drinkPulls = (S.drinkPulls || 0) + 1; const dc = dcNow(S); S.drink.round++;
              if (TAV.rivalDrinks(S, dc)) { S.drinkLine = `Down in one. ${S.drink.rival} drinks theirs too, and slams the mug down.`; S.drinkNext = 'w_drink_round'; }
              else { S.drinkLine = `Down in one. ${S.drink.rival} lifts the mug, stops halfway, and pushes it away. The room roars.`; finish(S, true); S.drinkNext = 'w_drink_end'; } },
            go: S => S.drinkNext },
          fail: { txt: S => S.drinkLine, fx: S => { S.drinks = (S.drinks || 0) + 1; S.drinkPulls = (S.drinkPulls || 0) + 1;
              S.drinkLine = 'Halfway down the mug, your stomach says no. You put it down. The room roars, but not for you.';
              S.drink.round++; finish(S, false); },
            go: 'w_drink_end' } },
        { t: 'Give up while you can still stand', show: S => !!S.drink && S.drink.round > 0, fx: S => finish(S, false), go: 'w_drink_end' },
        { t: 'Back to the bar', show: S => !S.drink, go: D.inn }
      ] };

  // You blacked out: the screen goes black, a picture fills the whole page, and you wake up in the morning.
  sc.w_drink_out = { art: D.art, title: 'Darkness', dark: 'scene_blackout',
    text: () => `<p>…</p>`,
    choices: [{ t: 'Wake up', go: 'w_drink_morning' }] };
  sc.w_drink_morning = { art: 'scene_frozen_kettle', title: 'The Morning After', enter: S => { S.drinkPulls = null; },
    text: S => `<p>You wake up on a bench by the cold hearth with somebody's coat over you. Greta puts a cup of something black and bitter in front of you. "${S.drinks} mugs," she says. "People will talk about it. Not kindly." <b>Hangover, today and tomorrow: −1 on every check.</b></p>`,
    choices: [{ t: 'Get up, slowly', go: D.inn }] };

  sc.w_drink_end = { art: D.art, title: 'The Tally',
    text: S => { const e = S.drinkEnd; if (!e) return '';
      const head = e.won ? `${e.rival} raises a shaky hand in defeat. The table cheers and the coins slide your way. <b>+${e.stake * 2} crowns.</b>`
        : `${e.rival} collects the coins and buys the next round with them. <b>−${e.stake} crowns.</b>`;
      return `<p>${head}</p><p>${e.n === 1 ? 'The lamps have soft edges. <b>You are tipsy.</b>' : e.n === 2 ? 'There are two of Greta, and both of them are looking at you. <b>You are drunk: −1 on every check, until tomorrow evening.</b>' : 'That was the last one. The room is turning, slowly, like a ship at anchor. Now you only have to stand up.'}</p>`; },
    choices: [
      again('w_drink'),
      { t: 'Try to stand up', show: S => (S.drinkEnd || {}).n >= TAV.games && !S.drinkEnd.stood, repeat: true, check: ['survival', D.stand], bonus: S => D.bonus[S.race] || 0,
        ok: { txt: 'You get up. The floor argues, but you win. Greta watches you walk to the bar in something that is nearly a line. <b>You stay awake, but you will be drunk for two days: −1 on every check.</b>', fx: S => { S.drinkEnd.stood = 1; S.drinkPulls = null; H.addTimed(S, 'drunk', 2); }, go: D.inn },
        fail: { txt: 'The table tilts. The floor comes up to meet you, quite gently.', fx: S => { S.drinkEnd.stood = 1; delete S.conditions.drunk;
          if (S.time) { if (S.time.phase > 0) H.untilMorning(S); else H.passTime(S, 4); } H.addTimed(S, 'hungover', 1); }, go: 'w_drink_out' } },
      { t: 'Back to the bar', show: S => !S.drinkEnd || S.drinkEnd.n < TAV.games || !!S.drinkEnd.stood, fx: S => { S.drinkPulls = null; }, go: D.inn }
    ] };

  // At the Frozen Kettle, before "leave".
  const inn = sc[D.inn];
  inn.choices.splice(inn.choices.length - 1, 0, { t: 'Join the drinking contest', go: 'w_drink' });

  // ---------------- the other games ----------------
  // Shared: the game's state lives in S.game ({ id, stake, ... }); the result in S.gameEnd.
  const now = () => window.__ysmund && window.__ysmund.S;
  const stakeChoice = (G, next, setup) => ({ t: S => `Put down ${stakeNow(S)} crowns`, repeat: true,
    need: S => open(S) && S.gold >= stakeNow(S),
    needTxt: S => open(S) ? `Needs ${stakeNow(S)} crowns` : G.enough,
    fx: S => { const st = stakeNow(S); S.gold -= st; count(S); S.game = Object.assign({ id: G.id, stake: st, rival: G.rivals[Math.floor(Math.random() * G.rivals.length)], rivalSk: G.rival[st] }, setup ? setup(S, st) : {}); },
    go: next });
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
  const E = TAV.eye = { id: 'eye', inn: 'w_gh_inn', art: 'scene_goblins_eye', rival: { 5: 2, 10: 3, 20: 4 },   // the rival's skill; they aim at the inner ring
    rivals: ['Hagga Stonehand', 'Brakk the Lamp-Boy', 'Old Mother Coal', 'Torvi Two-Knives'], enough: 'The board is taken for the rest of the week',
    rings: [['outer ring', 3, 1], ['inner ring', 5, 2], ["goblin's eye", 7, 4]], throws: 3, jackpot: 3, bonus: { ranger: 1 } };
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
      <p><i>Each throw is a test with your best of Arms and Stealth. The outer ring is worth 1, the inner ring 2, the eye 4. Most points wins both stakes; hit the eye twice and win three times your stake.</i></p><p><i>${houseRules(S)}</i></p>`,
    choices: [stakeChoice(E, 'w_eye_throw', () => ({ thrown: 0, pts: 0, rivalPts: 0, eyes: 0 })), { t: 'Not tonight', go: E.inn }] };
  sc.w_eye_throw = { art: E.art, title: "Goblin's Eye",
    text: S => { const g = S.game; if (!g) return ''; return `<p>Throw ${g.thrown + 1} of ${E.throws}. ${g.thrown ? `You have ${g.pts}, ${g.rival} has ${g.rivalPts}.` : `${g.rival} spits on their hands and nods at you.`}</p><p><i>At stake: ${g.stake * 2} crowns.</i></p>`; },
    choices: [
      ...E.rings.map(ring => ({ t: `Aim for the ${ring[0]} (worth ${ring[2]})`, show: S => !!S.game, repeat: true, noReach: ring[2] === 4,
        get check() { const S = now(); return [S ? eyeSkill(S) : 'arms', ring[1]]; }, bonus: S => E.bonus[S.cls] || 0,
        ok: { txt: S => S.gameLine, fx: throwAt(ring, true), go: S => S.gameNext }, fail: { txt: S => S.gameLine, fx: throwAt(ring, false), go: S => S.gameNext } })),
      { t: 'Back to the bar', show: S => !S.game, go: E.inn }] };

  // Dragon's Dice (the Striped Sail, Saltmere): two dice. Bet on low (2-6), high (8-12), seven or doubles. After the
  // first die lands, a Lore test lets you change your bet, but a changed bet on low or high only pays half as much
  // again: knowing the first die is worth a lot, and the house knows it. Or use a loaded die, once an evening: a
  // Deceit test that wins outright and pays double, but if they catch you, you lose your stake, the Merchants think
  // less of you and the table is closed for the week.
  const DD = TAV.dice = { id: 'dice', inn: 'w_sm_tavern', art: 'scene_dragons_dice', rival: {}, rivals: ['the Felari dealer'],
    enough: 'The dealer has closed the table for you this week',
    bets: { low: ['Low (2 to 6)', 2, (a, b) => a + b <= 6], high: ['High (8 to 12)', 2, (a, b) => a + b >= 8], seven: ['Exactly seven', 4, (a, b) => a + b === 7], doubles: ['Doubles', 5, (a, b) => a === b] },
    lore: 3, changed: 1.5, cheat: 4, cheatPays: 2, caughtRep: -1 };
  const d6 = () => 1 + Math.floor(Math.random() * 6);
  const rollEnd = S => { const g = S.game, b = DD.bets[g.bet]; g.b = d6(); const win = b[2](g.a, g.b), pays = g.changed && b[1] === 2 ? DD.changed : b[1];
    // Say the total and the bet, so a loss is clear: 5 and 5 make 10, which is not low (it is doubles, but that was not the bet).
    return settle(S, win, `The dice show <b>${g.a} and ${g.b}</b>: ${g.a + g.b}. ${win ? `${b[0]}: you win! The dealer pays ${pays} times your stake.` : `You bet on ${b[0].toLowerCase()}. The dealer sweeps your coins away with a smile.`}`, win ? Math.floor(g.stake * pays) : null); };
  sc.w_dice = { art: DD.art, title: "Dragon's Dice",
    text: S => `<p>A Felari dealer rolls two bone dice across a table worn smooth by elbows. "Low, high, seven or doubles," she purrs. "Low and high pay double. Seven pays four times. Doubles, five."</p>
      <p><i>After the first die lands you may try to read the second (Lore) and change your bet. A changed bet on low or high pays one and a half times, not double. A loaded die (Deceit) wins for sure and pays double, once an evening, if nobody sees.</i></p><p><i>${houseRules(S)}</i></p>`,
    choices: [stakeChoice(DD, 'w_dice_bet'), { t: 'Not tonight', go: DD.inn }] };
  sc.w_dice_bet = { art: DD.art, title: "Dragon's Dice",
    text: S => S.game ? `<p>Your ${S.game.stake} crowns lie on the table. "Your bet?"</p>` : '',
    choices: [
      ...Object.keys(DD.bets).map(k => ({ t: `Bet on ${DD.bets[k][0].toLowerCase()}`, show: S => !!S.game, fx: S => { S.game.bet = k; S.game.a = d6(); }, go: 'w_dice_first' })),
      { t: 'Swap in a loaded die', show: S => !!S.game && S.tavern.cheat !== day(S), repeat: true, check: ['deceit', DD.cheat],
        ok: { txt: 'Your hand passes over the table. Nobody blinks. The dice come up seven, of course.', fx: S => { S.tavern.cheat = day(S); S.gameNext = settle(S, true, 'A seven, as promised. The dealer pays double and looks at you for a long moment. Better not try that again tonight.', S.game.stake * DD.cheatPays); }, go: S => S.gameNext },
        fail: { txt: 'The dealer catches your wrist. "Not at my table." <b>Your stake is gone, and Saltmere will hear of it.</b>', fx: S => { const f = 'merchants'; S.rep[f] = (S.rep[f] || 0) + DD.caughtRep; closeTable(S); S.gameNext = settle(S, false, 'Thrown out of the game for the week.'); }, go: S => S.gameNext } },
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
    choices: [...Object.keys(DD.bets).map(k => ({ t: `Change to ${DD.bets[k][0].toLowerCase()}`, show: S => !!S.game, fx: S => { S.game.changed = k !== S.game.bet; S.game.bet = k; S.gameNext = rollEnd(S); }, go: S => S.gameNext })),
      { t: 'Back to the bar', show: S => !S.game, go: DD.inn }] };

  // Arm wrestling (the hunters' fire, Hvitmark): best of three. Each round is an Arms test against the rival's grip.
  // Once a match you can stare them down (Intimidation): their grip loosens, or tightens if it fails.
  const AW = TAV.arm = { id: 'arm', inn: 'w_camp_fire', art: 'scene_arm_wrestling', rival: { 5: 3, 10: 4, 20: 5 },
    rivals: ['Hrafn of the Long Spear', 'Ylva Bear-Arm', 'Snorri the Quiet', 'Kettil Frostbeard'], enough: 'Nobody here will wrestle you again this week',
    stare: 3, bonus: { drakkin: 1 } };
  const armRound = win => S => { const g = S.game; if (win) g.you++; else g.them++;
    S.gameLine = win ? `With a grunt you bend ${g.rival}'s arm to the log. <b>${g.you}–${g.them}.</b>` : `${g.rival}'s arm is like a tree root. Your knuckles hit the log. <b>${g.you}–${g.them}.</b>`;
    S.gameNext = g.you >= 2 ? settle(S, true, `${g.rival} laughs and rubs their wrist. "Again some time." The hunters cheer and pay up.`)
      : g.them >= 2 ? settle(S, false, `${g.rival} raises both fists to the fire. The coins go round the circle to them.`) : 'w_arm_round'; };
  sc.w_arm = { art: AW.art, title: 'Arm Wrestling',
    text: S => `<p>A sawn log by the fire serves as a table. The hunters make room, and somebody is already taking bets.</p>
      <p><i>Best of three rounds, each an Arms test against your rival's grip. The higher the stake, the stronger the arm across from you.</i></p><p><i>${houseRules(S)}</i></p>`,
    choices: [stakeChoice(AW, 'w_arm_round', () => ({ you: 0, them: 0, grip: 0 })), { t: 'Not tonight', go: AW.inn }] };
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
      again(S => 'w_' + S.gameEnd.id),
      { t: 'Back to the bar', go: S => back[S.gameEnd.id].inn }] };

  const add = (id, choice) => { const s = sc[id]; s.choices.splice(s.choices.length - 1, 0, choice); };
  add(E.inn, { t: "Play Goblin's Eye at the back", go: 'w_eye' });
  add(DD.inn, { t: "Sit down at the Dragon's Dice table", go: 'w_dice' });
  add(AW.inn, { t: 'Arm-wrestle a hunter', go: 'w_arm' });
})();
