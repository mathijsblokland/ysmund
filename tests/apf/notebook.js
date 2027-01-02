// One bounded notebook per playthrough. Never persisted into a learned profile.
const terms = (s) =>
  (s || '')
    .toLowerCase()
    .match(/[a-z]{4,}/g)
    ?.filter(
      (x) =>
        ![
          'with',
          'from',
          'that',
          'this',
          'your',
          'have',
          'will',
          'into',
          'back',
          'more',
          'they',
          'there',
          'what',
          'then',
        ].includes(x),
    ) || [];
function overlap(a, b) {
  const words = new Set(terms(b));
  return terms(a).find((w) => words.has(w));
}
function notebook() {
  const notes = new Map();
  let step = 0,
    objective = '',
    day,
    missing = [],
    deadline;
  return function see({ facts: f = {}, actions = [], ingredients = [], goal }, span = 80, read = true) {
    step++;
    const place = f.city || f.heading || '';
    const stamp = Number(f.clock?.match(/day\s*(\d+)/i)?.[1]);
    if (Number.isFinite(stamp)) day = stamp;
    if (goal && objective !== goal) {
      objective = goal;
      deadline = undefined;
    }
    const left = f.clock?.match(/(\d+) nights?/i);
    if (left) deadline = { left: +left[1], step };
    else if (Number.isFinite(stamp) || step - deadline?.step > 6) deadline = undefined;
    for (const [k, n] of notes)
      if (step - n.step > span || (n.kind === 'price' && day !== n.day)) notes.delete(k);
    function put(kind, text, key = text, extra = {}) {
      if (!text) return;
      const id = [kind, place, key].join('|'),
        old = notes.get(id);
      notes.delete(id);
      notes.set(id, {
        kind,
        text: text.slice(0, 180),
        place,
        step,
        day,
        ...extra,
        ...(old && old.text !== text ? { replaces: old.text } : {}),
      });
      if (notes.size > 96) notes.delete(notes.keys().next().value);
    }
    if (read)
      for (const sentence of (f.prose || '').split(/[.!?]/)) {
        const npc = sentence.match(/\b([A-Z][a-z]+) (?:says|asks|warns|tells|whispers|nods|replies)/)?.[1];
        if (npc || overlap(sentence, objective))
          put(npc ? 'conversation' : 'clue', sentence.trim(), sentence, {
            npc,
            quest: overlap(sentence, objective) ? objective : undefined,
          });
      }
    for (const lock of f.locks || []) put('locked', lock);
    if (ingredients.length) missing = ingredients.filter((x) => x.need > x.have).map((x) => ({ ...x, step }));
    missing = missing.filter((x) => step - x.step <= Math.min(span, 40));
    for (const a of actions) {
      if (!a) continue;
      if (a.price != null && f.city)
        put('price', a.label + ' ' + a.price, [f.side, a.label].join('/'), {
          item: a.label,
          price: a.price,
          side: f.side,
        });
      if (a.material || a.type === 'supplies') put('source', a.label, a.label, { item: a.material });
      if (place && ['station', 'trade', 'journal'].includes(a.type) && a.price == null)
        put('facility', a.label);
    }
    return {
      step,
      place,
      day,
      objective,
      remaining: deadline?.left,
      missing,
      notes: [...notes.values()],
      cash: /^\d+$/.test(f.purse) ? +f.purse : null,
    };
  };
}
module.exports = { notebook, overlap };
