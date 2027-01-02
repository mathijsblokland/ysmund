// What a story file (data/story/) says, in the shape the story map draws: the same as read.js makes from code.
const isOne = x => x && typeof x === 'object' && !Array.isArray(x);
const or = c => / or /.test(c) ? `(${c})` : c;
module.exports = L => {
  const heard = { reads: new Set(), sets: new Set() };
  const cond = t => { for (const n of L.condition(t).names) if (n.kind === 'flag') heard.reads.add(n.name); return t; };
  // { if, <word>, else } and { first: [ ... ] } become { if, then, else }.
  const pick = (x, word, leaf) => {
    if (x == null) return []; if (!isOne(x)) return leaf(x);
    if ('first' in x) return x.first.reduceRight((rest, y) => { const v = isOne(y) ? pick(y[word], word, leaf) : leaf(y); return isOne(y) && y.if ? [Object.assign({ if: cond(y.if), then: v }, rest.length ? { else: rest } : {})] : v; }, []);
    if (!('if' in x)) return pick(x[word], word, leaf);
    const no = pick(x.else, word, leaf); return [Object.assign({ if: cond(x.if), then: pick(x[word], word, leaf) }, no.length ? { else: no } : {})];
  };
  const number = (x, word = 'is') => Array.isArray(x) ? x.map(y => number(y, word)).join(' + ') : !isOne(x) ? String(x) : 'first' in x ? x.first.map(y => number(y, word)).join(', else ') : !('if' in x) ? number(x[word], word) : `${number(x[word], word)} if ${cond(x.if)}${x.else == null ? '' : `, else ${number(x.else, word)}`}`;
  let own = {};
  const sentence = (t, price) => t.replace(/\s+/g, ' ').trim().replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>').split(/\{([^{}]*)\}/).flatMap((b, i) => i % 2 === 0 ? (b ? [b] : []) : b === 'price' ? pick(price, 'is', n => [String(n)]) : b in own ? line(own[b]) : [{ slot: b.startsWith('crew.') ? 'name of your ' + b.slice(5) : b }]);
  const line = (x, price) => Array.isArray(x) ? x.flatMap((y, i) => [...(i ? [' '] : []), ...line(y, price)]) : pick(x, 'text', t => Array.isArray(t) ? line(t, price) : sentence(t, price));
  const page = x => (Array.isArray(x) ? x : [x]).flatMap(y => y && y.list ? y.list.flatMap(p => ['<p>', '• ', ...line(p), '</p>']) : Array.isArray(y) ? ['<p>', ...line(y), '</p>'] : pick(y, 'text', t => (Array.isArray(t) ? t : [t]).flatMap(p => ['<p>', ...line(p), '</p>'])));
  const go = x => pick(x, 'go', id => [id]);
  const sign = (name, x) => typeof x === 'number' ? `${name} ${x < 0 ? '−' : '+'}${Math.abs(x)}` : `${name} + (${number(x)})`;
  const names = x => typeof x === 'string' ? [[x, 1]] : Array.isArray(x) ? x.map(k => [k, 1]) : Object.entries(x);
  const DO = {
    gold: x => [sign('gold', x)], xp: x => [sign('xp', x)], health: x => [x === 'full' ? 'health = max_health' : sign('health', x)], damage: x => [`damage ${number(x)}`],
    flag: x => names(x).map(([k, v]) => { heard.sets.add(k); return isOne(v) && 'sameAs' in v ? `flag.${k} = flag.${v.sameAs}` : isOne(v) && 'inDays' in v ? `flag.${k} = day + ${v.inDays}` : isOne(v) && 'add' in v ? sign('flag.' + k, v.add) : v === false ? `flag.${k} off` : v === 1 || v === true ? 'flag.' + k : `flag.${k} = ${isOne(v) ? number(v) : v}`; }),
    quest: x => Object.entries(x).map(([k, v]) => `quest.${k} → ${v}`), item: x => names(x).map(([k, v]) => sign('item.' + k, v)), material: x => names(x).map(([k, v]) => sign('material.' + k, v)), rep: x => names(x).map(([k, v]) => sign('rep.' + k, v)),
    recipe: x => names(x).map(([k]) => `recipe.${k} learned`), rumour: x => names(x).map(([k]) => `heard of recipe.${k}`), deck: x => Object.entries(x).flatMap(([d, l]) => [].concat(l).map(id => `event back in the ${d} deck: ${id}`)), card: x => names(x).map(([k]) => `card in the deck: ${k}`), condition: x => names(x).map(([k, v]) => `condition: ${k}${isOne(x) ? `, ${v} days` : ''}`), cure: x => names(x).map(([k]) => `cured: ${k}`), known: x => names(x).map(([k]) => `known.${k}`), join: x => names(x).map(([k]) => `${k} joins the crew`),
    cart: x => [x === 'repaired' ? 'cart repaired' : x === 'damaged' ? 'cart damaged' : x === 'patched' ? 'cart patched up' : x === 'crashed' ? 'cart breaks down' : `new cart: ${x}`], loseCargo: x => [`cargo −${number(x)}`], strain: x => names(x).map(([k]) => `strain.${k} +1`),
    falls: x => { heard.sets.add(x.flag); return [`${x.who === 'holder' ? 'the one who holds the bridge' : x.who} dies`, `flag.${x.flag} = the name`]; }, chapterDone: x => [`chapter ${x.number} is done`],
    bet: x => [`gold ${x}flag.stake`], act: x => [`act = ${x}`], nights: x => [isOne(x) ? sign('nights', x.add) : `nights = ${x}`], day: x => [isOne(x) ? sign('day', x.add) : `day = ${x}`], cityEvent: x => [x ? 'a city event can come' : 'no city event'],
    time: x => [x === 'next morning' ? 'until morning' : x === 'sleep' ? 'sleep' : typeof x === 'string' ? `time = ${x}` : `time +${x}`], rest: () => ['rest'], crime: () => ['a noticed theft: Watch and town standing −'], do: x => names(x).map(([k]) => `do: ${k}`)
  };
  const effect = x => { if (x == null) return []; if (x.first) return x.first.reduceRight((rest, y) => y.if ? [Object.assign({ if: cond(y.if), then: effect(Object.assign({}, y, { if: undefined })) }, rest.length ? { else: rest } : {})] : effect(y), []); if (Array.isArray(x)) return x.flatMap(effect); const l = Object.keys(x).filter(k => k !== 'if' && k !== 'else').flatMap(k => DO[k](x[k])); if (!x.if) return l; const no = effect(x.else); return [Object.assign({ if: cond(x.if), then: l }, no.length ? { else: no } : {})]; };
  const cost = p => { const n = number(p); return / if /.test(n) ? `(${n})` : n; };
  return (t, more, names) => {
    own = names || {};
    heard.reads = new Set(); heard.sets = new Set(); const { kind, x, price } = t; let value;
    if (kind === 'condition') value = [x && (price != null ? or(cond(x)) : cond(x)), price != null && `gold >= ${cost(price)}`].filter(Boolean).join(' and ');
    else if (kind === 'effect') value = [...(price != null ? [typeof price === 'number' ? `gold −${price}` : `gold − ${cost(price)}`] : []), ...effect(x)];
    else value = { text: () => line(x, price), page: () => page(x), go: () => go(x), bonus: () => number(x, 'add'), more: () => [...more(price), ...page(x)], also: () => [...more(price), ...effect(x)] }[kind]();
    return { value, raw: 0, reads: [...heard.reads], sets: [...heard.sets] };
  };
};
