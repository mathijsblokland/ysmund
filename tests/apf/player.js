const profiles = {
  farmer: { combat: 10, trade: 8, craft: 8, noise: 4 },
  exploiter: { trade: 16, discover: 10, combat: 10, noise: 7 },
  newcomer: { story: 5, heal: 5, noise: 10 },
  explorer: { discover: 15, story: 7, noise: 5 },
  strategist: { trade: 12, heal: 6, combat: 5, noise: 3 },
  hasty: { advance: 16, combat: 10, noise: 2 },
  merchant: { trade: 22, discover: 5, noise: 4 },
  crafter: { craft: 22, discover: 6, noise: 5 },
};
function random(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
function classify({ id, label, nav, choice }) {
  if (/^(go|cnext|ckgo|flipcard|cont|repgo|lvok|toworld|rname|tipok)$/.test(id)) return 'advance';
  if (/^hAvatar$|^hMenu$/.test(id) || label === 'How this works' || id === 'cback') return 'menu';
  if (/^(TradeTrade|CraftCook|TravelTake|Visit[A-Z])/.test(label))
    return label.startsWith('Trade') ? 'trade' : label.startsWith('Craft') ? 'craft' : 'discover';
  if (/^One more /.test(label)) return 'quantity';
  if (/^(Buy|Sell)$/.test(label)) return 'tab';
  if (nav) return nav === 'story' ? 'return' : 'menu';
  if (/^(cback|iskip)$/.test(id) || /^(back|leave|close|cancel|skip|return)\b/i.test(label)) return 'return';
  if (/\b(heal|rest|sleep|recover|drink|eat)\b/i.test(label)) return 'heal';
  if (/\b(trade|market|sell|buy|merchant|cargo|shop)\b/i.test(label)) return 'trade';
  if (/\b(craft|recipes?|brew|forge|workshop|gather)\b/i.test(label)) return 'craft';
  if (/\b(explore|search|investigate|travel|map|visit|inspect|hunt|scout)\b/i.test(label)) return 'discover';
  if (/\b(fight|strike|attack|slash|hit|shoot)\b/i.test(label)) return 'combat';
  if (/^(continue|next|begin|start|confirm|accept|go on)\b/i.test(label)) return 'advance';
  return choice ? 'story' : 'other';
}
function player(persona, rng, config = {}) {
  const assess = require('./planner').planner(persona, config);
  const think = require('./deliberate').deliberate(persona);
  const temperament = require('./temperament').temperament(persona, config.seed);
  let observation, current, options;
  let plan = 'buy',
    marketTurns = 0,
    stuck = 0,
    lastCity = '',
    bought = 0,
    sold = 0;
  const cities = {
    ysmund: 'Ysmund',
    camp: 'Hvitmark Camp',
    saltmere: 'Saltmere',
    greyhold: 'Greyhold',
    ruin: 'The Drowned Spire',
  };
  const merchant = persona === 'merchant',
    craft = persona === 'crafter';
  const destinations = new Map();
  const affinity = {
    merchant: /^(Felari|Merchant's Child|Rogue|Raise Persuasion)/,
    farmer: /^(Frogfolk|Hunter|Ranger|Raise Survival)/,
    crafter: /^(Drakkin|Sailor|Alchemist|Raise Craft)/,
    exploiter: /^(Felari|Street Thief|Rogue|Raise Deceit)/,
    explorer: /^(Rimeborn|Hunter|Ranger|Raise Lore)/,
    strategist: /^(Rimeborn|Acolyte|Mage|Raise Arcana)/,
    hasty: /^(Human|Sailor|Fighter|Raise Arms)/,
  }[persona];
  let selected = false;

  const p = profiles[persona],
    counts = new Map(),
    failures = new Map();
  const yields = new Map();
  const recent = [];
  let peak = 0;
  return {
    choose(s, avoid) {
      peak = Math.max(peak, s.hp || 0);
      const weak = s.hp != null && s.hp < peak * 0.45;
      const has = (id) => s.actions.some((x) => x.id === id);
      const market = has('mktleave'),
        city = cities[(s.place || '').replace(/^w_/, '')];
      if (city && lastCity !== city) {
        lastCity = city;
        destinations.set(city, (destinations.get(city) || 0) + 1);
        if (plan === 'travel') plan = bought ? 'sell' : 'buy';
        marketTurns = 0;
      }
      if (!market) marketTurns = 0;
      if (market && ++marketTurns > 12) plan = 'travel';
      const creating = has('cnext');
      const goal = creating
        ? 'hero'
        : weak
          ? 'heal'
          : !s.world
            ? 'chapter1'
            : merchant
              ? plan
              : craft
                ? 'craft'
                : Object.keys(p)[0];
      const diversion = config.explore && rng() < 0.1 ? Math.floor(rng() * s.actions.length) : -1;
      const combat = s.actions.some((x) => /vs \d+ · \d+ damage/.test(x.label));
      const meaning = config.reference ? null : s.visible?.meaning;
      const traits = meaning && temperament(meaning);
      current = meaning && think(meaning, traits);
      options = meaning?.actions;
      // Reference keeps the original interface interpretation.
      if (meaning) {
        const ui = s.visible;
        ui.recipes = meaning.actions.flatMap((x, i) =>
          x?.type === 'recipe' && !x.selected && !/recipe book/i.test(x.label) ? [i] : [],
        );
        ui.offers = meaning.actions.map((x, i) => (x?.price != null && ui.offers[i] ? x : null));
      }
      observation = assess(s, { weak, combat, creating, peak });
      const restrict = meaning?.actions.some(Boolean);
      const ranked = s.actions
        .map((a, i) => {
          const key = [s.place, a.id === 'cnext' ? s.body.slice(0, 90) : a.id, a.label].join('|'),
            visits = counts.get(key) || 0;
          let score =
            ({ quantity: 14, tab: 1, advance: 32, menu: -14, return: -5, story: 10, combat: 8, other: 3 }[
              a.kind
            ] ?? 6) + (p[a.kind] || 0);
          if (weak) score += a.kind === 'heal' ? 50 : a.kind === 'combat' ? -20 : 0;
          if (persona === 'hasty') score += a.id === 'iskip' ? 45 : Math.max(0, 6 - i);
          if (a.id === 'rname' && s.named) score -= 60;
          if (a.choice) score += 7;
          if (a.nav === 'story' && !s.actions.some((x) => x.choice)) score += 10;
          if (a.id === 'mktleave') score += 12;
          if (creating) {
            if (!a.id) score = 4;
            if (a.id === 'cnext') score += selected ? 150 : -150;
            if (!selected && !a.id && affinity?.test(a.label) && rng() < 0.65) score += 16;
          }
          if (has('rname') && /^Raise /.test(a.label)) score += 70 + (affinity?.test(a.label) ? 18 : 0);
          if (a.id === 'toworld') score += 200;
          if (!s.world) {
            if (!creating && (a.kind === 'trade' || a.kind === 'craft')) score -= p[a.kind] || 0;
            if (/Set out for Greyhold|Begin the journey/i.test(a.label)) score += 35;
          }
          score += rng() * p.noise - Math.min(visits, 5) * 4 - 30 * (failures.get(key) || 0);
          const state = [
            s.place,
            observation.intent.phase,
            observation.intent.chapter,
            observation.intent.route,
            observation.intent.nights <= 2 && observation.intent.nights != null ? 'urgent' : 'normal',
            weak ? 'low' : 'ok',
            goal,
            a.id,
            a.label.replace(/\d+/g, '#'),
          ].join('|');
          const q = config.q?.[state];
          const learned = q ? Math.max(-12, Math.min(12, q.value * Math.min(1, q.n / 4))) : 0;
          score += learned + (creating ? 0 : config.weights?.[a.kind] || 0) + (diversion === i ? 45 : 0);
          if (a.nav && a.nav !== 'story') score -= 35;
          if (
            a.nav === 'story' &&
            stuck > 8 &&
            !s.actions.some((x) => x.choice || x.kind === 'advance' || x.id === 'mapgo')
          )
            score += 55;
          if (a.kind === 'return' && stuck > 10) score += 26;
          if (a.id === 'mapgo' && /^Travel/.test(a.label)) score += 100;
          if (Object.values(cities).includes(a.label) && a.label !== lastCity)
            score += 48 - Math.min(30, 8 * (destinations.get(a.label) || 0));
          if (a.id === 'crgo') score += 70;
          if (craft && /gather|collect|forage|search for|mine |harbour|salt flats/i.test(a.label))
            score += 23;
          if (a.kind === 'menu') score -= 30;
          if (a.id === 'crbook') score -= 40;
          if (a.id === 'crleave' && !has('crgo')) score += 34;
          if ((merchant || persona === 'explorer') && /^TravelTake/.test(a.label))
            score += merchant ? (plan === 'travel' ? 85 : -18) : 12;
          if (merchant && /^TradeTrade/.test(a.label) && plan !== 'travel') score += 65;
          if (merchant && market) {
            if (plan === 'travel') score += a.id === 'mktleave' ? 120 : -60;
            else if (a.id === 'mktok' && a.label.toLowerCase().startsWith(plan)) score += 95;
            else if (plan === 'sell' && /^Sell/.test(a.label) && !sold) score += visits ? 0 : 55;
            else if (plan === 'buy' && /^Buy$/.test(a.label) && sold) score += 68;
            else if (a.kind === 'quantity') score += 44;
            if (
              plan === 'buy' &&
              a.id === 'mktok' &&
              bought &&
              s.gold - Number(a.label.match(/\d+/)?.[0] || 0) < 4
            )
              score -= 150;
          }
          const returns = yields.get(key) || 0;
          if (persona === 'farmer' && returns > 0) score += Math.min(65, 20 + returns * 3);
          if (persona === 'exploiter') {
            if (/sell|buy|reward|claim|collect|repeat|again|wager|bet|trade|gather/i.test(a.label))
              score += 14;
            score += Math.min(38, returns * 2) + (visits === 0 ? 6 : 0);
          }
          // Use displayed odds and damage. Do not query deck order or future outcomes.
          if (combat && a.choice) {
            const match = a.label.match(/(\d+) vs (\d+) · (\d+) damage/);
            if (match)
              score += 25 + Math.max(-10, Math.min(16, (+match[1] - match[2]) * 6)) + Number(match[3]) * 2;
            if (weak && /healing|potion|draught/i.test(a.label)) score += 90;
          }
          if (!combat && !creating && !a.choice && !['advance', 'return'].includes(a.kind)) {
            const repeats = recent.filter((x) => x === key).length;
            if (repeats >= 3) score -= repeats * 28;
          }
          const reasoning = observation.rate(a, i, visits);
          if (q?.losses) {
            score -= Math.min(16, q.losses * 5);
            reasoning.why.push('eerdere nederlaag');
          }
          score += reasoning.value;
          if (meaning && !creating && !combat) {
            const [bonus, reason] = require('./visible').advice(meaning.actions[i], persona, visits);
            score += bonus;
            if (bonus) reasoning.why.push(reason);
          }
          if (avoid?.has(a.label)) score -= 250;
          const assessment = current?.rate(options[i]);
          if (assessment?.factors) {
            if (options[i].type === traits.preference) assessment.factors.preference = 2;
            if (traits.bored && visits > 0) assessment.factors.boredom = -4;
            assessment.bonus = Object.values(assessment.factors).reduce((a, b) => a + b, 0);
            score += assessment.bonus;
          }
          return {
            i,
            assessment,
            key,
            state,
            learned,
            score,
            visits,
            goal,
            intent: observation.intent,
            reasons: reasoning.why,
          };
        })
        .filter((x) => !restrict || meaning.actions[x.i])
        .sort((a, b) => b.score - a.score);
      return {
        ...ranked[0],
        perspective: current
          ? {
              plan: current.plan,
              traits,
              frustration: current.stalls,
              quit: traits.turn > 30 && current.stalls >= traits.patience && traits.bored,
            }
          : undefined,
        alternatives: ranked.map((x) => ({
          index: x.i,
          assessment: x.assessment,
          reasons: x.reasons,
          label: s.actions[x.i].label,
          kind: s.actions[x.i].kind,
          score: +x.score.toFixed(2),
          learned: +x.learned.toFixed(2),
          visits: x.visits,
        })),
      };
    },
    remember(key, unchanged, a, s, entry) {
      if (current) current.select(options[entry?.i]);
      if (a) observation?.record(a);
      if (a?.id === 'cnext') selected = false;
      else if (s?.actions?.some((x) => x.id === 'cnext') && a && !a.id) selected = true;

      stuck = entry && s.place === entry.place && entry.gold === s.gold && entry.hp === s.hp ? stuck + 1 : 0;
      if (merchant && entry) {
        if (a.id === 'mktok' && s.gold < entry.gold) {
          bought++;
          sold = 0;
          if (bought >= 2 || s.gold <= 8) plan = 'travel';
        }
        if (a.id === 'mktok' && s.gold > entry.gold) {
          sold++;
          bought = Math.max(0, bought - 1);
          if (!bought) plan = 'buy';
        }
        if (a.id === 'mktleave' && plan !== 'travel') plan = 'travel';
        if (a.label === 'Buy') sold = 0;
      }
      if (entry && s.gold >= entry.gold)
        yields.set(
          key,
          Math.max(0, (yields.get(key) || 0) * 0.8 + (s.gold - entry.gold) + Math.max(0, entry.reward || 0)),
        );
      if (s?.place !== entry?.place || entry?.gold !== s?.gold || entry?.hp !== s?.hp) recent.length = 0;
      else {
        recent.push(key);
        if (recent.length > 16) recent.shift();
      }
      counts.set(key, (counts.get(key) || 0) + 1);
      failures.set(key, unchanged ? (failures.get(key) || 0) + 1 : 0);
    },
  };
}
module.exports = { profiles, random, classify, player };
