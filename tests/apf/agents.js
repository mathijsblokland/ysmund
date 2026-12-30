const el = (id) => document.getElementById(id);
function node(tag, text) {
  const n = document.createElement(tag);
  n.textContent = text;
  return n;
}
async function post(route, data) {
  const r = await fetch('/' + route, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!r.ok) throw Error((await r.json()).error);
  location.reload();
}
window.onunhandledrejection = (e) => (el('message').textContent = e.reason.message);
el('import').onchange = async (e) => {
  const file = e.target.files[0];
  if (file) await post('restore', JSON.parse(await file.text()));
};
async function render() {
  const profiles = await (await fetch('/profiles')).json();
  const rows = sessionsList.filter((r) => !r.task);
  if (!profiles.length) el('agents').append(node('p', 'Nog geen losse profielen.'));
  for (const p of profiles) {
    const [build, policy, persona, start, steps, driver] = p.key.split('-');
    const panel = node('section', '');
    const learned = Object.entries(p.q).sort((a, b) => b[1].value - a[1].value);
    const progress = p.pool.reduce((n, x) => n + x.scores.length, 0);
    panel.append(
      node('h2', persona + ' · ' + start + ' · ' + steps + ' stappen · ' + driver),
      node('p', 'Game ' + build + ' · speler ' + policy),
      node('strong', p.trained + ' trainingen · ' + p.generation + ' generaties'),
      node('p', learned.length + ' geleerde keuzes · ' + progress + ' / 8 runs in de huidige generatie'),
    );
    const sessions = rows.filter((r) => r.trainingKey === p.key);
    for (const mode of ['train', 'veteran', 'evolve', 'champion']) {
      const group = sessions.filter((r) => r.mode === mode);
      if (group.length)
        panel.append(
          node(
            'p',
            mode +
              ' · laatste scores, oudste eerst · ' +
              group
                .slice(0, 10)
                .reverse()
                .map((r) => r.score)
                .join(' → '),
          ),
        );
    }
    for (const gen of p.history.slice(-10)) {
      const line = node(
        'p',
        'Generatie ' +
          gen.generation +
          ' · beste ' +
          gen.scores[0].toFixed(1) +
          ' · gemiddelde ' +
          (gen.scores.reduce((a, b) => a + b) / 4).toFixed(1),
      );
      panel.append(line);
    }
    if (p.best) panel.append(node('p', 'Gewichten winnaar · ' + JSON.stringify(p.best.weights)));
    const details = node('details', '');
    details.append(node('summary', 'Geleerde keuzes en verwachte beloning'));
    let shown = 0;
    const more = node('button', 'Meer keuzes');
    function showMore() {
      more.remove();
      for (const [key, v] of learned.slice(shown, shown + 25))
        details.append(node('p', v.value.toFixed(2) + ' · ' + v.n + ' ervaringen · ' + key));
      shown += 25;
      if (shown < learned.length) details.append(more);
    }
    more.onclick = showMore;
    details.ontoggle = () => {
      if (details.open && !shown) showMore();
    };
    panel.append(details);
    const save = node('a', 'Download kennis');
    save.download = p.key + '.json';
    save.href = URL.createObjectURL(new Blob([JSON.stringify(p)], { type: 'application/json' }));
    const reset = node('button', 'Archiveer en begin opnieuw');
    reset.onclick = () => {
      if (confirm('Profiel archiveren? Download eerst de kennis als je die later wilt herstellen.'))
        return post('archive', { key: p.key });
    };
    panel.append(save, ' · ', reset);
    el('agents').append(panel);
  }
}
let sessionsList = [],
  revision,
  loading = false;
function lanes() {
  const table = node('table', '');
  const head = table.createTHead().insertRow();
  for (const h of [
    'Speler',
    'Trainingen',
    'Generaties klaar',
    'Variantenruns',
    'Laatste fase',
    'Scores laatste 5 per fase',
  ])
    head.append(node('th', h));
  const groups = new Map();
  for (const r of sessionsList.filter((r) => r.experiment === el('experiment').value)) {
    if (!groups.has(r.persona)) groups.set(r.persona, []);
    groups.get(r.persona).push(r);
  }
  for (const [name, rs] of [...groups].sort(([a], [b]) => a.localeCompare(b))) {
    const tr = table.insertRow();
    const valid = rs;
    const count = valid.reduce((n, r) => n + (r.mode === 'evolve' ? r.count : 0), 0);
    const scores = node('div', '');
    for (const mode of ['train', 'evolve', 'baseline', 'veteran', 'champion']) {
      const values = rs
        .filter(
          (r) => r.mode === mode && Number.isFinite(r.score) && !['fout', 'onderbroken'].includes(r.stop),
        )
        .slice(0, 5)
        .reverse();
      if (values.length)
        scores.append(
          node('div', mode + ' · ' + values.map((r) => Math.round(r.score * 10) / 10).join(' → ')),
        );
    }
    for (const v of [
      name,
      valid.reduce((n, r) => n + (r.mode === 'train' ? r.count : 0), 0),
      Math.floor(count / 8),
      (count % 8) + ' / 8',
      rs[0].mode,
    ])
      tr.insertCell().textContent = v;
    tr.insertCell().append(scores);
  }
  el('lanes').replaceChildren(groups.size ? table : node('p', 'Nog geen afgeronde nachtruns.'));
}
el('experiment').onchange = refresh;
async function refresh() {
  if (loading || document.hidden) return;
  loading = true;
  try {
    const {
      rows,
      experiments: ids,
      standalone,
    } = await (
      await fetch('/overview?view=agents&experiment=' + encodeURIComponent(el('experiment').value))
    ).json();
    const rev = JSON.stringify([rows, ids, standalone]);
    if (revision === rev) return;
    const changed =
      revision === undefined ||
      rows.filter((r) => !r.task).length !== sessionsList.filter((r) => !r.task).length;
    sessionsList = rows;
    const s = el('experiment'),
      old = s.value;
    const experiments = ids.filter((id) => id !== 'Los');
    s.replaceChildren(...experiments.map((x) => new Option(x, x)));
    if (experiments.includes(old)) s.value = old;
    lanes();
    if (changed) {
      for (const a of el('agents').querySelectorAll('a[download]')) URL.revokeObjectURL(a.href);
      el('agents').replaceChildren();
      await render();
    }
    revision = rev;
  } finally {
    loading = false;
  }
}
refresh();
setInterval(refresh, 15000);
