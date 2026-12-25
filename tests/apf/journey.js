// A final ending and access to the open world are distinct milestones.
// These measurements are deliberately unavailable to the decision policy.
function journey(run, initial) {
  const sandbox = run.options.start === 'world';
  const j = (run.journey = { sandbox, checkpoints: [], outcome: null });
  let last = initial;
  const days = [1, 5, 10, 25, 50, 100, 250, 500];
  function snapshot(s, step) {
    return {
      step,
      day: s.day,
      gold: s.gold,
      hp: s.hp,
      xp: s.xp,
      level: s.level,
      city: s.city,
      rep: s.rep,
      gear: s.gear,
      items: s.items,
      goods: s.goods,
      cart: s.cart,
      active: Object.keys(s.quests || {}).filter((k) => s.quests[k] === 'active'),
      deaths: s.stats?.deaths || 0,
    };
  }
  function observe(s, step) {
    if (s.cls && !j.hero) j.hero = { race: s.race, origin: s.bg, cls: s.cls, skills: s.skills, gold: s.gold };
    if (!sandbox && !j.end && !s.city) {
      if (s.outcome) j.outcome = s.outcome;
      if (s.passed || s.scene === 'chapter_end') {
        j.end = snapshot(s, step);
        j.outcome = s.passed || j.outcome;
        j.terminal = !!s.passed;
      }
    }
    if (!s.city) return;
    if (!j.arrival) {
      j.arrival = snapshot(s, step);
      if (!sandbox && !j.end)
        run.notes.push({ step, type: 'controle', text: 'Wereld bereikt zonder geregistreerd einde H1' });
    }
    const elapsed = s.day - j.arrival.day;
    if ((s.stats?.deals || 0) > (last.stats?.deals || 0)) {
      const deal = { step, elapsed, city: s.city, gold: s.gold - last.gold };
      j.firstTrade ??= deal;
      if (deal.gold > 0) {
        const profit = (s.stats?.tradeProfit || 0) - (last.stats?.tradeProfit || 0);
        j.firstSale ??= { ...deal, profit };
        if (profit > 0) j.firstProfitableSale ??= { ...deal, profit };
      }
    }
    while (days.length && elapsed + 1 >= days[0])
      j.checkpoints.push({ target: days.shift(), elapsed, ...snapshot(s, step) });
  }
  observe(initial, 0);
  return (s, step) => {
    observe(s, step);
    last = s;
    if (s.passed) return 'verhaaleinde';
    if (run.options.start === 'chapter1' && j.end) return 'hoofdstuk voltooid';
  };
}
module.exports = { journey };
