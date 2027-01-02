const el = (id) => document.getElementById(id);
async function get(path) {
  const r = await fetch(path);
  if (!r.ok) throw Error('Laden mislukt ' + r.status);
  return r.json();
}
function add(parent, tag, text) {
  const node = document.createElement(tag);
  node.textContent = text || '';
  parent.append(node);
  return node;
}
function panel(root, rows, id, index) {
  root.replaceChildren();
  const session = add(root, 'select');
  session.setAttribute('aria-label', 'Sessie ' + (index + 1));
  for (const r of rows)
    session.add(new Option([r.persona, r.mode, r.seed, r.audit?.decisions?.miss ?? '–'].join(' · '), r.task));
  session.selectedIndex = Math.min(index, rows.length - 1);
  const filter = add(root, 'select');
  filter.setAttribute('aria-label', 'Selectie');
  for (const x of ['Alle stappen', 'Afwijkingen', 'Onbekend', 'Geheugen']) filter.add(new Option(x));
  const prev = add(root, 'button', '←'),
    step = add(root, 'select'),
    next = add(root, 'button', '→'),
    body = add(root, 'div');
  step.setAttribute('aria-label', 'Stap');
  let log = [],
    ticket = 0;
  const chosen = (e) => e.alternatives?.find((a) => a.index === e.i);
  function show() {
    body.replaceChildren();
    const e = log[step.value - 1];
    if (!e) return add(body, 'p', 'Geen stappen voor deze selectie.');
    const d = e.perspective;
    add(body, 'h2', e.action);
    add(body, 'p', e.screen);
    if (d) {
      const p = d.plan;
      add(body, 'strong', [p.aim, ...p.steps].join(' → ') + (p.paused ? ' · tijdelijk uitgeweken' : ''));
      add(
        body,
        'p',
        [p.place, p.objective, p.remaining != null ? p.remaining + ' nachten' : '', ...p.missing]
          .filter(Boolean)
          .join(' · '),
      );
      add(
        body,
        'p',
        (d.overridden ? 'Extern gekozen · ' : '') +
          'Verwacht ' +
          (chosen(e)?.assessment?.expect || 'onbekend') +
          ' · ' +
          (d.signal || 'uitgekomen'),
      );
      const a = d.actual;
      add(
        body,
        'p',
        'Δ goud ' +
          (a.gold ?? '–') +
          ' · Δ HP ' +
          (a.hp ?? '–') +
          ' · Δ dagen ' +
          (a.days ?? '–') +
          ' · toestand ' +
          (a.changed ? 'gewijzigd' : 'gelijk'),
      );
      const t = add(body, 'details');
      add(t, 'summary', 'Speler en waarneming');
      add(t, 'pre', JSON.stringify({ plan: p, traits: d.traits, frustration: d.frustration }, null, 2));
    } else add(body, 'p', 'Deze stap heeft geen interpretatielog.');
    for (const a of e.alternatives || []) {
      const box = add(body, 'details');
      box.open = a.index === e.i;
      add(box, 'summary', (box.open ? '✓ ' : '') + a.score + ' · ' + a.label);
      const x = a.assessment;
      add(box, 'p', (a.reasons || []).join(' · '));
      add(box, 'p', 'Geleerd ' + a.learned + ' · eerdere bezoeken ' + a.visits);
      if (x?.factors) {
        add(box, 'strong', x.type + ' · ' + (x.expect || '?') + ' · extra punten ' + x.bonus);
        add(
          box,
          'p',
          Object.entries(x.factors)
            .map(([k, v]) => k + ' ' + v)
            .join(' · '),
        );
        for (const n of x.evidence) add(box, 'p', 'Stap ' + n.step + ' · ' + n.place + ' · ' + n.text);
      }
    }
  }
  function list() {
    step.replaceChildren();
    for (const e of log)
      if (
        [
          true,
          e.perspective?.hit === false,
          e.perspective?.signal === 'onbekend',
          chosen(e)?.assessment?.evidence.length,
        ][filter.selectedIndex]
      )
        step.add(new Option(e.step + ' · ' + e.action.slice(0, 40), e.step));
    show();
  }
  prev.onclick = () => {
    if (step.selectedIndex > 0) step.selectedIndex--;
    show();
  };
  next.onclick = () => {
    if (step.selectedIndex + 1 < step.length) step.selectedIndex++;
    show();
  };
  filter.onchange = list;
  step.onchange = show;
  session.onchange = async () => {
    const token = ++ticket;
    log = [];
    list();
    body.textContent = 'Laden…';
    try {
      const r = await get('/night/' + id + '/' + session.value);
      if (ticket === token) {
        log = r.log;
        list();
      }
    } catch (e) {
      if (ticket === token) body.textContent = e.message;
    }
  };
  if (rows.length) session.onchange();
}
const night = el('night');
async function load() {
  const id = night.value;
  if (!id) {
    el('info').textContent = 'Geen nachtruns';
    return;
  }
  el('info').textContent = 'Laden…';
  const data = await get('/night/' + id);
  if (id !== night.value) return;
  const rows = data.rows
    .filter((r) => !['train', 'evolve'].includes(r.mode))
    .sort((a, b) => (b.audit?.decisions?.miss || 0) - (a.audit?.decisions?.miss || 0));
  el('info').textContent = rows.length + ' evaluaties · speler, modus, seed en aantal afwijkingen';
  const q = data.review.quality;
  el('qc').textContent = !q?.comparisons.length
    ? 'Geen gekoppelde auditresultaten. Gebruik --audit.'
    : [
        'Verschillen in aantallen sessies ten opzichte van de referentie, per gelijke seed en speler.',
        ...q.comparisons.map(
          (b) =>
            b.mode +
            ' · ' +
            b.series +
            ' · ' +
            b.pairs +
            ' paren / ' +
            b.seeds +
            ' seeds\nΔ H2 ' +
            b.h2 +
            ' · zijmissie ' +
            b.side +
            ' · winstgevende verkoop ' +
            b.profit +
            ' · crafting ' +
            b.craft +
            ' · stagnatie ' +
            b.stall +
            '\nAfwijkingen ' +
            b.miss +
            ' van ' +
            b.tested +
            ' · onbekend ' +
            b.unknown +
            ' · afgehaakt ' +
            b.quit,
        ),
        ...q.warnings,
        'Uitgesloten · ' +
          Object.entries(q.excluded)
            .map(([k, v]) => k + ' ' + v)
            .join(' · '),
        ...q.examples.map((e) => [e.task, e.cause, e.confidence, e.example].filter(Boolean).join(' · ')),
      ].join('\n\n');
  document.querySelectorAll('article').forEach((root, i) => panel(root, rows, id, i));
}
function fail(e) {
  el('info').textContent = e.message;
}
night.onchange = () => load().catch(fail);
get('/nights')
  .then((ids) => {
    for (const id of ids) night.add(new Option(id));
    return load();
  })
  .catch(fail);
