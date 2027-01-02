const el = (id) => document.getElementById(id);
function node(tag, text) {
  const n = document.createElement(tag);
  if (text != null) n.textContent = text;
  return n;
}
const fmt = (x) => (Number.isFinite(x) ? x.toLocaleString('nl-NL', { maximumFractionDigits: 2 }) : '–');
async function get(url, opts) {
  const r = await fetch(url, opts);
  const x = await r.json();
  if (!r.ok) throw Error(x.error);
  return x;
}
window.onunhandledrejection = (e) => (el('message').textContent = e.reason.message);
function table(id, headers, rows, chosen = -1) {
  const box = node('div'),
    t = node('table');
  box.className = 'scroll';
  const head = t.createTHead().insertRow();
  for (const h of headers) head.append(node('th', h));
  rows.forEach((row, i) => {
    const tr = t.insertRow();
    if (i === chosen) tr.className = 'chosen';
    for (const x of row) tr.insertCell().textContent = x;
  });
  box.append(t);
  el(id).replaceChildren(rows.length ? box : node('p', 'Nog geen vergelijkbare gegevens.'));
}
let data, run;
const mean = (rows) => (rows.length ? fmt(rows.reduce((n, r) => n + r.score, 0) / rows.length) : '–');
function draw() {
  const { manifest: m, status: s, rows, coverage, comparisons, issues } = data;
  el('message').textContent = [
    m.id,
    'Game ' + m.build,
    'Seed ' + m.seed,
    ...(s.retries ? [s.retries + ' herkansingen · ' + s.recovered + ' taken hersteld'] : []),
    'Speler ' + m.policy,
    m.steps + ' stappen',
    s.stop || 'Actief · ' + s.running.join(', '),
    ...s.errors,
  ].join(' · ');
  table(
    'assessment',
    [
      'Speler',
      'Groep',
      'Paren',
      'H1 door Δ pp',
      'Staplimiet in H1 Δ pp',
      'Mogelijke stagnatie in H1 Δ pp',
      'Winstgevende verkoop Δ pp',
      'Beoordeling',
    ],
    comparisons.map((c) => [
      c.persona,
      c.mode,
      c.metrics.cleared?.n ?? 0,
      ...['cleared', 'limitH1', 'stalled', 'tradeWin'].map((k) => fmt(c.metrics[k]?.avg * 100)),
      c.assessment,
    ]),
  );
  table(
    'speed',
    [
      'Experiment',
      'Profiel',
      'Doel / limiet',
      'Bruikbare runs',
      'Stappen/s',
      'Runs/uur',
      'Piek per worker (MiB)',
      'Schaalwijzigingen',
    ],
    [s, data.previousStatus]
      .filter(Boolean)
      .map((x) => [
        x.id,
        x.performance ? x.performance + (x.auto ? ' · auto' : ' · vast') : '–',
        x.workers + ' / ' + (x.cap ?? '–'),
        x.usableRuns ?? '–',
        fmt(x.stepsPerSecond),
        x.updated > x.started ? fmt((x.usableRuns * 3600000) / (x.updated - x.started)) : '–',
        x.peakMB ?? '–',
        x.changes ?? '–',
      ]),
  );
  drawReview(data);
  drawUnderstanding(data.review?.understanding);
  drawFarms(rows);
  drawAudit(data.benchmark);
  drawBenchmark(rows, s);
  drawJourney(rows, m);
  drawResearch(rows);
  el('bundle').href = '/night/' + m.id + '/bundle';
  el('cards').replaceChildren();
  for (const [title, value] of [
    ['Sessies', rows.length],
    ['Stappen', s.steps],
    ['Mislukt', data.failed],
    ['Meldingen', issues.length],
    ['Mogelijke farms', rows.filter((r) => r.notes.some((f) => f.type === 'farm')).length],
    ['Actieve workers', s.running.length],
  ]) {
    const card = node('article');
    card.append(node('span', title), node('strong', fmt(value)));
    el('cards').append(card);
  }
  el('resources').textContent =
    'Piek per proces ' +
    s.peakMB +
    ' MB · CPU-tijd ' +
    fmt(s.cpuMs / 1000) +
    ' s · ' +
    s.freeGB +
    ' GB schijf vrij · ' +
    s.freeMB +
    ' MB vrij RAM bij laatste meting · systeemlast ' +
    fmt(s.load) +
    ' · bijgewerkt ' +
    new Date(s.updated).toLocaleString('nl-NL');
  el('issues').replaceChildren();
  if (!issues.length) el('issues').textContent = 'Geen meldingen geregistreerd.';
  for (const issue of issues) {
    const d = node('details');
    d.append(node('summary', issue.examples.length + ' × ' + issue.key));
    for (const x of issue.examples) {
      const b = node('button', x.task + ' · stap ' + x.step);
      b.onclick = async () => {
        el('sessions').value = x.task;
        await inspect(x.step);
        el('inspector').scrollIntoView();
      };
      d.append(b);
    }
    el('issues').append(d);
  }
  el('caution').textContent =
    (data.previous ? 'Referentie ' + data.previous + ' · ' : 'Geen passende referentierun. ') +
    (data.policyChanged
      ? 'De versie van de testsoftware verschilt. Verschillen zijn niet uitsluitend aan de game toe te schrijven. '
      : '') +
    'Δ is het gemiddelde verschil per paar. SE is de standaardfout van het scoreverschil. Kleine steekproeven geven alleen een eerste indicatie.';
  table(
    'compare',
    [
      'Speler',
      'Groep',
      'Paren',
      'Δ score',
      'SE',
      'Hoger / lager',
      'Δ goud',
      'Δ handelswinst',
      'Δ XP',
      'Δ missies',
      'Δ stilstand',
      'Δ meldingen',
    ],
    comparisons.map(({ persona, mode, metrics: v }) => [
      persona,
      mode,
      v.score.n,
      fmt(v.score.avg),
      fmt(v.score.se),
      v.score.up + ' / ' + v.score.down,
      ...['gold', 'profit', 'xp', 'missions', 'gap', 'issues'].map((k) => fmt(v[k]?.avg)),
    ]),
  );
  const groups = new Map();
  for (const r of rows) {
    const k = r.persona + ' · ' + (r.round + 1);
    if (!groups.has(k)) groups.set(k, []);
    if (!['fout', 'onderbroken'].includes(r.stop)) groups.get(k).push(r);
  }
  table(
    'curve',
    ['Speler · ronde', 'Trainingen', 'Generaties', 'Vast', 'Ervaren', 'Winnaar'],
    [...groups].map(([k, g]) => [
      k,
      g.filter((x) => x.mode === 'train').length,
      Math.floor(g.filter((x) => x.mode === 'evolve').length / 8),
      ...['baseline', 'veteran', 'champion'].map((mode) => mean(g.filter((r) => r.mode === mode))),
    ]),
  );
  drawCurves(rows);
  el('coverage').replaceChildren();
  for (const [k, v] of Object.entries(coverage)) {
    const d = node('details'),
      meter = node('meter'),
      summary = node('summary');
    meter.max = v.total || 1;
    meter.value = v.seen;
    summary.append(
      meter,
      ' ' +
        {
          visited: 'Scènes',
          quests: 'Missies',
          fights: 'Gevechten',
          locations: 'Locaties',
          items: 'Items',
          recipes: 'Recepten',
        }[k] +
        ' · ' +
        v.seen +
        ' / ' +
        v.total,
    );
    d.append(summary, node('p', 'Nog niet gezien · ' + (v.missing.join(', ') || 'geen')));
    el('coverage').append(d);
  }
  const prev = el('sessions').value;
  el('sessions').replaceChildren(new Option('Kies een sessie', ''));
  for (const r of [...rows].reverse())
    el('sessions').add(
      new Option(
        [
          r.task,
          r.mode,
          r.journey?.outcome || r.start,
          'seed ' + r.seed,
          r.stop,
          r.issues + ' meldingen',
        ].join(' · '),
        r.task,
      ),
    );
  if (rows.some((r) => r.task === prev)) el('sessions').value = prev;
  if (run?.provenance?.night === m.id && run?.provenance?.task === el('sessions').value) return;
  el('decision').hidden = true;
  run = null;
}
async function inspect(step) {
  const task = el('sessions').value,
    id = data.manifest.id;
  if (!task) return;
  const x = await get('/night/' + id + '/' + task);
  if (el('sessions').value !== task || id !== data.manifest.id) return;
  run = x;
  table(
    'windows',
    ['Vanaf keuze', 'Actie', 'Na stappen', 'Δ goud', 'Δ HP', 'Δ XP', 'Δ level', 'Δ winst', 'Δ missies'],
    (run.research?.windows || []).map((w) => [
      w.from + 1,
      w.action,
      w.span,
      w.gold,
      w.hp,
      w.xp,
      w.level,
      w.profit,
      w.quests,
    ]),
  );
  el('decision').hidden = !run.log.length;
  el('replayResult').textContent = '';
  el('step').max = el('slider').max = run.log.length;
  el('origin').textContent = JSON.stringify(
    { options: run.options, journey: run.journey, profile: run.training, provenance: run.provenance },
    null,
    2,
  );
  if (run.log.length) show(step);
}
function show(step) {
  const n = Math.min(run.log.length, Math.max(1, Math.floor(step) || 1));
  el('step').value = el('slider').value = n;
  const x = run.log[n - 1];
  el('context').textContent = x.place + ' · ' + x.screen;
  el('explain').textContent =
    'Doel ' +
    x.goal +
    ' · keuze ' +
    x.action +
    ' · directe beloning ' +
    fmt(x.reward) +
    ' · geleerde bijdrage ' +
    fmt(x.learned);
  if (x.intent)
    el('explain').textContent +=
      ' · ' +
      [
        x.intent.phase,
        x.intent.long,
        x.intent.goal,
        x.intent.objective,
        x.intent.nights != null ? x.intent.nights + ' nachten over' : '',
        ...(x.reasons || []),
      ]
        .filter(Boolean)
        .join(' · ');
  const a = x.alternatives || [];
  table(
    'choices',
    ['Actie', 'Type', 'Eerder gekozen', 'Geleerd', 'Totaal', 'Afweging'],
    a.map((c) => [c.label, c.kind, c.visits, fmt(c.learned), fmt(c.score), c.reasons?.join(', ') || '–']),
    a.findIndex((c) => c.index === x.i),
  );
  const checkpoint = run.checkpoints.filter((c) => c.step <= n).at(-1);
  el('snapshot').textContent = JSON.stringify(
    {
      checkpoint,
      flow: x.flow,
      actions: run.log.slice(checkpoint.step, n).map((t) => [t.step, t.action]),
      event: run.metrics.events.find((e) => e.step === n),
    },
    null,
    2,
  );
}
let revision = '',
  serial = 0;
let initialNight;
async function refresh(auto = false) {
  const ticket = ++serial;
  const ids = await get('/nights');
  if (ticket !== serial) return;
  for (const k of ['night', 'previous']) {
    const s = el(k),
      old = (k === 'night' && initialNight) || s.value;
    s.replaceChildren();
    if (k === 'previous') s.add(new Option('Automatisch', ''));
    for (const id of ids) s.add(new Option(new Date(+id.slice(6)).toLocaleString('nl-NL'), id));
    if (ids.includes(old)) s.value = old;
  }
  if (!ids.length) {
    document.querySelector('main').hidden = true;
    data = null;
    revision = '';
    el('message').textContent = 'Start een nachtrun via npm run playtest:nightly';
    return;
  }
  initialNight = null;
  const id = el('night').value,
    ref = el('previous').value;

  if (auto === true && data?.manifest.id === id) {
    const status = await get('/progress/' + id);
    if (status.updated === data.status.updated) return;
  }
  const next = await get('/night/' + id + (ref ? '/' + ref : ''));
  if (ticket !== serial) return;
  const rev = [id, ref, next.status.updated, next.rows.length, next.previous].join('/');
  if (auto === true && rev === revision) return;
  revision = rev;
  if (data?.manifest.id !== id) {
    el('rounds').replaceChildren();
    el('farmStatus').textContent = '';
  }
  data = next;
  draw();
  document.querySelector('main').hidden = false;
}
el('step').onchange = (e) => show(e.target.value);
el('slider').oninput = (e) => show(e.target.value);
el('sessions').onchange = () => inspect(1);
el('night').onchange = el('previous').onchange = el('refresh').onclick = refresh;
el('replay').onclick = async () => {
  await get('/nightReplay', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: data.manifest.id, task: el('sessions').value }),
  });
  let s;
  do {
    await new Promise((r) => setTimeout(r, 900));
    s = await get('/job');
    el('replayResult').textContent = s.status;
  } while (s.busy);
};
el('export').onclick = () => {
  const link = node('a');
  link.download = data.manifest.id + '-analyse.json';
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
window.loadDetails = (scope) => {
  initialNight = scope;
  el('message').textContent = 'Samenvattingen laden…';
  refresh();
};
function drawCurves(rows) {
  const chart = node('details');
  chart.open = true;
  chart.append(node('summary', 'Score per trainingssessie · per speler'));
  const groups = new Map();
  for (const r of rows.filter((x) => x.mode === 'train' && x.trained)) {
    if (!groups.has(r.persona)) groups.set(r.persona, []);
    groups.get(r.persona).push(r.score);
  }
  for (const [persona, values] of groups) {
    const lo = Math.min(0, ...values),
      hi = Math.max(1, ...values);
    const canvas = node('canvas');
    canvas.width = 820;
    canvas.height = 90;
    canvas.style.width = 'min(100%, 820px)';
    const c = canvas.getContext('2d');
    const y = (v) => 80 - (70 * (v - lo)) / (hi - lo);
    c.fillStyle = '#56717d';
    c.fillRect(0, y(0), 820, 1);
    c.strokeStyle = '#7ed3bb';
    c.lineWidth = 2;
    c.beginPath();
    values.forEach((v, i) => {
      const x = 5 + (i * 810) / Math.max(1, values.length - 1);
      c.lineTo(x, y(v));
      c.fillStyle = '#ffda99';
      c.fillRect(x - 2, y(v) - 2, 4, 4);
    });
    c.stroke();
    chart.append(
      node(
        'p',
        persona +
          ' · ' +
          values.length +
          ' trainingen · bereik ' +
          fmt(Math.min(...values)) +
          ' tot ' +
          fmt(Math.max(...values)),
      ),
      canvas,
    );
  }
  el('curve').append(chart);
}
function drawJourney(rows, m) {
  const measured = rows.filter((r) => r.journey && !r.journey.sandbox);
  const groups = new Map(),
    endings = new Map();
  for (const r of measured) {
    const name = r.persona + ' · ' + r.mode;
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(r);
    const key = r.journey.end ? r.journey.outcome || 'Onbekend einde' : 'Geen einde · ' + r.stop;
    endings.set(key, (endings.get(key) || 0) + 1);
  }
  el('journeyInfo').textContent =
    ({ new: 'Hele avontuur', chapter1: 'Alleen H1', world: 'Sandbox · geen H1-meting' }[m.start] ||
      'Historische sessies') +
    ' · ' +
    measured.length +
    ' gemeten. Gemiddelden gelden alleen voor spelers die de betreffende stap bereikten.';
  const avg = (values) => (values.length ? fmt(values.reduce((a, b) => a + b, 0) / values.length) : '–');
  table(
    'journey',
    [
      'Speler · modus',
      'Gestart',
      'Door',
      'Definitief einde',
      'Limiet vóór einde',
      'Aangekomen',
      'Handel',
      'Verkocht',
      'Met handelswinst',
      'Stappen tot door',
      'Goud bij aankomst',
      'Level bij aankomst',
      'Dagen tot handel',
    ],
    [...groups].map(([key, list]) => {
      const passed = list.filter((r) => r.journey.end && !r.journey.terminal),
        arrivals = list.filter((r) => r.journey.arrival),
        trades = arrivals.filter((r) => r.journey.firstTrade);
      return [
        key,
        list.length,
        passed.length,
        list.filter((r) => r.journey.terminal).length,
        list.filter((r) => r.stop === 'limiet' && !r.journey.end).length,
        arrivals.length,
        trades.length,
        trades.filter((r) => r.journey.firstSale).length,
        trades.filter((r) => r.journey.firstProfitableSale).length,
        avg(passed.map((r) => r.journey.end.step)),
        avg(arrivals.map((r) => r.journey.arrival.gold)),
        avg(arrivals.map((r) => r.journey.arrival.level)),
        avg(trades.map((r) => r.journey.firstTrade.elapsed)),
      ];
    }),
  );
  table('endings', ['Uitkomst', 'Sessies'], [...endings]);
}
function drawResearch(rows) {
  const select = el('researchMode'),
    mode = select.value;
  const valid = rows.filter((r) => r.research && !['onderbroken', 'fout'].includes(r.stop));
  const modes = ['baseline', 'veteran', 'champion', 'train', 'evolve'].filter((x) =>
    valid.some((r) => r.mode === x),
  );
  select.replaceChildren(...modes.map((x) => node('option', x)));
  if (modes.includes(mode)) select.value = mode;
  select.onchange = () => drawResearch(rows);
  const list = valid.filter((r) => r.mode === select.value);
  const sum = (rs, f) => rs.reduce((a, r) => a + f(r), 0);
  const avg = (rs, f) => (rs.length ? fmt(sum(rs, f) / rs.length) : '–');
  const group = (rs, f) => {
    const groups = new Map();
    for (const r of rs) {
      const k = f(r);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(r);
    }
    return [...groups];
  };
  const clear = (r) => r.research.milestones['H1 door'] != null;
  el('sample').textContent =
    list.length +
    ' bruikbare runs · ' +
    new Set(list.map((r) => r.seed)).size +
    ' unieke wereldseeds · ' +
    (rows.length - valid.length) +
    ' sessies zonder onderzoek of met fouten buiten selectie. Training en evolutie zijn geen onafhankelijke evaluaties.';
  const audited = list.filter((r) => r.audit);
  table(
    'exits',
    ['Uitkomst', 'Runs', 'Dagboek geopend', 'Gem. eindsaldo', 'Gem. goud/dag', 'Gem. sterfgevallen'],
    group(audited, (r) => r.audit.exit).map(([k, rs]) => [
      k,
      rs.length,
      rs.filter((r) => r.audit.journal).length,
      avg(
        rs.filter((r) => Number.isFinite(r.gold)),
        (r) => r.gold,
      ),
      avg(
        rs.filter((r) => Number.isFinite(r.audit.perDay)),
        (r) => r.audit.perDay,
      ),
      avg(rs, (r) => r.audit.deaths.length),
    ]),
  );
  const notes = audited.flatMap((r) => r.notes.map((n) => ({ ...n, task: r.task })));
  table(
    'causes',
    ['Onderzoek', 'Vermoedelijke keuze of signaal', 'Aantal', 'Voorbeeld', 'Stap'],
    group(notes, (n) => JSON.stringify([n.category, n.cause || n.text]))
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 30)
      .map(([key, ns]) => [...JSON.parse(key), ns.length, ns[0].task, ns[0].choice ?? ns[0].step]),
  );
  const stages = [
    'Held',
    'Proef gehaald',
    'Sparkstone',
    'Sparkrune',
    'Beacon',
    'Silence verslagen',
    'Finale',
    'H1 door',
    'Wereld',
    'Handel',
    'Winst',
    'Kar verbeterd',
  ];
  table(
    'funnel',
    ['Mijlpaal', 'Bereikt', 'Gem. stap'],
    list.length
      ? stages
          .filter((_, i) =>
            list[0].start === 'world' ? i >= 8 : list[0].start === 'chapter1' ? i < 8 : true,
          )
          .map((k) => {
            const f = (r) => r.research.milestones[k],
              rs = list.filter((r) => f(r) != null);
            return [k, rs.length + ' / ' + list.length, avg(rs, f)];
          })
      : [],
  );
  table(
    'builds',
    ['Speler · ras · afkomst · klasse · vaardigheden', 'Runs', 'H1 door', 'Definitief einde', 'Geen einde'],
    group(
      list.filter((r) => r.journey.hero && !r.journey.sandbox),
      (r) => {
        const h = r.journey.hero;
        return [
          r.persona,
          h.race,
          h.origin,
          h.cls,
          Object.entries(h.skills || {})
            .filter(([, n]) => n)
            .map(([k, n]) => k + ' ' + n)
            .join(', '),
        ].join(' · ');
      },
    ).map(([k, rs]) => [
      k,
      rs.length,
      rs.filter(clear).length,
      rs.filter((r) => r.journey.terminal).length,
      rs.filter((r) => !r.journey.end).length,
    ]),
  );
  const pct = (rs, k) =>
    fmt(
      (100 * sum(rs, (r) => r.research[k])) /
        Math.max(
          1,
          sum(rs, (r) => r.steps),
        ),
    ) + '%';
  table(
    'behavior',
    [
      'Speler',
      'Runs',
      'Zelfde scherm',
      'Terug binnen 12 stappen',
      'Gem. langste stilstand',
      'Stop door herhaling',
    ],
    group(list, (r) => r.persona).map(([k, rs]) => [
      k,
      rs.length,
      pct(rs, 'idle'),
      pct(rs, 'repeat'),
      avg(rs, (r) => r.gap),
      rs.filter((r) => r.stop === 'herhaling').length,
    ]),
  );
  table(
    'recovery',
    ['Risico', 'Gevallen', 'Open', 'Gem. herstelstappen'],
    group(
      list.flatMap((r) => r.research.episodes),
      (x) => x.k,
    ).map(([k, rs]) => [
      k,
      rs.length,
      rs.filter((x) => x.to == null).length,
      avg(
        rs.filter((x) => x.to != null),
        (x) => x.to - x.from,
      ),
    ]),
  );
  table(
    'usage',
    ['Signaal', 'Aantal', 'Runs', 'H1 door met signaal', 'H1 door zonder'],
    [...new Set(list.flatMap((r) => Object.keys(r.research.usage)))].sort().map((k) => {
      const pass = (rs) =>
        rs.length && !rs[0].journey.sandbox ? rs.filter(clear).length + ' / ' + rs.length : '–';
      const withKey = list.filter((r) => r.research.usage[k]);
      return [
        k,
        sum(withKey, (r) => r.research.usage[k]),
        withKey.length,
        pass(withKey),
        pass(list.filter((r) => !r.research.usage[k])),
      ];
    }),
  );
  const tips = el('advice');
  tips.replaceChildren();
  for (const r of list)
    for (const t of r.research.advice) {
      const b = node('button', r.task + ' · ' + t.step + ' · ' + t.text);
      b.onclick = async () => {
        el('sessions').value = r.task;
        await inspect(t.step);
        el('inspector').scrollIntoView();
      };
      tips.append(b);
    }
  if (!tips.childElementCount) tips.textContent = 'Geen tips in deze selectie.';
}

function drawBenchmark(rows, status) {
  const valid = rows.filter((r) => r.audit?.route && !['fout', 'onderbroken'].includes(r.stop));
  function groups(list, key) {
    const g = new Map();
    for (const r of list) {
      const k = key(r);
      if (!g.has(k)) g.set(k, []);
      g.get(k).push(r);
    }
    return [...g].sort((a, b) => b[1].length - a[1].length);
  }
  const count = (list, key) => list.filter((r) => r.audit[key]).length;
  table(
    'routeBench',
    ['Motivatie', 'H1-einde', 'Sessies', 'H2 geregistreerd', 'H3 geregistreerd'],
    groups(valid, (r) => r.audit.route + ' · ' + (r.journey.outcome || 'Geen einde')).map(([name, list]) => [
      ...name.split(' · '),
      list.length,
      count(list, 'h2End'),
      count(list, 'h3End'),
    ]),
  );
  const limits = valid.filter((r) => r.stop === 'limiet' && !r.audit.h3End);
  table(
    'questBench',
    ['Laatst gelezen doel bij limiet', 'Sessies', 'Met blokkade', 'Voorbeeld', 'Taak'],
    groups(limits, (r) => r.audit.lastObjective || 'Geen doel gelezen').map(([name, list]) => {
      const example = list.find((r) => r.audit.lastLock) || list[0];
      return [name, list.length, count(list, 'lastLock'), example.audit.lastLock?.text || '–', example.task];
    }),
  );
  const validations = valid.flatMap((r) => (r.training?.validation ? [r.training.validation] : []));
  const cohorts = groups(
    valid.filter((r) => ['baseline', 'veteran', 'champion'].includes(r.mode)),
    (r) => r.training.generation,
  );
  const pairKey = (r) => JSON.stringify([r.persona, r.seed, r.fate, r.start, r.round, r.audit.series]);
  const results = [];
  for (const [gen, list] of cohorts.sort(([a], [b]) => a - b)) {
    const base = new Map(list.filter((r) => r.mode === 'baseline').map((r) => [pairKey(r), r]));
    for (const mode of ['veteran', 'champion']) {
      const pairs = list
        .filter((r) => r.mode === mode && base.has(pairKey(r)))
        .map((r) => [base.get(pairKey(r)), r]);
      if (!pairs.length) continue;
      const gain = (fn) =>
        fmt((100 * pairs.reduce((s, [x, y]) => s + Number(fn(y)) - Number(fn(x)), 0)) / pairs.length);
      results.push([
        gen,
        mode,
        pairs.length,
        gain((r) => !!r.research.milestones['H1 door']),
        gain(
          (r) =>
            r.audit.h2Continued ??
            (!!r.audit.h2End && !(r.audit.worldStop === 'Definitief einde' && !r.audit.h3Start)),
        ),
        gain((r) => r.audit.h3Continued ?? !!r.audit.h3End),
      ]);
    }
  }
  table(
    'generationBench',
    ['Generatie', 'Tegen baseline', 'Paren', 'H1 Δ pp', 'H2 Δ pp', 'H3 Δ pp'],
    results,
  );
  table(
    'validationBench',
    ['Generatie', 'Andere kandidaat', 'Gepromoveerd', 'Ongewijzigde kandidaat'],
    groups(validations, (v) => v.generation).map(([g, l]) => [
      g,
      l.filter((x) => !x.same).length,
      l.filter((x) => x.promoted).length,
      l.filter((x) => x.same).length,
    ]),
  );
  const notes = valid.flatMap((r) => r.notes.map((n) => ({ ...n, task: r.task })));
  table(
    'triageBench',
    ['Onderzoeksrichting', 'Meldingen', 'Taak', 'Stap', 'Actie', 'Mutaties in tijdvak'],
    groups(notes, (n) => n.triage || 'Onbeslist').map(([k, l]) => [
      k,
      l.length,
      l[0].task,
      l[0].step,
      l[0].source?.id || '–',
      Object.entries(l[0].balance || {})
        .map(([k, v]) => k + ' +' + v.gained + ' / −' + v.spent)
        .join(', ') || '–',
    ]),
  );
  table(
    'replayBench',
    ['Herhaalde sessie', 'Resultaat'],
    (status.verification || []).map((x) => [x.task, x.result]),
  );
}
function drawAudit(b) {
  el('auditBox').hidden = !b?.profiles.length;
  if (!b?.profiles.length) return;
  table(
    'pursuits',
    [
      'Reeks · speler',
      'Totaal',
      'Fout',
      'Handel',
      'Winstverkoop',
      'Zijmissie',
      'Crafting',
      'Unieke scènes',
      'Farmmelding',
      'H2 door',
      'H2 definitief',
      'H3 gestart',
      'H3 door',
    ],
    b.profiles.map((p) => [
      p.id,
      p.n,
      p.failed,
      p.trade,
      p.sale,
      p.side,
      p.craft,
      p.scenes,
      p.farms,
      p.h2,
      p.ended,
      p.h3,
      p.finish,
    ]),
  );
  table(
    'endAudit',
    ['Groep · hoofdstuk · einde · vermoedelijke keuze', 'Aantal', 'Taak', 'Stap'],
    b.terminals.map((x) => [x.name, x.n, x.task, x.step]),
  );
  table(
    'stallAudit',
    ['Groep · doel', 'Sessies', 'Seeds', 'Taak', 'Stap'],
    b.stalls.map((x) => [x.name, x.n, x.seeds, x.task, x.step]),
  );
  const ci = (x) => fmt(100 * x.avg) + ' [' + fmt(100 * x.low) + ' … ' + fmt(100 * x.high) + ']';
  table(
    'auditPairs',
    [
      'Speler · reeks · verschil',
      'Paren',
      'H1 door',
      'H2 door',
      'H3 gestart',
      'Handel',
      'Zijmissie',
      'Crafting',
    ],
    b.pairs.map((x) => [x.name, x.h1.n, ...[x.h1, x.h2, x.h3, x.trade, x.side, x.craft].map(ci)]),
  );
}

function drawFarms(rows) {
  const signals = new Map((data.review?.signals || []).map(([task, i, p]) => [task + '/' + i, p]));
  let raw = 0;
  const groups = new Map(),
    activity = {},
    checks = new Map((data.checks || []).map((c) => [c.task + '/' + c.index, c]));
  for (const r of rows) {
    const k = r.audit?.activity || 'Geen meting';
    activity[k] = (activity[k] || 0) + 1;
    r.notes
      .filter((n) => n.type === 'farm')
      .forEach((n, index) => {
        raw++;
        const priority = signals.get(r.task + '/' + index);
        if (data.review && n.evidence && priority === undefined) return;
        const check = checks.get(r.task + '/' + index),
          d = n.evidence;
        const src = d?.sources.find((x) => x.xp > 0 || x.gold > 0);
        const action = src?.priorChoice || src?.action || n.cause || n.text;
        const grade = check?.grade || d?.grade || 'Oude meting';
        const scene = n.source?.scene || n.scene || '–';
        const key = JSON.stringify([scene, action, grade]);
        if (!groups.has(key))
          groups.set(key, {
            scene,
            action,
            grade,
            priority: grade === 'Herhaalbaar zonder gemeten kosten' ? 10 : check ? 5 : priority || 0,
            d,
            task: r.task,
            index,
            n,
            check,
            seeds: new Set(),
            count: 0,
          });
        const g = groups.get(key);
        g.count++;
        g.seeds.add(r.seed);
      });
  }
  el('activity').textContent =
    raw +
    ' meldingen · ' +
    signals.size +
    ' unieke signalen met meting · ' +
    Object.entries(activity)
      .map(([k, v]) => k + ' ' + v)
      .join(' · ');
  const top = [...groups.values()].sort((a, b) => b.priority - a.priority || b.count - a.count).slice(0, 30);
  table(
    'farms',
    [
      'Locatie',
      'Voorbeeldactie',
      'Bewijs',
      'Signalen',
      'Seeds',
      'Δ vermogen',
      'Δ XP',
      'Fases',
      'Voorbeeld',
      'Controle',
    ],
    top.map((g) => [
      g.scene,
      g.action,
      g.grade,
      g.count,
      g.seeds.size,
      fmt(g.d?.wealth),
      fmt(g.d?.net.xp ?? (g.d ? 0 : null)),
      fmt(g.d?.phases),
      g.task,
      '',
    ]),
  );
  el('farms')
    .querySelectorAll('tr:not(:first-child)')
    .forEach((tr, i) => {
      const g = top[i],
        button = node('button', '5× testen'),
        view = node('button', 'Bekijken');
      tr.lastChild.append(view, button);
      view.onclick = () => {
        el('sessions').value = g.task;
        inspect(g.n.step);
        el('farmStatus').textContent =
          g.task + ' · ' + (g.n.from + 1) + '–' + g.n.step + ' · ' + (g.check?.grade || g.grade);
        const cp = g.check?.checkpoint;
        if (cp)
          el('farmStatus').textContent +=
            ' · stap ' +
            cp.step +
            (cp.restored ? ' via dagboek' : ' via aanloop') +
            (cp.fallback ? ' · ' + cp.fallback : '');
        const dev = g.check?.deviation;
        if (dev)
          el('farmStatus').textContent +=
            ' · ' +
            [
              dev.phase,
              'ronde ' + dev.round,
              'stap ' + g.check.at,
              dev.reason,
              'verwacht ' + dev.expected,
              'gevonden ' + dev.actual,
              dev.available?.length ? 'beschikbaar ' + dev.available.join(', ') : dev.screen,
            ]
              .filter(Boolean)
              .join(' · ');
        table(
          'rounds',
          ['Ronde', 'Δ goud', 'Δ XP', 'Δ HP', 'Δ vermogen', 'Fases', 'Verbruik', 'Bronnen'],
          [g.d, ...(g.check?.rounds || [])].map((d, j) => [
            j || 'Origineel',
            d ? d.net.gold || 0 : '–',
            d ? d.net.xp || 0 : '–',
            d ? d.net.hp || 0 : '–',
            fmt(d?.wealth),
            fmt(d?.phases),
            JSON.stringify(d?.spent),
            d?.sources
              .map(
                (x) =>
                  x.step +
                  ' ' +
                  (x.priorChoice ? x.priorChoice + ' → ' : '') +
                  x.action +
                  ' (' +
                  x.gold +
                  ' goud, ' +
                  x.xp +
                  ' XP)',
              )
              .join(' · '),
          ]),
        );
      };
      button.onclick = async () => {
        const id = data.manifest.id;
        try {
          await get('/repeatFarm', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, task: g.task, index: g.index }),
          });
          let s;
          do {
            await new Promise((resolve) => setTimeout(resolve, 900));
            s = await get('/job');
            if (data?.manifest.id !== id) return;
            el('farmStatus').textContent = g.task + ' · ' + s.status;
          } while (s.busy);
          await refresh();
        } catch (e) {
          el('farmStatus').textContent = e.message;
        }
      };
    });
}

function drawReview({ review, status }) {
  const coverage = review?.coverage || [];
  const partial = coverage.filter((r) => !r.complete);
  el('roundStatus').textContent = coverage.length
    ? [
        coverage.length - partial.length + ' van ' + coverage.length + ' rondes volledig',
        ...partial.slice(-3).map(
          (r) =>
            'Ronde ' +
            (r.round + 1) +
            ' onvolledig · ' +
            r.usable +
            '/' +
            r.expected +
            ' bruikbaar · evaluaties per profiel (doel ' +
            r.per +
            ') · ' +
            Object.entries(r.evaluations)
              .map(([p, n]) => p + ' ' + n)
              .join(', '),
        ),
      ].join(' · ')
    : 'Nog geen afgeronde sessies';
  const v = review?.version;
  el('buildInfo').textContent = v
    ? [
        v.id,
        v.before + ' → ' + v.after,
        v.paired
          ? v.paired + ' gekoppelde baselineparen'
          : 'Geen gedeelde sessies, geen verschil berekend (' + v.counts.join(' / ') + ')',
        'Seeds ' + v.priorSeed + ' / ' + v.seed,
        v.decisionsComparable ? 'Zelfde beslisversie' : 'Beslisversie verschilt of onbekend',
      ].join(' · ')
    : 'Geen eerdere spelversie met dezelfde start, staplimiet en auditmodus.';
  table(
    'buildDiff',
    ['Baseline', 'Eerder', 'Nu', 'Δ (percentages in pp)'],
    Object.entries(v?.metrics || {}).map(([k, values]) => [k, ...values.map(fmt)]),
  );
  el('auditState').textContent =
    status.phase ||
    (status.regressions
      ? 'Automatische controles op de spelregels. Een geslaagde test dekt het geteste scenario.'
      : 'Geen regressierapport beschikbaar.');
  table(
    'issueTests',
    ['Issue', 'Tests', 'Uitkomst'],
    (status.regressions || []).map((r) => [
      '#' + r.issue,
      r.tests.join(', '),
      r.ok ? 'Geslaagd' : 'Controleren',
    ]),
  );
  table(
    'dayLedger',
    ['H', 'Dag', 'Metingen', 'In', 'Uit', 'Netto', 'Eindgoud', 'Vermogen', 'Met waarde'],
    (review?.days || []).map((d) => [
      d.chapter,
      d.day,
      d.n,
      fmt(d.income / d.n),
      fmt(d.expenses / d.n),
      fmt((d.income - d.expenses) / d.n),
      fmt(d.gold / d.n),
      fmt(d.wealth / d.wealthN),
      d.wealthN,
    ]),
  );
  table(
    'lockPairs',
    [
      'Taak',
      'Seed',
      'Doel',
      'Plaats',
      'Stap',
      'Activiteit',
      'Zichtbare voorwaarde',
      'Aantal',
      'Hoofdstuk gehaald door',
      'Alleen daar bezocht',
      'Extra missies',
    ],
    (review?.blocks || []).map((b) => [
      b.task,
      b.seed,
      b.objective || '–',
      b.place,
      b.step,
      b.activity || 'Onbekend',
      b.lock || 'Onbekend',
      b.count || '–',
      b.peer || '–',
      b.onlyPeer.join(', '),
      b.quests.join(', '),
    ]),
  );
}

function drawUnderstanding(u) {
  el('understanding').hidden = !u;
  if (!u) return;
  const names = {
    recipe: 'Recepten',
    station: 'Werkplaatsen',
    make: 'Bereiden',
    supplies: 'Voorraad',
    caravan: 'Kar en uitrusting',
    crate: 'Kratten',
    trade: 'Handel',
    journal: 'Dagboek',
    combat: 'Gevecht',
    steps: 'Stappen',
  };
  const labels = {
    ready: 'Gereed recept gezien',
    ingredients: 'Ingrediënten bekeken',
    missing: 'Tekort gezien',
    attempt: 'Bereiding gekozen',
    draw: 'Kaart getrokken',
    crafted: 'Gemaakt',
    purchase: 'Ingekocht',
    sale: 'Verkocht',
    profit: 'Winstgevende verkoop',
  };
  el('recognition').textContent =
    u.measured +
    ' van ' +
    u.total +
    ' evaluaties gemeten · ' +
    fmt(u.unclassified) +
    ' van ' +
    fmt(u.controls) +
    ' getoonde opties zonder categorie';
  const probes = Object.entries(u.checks || {});
  if (probes.length)
    el('recognition').textContent +=
      ' · Voorcontrole ' + probes.filter(([, ok]) => ok).length + '/' + probes.length;
  el('coverageWarnings').textContent = u.warnings.join(' · ') || 'Geen waarschuwingen voor schermherkenning';
  el('coverageWarnings').style.color = u.warnings.length ? '#ffcd85' : '';
  table(
    'mechanics',
    ['Onderdeel', 'Gezien', 'Gekozen', 'Resultaat'],
    u.mechanics.map((x) => [names[x.type], x.seen, x.used, x.outcome ?? '–']),
  );
  el('stages').textContent = Object.entries(labels)
    .map(([k, label]) => label + ' ' + (u.stages[k] || 0))
    .join(' · ');
  table(
    'unknownActions',
    ['Zichtbaar label', 'Gezien', 'Gekozen', 'Taak', 'Stap'],
    u.unknown.map((x) => [x.label, x.count, x.chosen, x.task, x.step]),
  );
  el('changedSources').textContent =
    u.changed === null
      ? 'Voor deze vergelijking ontbreekt een eerdere bestandsmeting.'
      : u.changed.length +
        ' gewijzigde bronnen ten opzichte van de referentierun. De koppeling is een indicatie op basis van de bestandsnaam.';
  table(
    'sourceDiff',
    ['Gewijzigd', 'Gerelateerde metingen', 'Gekozen in sessies'],
    (u.changed || []).map((f) => {
      const group = /craft|recip/i.test(f)
        ? ['make', 'station', 'recipe']
        : /trade|market|shop/i.test(f)
          ? ['trade']
          : /cart|caravan/i.test(f)
            ? ['caravan', 'crate', 'supplies']
            : /quest|story/i.test(f)
              ? ['journal']
              : /fight|enem/i.test(f)
                ? ['combat']
                : [];
      return [
        f,
        group.map((k) => names[k]).join(', ') || 'Algemeen',
        group.map((k) => u.mechanics.find((x) => x.type === k)?.used ?? '–').join(', ') || '–',
      ];
    }),
  );
  table(
    'openGoals',
    ['Doel bij limiet', 'Sessies', 'Langste duur', 'Taak', 'Laatste questwijziging', 'Herhaalde actie'],
    u.objectives.map((x) => [
      x.goal,
      x.n,
      x.age,
      x.task,
      x.progress || '–',
      x.route ? x.route.join(' × ') : '–',
    ]),
  );
  table(
    'repeatIncome',
    ['Taak', 'Scène', 'Keuze', 'Stappen', 'Aantal', 'Goud', 'XP'],
    u.repeated.map((x) => [x.task, x.place, x.label, x.first + '–' + x.last, x.count, x.gold, x.xp]),
  );
  table(
    'milestones',
    ['Stap', 'Sessies', 'H3 voltooid', 'Gemaakt', 'Gem. goud'],
    u.marks.map((x) => [x.step, x.n, x.h3, x.crafted, fmt(x.gold)]),
  );
  el('afterStory').textContent =
    u.afterH3 +
    ' sessies verder gespeeld na H3 · ' +
    Object.entries(u.post)
      .map(([k, v]) => names[k] + ' ' + fmt(v))
      .join(' · ');
}
