// Serialized into Playwright too. Only rendered labels, quantities and public UI roles cross this boundary.
function readScreen(app, taps, objective) {
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
  const view = app.ownerDocument.defaultView;
  const memo = new Map();
  function shown(el) {
    if (!el || el === app.parentElement) return true;
    if (memo.has(el)) return memo.get(el);
    const css = view.chrome ? view.getComputedStyle(el) : el.style;
    const ok =
      !el.hidden &&
      el.getAttribute('aria-hidden') !== 'true' &&
      !el.hasAttribute('inert') &&
      css.display !== 'none' &&
      css.visibility !== 'hidden' &&
      css.opacity !== '0' &&
      shown(el.parentElement);
    memo.set(el, ok);
    return ok;
  }
  function text(el) {
    if (!el || !shown(el) || /^(svg|style|script)$/i.test(el.localName)) return '';
    return clean(
      Array.from(el.childNodes, (n) =>
        n.nodeType === 3 ? n.nodeValue : n.nodeType === 1 ? text(n) : '',
      ).join(' '),
    );
  }
  const dialog = Array.from(app.querySelectorAll('[aria-modal=true]')).filter(shown).at(-1);
  const scope = dialog || app;
  const controls = taps.map((el) => {
    if (!scope.contains(el) || !shown(el) || el.closest('[disabled],[aria-disabled=true]')) return null;
    const label = clean(el.getAttribute('aria-label')) || text(el);
    const row = el.closest('.mrow');
    return {
      label: label.slice(0, 200),
      selected: el.getAttribute('aria-pressed') === 'true',
      role: el.hasAttribute('data-fit')
        ? 'workshop'
        : el.hasAttribute('data-cart')
          ? 'cart'
          : el.matches('.pcell:not(.kcrate)') && el.closest('main')?.querySelector('.cvcard')
            ? 'supply'
            : el.hasAttribute('data-rc')
              ? 'recipe'
              : el.hasAttribute('data-st')
                ? 'station'
                : el.matches('[data-qopen],[data-qtab]')
                  ? 'journal'
                  : el.matches('.choice,.evopt')
                    ? 'choice'
                    : el.hasAttribute('data-nav')
                      ? 'nav'
                      : 'button',
      row: row ? text(row).slice(0, 320) : undefined,
      price: row ? text(row.querySelector('.mprice')) : undefined,
    };
  });
  const panel = scope.querySelector('.cvcard') ? text(scope.querySelector('main') || scope) : '';
  const capacities = {};
  for (const [, label, used, total] of panel.matchAll(/(cargo|supplies)\s*·?\s*(\d+)\s*\/\s*(\d+)/gi))
    capacities[label.toLowerCase()] = { used: +used, total: +total };
  const materials = Array.from(scope.querySelectorAll('.cbox'), text).filter(Boolean);
  return {
    facts: {
      heading: text(scope.querySelector('h1')),
      prose: text(scope.querySelector('.prose'))
        .replace(/^([A-Z]) ([a-z])/, '$1$2')
        .slice(0, 900),
      locks: Array.from(scope.querySelectorAll('.choice.locked:disabled'), text).filter(Boolean).slice(0, 8),
      city: scope.querySelector('.mrow') ? text(scope.querySelector('main h1')?.previousElementSibling) : '',
      side: text(scope.querySelector('[role=tab][aria-selected=true]')).split(' ')[0],
      clock: text(scope.querySelector('#hMenu')?.parentElement?.nextElementSibling),
      purse: text(scope.querySelector('#hMenu')?.nextElementSibling),
    },
    controls,
    capacities,
    materials,
    modal: !!dialog,
    title: clean(dialog?.getAttribute('aria-label')),
    objective: !dialog && objective ? text(objective) : '',
    hints: Array.from(
      scope.querySelectorAll('.choice.locked:disabled, [aria-expanded=true]+div, main p'),
      text,
    )
      .filter(Boolean)
      .join(' ')
      .slice(0, 900),
  };
}
const words = (s) =>
  (s.toLowerCase().match(/[a-z]{4,}/g) || []).filter(
    (w) =>
      ![
        'your',
        'with',
        'from',
        'that',
        'this',
        'there',
        'have',
        'find',
        'what',
        'where',
        'then',
        'they',
        'about',
        'them',
        'into',
        'which',
        'when',
        'will',
        'back',
        'more',
        'take',
      ].includes(w),
  );
function interpret(screen, memory = {}) {
  const ingredients = screen.materials.flatMap((line) => {
    const m = line.match(/^(.+?)\s*(\d+)\s*\/\s*(\d+)$/);
    return m ? [{ name: m[1].trim(), have: +m[2], need: +m[3] }] : [];
  });
  if (ingredients.length)
    memory.missing = ingredients.filter((x) => x.have < x.need).map((x) => x.name.toLowerCase());
  if (screen.objective && screen.objective !== memory.goal) {
    memory.goal = screen.objective;
    memory.clues = [];
  }
  if (memory.missing?.length && !ingredients.length) {
    memory.stale = (memory.stale || 0) + 1;
    if (memory.stale > 40) memory.missing = [];
  } else memory.stale = 0;
  const goal = new Set(words(memory.goal || ''));
  if (goal.size && screen.hints)
    for (const sentence of screen.hints.split(/[.!?]/)) {
      const tokens = words(sentence);
      if (tokens.some((w) => goal.has(w)))
        memory.clues = [...new Set([...(memory.clues || []), ...tokens])].slice(-24);
    }
  const craftScreen = screen.controls.some((c) => c?.role === 'station');
  const actions = screen.controls.map((c) => {
    if (!c) return null;
    const l = c.label;
    const price = /^\d+$/.test(c.price || '') ? Number(c.price) : null;
    const paid = c.row?.match(/(?:you paid|bought for)\s*(\d+)/i);
    const buyer = c.row?.match(/fetches\s*(\d+)\s+in\s+(.+?)(?=\s+\d+\s+in stock| sold out|$)/i);
    const margin =
      price === null ? null : paid ? price - Number(paid[1]) : buyer ? Number(buyer[1]) - price : null;
    const match = words(l).find((w) => goal.has(w) || memory.clues?.includes(w));
    let type = 'unknown';
    if (craftScreen && /^draw a card$/i.test(l)) type = 'resolve';
    else if (c.role === 'recipe' || /\brecipe book\b/i.test(l)) type = 'recipe';
    else if (/^(cook|make|brew|forge|stitch|sew|craft|inscribe|carve) (it|again|·)/i.test(l)) type = 'make';
    else if (
      c.role === 'station' ||
      c.role === 'workshop' ||
      /\b(workshop|workbench|campfire|forge|cook and craft)\b/i.test(l)
    )
      type = 'station';
    else if (c.role === 'supply' || /\b(gather|forage|harvest|collect|supplies|materials)\b/i.test(l))
      type = 'supplies';
    else if (/^(open into |a crate of |(?:open|pack|unpack).*crate)/i.test(l)) type = 'crate';
    else if (c.role === 'cart' || (/\b(caravan|cart|wagon|cargo|crates?)\b/i.test(l) && !c.row))
      type = 'caravan';
    else if (c.row || /^(buy|sell|trade|market|one more)\b/i.test(l)) type = 'trade';
    else if (c.role === 'journal' || /^(quests|journal)$/i.test(l)) type = 'journal';
    else if (/\bdamage\b|^(attack|fight|strike|defend)\b/i.test(l)) type = 'combat';
    else if (c.role === 'choice') type = 'choice';
    else if (
      c.role === 'nav' ||
      /^(later|back|leave|close|story|next|continue|cancel|menu|confirm|draw a card|open your hero|how this works|skip|return|go on|put your tools away)\b/i.test(
        l,
      )
    )
      type = 'navigation';
    return {
      type,
      label: l,
      selected: c.selected,
      ready: c.role === 'recipe' && /\bready\b/i.test(l),
      price,
      margin,
      route: buyer?.[2],
      match,
      material: memory.missing?.find((m) => m && (c.row || l).toLowerCase().includes(m)),
    };
  });
  return {
    facts: screen.facts,
    actions,
    capacities: screen.capacities,
    ingredients,
    title: screen.title,
    modal: screen.modal,
    goal: memory.goal,
  };
}
// Small, bounded preferences. A missing ingredient or a word match never reveals a hidden route.
function advice(x, persona, visits) {
  if (!x || x.selected) return [0, ''];
  if (x.type === 'resolve') return [100, 'lopende proef afronden'];
  if (x.type === 'make' && !/again/i.test(x.label))
    return [Math.max(0, 56 - visits * 12), 'bereiding bevestigen'];
  if (x.ready && visits < 2) return [persona === 'crafter' ? 48 : 24, 'recept is klaar'];
  if (x.material && visits < 2 && ['supplies', 'trade', 'choice'].includes(x.type))
    return [20, 'ontbreekt: ' + x.material];
  if (x.type === 'trade' && x.margin != null && /^(one more|buy|sell)/i.test(x.label))
    return [Math.max(-18, Math.min(18, 3 * x.margin)), 'zichtbare marge ' + x.margin];
  if (
    ['caravan', 'crate', 'station'].includes(x.type) &&
    !visits &&
    ['merchant', 'crafter', 'explorer'].includes(persona)
  )
    return [12, 'nieuwe kar- of werkplaatsoptie'];
  if (x.match && x.type === 'choice' && visits < 2) return [12, 'aanwijzing: ' + x.match];
  return [0, ''];
}
module.exports = { readScreen, interpret, advice };
