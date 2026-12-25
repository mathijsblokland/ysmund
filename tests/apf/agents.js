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
  const { rows } = await (await fetch('/analytics')).json();
  if (!profiles.length) el('agents').append(node('p', 'Nog geen getrainde spelers.'));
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
    const sessions = rows.filter((r) => r.training?.key === p.key);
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
    for (const [key, v] of learned)
      details.append(node('p', v.value.toFixed(2) + ' · ' + v.n + ' ervaringen · ' + key));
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
render();
