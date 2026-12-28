// Making your peace: how you open a market that shut you out (reputation at or below TRADE.hostile).
// A puzzle, new every time: put five things in the right order, from four or five true hints. There is always exactly
// one order that fits, and every hint is needed. A wrong order costs half a day, and you can come back tomorrow, so a
// market is never closed for good. It pays nothing and gives no xp, and it opens the door only just: your prices stay
// bad until you trade or deliver your way up again. Your hero keeps the puzzle, so closing the game changes nothing.
(function () {
  const C = window.CHAPTERS.world, T = window.TRADE; if (!C || !T) return;
  const P = window.PEACE = {
    step: 2,          // reputation for one right order, never above the first step over `hostile`
    parts: 2,         // what a try costs: two parts of the day
    places: {
      ysmund: { hub: 'w_ysmund', also: 'w_ys_harbour', art: 'scene_harbour', t: 'Make your peace with the harbour', title: 'A Boat to Load', things: ['Rope', 'Salt', 'Cod', 'Lamp oil', 'Anchor'],
        ask: '"Want us to trade with you again?" An old docker points at an open boat. "Then load her. Bow to stern. Do it wrong and she rolls over in the first wave, and you can explain it to the crew."',
        ok: 'The boat settles on the water, level as a table. The docker walks around her twice, looking for something to complain about. "Hm," he says. Along the quay, people start talking to you again.',
        no: 'She leans. Then she leans further. The docker sighs and starts unloading. "Come back tomorrow. With your head on."' },
      greyhold: { hub: 'w_greyhold', art: 'scene_greyhold', t: 'Make your peace with the Guild', title: 'Five Wagons Down', things: ['Ore', 'Coal', 'Timber', 'Tools', 'Powder'],
        ask: '"The Guild forgets a debt when it sees good work," the yard boss says. Five wagons wait at the top of the steep track. "Couple them. Front to back. I will not tell you twice what happens if you get it wrong."',
        ok: 'The train rolls down as if it were on a string. At the bottom the yard boss puts a mark in her book, next to your name. "That one is paid," she says.',
        no: 'A coupling screams, and three men jump on the brakes. Nobody is hurt. Nobody is pleased, either. "Tomorrow," the yard boss says through her teeth.' },
      camp: { hub: 'w_camp', art: 'scene_hvitmark', t: 'Make your peace with the clans', title: 'Five Gifts for the Fire', things: ['Antler', 'Fur', 'Driftwood', 'Herbs', 'Stone'],
        ask: 'An old woman of the clan lays five things in the snow in front of you. "Who wants to sit with us again, feeds the fire," she says. "One gift from every winter you can remember, the oldest first. We all know the order. Now you."',
        ok: 'The flames go up, high and clear. The old woman says nothing. She moves over, and there is a place beside her.',
        no: 'The fire spits and goes low. Somebody laughs, and somebody else hushes them. "The fire will be here tomorrow," the old woman says. "So will we."' },
      saltmere: { hub: 'w_saltmere', art: 'scene_saltmere', t: 'Make your peace with the merchants', title: 'Order at the Exchange', things: ['Silk', 'Saffron', 'Glass', 'Wine', 'Pearls'],
        ask: 'The weigh-master of the Salt Exchange has five lots for the auction, five angry owners, and no patience left. "Put them in an order they can all live with," she says. "First to last. Then I will put in a word for you."',
        ok: 'She reads your list, and reads it again. Five owners find nothing to shout about. "Well," says the weigh-master, and crosses out a line on the board by the door. It was your name.',
        no: 'All five start shouting at once. The weigh-master takes the list from your hand and tears it in two. "Tomorrow," she says.' }
    }
  };
  const N = 5, pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ORDERS = (function perms(a) { return a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])); })([...Array(N).keys()]);
  // A hint is [kind, a, b]: things by number. An order is a list of things, first to last.
  const RULE = {
    before: (o, a, b) => o.indexOf(a) < o.indexOf(b),
    beside: (o, a, b) => Math.abs(o.indexOf(a) - o.indexOf(b)) === 1,
    apart: (o, a, b) => Math.abs(o.indexOf(a) - o.indexOf(b)) !== 1,
    between: (o, a, b) => Math.abs(o.indexOf(a) - o.indexOf(b)) === 2,
    end: (o, a) => o.indexOf(a) === 0 || o.indexOf(a) === N - 1
  };
  const SAY = {
    before: (a, b) => `<b>${a}</b> comes somewhere before <b>${b}</b>.`,
    beside: (a, b) => `<b>${a}</b> and <b>${b}</b> are side by side.`,
    apart: (a, b) => `<b>${a}</b> and <b>${b}</b> are not side by side.`,
    between: (a, b) => `Exactly one thing is between <b>${a}</b> and <b>${b}</b>.`,
    end: a => `<b>${a}</b> is first or last.`
  };
  const holds = (h, o) => RULE[h[0]](o, h[1], h[2]);
  P.fits = hints => ORDERS.filter(o => hints.every(h => holds(h, o)));
  P.make = () => {
    for (;;) {
      const right = pick(ORDERS), all = [];
      for (let a = 0; a < N; a++) { all.push(['end', a]); for (let b = 0; b < N; b++) if (a !== b) { all.push(['before', a, b]); if (a < b) all.push(['beside', a, b], ['apart', a, b], ['between', a, b]); } }
      let hints = []; for (const h of shuffle(all.filter(x => holds(x, right)))) { if (P.fits(hints).length === 1) break; hints.push(h); }
      for (const h of hints.slice()) { const less = hints.filter(x => x !== h); if (P.fits(less).length === 1) hints = less; }      // no hint too many
      if (hints.length >= 4 && hints.length <= 5 && new Set(hints.map(h => h[0])).size >= 3) return hints;
    }
  };

  const day = S => S.time.day;
  const start = S => { if (!S.peace || S.peace.place !== S.place || (S.peace.tried && S.peace.tried < day(S))) S.peace = { place: S.place, hints: P.make(), put: [] }; };
  const here = S => P.places[(S.peace || {}).place] || P.places[S.place] || P.places.ysmund;
  C.scenes.w_peace = {
    art: S => here(S).art, title: 'Making Peace', enter: start,
    text: S => `<p>${here(S).ask}</p>`,
    order: S => ({ title: here(S).title, things: here(S).things, put: S.peace.put, hints: S.peace.hints.map(([k, a, b]) => SAY[k](here(S).things[a], here(S).things[b])) }),
    choices: [
      { t: 'This is the order', repeat: true, badge: '@peace', need: S => S.peace.put.filter(x => x != null).length === N, needTxt: 'Place all five first', time: P.parts,
        txt: S => S.peace.right ? `${here(S).ok} <b>+${S.peace.won} ${window.LANG.en.ui.factions[T.markets[S.peace.place].faction]}.</b>${S.peace.open ? ' They will trade with you again, but not at a friend\'s price.' : ' It is a start. They want to see it again tomorrow.'}` : here(S).no,
        fx: S => { const p = S.peace, f = T.markets[p.place].faction, was = S.rep[f] || 0; p.right = P.fits(p.hints).some(o => o.every((x, i) => x === p.put[i])); p.tried = day(S);
          if (p.right) { S.rep[f] = Math.max(was, Math.min(was + P.step, T.hostile + 1)); p.won = S.rep[f] - was; p.open = S.rep[f] > T.hostile; } }, go: S => here(S).hub },
      { t: 'Leave it for now', go: S => here(S).hub }
    ]
  };
  // It stands right under the closed market, in every town, and in Ysmund also down at the harbour: that is who you make peace with.
  for (const place in P.places) { const p = P.places[place], L = C.scenes[p.hub].choices, i = L.findIndex(c => c.go === '@market');
    const way = { t: p.t, badge: '@peace', repeat: true, day: true, show: S => window.H.tradeClosed(S, place), need: S => !(S.peace && S.peace.place === place && S.peace.tried === day(S)), needTxt: 'Come back tomorrow', go: 'w_peace' };
    L.splice(i + 1, 0, way); if (p.also) C.scenes[p.also].choices.unshift(way); }
})();
