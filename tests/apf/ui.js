const el = (id) => document.getElementById(id);
let rows = [],
  selected;
async function api(url, data) {
  const r = await fetch(
    url,
    data
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }
      : {},
  );
  const result = await r.json();
  if (!r.ok) throw Error(result.error);
  return result;
}
window.onunhandledrejection = (e) => (el('error').textContent = e.reason.message);
async function command(route, data = {}) {
  el('error').textContent = '';
  await api(route, data);
  await refresh();
}
el('config').onsubmit = (e) => {
  e.preventDefault();
  const o = Object.fromEntries(new FormData(e.target));
  if (o.mode) o[o.mode] = true;
  o.mode = o.learning;
  command('/run', o);
};
el('stop').onclick = () => command('/stop');
el('replay').onclick = () => command('/replay', { id: selected });
async function copy(text) {
  await navigator.clipboard.writeText(text);
  el('error').textContent = 'Gekopieerd. Plak de tekst in je chat.';
}
el('copy').onclick = () => copy(el('report').textContent);
el('export').onclick = () =>
  copy(
    'Vergelijk deze Ysmund-sessies per speler, start en aantal stappen. Benoem uitschieters en mogelijke balansproblemen met sessie-id. Maak onderscheid tussen spelgedrag en beperkingen van de simulatie.\n' +
      rows.map((r) => JSON.stringify(r)).join('\n'),
  );
async function show(m) {
  selected = m.id;
  const root = '/' + m.id;
  const [report, r] = await Promise.all([fetch(root + '.md').then((x) => x.text()), api(root + '.json')]);
  if (selected !== m.id) return;
  el('title').textContent = m.persona + ' · ' + m.seed;
  for (const ext of ['md', 'json', 'png']) el(ext).href = root + '.' + ext;
  el('png').hidden = m.driver !== 'Chromium' || !m.issues || r.notes.some((x) => x.type === 'screenshot');
  el('report').textContent = report;
  el('trace').textContent = r.log
    .map((x) => [x.step, x.place, x.action, x.goal, x.score].join(' · '))
    .join('\n');
  el('detail').hidden = false;
  el('detail').scrollIntoView();
}

const keys = ['experiment', 'persona', 'generation', 'mode'];
let page = 0,
  ticket = 0,
  last = '';
function reset() {
  page = 0;
  refresh();
}
el('scope').onchange = reset;
el('scope').onreset = () => setTimeout(reset);
el('scope').onsubmit = (e) => e.preventDefault();
el('prevPage').onclick = () => {
  page--;
  refresh();
};
el('nextPage').onclick = () => {
  page++;
  refresh();
};
window.addEventListener('hashchange', () => refresh());
async function refresh() {
  const token = ++ticket;
  const params = new URLSearchParams({ view: 'log', page, id: location.hash.slice(1) });
  for (const k of keys) params.set(k, el(k).value);
  const data = await api('/overview?' + params);
  if (token !== ticket) return;
  el('state').textContent = data.status;
  el('start').disabled = el('replay').disabled = data.busy;
  el('stop').disabled = !data.busy;
  if (data.unreadable) el('error').textContent = data.unreadable + ' onleesbare bestanden overgeslagen';
  const revision = JSON.stringify(data);
  if (revision === last) return;
  last = revision;
  for (const k of keys) {
    const input = el(k),
      value = input.value;
    input.replaceChildren(new Option('Alle', ''), ...data.options[k].map((x) => new Option(x, x)));
    if (data.options[k].includes(value)) input.value = value;
  }
  page = data.page;
  rows = data.rows;
  el('stats').textContent = data.total.toLocaleString('nl-NL') + ' sessies · maximaal 25 per pagina';
  el('page').textContent = 'Pagina ' + (page + 1) + ' van ' + Math.max(1, Math.ceil(data.total / 25));
  el('prevPage').disabled = page === 0;
  el('nextPage').disabled = (page + 1) * 25 >= data.total;
  el('export').disabled = !rows.length;
  if (data.linked && selected !== data.linked.id) show(data.linked);
  const body = document.querySelector('article tbody');
  body.replaceChildren();
  for (const m of rows) {
    const row = body.insertRow(),
      button = document.createElement('button');
    button.textContent = new Date(m.date).toLocaleString('nl-NL');
    button.onclick = () => {
      history.replaceState(null, '', '#' + m.id);
      show(m);
    };
    row.insertCell().append(button);
    for (const x of [
      m.experiment + ' / ' + m.generation,
      m.persona,
      m.engine + ' / ' + m.driver + ' / ' + m.mode,
      m.seed,
      m.steps,
      m.scenes,
      m.day,
      m.level,
      m.gold,
      m.earned,
      m.spent,
      m.issues,
      m.stop,
    ])
      row.insertCell().textContent = x ?? '–';
  }
}
refresh();
setInterval(() => {
  if (!document.hidden) refresh();
}, 5000);
