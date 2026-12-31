// The games at the inns: the rules. Numbers and rivals: data/tavern.js. Texts: data/story/open-world/places/inn-games.js.
// The stories ask the rules with words of their own (window.STORY_RULES): show: 'game.on', {game.rival}, price: 'game.stake';
// and they tell the rules what happens with do: 'bet low' (window.STORY_CODE). All those words stand below.
(function () {
  const TAV = window.TAVERN, D = TAV.drink, day = S => S.time ? S.time.day : 1, any = l => l[Math.floor(Math.random() * l.length)];

  // The evening you play in this inn: { day, n }. It is over when the day is, and a new one can start a week later.
  const evening = S => { const w = (S.tavern = S.tavern || {}).w = S.tavern.w || {}, e = w[S.place]; return e && day(S) < e.day + TAV.week ? e : null; };
  const played = S => { const e = evening(S); return !e ? 0 : e.day === day(S) ? e.n : TAV.games; };
  const count = S => { const e = evening(S); if (e) e.n++; else S.tavern.w[S.place] = { day: day(S), n: 1 }; };
  const open = S => played(S) < TAV.games;
  const stakeNow = S => TAV.stake * Math.pow(2, Math.min(played(S), TAV.games - 1));
  const stat = (S, k) => { S.stats = S.stats || {}; S.stats[k] = (S.stats[k] || 0) + 1; };
  TAV.played = played; TAV.stakeNow = stakeNow;

  // A card for a rival from a plain deck, or null for a miss. Do they reach the difficulty?
  const drawFor = sk => { const card = any(window.RULES.deck); return card === 'miss' ? null : card === 'x2' ? Math.max(sk * 2, sk + 2) : sk + parseInt(card, 10); };
  TAV.rivalCard = (sk, dc) => { const n = drawFor(sk); return n !== null && n >= dc; };
  TAV.rivalDrinks = (S, dc) => { const sk = S.drink.rivalSk, n = drawFor(sk); return n !== null && n >= Math.min(dc, sk + window.RULES.combat.reach); };   // with the same rule as yours: never above their skill +2

  // ---------- the drinking contest (S.drink while you play, S.drinkEnd after it) ----------
  const drinkNow = S => S.drink || S.drinkEnd || {}, drinkLevel = S => S && S.drink ? D.start + S.drink.round : D.start;
  // The end of a game, won or lost. Every game leaves you further gone: tipsy after the first, drunk after the
  // second, and after the third you have to find out whether you can still stand.
  const finish = (S, won) => {
    const d = S.drink, n = played(S);
    if (won) { S.gold += d.stake * 2; stat(S, 'drinkWins'); }
    stat(S, 'tavernGames');
    S.drinkEnd = { won, n, stake: d.stake, rival: d.rival };
    if (n === 1) H.addTimed(S, 'tipsy', 0); else { delete S.conditions.tipsy; H.addTimed(S, 'drunk', 1); }
    delete S.drink;
  };
  const mug = S => { S.drinks = (S.drinks || 0) + 1; S.drinkPulls = (S.drinkPulls || 0) + 1; };
  // How hazy your sight is, 0 to 9 (screen in the engine): a little more with every mug, and every game starts
  // where the last one ended, closer to the middle. Away from the table: what is left of the evening.
  TAV.haze = S => {
    if (!S) return 0; const c = S.conditions || {};
    if (S.drinkPulls != null && /^w_drink/.test(S.scene || '')) return Math.min(9, Math.max(0, played(S) - 1) * 3 + Math.min(3, S.drinkPulls));
    return c.drunk ? 4 : c.hungover ? 3 : c.tipsy ? 2 : 0;
  };

  // ---------- the other games (S.game while you play, S.gameEnd after it) ----------
  const G = S => S.game || S.gameEnd || {};
  // won: true, false or 'draw'; pay: what you get back in all (default: both stakes); how: a word for the text
  const settle = (S, won, how, pay) => { const g = S.game, back = won === 'draw' ? g.stake : won ? (pay != null ? pay : g.stake * 2) : 0;
    S.gold += back; stat(S, 'tavernGames'); if (won === true) stat(S, 'tavernWins');
    S.gameEnd = Object.assign({}, g, { won, how, back }); delete S.game; };
  const sit = (S, id, more) => { const st = stakeNow(S), T = TAV[id]; count(S); S.game = Object.assign({ id, stake: st, rival: any(T.rivals), rivalSk: T.rival[st] }, more); };

  // Goblin's Eye: most points wins; hit the eye twice for the jackpot.
  const thrown = (S, ring) => { const E = TAV.eye, g = S.game; g.thrown++; if (ring) { g.pts += E.rings[ring]; if (ring === 'eye') g.eyes++; }
    if (TAV.rivalCard(g.rivalSk, E.rivalAims)) g.rivalPts += E.rivalPoints;
    if (g.thrown < E.throws) return;
    const won = g.pts > g.rivalPts ? true : g.pts === g.rivalPts ? 'draw' : false, jack = won === true && g.eyes >= 2;
    settle(S, won, jack ? 'jackpot' : won === 'draw' ? 'draw' : won ? 'won' : 'lost', jack ? g.stake * E.jackpot : null); };

  // Dragon's Dice: what wins, by bet.
  const WINS = TAV.dice.wins = { low: (a, b) => a + b <= 6, high: (a, b) => a + b >= 8, seven: (a, b) => a + b === 7, doubles: (a, b) => a === b };
  const d6 = () => 1 + Math.floor(Math.random() * 6);
  const roll = S => { const DD = TAV.dice, g = S.game; g.b = d6(); const win = WINS[g.bet](g.a, g.b); g.pays = g.changed && DD.pays[g.bet] === 2 ? DD.changed : DD.pays[g.bet];
    settle(S, win, win ? 'won' : 'lost', win ? Math.floor(g.stake * g.pays) : null); };

  // Arm wrestling
  const armRound = (S, win) => { const g = S.game; if (win) g.you++; else g.them++; if (g.you >= TAV.arm.wins) settle(S, true, 'won'); else if (g.them >= TAV.arm.wins) settle(S, false, 'lost'); };

  // ---------- the words for the stories: what they can ask ----------
  Object.assign(window.STORY_RULES = window.STORY_RULES || {}, {
    game: {
      open: S => open(S), number: S => played(S) + 1, most: () => TAV.games, stake: S => stakeNow(S), closed_until: S => (evening(S) || { day: day(S) }).day + TAV.week,
      on: S => !!S.game, over: S => !!S.gameEnd, name: S => (S.gameEnd || {}).id, how: S => { const e = S.gameEnd || {}; return e.how || (e.won === 'draw' ? 'draw' : e.won ? 'won' : 'lost'); },   // (a hero saved on this page before 0.1.4 has no how)
      rival: S => G(S).rival, paid: S => G(S).stake, pot: S => G(S).stake * 2, gain: S => G(S).back - G(S).stake,       // what you put down · both stakes · what you won
      throw: S => G(S).thrown + 1, throws: () => TAV.eye.throws, points: S => G(S).pts, rival_points: S => G(S).rivalPts,
      throw_with: S => S && H.skill(S, 'stealth') > H.skill(S, 'arms') ? 'stealth' : 'arms',                               // your best of the two
      bet: S => G(S).bet, first_die: S => G(S).a, second_die: S => G(S).b, total: S => G(S).a + G(S).b, pays: S => G(S).pays, read: S => !!G(S).read, cheated_today: S => (S.tavern || {}).cheat === day(S),
      round: S => G(S).you + G(S).them + 1, you: S => G(S).you, them: S => G(S).them, grip: S => G(S).grip, stared: S => !!G(S).stared, grip_level: S => S && S.game ? S.game.rivalSk + S.game.grip : 3
    },
    drink: {
      on: S => !!S.drink, over: S => !!S.drinkEnd, level: drinkLevel, round: S => drinkNow(S).round, rival: S => drinkNow(S).rival, paid: S => drinkNow(S).stake, pot: S => drinkNow(S).stake * 2, mugs: S => S.drinks || 0,
      won: S => (S.drinkEnd || {}).won, games: S => (S.drinkEnd || {}).n, last: S => (S.drinkEnd || {}).n >= TAV.games, stood: S => !!(S.drinkEnd || {}).stood
    }
  });

  // ---------- what the stories can tell the rules ----------
  Object.assign(window.STORY_CODE, {
    // You put your stake down (the price of the choice has been paid) and sit down: 'sit-down drink', 'sit-down eye'...
    'sit-down': (S, id) => {
      if (id !== 'drink') return sit(S, id, id === 'eye' ? { thrown: 0, pts: 0, rivalPts: 0, eyes: 0 } : id === 'arm' ? { you: 0, them: 0, grip: 0 } : {});
      const st = stakeNow(S); count(S); S.drink = { stake: st, rival: any(D.rivals), rivalSk: D.rival[st], round: 0 }; if (played(S) === 1) S.drinks = 0; S.drinkPulls = 0; },
    'empty-the-mug': S => { mug(S); const dc = drinkLevel(S); S.drink.round++; if (!TAV.rivalDrinks(S, dc)) finish(S, true); },
    'put-the-mug-down': S => { mug(S); S.drink.round++; finish(S, false); },
    'give-up': S => finish(S, false),
    'stand-up': S => { S.drinkEnd.stood = 1; },
    'leave-the-table': S => { S.drinkPulls = null; },      // the haze of the table goes; what you drank stays
    'black-out': S => { S.drinkEnd.stood = 1; delete S.conditions.drunk; if (S.time) { if (S.time.phase > 0) H.untilMorning(S); else H.passTime(S, 4); } H.addTimed(S, 'hungover', 1); },
    'hit': (S, ring) => thrown(S, ring), 'miss': S => thrown(S, null),
    'bet': (S, k) => { S.game.bet = k; S.game.a = d6(); },
    'change': (S, k) => { S.game.changed = k !== S.game.bet; S.game.bet = k; roll(S); },
    'read-the-spin': S => { S.game.read = true; }, 'roll': roll,
    'loaded-die': S => { S.tavern.cheat = day(S); settle(S, true, 'cheated', S.game.stake * TAV.dice.cheatPays); },
    'caught-cheating': S => { evening(S).n = TAV.games; settle(S, false, 'caught'); },
    'arm': (S, who) => armRound(S, who === 'won'),
    'stare': (S, how) => { S.game.stared = 1; S.game.grip = how === 'won' ? -1 : 1; }
  });
})();
