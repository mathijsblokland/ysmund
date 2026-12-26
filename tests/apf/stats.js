const el = (id) => document.getElementById(id);
const node = (tag, text) => {
  const n = document.createElement(tag);
  if (text != null) n.textContent = text;
  return n;
};
const fmt = (x) => (Number.isFinite(x) ? x.toLocaleString('nl-NL', { maximumFractionDigits: 1 }) : '–');
const mean = (rows, k) => {
  const values = rows.map((r) => r[k]).filter(Number.isFinite);
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
};
const keys = [
  'experiment',
  'generation',
  'build',
  'policy',
  'mode',
  'persona',
  'start',
  'engine',
  'driver',
  'budget',
];
const day = (d) => new Date(d).toLocaleDateString('sv-SE');
let rows = [],
  selected = [],
  findings = [];
function options(id, values) {
  const s = el(id),
    old = s.value;
  s.replaceChildren(new Option('Alle', ''));
  for (const v of [...new Set(values)].sort()) s.add(new Option(v, v));
  s.value = old;
  if (s.selectedIndex < 0) s.selectedIndex = 0;
}
function groups(list, key) {
  const g = new Map();
  for (const x of list) {
    const k = key(x);
    if (!g.has(k)) g.set(k, []);
    g.get(k).push(x);
  }
  return [...g].sort((a, b) => b[1].length - a[1].length);
}
function chart(title, pairs) {
  const panel = node('article');
  panel.append(node('h2', title));
  const max = Math.max(1, ...pairs.map((x) => x[1]));
  for (const [label, value] of pairs) {
    const row = node('div'),
      bar = node('i');
    row.className = 'bar';
    bar.style.width = (100 * value) / max + '%';
    row.append(node('div', label), bar, node('b', fmt(value)));
    panel.append(row);
  }
  if (!pairs.length) panel.append(node('p', 'Geen gegevens'));
  el('charts').append(panel);
}
function render() {
  selected = rows.filter(
    (r) =>
      keys.every((k) => !el(k).value || String(r[k]) === el(k).value) &&
      (!el('from').value || day(r.date) >= el('from').value) &&
      (!el('until').value || day(r.date) <= el('until').value),
  );
  findings = selected.flatMap((r) =>
    r.findings.map((f) => ({
      ...f,
      id: r.id,
      experiment: r.experiment,
      mode: r.mode,
      generation: r.generation,
      seed: r.seed,
      persona: r.persona,
      build: r.build,
      date: r.date,
    })),
  );
  el('status').textContent =
    selected.length +
    ' van ' +
    rows.length +
    ' sessies · ' +
    fmt(selected.reduce((n, r) => n + r.steps, 0)) +
    ' stappen · ' +
    findings.length +
    ' meldingen';
  el('download').disabled = !selected.length;
  el('cards').replaceChildren();
  for (const [name, k] of [
    ['Gem. eindgoud', 'gold'],
    ['Gem. stappen', 'steps'],
    ['Gem. missies voltooid', 'missions'],
    ['Gem. einddag', 'day'],
    ['Gem. eindlevel', 'level'],
    ['Sessies met fouten', null],
  ]) {
    const card = node('article');
    const n = selected.filter((r) => Number.isFinite(r[k])).length;
    const bad = selected.filter((r) =>
      r.findings.some((f) => ['fout', 'uitvoering', 'screenshot'].includes(f.type)),
    ).length;
    card.append(
      node('span', name),
      node('strong', k ? fmt(mean(selected, k)) : bad + ' / ' + selected.length),
      node('span', k ? (n ? n + ' gemeten' : 'Niet gemeten') : 'Excl. controles'),
    );
    el('cards').append(card);
  }
  el('charts').replaceChildren();
  chart(
    'Eindgoud per speler',
    groups(
      selected.filter((r) => Number.isFinite(r.gold)),
      (r) => r.persona,
    ).map(([k, g]) => [k, mean(g, 'gold')]),
  );
  chart(
    'Waarom sessies stoppen',
    groups(selected, (r) => r.stop).map(([k, g]) => [k, g.length]),
  );
  chart(
    'Meest voltooide missies',
    groups(
      selected.flatMap((r) => r.missionIds || []),
      (id) => id,
    )
      .slice(0, 8)
      .map(([k, g]) => [k, g.length]),
  );
  const body = document.querySelector('tbody');
  body.replaceChildren();
  for (const [, g] of groups(selected, (r) => r.persona + ' ' + r.start)) {
    const tr = body.insertRow();
    for (const value of [
      g[0].persona,
      g[0].start,
      g.length,
      ...['steps', 'scenes', 'gold', 'earned', 'spent', 'day', 'level', 'missions'].map((k) =>
        fmt(mean(g, k)),
      ),
      g.filter((r) => r.issues).length,
    ])
      tr.insertCell().textContent = value;
  }
  options(
    'type',
    findings.map((f) => f.type),
  );
  insights();
  showIssues();
}
function showIssues() {
  const query = el('query').value.toLowerCase().trim();
  const list = findings.filter(
    (f) =>
      (!el('type').value || el('type').value === f.type) && JSON.stringify(f).toLowerCase().includes(query),
  );
  el('count').textContent =
    list.length +
    ' van ' +
    findings.length +
    ' meldingen · ' +
    new Set(list.map((f) => f.id)).size +
    ' sessies';
  const box = el('findings');
  const opened = new Set([...box.querySelectorAll('details[open]')].map((x) => x.dataset.key));
  box.replaceChildren();
  for (const f of list) {
    const item = node('details');
    item.dataset.type = f.type;
    item.dataset.key = [f.id, f.issue, f.step].join('/');
    const link = node('a', 'Open sessie en replay →');
    link.href = '/#' + f.id;
    const file = node('a', 'Download log');
    file.href = '/' + f.id + '.json';
    file.download = f.id + '.json';
    item.append(
      node(
        'summary',
        f.type +
          ' · ' +
          (f.place || 'start') +
          ' · stap ' +
          f.step +
          ' · ' +
          f.text.split('\n')[0].slice(0, 160),
      ),
      node(
        'p',
        new Date(f.date).toLocaleString('nl-NL') +
          ' · ' +
          f.experiment +
          ' · ' +
          f.persona +
          ' · ' +
          f.mode +
          ' · seed ' +
          f.seed,
      ),
      node('pre', f.text),
      node('p', f.screen),
      node('pre', f.context.map((x) => x.step + ' · ' + x.place + ' → ' + x.action).join('\n')),
      link,
      ' · ',
      file,
    );
    if (f.type === 'farm' && Number.isFinite(f.gold))
      item.append(
        node(
          'p',
          'Sinds stap ' + f.from + ' · +' + f.gold + ' goud · +' + f.xp + ' XP · ' + f.days + ' dagen',
        ),
      );
    item.open = opened.has(item.dataset.key);
    box.append(item);
  }
}
el('download').onclick = () => {
  const link = node('a');
  link.href = URL.createObjectURL(
    new Blob(
      [
        JSON.stringify({
          sessions: selected,
          issues: Object.fromEntries(findings.map((f) => [f.issue, states[f.issue] || { status: 'Open' }])),
        }),
      ],
      { type: 'application/json' },
    ),
  );
  link.download = 'ysmund-analyse.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
el('filters').onchange = render;
el('filters').onreset = () => setTimeout(render);
el('search').oninput = showIssues;
el('search').onsubmit = (e) => e.preventDefault();

let loading = false;
async function refresh() {
  if (loading || document.hidden) return;
  loading = true;
  try {
    const response = await fetch('/updates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: rows.map((r) => r.id) }),
    });
    const data = await response.json();
    if (!response.ok) throw Error(data.error);
    el('warning').textContent = data.unreadable.length
      ? 'Overgeslagen bestanden · ' + data.unreadable.join(', ')
      : '';
    if (
      !data.rows.length &&
      rows.length === data.ids.length &&
      el('status').textContent &&
      JSON.stringify(data.states) === JSON.stringify(states)
    )
      return;
    states = data.states;
    const index = new Map([...rows, ...data.rows].map((r) => [r.id, r]));
    rows = data.ids.map((id) => index.get(id)).filter(Boolean);
    for (const k of keys)
      options(
        k,
        rows.map((r) => r[k]),
      );
    render();
  } catch (e) {
    el('warning').textContent = 'Laden mislukt · ' + e.message;
  } finally {
    loading = false;
  }
}
el('reload').onclick = refresh;
window.loadDetails = async (scope) => {
  el('status').textContent = 'Spelsporen laden…';
  await refresh();
  if (scope === 'latest') scope = rows.find((x) => x.experiment !== 'Los')?.experiment;
  if (scope && rows.some((x) => x.experiment === scope)) {
    el('experiment').value = scope;
    render();
  }
  el('download').hidden = false;
};
