const { notebook, overlap } = require('./notebook');
function deliberate(persona) {
  const observe = notebook(),
    failures = new Map(),
    parked = new Map();
  let cargo,
    previous,
    stalls = 0;
  return function think(screen, traits = { read: true, risk: 0, span: 80, curiosity: 0 }) {
    const k = observe(screen, traits.span, traits.read);
    const signature = JSON.stringify([
      k.place,
      k.cash,
      k.day,
      k.remaining,
      k.objective,
      screen.actions.map((a) => a?.label),
      screen.ingredients,
      screen.facts?.prose,
    ]);
    if (previous) {
      if (previous.cash != null && k.cash != null) {
        if (previous.expect === 'spend' && k.cash < previous.cash && previous.city) cargo = previous.city;
        if (previous.expect === 'gain' && k.cash > previous.cash) cargo = undefined;
      }
      const failed = previous.signature === signature;
      stalls = failed ? stalls + 1 : Math.max(0, stalls - 1);
      const count = failed ? (failures.get(previous.key) || 0) + 1 : 0;
      failures.set(previous.key, count);
      if (count >= 2) parked.set(previous.target, k.step + 5);
      previous = undefined;
    }
    const urgent = k.remaining != null && k.remaining <= 2;
    const optional =
      persona === 'merchant'
        ? 'trade'
        : persona === 'crafter'
          ? 'craft'
          : persona === 'explorer'
            ? 'explore'
            : 'quest';
    const target = urgent ? 'quest' : optional;
    const paused = parked.get(target) >= k.step;
    const aim = paused ? 'explore' : target;
    let steps =
      aim === 'craft'
        ? k.missing.length
          ? ['source', 'station', 'make']
          : ['station', 'recipe', 'make']
        : aim === 'trade'
          ? ['quote', 'travel', 'sell']
          : aim === 'quest'
            ? ['clue', 'choice']
            : ['discover'];
    const has = (type) => screen.actions.some((a) => a?.type === type);
    if (aim === 'craft') {
      if (has('resolve')) steps = ['resolve'];
      else if (has('make')) steps = ['make', 'resolve'];
      else if (!k.missing.length && has('recipe')) steps = ['recipe', 'make'];
    }
    if (aim === 'trade' && cargo) steps = k.place === cargo ? ['travel', 'sell'] : ['sell'];
    if (aim === 'quest' && screen.actions.some((a) => a?.match)) steps = ['choice'];
    const plan = {
      cargoFrom: cargo,
      aim,
      steps,
      urgent,
      paused,
      objective: k.objective,
      remaining: k.remaining,
      missing: k.missing.map((m) => m.name),
      place: k.place,
      cash: k.cash,
      day: k.day,
    };
    function rate(a) {
      if (!a) return { bonus: 0 };
      const key = k.place + '|' + a.label;
      const factors = {},
        evidence = [];
      const cost = Number(a.label.match(/(\d+) (?:nights?|days?)\b/i)?.[1] || 0);
      const stage = steps[0];
      if (
        (stage === 'travel' && /^(travel|leave market)/i.test(a.label)) ||
        (stage === 'sell' && /^sell/i.test(a.label)) ||
        (stage === 'source' && a.type === 'supplies') ||
        (stage === 'discover' && /explore|visit|search/i.test(a.label)) ||
        (stage === 'recipe' && a.ready && !a.selected) ||
        (['resolve', 'make'].includes(stage) && stage === a.type)
      )
        factors.next = 5;
      if (aim === 'quest' && traits.read) {
        const lock = k.notes.find(
          (n) =>
            n.kind === 'locked' &&
            n.step < k.step &&
            overlap(n.text, k.objective) &&
            overlap(n.text, a.label),
        );
        if (lock) {
          factors.unlock = 3;
          evidence.push(lock);
        }
      }
      if (cost && k.remaining != null)
        factors.time = cost > k.remaining ? -18 : -Math.min(8, cost * (urgent ? 4 : 1));
      if ((failures.get(key) || 0) > 0) factors.retry = -12;
      if (aim === 'quest' && a.match && traits.read) factors.quest = urgent ? 12 : 4;
      if (aim === 'craft' && a.material && k.missing.length) factors.source = 10;
      if (aim === 'craft' && a.ready && !a.selected) factors.ready = 5;
      if (aim === 'trade' && a.margin != null) factors.margin = Math.max(-8, Math.min(8, a.margin));
      if (a.price != null && screen.facts?.side === 'Buy' && k.cash != null && a.price > k.cash)
        factors.budget = -15;
      if (a.type === 'combat') factors.risk = traits.risk;
      if (a.type === 'choice' && !a.match && !urgent) factors.detour = traits.curiosity;
      if (traits.read)
        for (const n of k.notes) {
          if (n.step === k.step) continue;
          if (aim === 'quest' && n.quest === k.objective && n.quest && overlap(n.text, a.label)) {
            factors.clue = 5;
            evidence.push(n);
          }
          if (n.place && a.label.toLowerCase().includes(n.place.toLowerCase())) {
            if (
              aim === 'craft' &&
              n.kind === 'source' &&
              k.missing.some((m) => overlap(m.name, n.item || n.text))
            ) {
              factors.route = 8;
              evidence.push(n);
            }
            if (aim === 'trade' && n.kind === 'facility' && /market|trade/i.test(n.text)) {
              factors.market = 3;
              evidence.push(n);
            }
          }
          if (
            aim === 'trade' &&
            a.price != null &&
            n.kind === 'price' &&
            n.item === a.label &&
            n.side === 'Sell' &&
            screen.facts?.side === 'Buy' &&
            n.place !== k.place &&
            n.price > a.price
          ) {
            factors.arbitrage = 5;
            evidence.push(n);
          }
        }
      const expect =
        a.type === 'journal'
          ? 'journal'
          : a.type === 'station'
            ? 'workshop'
            : /^(sell|buy)\b.+\d/i.test(a.label) && k.cash != null
              ? /^sell/i.test(a.label)
                ? 'gain'
                : 'spend'
              : cost
                ? 'time'
                : a.type === 'unknown'
                  ? null
                  : 'change';
      return {
        bonus: Object.values(factors).reduce((a, b) => a + b, 0),
        factors,
        evidence: evidence.slice(-2),
        expect,
        type: a.type,
      };
    }
    return {
      plan,
      rate,
      stalls,
      select(a) {
        if (a)
          previous = {
            cash: k.cash,
            city: screen.facts?.city,
            expect: rate(a).expect,
            signature,
            key: k.place + '|' + a.label,
            target: aim,
          };
      },
    };
  };
}
module.exports = { deliberate };
