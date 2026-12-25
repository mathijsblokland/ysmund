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
  const p = profiles[persona],
    counts = new Map(),
    failures = new Map();
  const yields = new Map();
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
      const goal = weak ? 'heal' : merchant ? plan : craft ? 'craft' : Object.keys(p)[0];
      const diversion = config.explore && rng() < 0.1 ? Math.floor(rng() * s.actions.length) : -1;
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
          if (a.id === 'cnext' && !visits && rng() < 0.55) score -= 32;
          score += rng() * p.noise - Math.min(visits, 5) * 4 - 30 * (failures.get(key) || 0);
          const state = [s.place, weak ? 'low' : 'ok', goal, a.id, a.label.replace(/\d+/g, '#')].join('|');
          const q = config.q?.[state];
          const learned = q ? Math.max(-12, Math.min(12, q.value * Math.min(1, q.n / 4))) : 0;
          score += learned + (config.weights?.[a.kind] || 0) + (diversion === i ? 45 : 0);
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
          if (avoid?.has(a.label)) score -= 250;
          return { i, key, state, learned, score, visits, goal };
        })
        .sort((a, b) => b.score - a.score);
      return {
        ...ranked[0],
        alternatives: ranked.map((x) => ({
          index: x.i,
          label: s.actions[x.i].label,
          kind: s.actions[x.i].kind,
          score: +x.score.toFixed(2),
          learned: +x.learned.toFixed(2),
          visits: x.visits,
        })),
      };
    },
    remember(key, unchanged, a, s, entry) {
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
      counts.set(key, (counts.get(key) || 0) + 1);
      failures.set(key, unchanged ? (failures.get(key) || 0) + 1 : 0);
    },
  };
}
module.exports = { profiles, random, classify, player };
