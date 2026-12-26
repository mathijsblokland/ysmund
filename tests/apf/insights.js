let states = {};
function table(parent, headers, rows) {
  const wrap = node('div'),
    t = node('table');
  wrap.className = 'scroll';
  const head = t.createTHead().insertRow();
  for (const h of headers) head.append(node('th', h));
  for (const row of rows) {
    const tr = t.insertRow();
    for (const field of row) tr.insertCell().append(field instanceof Node ? field : String(field ?? '–'));
  }
  wrap.append(t);
  parent.append(wrap);
}
function section(title, caption) {
  const box = node('section');
  box.append(node('h2', title), node('p', caption));
  el('insights').append(box);
  return box;
}
function median(rows, k) {
  const v = rows
    .map((r) => r[k])
    .filter(Number.isFinite)
    .sort((a, b) => a - b);
  const mid = Math.floor(v.length / 2);
  return fmt(v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2);
}
let choices = [];
function compare(box, runs) {
  const versions = groups(runs, (r) => [r.experiment, r.build, r.policy, r.mode].join(' / '));
  const selectors = [0, 1].map((i) => {
    const select = node('select');
    for (const [name] of versions) select.add(new Option(name, name));
    select.selectedIndex = i;
    if (versions.some(([name]) => name === choices[i])) select.value = choices[i];
    box.append(select, ' ');
    return select;
  });
  const result = node('div');
  box.append(result);
  function update() {
    choices = selectors.map((s) => s.value);
    if (selectors[0].value === selectors[1].value) {
      result.textContent = 'Kies twee verschillende groepen.';
      return;
    }
    const sets = selectors.map((s) => versions[s.selectedIndex][1]);
    const comparable = (r) =>
      [r.persona, r.start, r.seed, r.fate ?? 'shared', r.budget, r.driver, r.engine].join('|');
    const bySeed = sets.map((set) => new Map([...set].reverse().map((r) => [comparable(r), r])));
    const pairs = [...bySeed[0]]
      .filter(([key]) => bySeed[1].has(key))
      .map(([key, r]) => [r, bySeed[1].get(key)]);
    result.replaceChildren(
      node('p', pairs.length + ' vergelijkbare paren · nieuwste sessie per combinatie.'),
    );
    if (pairs.length)
      table(
        result,
        ['Meting', 'A', 'B', 'B − A', 'Paren'],
        Object.entries({
          gold: 'Goud',
          xp: 'XP',
          missions: 'Missies',
          steps: 'Stappen',
          tradeProfit: 'Handelswinst',
          gap: 'Langste stilstand',
          issues: 'Meldingen',
        }).map(([k, label]) => {
          const valid = pairs.filter((p) => p.every((r) => Number.isFinite(r[k])));
          const [a, b] = [0, 1].map((i) =>
            mean(
              valid.map((p) => p[i]),
              k,
            ),
          );
          return [label, fmt(a), fmt(b), valid.length ? fmt(b - a) : '–', valid.length];
        }),
      );
  }
  selectors.forEach((s) => (s.onchange = update));
  update();
}
function mapView(rows) {
  const map = rows[0].metrics.map;
  if (!map?.points.length) return;
  const box = section(
    'Rimewild · bezoeken',
    'Startlocaties tellen mee. Dikkere lijnen geven vaker afgelegde routes aan. De kaart gebruikt de coördinaten van de nieuwste geselecteerde sessie.',
  );
  const canvas = node('canvas');
  canvas.width = 960;
  canvas.height = 940;
  canvas.style.width = 'min(100%,520px)';
  const c = canvas.getContext('2d');
  c.scale(2, 2);
  c.translate(40, -8);
  const sum = (field, k) => rows.reduce((n, r) => n + (r.metrics[field][k] || 0), 0);
  const points = map.points.map((p) => ({ ...p, count: sum('visits', p.id) }));
  for (const road of map.roads) {
    const [a, b] = road.map((id) => points.find((p) => p.id === id));
    if (!a || !b) continue;
    const n = sum('routes', a.id + ' → ' + b.id) + sum('routes', b.id + ' → ' + a.id);
    c.strokeStyle = n ? '#569991' : '#374952';
    c.lineWidth = 1 + Math.log2(1 + n);
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.lineTo(b.x, b.y);
    c.stroke();
  }
  const max = Math.max(1, ...points.map((p) => p.count));
  for (const p of points) {
    c.fillStyle = p.count ? '#edbf78' : '#67808a';
    c.beginPath();
    c.arc(p.x, p.y, 7 + 20 * Math.sqrt(p.count / max), 0, Math.PI * 2);
    c.fill();
    c.textAlign = 'center';
    c.font = 'bold 14px system-ui';
    c.fillStyle = '#fff';
    c.fillText(p.name + ' · ' + p.count, p.x, p.y + 43);
  }
  box.append(canvas);
  const totals = new Map();
  for (const r of rows)
    for (const [k, n] of Object.entries(r.metrics.routes)) totals.set(k, (totals.get(k) || 0) + n);
  table(
    box,
    ['Route', 'Reizen'],
    [...totals].sort((a, b) => b[1] - a[1]),
  );
}
function registry() {
  const box = section(
    'Issueregister',
    'Gegroepeerd per type, scène en melding. Mogelijke farms vragen controle op kosten en spelregels. Een nieuwe melding na oplossen heropent het issue.',
  );
  const list = groups(findings, (f) => f.issue);
  if (!list.length) {
    box.append('Geen meldingen in deze selectie.');
    return;
  }
  for (const [id, items] of list) {
    const f = items[0],
      saved = states[id];
    const select = node('select');
    for (const status of ['Open', 'Onderzoek', 'Opgelost', 'Genegeerd'])
      select.add(new Option(status, status));
    select.value = saved?.status === 'Opgelost' && f.date > saved.updated ? 'Open' : saved?.status || 'Open';
    select.onchange = async () => {
      const res = await fetch('/issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: select.value }),
      });
      if (res.ok) states[id] = { status: select.value, updated: new Date().toISOString() };
      else el('warning').textContent = 'Opslaan mislukt';
    };
    const block = node('details');
    block.dataset.issue = id;
    block.open = expanded.has(id);
    block.append(
      node(
        'summary',
        select.value +
          ' · ' +
          items.length +
          '× · ' +
          f.type +
          ' · ' +
          (f.place || 'start') +
          ' · ' +
          f.text.split('\n')[0].slice(0, 120),
      ),
      select,
    );
    select.addEventListener(
      'change',
      () =>
        (block.querySelector('summary').textContent = block
          .querySelector('summary')
          .textContent.replace(/^[^·]+/, select.value + ' ')),
    );
    block.append(
      node(
        'p',
        id +
          ' · ' +
          new Set(items.map((x) => x.id)).size +
          ' sessies · ' +
          day(items.at(-1).date) +
          ' t/m ' +
          day(f.date),
      ),
    );
    for (const x of items) {
      const link = node('a', x.persona + ' · seed ' + x.seed + ' · stap ' + x.step + ' · ' + x.build);
      link.href = '/#' + x.id;
      block.append(link, node('br'));
    }
    box.append(block);
  }
}
let expanded = new Set();
function insights() {
  expanded = new Set([...el('insights').querySelectorAll('details[open]')].map((n) => n.dataset.issue));
  el('insights').replaceChildren();
  const runs = selected.filter((r) => r.metrics);
  if (runs.length) {
    const summary = section(
      'Balans per versie en speelstijl',
      runs.length +
        ' gemeten sessies. Gemiddelden per run, behalve mediaan goud. Stilstand is de langste reeks zonder gemeten voortgang.',
    );
    const metrics = [
      'xp',
      'tradeProfit',
      'deals',
      'journeys',
      'crafted',
      'battles',
      'wins',
      'deaths',
      'gap',
      'firstLevel',
      'firstQuest',
    ];
    table(
      summary,
      [
        'Build / speler / modus',
        'N',
        'Mediaan goud',
        'XP',
        'Handelswinst',
        'Deals',
        'Reizen',
        'Gemaakt',
        'Gevechten',
        'Gewonnen',
        'Doden',
        'Stilstand',
        'Stap level-up',
        'Stap missie',
      ],
      groups(runs, (r) => [r.build, r.persona, r.mode, r.start].join(' · ')).map(([k, g]) => [
        k,
        g.length,
        median(g, 'gold'),
        ...metrics.map((m) => fmt(mean(g, m))),
      ]),
    );
    const stable = runs.filter(
      (r) =>
        !['evolve', 'train', 'klasseproef'].includes(r.mode) && !['fout', 'onderbroken'].includes(r.stop),
    );
    if (groups(stable, (r) => [r.experiment, r.build, r.policy, r.mode].join()).length > 1)
      compare(
        section(
          'Vergelijk A en B',
          'Gelijke wereld- en Fate-seeds, speler, start, staplimiet, weergave en engine. Trainingsruns uitgesloten. Gebruik nieuwe seeds voor een onafhankelijke meting.',
        ),
        stable,
      );
    const battle = section(
      'Gevechten en productie',
      'Een open gevecht of vertrek geldt niet als bewezen verlies.',
    );
    table(
      battle,
      ['Gevecht', 'Aantal', 'Gewonnen', 'Verslagen', 'Vertrokken', 'Open', 'Gem. rondes'],
      groups(
        runs.flatMap((r) => r.metrics.fights),
        (f) => f.id,
      ).map(([k, g]) => [
        k,
        g.length,
        ...['win', 'defeat', 'exit', 'open'].map((t) => g.filter((f) => f.result === t).length),
        fmt(mean(g, 'rounds')),
      ]),
    );
    const made = new Map();
    for (const r of runs)
      for (const [k, v] of Object.entries(r.metrics.recipes)) made.set(k, (made.get(k) || 0) + v);
    table(battle, ['Recept', 'Gemaakt'], [...made]);
    economy(runs);
    mapView(runs);
  }
  registry();
}
function economy(runs) {
  const box = section(
    'Handel en terugkerende opbrengsten',
    'Handelswinst komt uit de game. Goud per actie is de verandering van het saldo en kan ook een beloning of voorraadverkoop zijn.',
  );
  const events = runs.flatMap((r) => r.metrics.events.map((e) => ({ ...e, id: r.id })));
  const sum = (g, key) => g.reduce((n, e) => n + (e[key] || 0), 0);
  const deals = events.filter((e) => e.stats.deals);
  table(
    box,
    ['Markt', 'Transacties', 'Goud in', 'Goud uit', 'Handelswinst'],
    groups(deals, (e) => e.city || e.place).map(([k, g]) => [
      k,
      sum(
        g.map((e) => e.stats),
        'deals',
      ),
      sum(
        g.filter((e) => e.gold > 0),
        'gold',
      ),
      -sum(
        g.filter((e) => e.gold < 0),
        'gold',
      ),
      fmt(
        sum(
          g.map((e) => e.stats),
          'tradeProfit',
        ),
      ),
    ]),
  );
  const products = deals.filter((e) => Object.keys(e.goods).length === 1);
  table(
    box,
    ['Product (losse transacties)', 'Gekocht', 'Verkocht', 'Handelswinst'],
    groups(products, (e) => Object.keys(e.goods)[0]).map(([k, g]) => [
      k,
      sum(
        g.filter((e) => e.goods[k] > 0).map((e) => e.goods),
        k,
      ),
      -sum(
        g.filter((e) => e.goods[k] < 0).map((e) => e.goods),
        k,
      ),
      fmt(
        sum(
          g.map((e) => e.stats),
          'tradeProfit',
        ),
      ),
    ]),
  );
  const actions = groups(
    events.filter((e) => !e.stats.deals && (e.gold > 0 || e.xp > 0)),
    (e) => e.place + ' · ' + e.action.replace(/\d+/g, '#'),
  )
    .sort((a, b) => sum(b[1], 'gold') - sum(a[1], 'gold'))
    .slice(0, 20);
  table(
    box,
    ['Opbrengsten buiten handelsdeals', 'Aantal', 'Sessies', 'Goud', 'XP', 'Voorbeeld'],
    actions.map(([key, g]) => {
      const a = node('a', 'Stap ' + g[0].step);
      a.href = '/#' + g[0].id;
      return [key.slice(0, 70), g.length, new Set(g.map((e) => e.id)).size, sum(g, 'gold'), sum(g, 'xp'), a];
    }),
  );
  const quests = section(
    'Missieverloop',
    'Alleen veranderingen tijdens deze sessies. Een missie kan ook zonder geregistreerde start eindigen.',
  );
  const q = runs.flatMap((r) =>
    Object.entries(r.metrics.quests).map(([id, v]) => ({ id, ...v, duration: v.done - v.active })),
  );
  table(
    quests,
    ['Missie', 'Gestart', 'Voltooid', 'Gestart maar niet afgerond', 'Gem. stappen tot voltooiing'],
    groups(q, (x) => x.id).map(([k, g]) => [
      k,
      g.filter((x) => x.active).length,
      g.filter((x) => x.done).length,
      g.filter((x) => x.active && !x.done).length,
      fmt(mean(g, 'duration')),
    ]),
  );
}
