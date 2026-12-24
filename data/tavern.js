// Games at the inns: a little money on the side, played with your Fate Deck.
// The drinking contest at the Frozen Kettle (Ysmund): one Survival test a round, each round 1 harder. The first
// one who fails loses. Every drink blurs the edge of your screen a little more; lose after many drinks and you
// black out, and wake up in the morning with a hangover. No xp (like any repeat choice), at most `perDay` games
// in one inn on one day, so it never takes the place of trade.
(function () {
  const C = window.CHAPTERS.world; if (!C) return;
  const TAV = window.TAVERN = {
    perDay: 3,
    drink: {
      inn: 'w_ys_kettle', art: 'scene_drinking_contest',
      stakes: [5, 15, 30],                       // what you put in; the winner takes both
      rival: { 5: 1, 15: 2, 30: 3 },             // the Survival of the one who takes you on, by stake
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
      { t: 'Another game', show: S => played(S) < TAV.perDay, fx: S => { S.drinks = 0; }, go: 'w_drink' },
      { t: 'Back to the bar', fx: S => { S.drinks = 0; }, go: D.inn }
    ] };

  // At the Frozen Kettle, before "leave".
  const inn = sc[D.inn];
  inn.choices.splice(inn.choices.length - 1, 0, { t: 'Join the drinking contest', go: 'w_drink' });
})();
