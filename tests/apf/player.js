const profiles = {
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
function player(persona, rng) {
  const p = profiles[persona],
    counts = new Map(),
    failures = new Map();
  let peak = 0;
  return {
    choose(s) {
      peak = Math.max(peak, s.hp || 0);
      const weak = s.hp != null && s.hp < peak * 0.45;
      const goal = weak ? 'heal' : Object.keys(p)[0];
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
          return { i, key, score, visits, goal };
        })
        .sort((a, b) => b.score - a.score);
      return ranked[0];
    },
    remember(key, unchanged) {
      counts.set(key, (counts.get(key) || 0) + 1);
      failures.set(key, unchanged ? (failures.get(key) || 0) + 1 : 0);
    },
  };
}
module.exports = { profiles, random, classify, player };
