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
async function refresh() {
  const data = await api('/list');
  el('state').textContent = data.status;
  el('start').disabled = el('replay').disabled = data.busy;
  el('stop').disabled = !data.busy;
  if (data.unreadable.length) el('error').textContent = 'Overgeslagen · ' + data.unreadable.join(', ');
  const rev = data.rows.map((r) => r.id).join(',');
  if (rev === last) return;
  last = rev;
  all = data.rows;
  for (const key of keys) {
    const s = el(key),
      value = s.value;
    s.replaceChildren(new Option('Alle', ''));
    for (const v of new Set(all.map((r) => r[key]))) s.add(new Option(v, v));
    s.value = value;
    if (s.selectedIndex < 0) s.selectedIndex = 0;
  }
  render();
}
const keys = ['experiment', 'persona', 'generation', 'mode'];
let all = [],
  last;
el('scope').onchange = render;
el('scope').onreset = () => setTimeout(render);
el('scope').onsubmit = (e) => e.preventDefault();
async function render() {
  rows = all.filter((r) => keys.every((k) => !el(k).value || String(r[k]) === el(k).value));

  if (selected && !rows.some((r) => r.id === selected)) {
    selected = null;
    el('detail').hidden = true;
  }
  const linked = rows.find((m) => '#' + m.id === location.hash);
  if (linked && !selected) await show(linked);
  el('stats').textContent =
    rows.length +
    ' sessies · ' +
    rows.reduce((s, m) => s + m.steps, 0) +
    ' keuzes · ' +
    rows.filter((m) => m.issues).length +
    ' sessies met meldingen';
  const body = document.querySelector('article tbody');
  body.replaceChildren();
  for (const m of rows) {
    const row = body.insertRow(),
      button = document.createElement('button');
    button.textContent = new Date(m.date).toLocaleString('nl-NL');
    button.onclick = () => show(m);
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
setInterval(refresh, 5000);
